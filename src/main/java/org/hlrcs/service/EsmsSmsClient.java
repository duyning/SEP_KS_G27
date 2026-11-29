package org.hlrcs.service;

import org.hlrcs.exception.AppException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Map;
import java.util.UUID;

@Component
public class EsmsSmsClient {
    private static final URI ENDPOINT =
            URI.create("https://rest.esms.vn/MainService.svc/json/SendMultipleMessage_V4_post_json/");
    private final String apiKey;
    private final String secretKey;
    private final String brandname;
    private final ObjectMapper json;
    private final HttpClient client;
    private final URI endpoint;

    @Autowired
    public EsmsSmsClient(@Value("${app.phone-otp.esms.api-key:}") String apiKey,
                         @Value("${app.phone-otp.esms.secret-key:}") String secretKey,
                         @Value("${app.phone-otp.esms.brandname:}") String brandname,
                         ObjectMapper json) {
        this(apiKey, secretKey, brandname, json,
                HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build(), ENDPOINT);
    }

    public EsmsSmsClient(String apiKey, String secretKey, String brandname, ObjectMapper json,
                         HttpClient client, URI endpoint) {
        this.apiKey = apiKey;
        this.secretKey = secretKey;
        this.brandname = brandname;
        this.json = json;
        this.client = client;
        this.endpoint = endpoint;
    }

    public String send(String phone, String content) {
        return send(phone, content, brandname);
    }

    public String sendInvitation(String phone, String content, String configuredBrandname) {
        String sender = configuredBrandname.isBlank() ? brandname : configuredBrandname;
        if ("Baotrixemay".equalsIgnoreCase(sender.strip())) {
            throw new PhoneOtpProvider.TemplateRejected("Brandname thử nghiệm eSMS chỉ hỗ trợ mẫu OTP và chưa hỗ trợ SMS mời ký.");
        }
        return send(phone, content, sender);
    }

    private String send(String phone, String content, String sender) {
        if (apiKey.isBlank() || secretKey.isBlank() || sender.isBlank()) {
            throw new AppException("Dịch vụ eSMS chưa được cấu hình. Vui lòng liên hệ quản trị viên.", HttpStatus.SERVICE_UNAVAILABLE);
        }
        String normalized = PhoneVerificationService.normalize(phone);
        if (normalized.isBlank()) throw new AppException("Số điện thoại không hợp lệ.");
        String unicode = content.chars().anyMatch(character -> character > 127) ? "1" : "0";
        var body = Map.of("ApiKey", apiKey, "SecretKey", secretKey, "Phone", normalized, "Content", content,
                "Brandname", sender, "SmsType", "2", "IsUnicode", unicode, "Sandbox", "0",
                "RequestId", UUID.randomUUID().toString());
        try {
            var request = HttpRequest.newBuilder(endpoint).timeout(Duration.ofSeconds(12))
                    .header("Content-Type", "application/json").header("Accept", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(json.writeValueAsString(body))).build();
            // A timeout can occur after the provider has accepted the SMS.
            var response = client.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() == 429) {
                throw new AppException("Dịch vụ SMS đang giới hạn yêu cầu. Vui lòng thử lại sau.", HttpStatus.TOO_MANY_REQUESTS);
            }
            if (response.statusCode() < 200 || response.statusCode() >= 300) throw unavailable();
            var result = json.readTree(response.body());
            if (result == null) throw unavailable();
            String status = result.path("CodeResult").asString("");
            if (!"100".equals(status)) throw rejected(status);
            String id = result.path("SMSID").asString("");
            if (id.isBlank() || id.length() > 40) throw unavailable();
            return id;
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw unavailable();
        } catch (IOException | tools.jackson.core.JacksonException ex) {
            throw unavailable();
        }
    }

    private static AppException unavailable() {
        return new AppException("Chưa xác nhận được yêu cầu gửi SMS. Vui lòng thử lại sau ít phút.", HttpStatus.SERVICE_UNAVAILABLE);
    }

    private static AppException rejected(String code) {
        if ("104".equals(code)) return new PhoneOtpProvider.TemplateRejected("eSMS (104) chưa nhận diện Brandname dùng để gửi tin.");
        if ("146".equals(code)) return new PhoneOtpProvider.TemplateRejected("eSMS (146) không chấp nhận nội dung vì khác mẫu tin đã đăng ký.");
        if ("177".equals(code)) return new PhoneOtpProvider.TemplateRejected("eSMS (177) báo mẫu tin chưa được đăng ký cho nhà mạng của người nhận.");
        String message = switch (code) {
            case "101" -> "Thông tin kết nối eSMS chưa hợp lệ. Vui lòng liên hệ quản trị viên.";
            case "102" -> "Tài khoản eSMS chưa sẵn sàng gửi tin. Vui lòng liên hệ quản trị viên.";
            case "103" -> "Tài khoản eSMS không đủ số dư. Vui lòng liên hệ quản trị viên.";
            default -> "eSMS chưa chấp nhận yêu cầu gửi tin. Vui lòng thử lại sau hoặc liên hệ quản trị viên.";
        };
        return new AppException(message, HttpStatus.BAD_GATEWAY);
    }
}
