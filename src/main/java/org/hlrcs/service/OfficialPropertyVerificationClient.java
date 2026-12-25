/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho nhà trọ · xác minh.
 * Được tham chiếu từ «AutomaticPropertyVerification.java», «AutomaticPropertyVerificationTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «OfficialPropertyVerificationClient», «Check», «Evidence», «httpsEndpoint», «configured», «verify».
 * OfficialPropertyVerificationClient.java · F01797 · docs/modules/M05.md.
 */
package org.hlrcs.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.Optional;

/* Cung cấp «OfficialPropertyVerificationClient» trong phạm vi nhà trọ · xác minh. */
@Component
class OfficialPropertyVerificationClient {
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Check». */
    record Check(int registrationId, String fingerprint, String applicantName, String propertyName,
                 String propertyAddress, String identityNumber, String businessNumber, String fireSafetyNumber,
                 Map<String, String> documentHashes) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Evidence». */
    record Evidence(String fingerprint, String reference, Instant checkedAt, boolean identityVerified,
                    boolean businessActive, boolean fireSafetyValid, String applicantName,
                    String registeredOwnerName, String propertyName, String businessAddress, String fireSafetyAddress,
                    String identityNumber, String businessNumber, String fireSafetyNumber,
                    Map<String, String> documentHashes) {}

    private final ObjectMapper json;
    private final URI endpoint;
    private final String token;
    private final HttpClient http = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(5))
            .followRedirects(HttpClient.Redirect.NEVER)
            .build();

    /*
     * Khởi tạo «OfficialPropertyVerificationClient» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «json» (ObjectMapper), «url» · địa chỉ (String @Value(…)), «token» (String @Value(…)).
     * Thao tác chính đi qua «httpsEndpoint», «token.strip».
     */
    OfficialPropertyVerificationClient(ObjectMapper json,
            @Value("${app.verification.official.url:}") String url,
            @Value("${app.verification.official.token:}") String token) {
        this.json = json;
        this.endpoint = httpsEndpoint(url);
        this.token = token.strip();
    }

    /*
     * Thao tác chính đi qua «URI.create», «value.strip», «uri.getScheme», «uri.getHost», «uri.getRawUserInfo».
     * Đầu vào gồm «value» (String).
     * Trả về «URI» với các giá trị trực tiếp như «null».
     * Điểm gọi trong mã gồm «OfficialPropertyVerificationClient.OfficialPropertyVerificationClient».
     */
    private static URI httpsEndpoint(String value) {
        try {
            var uri = URI.create(value.strip());
            return "https".equalsIgnoreCase(uri.getScheme()) && uri.getHost() != null
                    && uri.getRawUserInfo() == null && uri.getRawQuery() == null && uri.getRawFragment() == null
                    ? uri : null;
        } catch (IllegalArgumentException invalidUrl) {
            return null;
        }
    }

    /*
     * Thao tác chính đi qua «token.isBlank».
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «AutomaticPropertyVerification.verify», «OfficialPropertyVerificationClient.verify», «AutomaticPropertyVerificationTests.configure».
     */
    boolean configured() {
        return endpoint != null && !token.isBlank();
    }

    /*
     * Thao tác chính đi qua «configured», «Optional.empty», «HttpRequest.newBuilder», «Duration.ofSeconds», «HttpRequest.BodyPublishers.ofByteArray».
     * Đầu vào gồm «check» (Check).
     * Trả về «Optional<Evidence>».
     * Điểm dừng trong thân hàm gồm «(!configured()) → trả về sớm», «(response.statusCode() != 200) → trả về sớm».
     * Điểm gọi trong mã gồm «AutomaticPropertyVerification.verify», «AutomaticPropertyVerificationTests.approvesVerifiedSubmissionOnceWithoutActingAsStaff», «AutomaticPropertyVerificationTests.requiresOfficialEvidenceAndLeavesUnverifiedOrMismatchedCasesPending».
     */
    Optional<Evidence> verify(Check check) {
        if (!configured()) return Optional.empty();
        try {
            var request = HttpRequest.newBuilder(endpoint)
                    .timeout(Duration.ofSeconds(12))
                    .header("Authorization", "Bearer " + token)
                    .header("Content-Type", "application/json")
                    .header("Accept", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofByteArray(json.writeValueAsBytes(check)))
                    .build();
            var response = http.send(request, HttpResponse.BodyHandlers.ofInputStream());
            try (var body = response.body()) {
                if (response.statusCode() != 200) return Optional.empty();
                byte[] bytes = body.readNBytes(32_769);
                return bytes.length > 32_768 ? Optional.empty() : Optional.ofNullable(json.readValue(bytes, Evidence.class));
            }
        } catch (InterruptedException interrupted) {
            Thread.currentThread().interrupt();
            return Optional.empty();
        } catch (IOException | RuntimeException unavailable) {
            return Optional.empty();
        }
    }
}
