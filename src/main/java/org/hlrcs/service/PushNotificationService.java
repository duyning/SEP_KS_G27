/*
 * Module Thông báo và realtime · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho thông báo đẩy · thông báo · dịch vụ.
 * Phụ thuộc nội bộ gồm «Service.java», «UserPushToken.java», «MediaType.java», «UserPushTokenRepository.java».
 * Được tham chiếu từ «PushTokenController.java», «BillingNotificationService.java», «RealtimeDispatcher.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PushNotificationService», «PushResult», «isEnabled», «registerToken», «deactivateToken», «activeTokens», «sendToUser».
 * PushNotificationService.java · F01822 · docs/modules/M10.md. Bảng liên quan gồm user_push_tokens.
 */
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

/* Cung cấp «PushNotificationService» trong phạm vi thông báo đẩy · thông báo · dịch vụ. */
@Service
public class PushNotificationService {
    private final UserPushTokenRepository tokens;
    private final RestClient expoClient;
    private final boolean enabled;

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý thông báo đẩy. */
    public record PushResult(boolean success, int deliveredCount, String errorReason) {}

    /*
     * Khởi tạo «PushNotificationService» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «tokens» (UserPushTokenRepository), «expoPushUrl» (String @Value(…)), «enabled» · cờ kích hoạt (boolean @Value(…)).
     * Thao tác chính đi qua «factory.setConnectTimeout», «Duration.ofSeconds», «factory.setReadTimeout», «RestClient.builder».
     */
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

    /*
     * Kiểm tra điều kiện «isEnabled» trong phạm vi thông báo đẩy · thông báo · dịch vụ.
     * Trả về «boolean» với các giá trị trực tiếp như «enabled».
     * Điểm gọi trong mã gồm «BillingNotificationService.previewBatch», «BillingNotificationService.notifyPaymentConfirmed», «BillingNotificationService.buildChannelOptions».
     */
    public boolean isEnabled() {
        return enabled;
    }

    /*
     * Thao tác chính đi qua «rawToken.trim», «cleanToken.isBlank», «cleanToken.length», «platform.isBlank», «platform.trim».
     * Đầu vào gồm «userId» · tài khoản (Integer), «rawToken» (String), «platform» (String), «deviceName» (String).
     * Trả về «UserPushToken».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «org.hlrcs.exception.BadRequestException».
     * Điểm dừng trong thân hàm gồm «(cleanToken.isBlank() || cleanToken.length() > 255) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «PushTokenController.register».
     * H08489 · user_push_tokens.
     */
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

    /*
     * Thao tác chính đi qua «rawToken.isBlank», «tokens.findByToken», «rawToken.trim», «t.getUserId», «t.setActive».
     * Đầu vào gồm «userId» · tài khoản (Integer), «rawToken» (String).
     * Thực thi trong transaction do Spring quản lý.
     * Điểm dừng trong thân hàm gồm «(rawToken == null || rawToken.isBlank()) → trả về sớm».
     * Điểm gọi trong mã gồm «PushTokenController.unregister».
     * H08490 · user_push_tokens.
     */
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

    /*
     * Thao tác chính đi qua «tokens.findByUserIdAndActiveTrue».
     * Đầu vào gồm «userId» · tài khoản (Integer).
     * Trả về «List<UserPushToken>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(userId == null) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingNotificationService.recipientInfoForBill», «BillingNotificationService.notifyPaymentConfirmed», «PushNotificationService.sendToUser».
     * H08491 · user_push_tokens.
     */
    @Transactional(readOnly = true)
    public List<UserPushToken> activeTokens(Integer userId) {
        if (userId == null) return List.of();
        return tokens.findByUserIdAndActiveTrue(userId);
    }

    /*
     * Thao tác chính đi qua «activeTokens», «active.isEmpty», «device.getToken», «isExpoPushToken», «expoTargets.add».
     * Đầu vào gồm «userId» · tài khoản (Integer), «title» · tiêu đề (String), «lockSafeBody» (String), «data» (Map<String, Object>).
     * Trả về «PushResult».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm dừng trong thân hàm gồm «(!enabled) → trả về sớm», «(active.isEmpty()) → trả về sớm», «(!isExpoPushToken(token)) → bỏ qua lượt này».
     * Điểm gọi trong mã gồm «BillingNotificationService.notifyPaymentConfirmed», «BillingNotificationService.dispatchBillInternal», «RealtimeDispatcher.deliverPush».
     * H08492 · user_push_tokens.
     */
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

    /*
     * Thao tác chính đi qua «token.startsWith».
     * Đầu vào gồm «token» (String).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «PushNotificationService.sendToUser».
     */
    public static boolean isExpoPushToken(String token) {
        return token != null && (token.startsWith("ExponentPushToken[") || token.startsWith("ExpoPushToken["));
    }
}
