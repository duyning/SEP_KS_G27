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

@Component
class OfficialPropertyVerificationClient {
    record Check(int registrationId, String fingerprint, String applicantName, String propertyName,
                 String propertyAddress, String identityNumber, String businessNumber, String fireSafetyNumber,
                 Map<String, String> documentHashes) {}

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

    OfficialPropertyVerificationClient(ObjectMapper json,
            @Value("${app.verification.official.url:}") String url,
            @Value("${app.verification.official.token:}") String token) {
        this.json = json;
        this.endpoint = httpsEndpoint(url);
        this.token = token.strip();
    }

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

    boolean configured() {
        return endpoint != null && !token.isBlank();
    }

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
