/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho tìm phòng.
 * Phụ thuộc nội bộ gồm «AppException.java».
 * Được tham chiếu từ «AccommodationRecommendationService.java», «AccommodationTests.java», «GoogleAuthTests.java», «PasswordRecoveryTests.java», «RegistrationSmsTests.java», «GeminiAccommodationClientTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «GeminiAccommodationClient», «Transport», «generate», «requestModel», «parseResponse», «unavailable».
 * GeminiAccommodationClient.java · F01770 · docs/modules/M05.md.
 */
package org.hlrcs.service;

import lombok.extern.slf4j.Slf4j;
import org.hlrcs.exception.AppException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.http.HttpTimeoutException;
import java.time.Duration;
import java.util.List;
import java.util.Map;

/* Cung cấp «GeminiAccommodationClient» trong phạm vi tìm phòng. */
@Component
@Slf4j
public class GeminiAccommodationClient {
    /* Cung cấp «Transport» trong phạm vi «Transport». */
    private static class Transport {
        private static final HttpClient HTTP = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(4)).build();
    }
    private final ObjectMapper json;
    private final HttpClient http;
    private final String key;
    private final String model;
    private final String fallbackModel;

    /*
     * Khởi tạo «GeminiAccommodationClient» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «json» (ObjectMapper), «key» (String @Value(…)), «model» (String @Value(…)), «fallbackModel» (String @Value(…)).
     * Thao tác chính đi qua «this».
     */
    @Autowired
    public GeminiAccommodationClient(ObjectMapper json,
            @Value("${accommodation.ai.key:}") String key,
            @Value("${accommodation.ai.model}") String model,
            @Value("${accommodation.ai.fallback-model:}") String fallbackModel) {
        this(json, key, model, fallbackModel, Transport.HTTP);
    }

    /*
     * Khởi tạo «GeminiAccommodationClient» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «json» (ObjectMapper), «key» (String), «model» (String), «fallbackModel» (String), «http» (HttpClient).
     * Thao tác chính đi qua «model.matches», «fallbackModel.isEmpty», «fallbackModel.matches», «key.strip».
     * Có nhánh phát sinh «IllegalArgumentException».
     * Điểm dừng trong thân hàm gồm «(!model.matches(…) || (!fallbackModel.isEmpty() && !fallbackModel.matches(…))) → dừng bằng ngoại lệ».
     */
    GeminiAccommodationClient(ObjectMapper json, String key, String model, String fallbackModel, HttpClient http) {
        if (!model.matches("[a-zA-Z0-9._-]+") || (!fallbackModel.isEmpty() && !fallbackModel.matches("[a-zA-Z0-9._-]+"))) {
            throw new IllegalArgumentException("Invalid accommodation AI model");
        }
        this.json = json;
        this.http = http;
        this.key = key.strip();
        this.model = model;
        this.fallbackModel = fallbackModel;
    }

    /*
     * Thao tác chính đi qua «key.isBlank», «fallbackModel.isEmpty», «fallbackModel.equals», «json.writeValueAsString», «requestModel».
     * Đầu vào gồm «instruction» (String), «input» (Object), «schema» (Map<String, ?>).
     * Trả về «JsonNode».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(key.isBlank()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «AccommodationRecommendationService.recommend», «AccommodationTests.recommendationsClarifyAndReturnOnlyCurrentEligibleRooms», «GeminiAccommodationClientTests.aTemporaryProviderFailureUsesTheFallbackAndReadsTheCompleteAnswer».
     */
    public JsonNode generate(String instruction, Object input, Map<String, ?> schema) {
        if (key.isBlank()) throw new AppException("Tìm phòng bằng AI chưa được cấu hình.", HttpStatus.SERVICE_UNAVAILABLE);
        boolean hasFallback = !fallbackModel.isEmpty() && !fallbackModel.equals(model);
        try {
            var body = Map.of(
                    "systemInstruction", Map.of("parts", List.of(Map.of("text", instruction))),
                    "contents", List.of(Map.of("role", "user", "parts", List.of(Map.of("text", json.writeValueAsString(input))))),
                    "generationConfig", Map.of("responseMimeType", "application/json", "responseJsonSchema", schema));
            var payload = json.writeValueAsString(body);
            try {
                return requestModel(payload, model, Duration.ofSeconds(hasFallback ? 7 : 12));
            } catch (AppException error) {
                if (!hasFallback || (error.getStatus() != HttpStatus.SERVICE_UNAVAILABLE
                        && error.getStatus() != HttpStatus.GATEWAY_TIMEOUT)) throw error;
                log.warn("Accommodation AI trying fallback model {}", fallbackModel);
                return requestModel(payload, fallbackModel, Duration.ofSeconds(5));
            }
        } catch (InterruptedException error) {
            Thread.currentThread().interrupt();
            throw unavailable();
        } catch (IOException | tools.jackson.core.JacksonException error) {
            log.warn("Accommodation AI request failed with {}", error.getClass().getSimpleName());
            throw unavailable();
        }
    }

    /*
     * Thao tác chính đi qua «URI.create», «HttpRequest.newBuilder», «HttpRequest.BodyPublishers.ofString», «http.send», «HttpResponse.BodyHandlers.ofString».
     * Đầu vào gồm «payload» (String), «selectedModel» (String), «timeout» (Duration).
     * Trả về «JsonNode».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(status == 200) → trả về sớm», «(status == 429) → dừng bằng ngoại lệ», «(status == 502 || status == 503 || status == 504) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «GeminiAccommodationClient.generate».
     */
    private JsonNode requestModel(String payload, String selectedModel, Duration timeout)
            throws IOException, InterruptedException {
        var endpoint = URI.create("https://generativelanguage.googleapis.com/v1beta/models/" + selectedModel + ":generateContent");
        var request = HttpRequest.newBuilder(endpoint).timeout(timeout)
                .header("Content-Type", "application/json; charset=UTF-8").header("x-goog-api-key", key)
                .POST(HttpRequest.BodyPublishers.ofString(payload)).build();
        HttpResponse<String> response;
        try {
            response = http.send(request, HttpResponse.BodyHandlers.ofString());
        } catch (HttpTimeoutException error) {
            log.warn("Accommodation AI model {} timed out", selectedModel);
            throw new AppException("AI phản hồi quá chậm. Vui lòng thử lại.", HttpStatus.GATEWAY_TIMEOUT);
        }
        int status = response.statusCode();
        if (status == 200) return parseResponse(response.body(), selectedModel);

        log.warn("Accommodation AI model {} returned HTTP {}", selectedModel, status);
        if (status == 429) {
            throw new AppException("AI đã chạm giới hạn yêu cầu. Vui lòng thử lại sau.", HttpStatus.TOO_MANY_REQUESTS);
        }
        if (status == 502 || status == 503 || status == 504) {
            throw new AppException("Trợ lý tìm phòng đang quá tải. Vui lòng thử lại sau.", HttpStatus.SERVICE_UNAVAILABLE);
        }
        throw unavailable();
    }

    /*
     * Thao tác chính đi qua «json.readTree», «candidate.path», «part.path», «value.isTextual», «text.append».
     * Đầu vào gồm «body» · nội dung gửi (String), «selectedModel» (String).
     * Trả về «JsonNode» với các giá trị trực tiếp như «criteria».
     * Điểm dừng trong thân hàm gồm «(!criteria.isObject()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «GeminiAccommodationClient.requestModel».
     */
    private JsonNode parseResponse(String body, String selectedModel) {
        var candidate = json.readTree(body).path("candidates").path(0);
        var text = new StringBuilder();
        for (var part : candidate.path("content").path("parts")) {
            var value = part.path("text");
            if (!part.path("thought").asBoolean(false) && value.isTextual()) text.append(value.asText());
        }
        if (!"STOP".equals(candidate.path("finishReason").asText()) || text.toString().isBlank()) {
            log.warn("Accommodation AI model {} did not return a complete answer", selectedModel);
            throw unavailable();
        }
        var criteria = json.readTree(text.toString());
        if (!criteria.isObject()) throw unavailable();
        return criteria;
    }

    /*
     * Xử lý «unavailable» trong phạm vi tìm phòng.
     * Trả về «AppException».
     * Điểm gọi trong mã gồm «GeminiAccommodationClient.generate», «GeminiAccommodationClient.requestModel», «GeminiAccommodationClient.parseResponse».
     */
    static AppException unavailable() {
        return new AppException("Chưa thể nhận phản hồi từ AI. Vui lòng thử lại.", HttpStatus.BAD_GATEWAY);
    }
}
