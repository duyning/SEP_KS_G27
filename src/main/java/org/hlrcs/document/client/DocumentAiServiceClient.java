package org.hlrcs.document.client;

import org.hlrcs.document.config.DocumentAiProperties;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.*;

/**
 * HTTP client for the Python FastAPI Document AI Service (OpenCV + PaddleOCR + PP-StructureV3).
 * Implements feature-flag gating, bounded retries, timeouts, and graceful fallback when offline.
 */
@Component
public class DocumentAiServiceClient {
    private static final Logger log = LoggerFactory.getLogger(DocumentAiServiceClient.class);

    public record MultipartPart(String fieldName, String filename, String contentType, byte[] bytes) {}

    private final DocumentAiProperties properties;
    private final ObjectMapper json;
    private final HttpClient httpClient;

    public DocumentAiServiceClient(DocumentAiProperties properties, ObjectMapper json) {
        this.properties = properties;
        this.json = json;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofMillis(Math.max(1000, properties.getAi().getService().getConnectTimeoutMs())))
                .followRedirects(HttpClient.Redirect.NEVER)
                .build();
    }

    public boolean isHybridEnabled() {
        return properties.getAi().getHybrid().isEnabled();
    }

    public Optional<JsonNode> health() {
        if (!isHybridEnabled()) return Optional.empty();
        try {
            HttpRequest req = requestBuilder("/health").GET().timeout(Duration.ofSeconds(3)).build();
            HttpResponse<byte[]> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofByteArray());
            if (resp.statusCode() == 200) {
                return Optional.of(json.readTree(resp.body()));
            }
        } catch (Exception ex) {
            log.debug("Document AI service health check unavailable: {}", ex.getClass().getSimpleName());
        }
        return Optional.empty();
    }

    public Optional<JsonNode> scanIdentityCard(byte[] bytes, String filename, String contentType, String side) {
        if (!isHybridEnabled() || bytes == null || bytes.length == 0) {
            return Optional.empty();
        }
        return postMultipart(
                "/v1/identity/scan",
                Map.of("side", side == null ? "FRONT" : side, "includeQrCrop", "true"),
                List.of(new MultipartPart("file", safeName(filename, "id.jpg"), safeMime(contentType), bytes))
        );
    }

    public Optional<JsonNode> analyzeContract(List<MultipartPart> files, boolean enableLayout) {
        if (!isHybridEnabled() || files == null || files.isEmpty()) {
            return Optional.empty();
        }
        return postMultipart(
                "/v1/contracts/analyze",
                Map.of("enableLayout", String.valueOf(enableLayout)),
                files
        );
    }

    private Optional<JsonNode> postMultipart(String path, Map<String, String> fields, List<MultipartPart> files) {
        String boundary = "----NestHubDocAI" + UUID.randomUUID().toString().replace("-", "");
        byte[] payload;
        try {
            payload = buildMultipartBody(boundary, fields, files);
        } catch (IOException ex) {
            return Optional.empty();
        }

        int maxRetries = Math.max(0, properties.getAi().getService().getMaxRetries());
        Duration timeout = Duration.ofMillis(Math.max(5000, properties.getAi().getService().getReadTimeoutMs()));

        for (int attempt = 0; attempt <= maxRetries; attempt++) {
            try {
                HttpRequest req = requestBuilder(path)
                        .timeout(timeout)
                        .header("Content-Type", "multipart/form-data; boundary=" + boundary)
                        .POST(HttpRequest.BodyPublishers.ofByteArray(payload))
                        .build();
                HttpResponse<byte[]> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofByteArray());
                if (resp.statusCode() == 200) {
                    return Optional.of(json.readTree(resp.body()));
                }
                if (resp.statusCode() >= 400 && resp.statusCode() < 500) {
                    log.warn("Document AI service rejected request {} with HTTP {}", path, resp.statusCode());
                    return Optional.empty();
                }
            } catch (InterruptedException ex) {
                Thread.currentThread().interrupt();
                return Optional.empty();
            } catch (Exception ex) {
                log.warn("Document AI service call {} attempt {} failed: {}", path, attempt + 1, ex.getClass().getSimpleName());
            }
        }
        return Optional.empty();
    }

    private HttpRequest.Builder requestBuilder(String path) {
        String base = properties.getAi().getService().getUrl().replaceAll("/+$", "");
        HttpRequest.Builder builder = HttpRequest.newBuilder(URI.create(base + path));
        String token = properties.getAi().getService().getToken();
        if (token != null && !token.isBlank()) {
            builder.header("Authorization", "Bearer " + token.strip());
        }
        return builder;
    }

    private static byte[] buildMultipartBody(String boundary, Map<String, String> fields, List<MultipartPart> files) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] crlf = "\r\n".getBytes(StandardCharsets.UTF_8);

        for (var entry : fields.entrySet()) {
            out.write(("--" + boundary + "\r\n").getBytes(StandardCharsets.UTF_8));
            out.write(("Content-Disposition: form-data; name=\"" + entry.getKey() + "\"\r\n\r\n").getBytes(StandardCharsets.UTF_8));
            out.write(entry.getValue().getBytes(StandardCharsets.UTF_8));
            out.write(crlf);
        }
        for (MultipartPart file : files) {
            out.write(("--" + boundary + "\r\n").getBytes(StandardCharsets.UTF_8));
            out.write(("Content-Disposition: form-data; name=\"" + file.fieldName() + "\"; filename=\"" + file.filename() + "\"\r\n").getBytes(StandardCharsets.UTF_8));
            out.write(("Content-Type: " + file.contentType() + "\r\n\r\n").getBytes(StandardCharsets.UTF_8));
            out.write(file.bytes());
            out.write(crlf);
        }
        out.write(("--" + boundary + "--\r\n").getBytes(StandardCharsets.UTF_8));
        return out.toByteArray();
    }

    private static String safeName(String filename, String fallback) {
        if (filename == null || filename.isBlank()) return fallback;
        return filename.replaceAll("[^A-Za-z0-9._-]", "_");
    }

    private static String safeMime(String mime) {
        return (mime == null || mime.isBlank()) ? "application/octet-stream" : mime;
    }
}
