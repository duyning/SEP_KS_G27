package org.hlrcs.service;

import org.hlrcs.entity.UserPushToken;
import org.hlrcs.repository.UserPushTokenRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import tools.jackson.databind.JsonNode;

import java.time.Duration;
import java.time.Instant;
import java.util.*;

@Service
public class PushNotificationService {
    private final UserPushTokenRepository tokens;
    private final RestClient expoClient;
    private final boolean enabled;

    public record PushResult(boolean success, int deliveredCount, String errorReason) {}

    public PushNotificationService(
            UserPushTokenRepository tokens,
            @Value("${app.push.expo.url:https://exp.host/--/api/v2/push/send}") String expoPushUrl,
            @Value("${app.push.expo.enabled:true}") boolean enabled) {
        this.tokens = tokens;
        this.enabled = enabled;
        var factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(5));
        factory.setReadTimeout(Duration.ofSeconds(8));
        this.expoClient = RestClient.builder().baseUrl(expoPushUrl).requestFactory(factory).build();
    }

    public boolean isEnabled() {
        return enabled;
    }

    @Transactional
    public UserPushToken registerToken(Integer userId, String rawToken, String platform, String deviceName) {
        String cleanToken = rawToken == null ? "" : rawToken.trim();
        if (cleanToken.isBlank() || cleanToken.length() > 255) {
            throw new org.hlrcs.exception.BadRequestException("Push token không hợp lệ.");
        }
        String cleanPlatform = platform == null || platform.isBlank() ? "unknown" : platform.trim().toLowerCase(Locale.ROOT);
        if (cleanPlatform.length() > 20) cleanPlatform = cleanPlatform.substring(0, 20);
        String cleanDevice = deviceName == null || deviceName.isBlank() ? null : deviceName.trim();
        if (cleanDevice != null && cleanDevice.length() > 120) cleanDevice = cleanDevice.substring(0, 120);

        Instant now = Instant.now();
        var existing = tokens.findByToken(cleanToken).orElse(null);
        if (existing != null) {
            existing.setUserId(userId);
            existing.setPlatform(cleanPlatform);
            existing.setDeviceName(cleanDevice);
            existing.setActive(true);
            existing.setUpdatedAt(now);
            return tokens.save(existing);
        }
        var entity = new UserPushToken();
        entity.setUserId(userId);
        entity.setToken(cleanToken);
        entity.setPlatform(cleanPlatform);
        entity.setDeviceName(cleanDevice);
        entity.setActive(true);
        entity.setCreatedAt(now);
        entity.setUpdatedAt(now);
        return tokens.save(entity);
    }

    @Transactional
    public void deactivateToken(Integer userId, String rawToken) {
        if (rawToken == null || rawToken.isBlank()) return;
        tokens.findByToken(rawToken.trim())
                .filter(t -> Objects.equals(t.getUserId(), userId))
                .ifPresent(t -> {
                    t.setActive(false);
                    t.setUpdatedAt(Instant.now());
                    tokens.save(t);
                });
    }

    @Transactional(readOnly = true)
    public List<UserPushToken> activeTokens(Integer userId) {
        if (userId == null) return List.of();
        return tokens.findByUserIdAndActiveTrue(userId);
    }

    @Transactional
    public PushResult sendToUser(Integer userId, String title, String lockSafeBody, Map<String, Object> data) {
        if (!enabled) {
            return new PushResult(false, 0, "Dịch vụ Push Notification đang tắt trên máy chủ.");
        }
        var active = activeTokens(userId);
        if (active.isEmpty()) {
            return new PushResult(false, 0, "Người thuê chưa đăng ký thiết bị nhận thông báo đẩy trên ứng dụng NestHub.");
        }
        List<Map<String, Object>> messages = new ArrayList<>();
        List<UserPushToken> expoTargets = new ArrayList<>();
        for (var device : active) {
            String token = device.getToken();
            if (!isExpoPushToken(token)) continue;
            expoTargets.add(device);
            var msg = new LinkedHashMap<String, Object>();
            msg.put("to", token);
            msg.put("sound", "default");
            msg.put("title", title);
            msg.put("body", lockSafeBody);
            msg.put("channelId", "billing");
            if (data != null && !data.isEmpty()) {
                msg.put("data", data);
            }
            messages.add(msg);
        }
        if (messages.isEmpty()) {
            return new PushResult(false, 0, "Thiết bị của người thuê chưa có Expo Push Token hợp lệ.");
        }
        try {
            JsonNode reply = expoClient.post()
                    .contentType(MediaType.APPLICATION_JSON)
                    .accept(MediaType.APPLICATION_JSON)
                    .body(messages)
                    .retrieve()
                    .body(JsonNode.class);
            if (reply == null || !reply.has("data") || !reply.get("data").isArray()) {
                return new PushResult(false, 0, "Expo Push Service trả về phản hồi không hợp lệ.");
            }
            int okCount = 0;
            String lastError = null;
            var tickets = reply.get("data");
            for (int i = 0; i < tickets.size() && i < expoTargets.size(); i++) {
                JsonNode ticket = tickets.get(i);
                if ("ok".equalsIgnoreCase(ticket.path("status").asText())) {
                    okCount++;
                } else {
                    String errCode = ticket.path("details").path("error").asText("");
                    String errMsg = ticket.path("message").asText("Không thể chuyển phát Push Notification.");
                    if ("DeviceNotRegistered".equals(errCode)) {
                        var stale = expoTargets.get(i);
                        stale.setActive(false);
                        stale.setUpdatedAt(Instant.now());
                        tokens.save(stale);
                        lastError = "Token thiết bị đã hết hạn (DeviceNotRegistered) và đã được tự động vô hiệu hóa.";
                    } else {
                        lastError = errMsg;
                    }
                }
            }
            if (okCount > 0) {
                return new PushResult(true, okCount, null);
            }
            return new PushResult(false, 0, lastError != null ? lastError : "Không thể gửi thông báo đẩy đến thiết bị.");
        } catch (RestClientException ex) {
            return new PushResult(false, 0, "Không thể kết nối dịch vụ Expo Push Notification: " + ex.getMessage());
        }
    }

    public static boolean isExpoPushToken(String token) {
        return token != null && (token.startsWith("ExponentPushToken[") || token.startsWith("ExpoPushToken["));
    }
}
