package org.hlrcs.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpConnectTimeoutException;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.http.HttpTimeoutException;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import java.util.regex.Pattern;

@Component
@Slf4j
class ContractVisionGateway {
    static final String PROVIDER = "HH Tech";
    private static final Pattern JSON_FENCE = Pattern.compile("\\A```(?:json)?\\s*(.*?)\\s*```\\z",
            Pattern.DOTALL | Pattern.CASE_INSENSITIVE);
    private final ObjectMapper json;
    private final String key;
    private final URI endpoint;
    private final String model;
    private final HttpClient client;
    private final Duration timeout;
    private final Duration identityTimeout;
    private final Duration pageTimeout;
    private final Duration documentTimeout;

    ContractVisionGateway(ObjectMapper json,
                          @Value("${xai.grok.api-key:}") String key,
                          @Value("${xai.grok.base-url:https://hhtechapi.com/v1}") String baseUrl,
                          @Value("${xai.grok.model:claude-opus-5-5}") String model,
                          @Value("${xai.grok.timeout-seconds:45}") int timeoutSeconds,
                          @Value("${xai.grok.identity-timeout-seconds:60}") int identityTimeoutSeconds,
                          @Value("${xai.grok.page-timeout-seconds:90}") int pageTimeoutSeconds,
                          @Value("${xai.grok.document-timeout-seconds:120}") int documentTimeoutSeconds) {
        this.json = json;
        this.key = key.strip();
        this.model = model.strip();
        if (enabled()) {
            URI base = URI.create(baseUrl.strip());
            if (!"https".equalsIgnoreCase(base.getScheme()) || base.getHost() == null
                    || base.getRawUserInfo() != null || base.getRawQuery() != null || base.getRawFragment() != null
                    || this.model.isEmpty() || timeoutSeconds <= 0 || identityTimeoutSeconds <= 0
                    || pageTimeoutSeconds <= 0 || documentTimeoutSeconds <= 0) {
                throw new IllegalArgumentException("Invalid HH Tech vision configuration");
            }
            endpoint = URI.create(base.toString().replaceFirst("/+$", "") + "/messages");
            client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10))
                    .followRedirects(HttpClient.Redirect.NEVER).build();
        } else {
            endpoint = null;
            client = null;
        }
        timeout = Duration.ofSeconds(timeoutSeconds);
        identityTimeout = Duration.ofSeconds(identityTimeoutSeconds);
        pageTimeout = Duration.ofSeconds(pageTimeoutSeconds);
        documentTimeout = Duration.ofSeconds(documentTimeoutSeconds);
    }

    boolean enabled() {
        return !key.isEmpty();
    }

    HttpClient client() {
        return client;
    }

    HttpResponse<byte[]> send(HttpClient http, String instructions, List<? extends Map<String, ?>> parts,
                              Object schema, int maxTokens) throws IOException, InterruptedException {
        return send(http, instructions, parts, schema, maxTokens, timeout, "extract-fields");
    }

    HttpResponse<byte[]> scanIdentity(HttpClient http, String instructions, List<? extends Map<String, ?>> parts,
                                      Object schema, int maxTokens) throws IOException, InterruptedException {
        return send(http, instructions, parts, schema, maxTokens, identityTimeout, "identity");
    }

    HttpResponse<byte[]> scanPage(HttpClient http, String instructions, List<? extends Map<String, ?>> parts,
                                  Object schema, int maxTokens) throws IOException, InterruptedException {
        return send(http, instructions, parts, schema, maxTokens, pageTimeout, "contract-page");
    }

    HttpResponse<byte[]> scanDocument(HttpClient http, String instructions, List<? extends Map<String, ?>> parts,
                                      Object schema, int maxTokens) throws IOException, InterruptedException {
        return send(http, instructions, parts, schema, maxTokens, documentTimeout, "contract-document");
    }

    HttpResponse<byte[]> describePlan(String instructions, String facts, Object schema)
            throws IOException, InterruptedException {
        return send(client, instructions, List.of(Map.of("text", facts)), schema, 1024, timeout, "plan-description");
    }

    private HttpResponse<byte[]> send(HttpClient http, String instructions, List<? extends Map<String, ?>> parts,
                                      Object schema, int maxTokens, Duration requestTimeout, String operation)
            throws IOException, InterruptedException {
        var blocks = parts.stream().map(ContractVisionGateway::messageBlock).toList();
        var body = Map.of(
                "model", model,
                "max_tokens", maxTokens,
                "system", instructions + "\nTrả về đúng một đối tượng JSON, không kèm Markdown. Schema: "
                        + json.writeValueAsString(schema),
                "messages", List.of(Map.of("role", "user", "content", blocks)));
        byte[] payload = json.writeValueAsBytes(body);
        long started = System.nanoTime();
        try {
            HttpResponse<byte[]> response;
            try {
                response = sendOnce(http, payload, requestTimeout);
            } catch (HttpConnectTimeoutException ex) {
                // A connect timeout has no established connection on which to submit the scan.
                Duration remaining = requestTimeout.minusNanos(System.nanoTime() - started);
                if (remaining.isNegative() || remaining.isZero()) throw ex;
                response = sendOnce(http, payload, remaining);
            }
            if (response.statusCode() != 200) {
                log.warn("HH Tech {} failed: model={}, upstreamStatus={}, elapsedMs={}",
                        operation, model, response.statusCode(), elapsedMillis(started));
            }
            return response;
        } catch (IOException ex) {
            log.warn("HH Tech {} failed: model={}, exception={}, elapsedMs={}",
                    operation, model, ex.getClass().getSimpleName(), elapsedMillis(started));
            throw ex;
        }
    }

    private HttpResponse<byte[]> sendOnce(HttpClient http, byte[] payload, Duration requestTimeout)
            throws IOException, InterruptedException {
        var request = HttpRequest.newBuilder(endpoint)
                .timeout(requestTimeout)
                .header("Authorization", "Bearer " + key)
                .header("anthropic-version", "2023-06-01")
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofByteArray(payload))
                .build();
        var response = http.sendAsync(request, HttpResponse.BodyHandlers.ofByteArray());
        try {
            return response.get(requestTimeout.toNanos(), TimeUnit.NANOSECONDS);
        } catch (TimeoutException ex) {
            response.cancel(true);
            throw new HttpTimeoutException("HH Tech response timed out");
        } catch (InterruptedException ex) {
            response.cancel(true);
            throw ex;
        } catch (ExecutionException ex) {
            if (ex.getCause() instanceof IOException io) throw io;
            throw new IOException("HH Tech request failed", ex.getCause());
        }
    }

    private static long elapsedMillis(long started) {
        return TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - started);
    }

    private static Map<String, ?> messageBlock(Map<String, ?> part) {
        if (part.get("inlineData") instanceof Map<?, ?> image) {
            return Map.of("type", "image", "source",
                    Map.of("type", "base64", "media_type", image.get("mimeType"), "data", image.get("data")));
        }
        return Map.of("type", "text", "text", part.get("text"));
    }

    String answer(byte[] bytes) {
        var root = json.readTree(bytes);
        if (!"end_turn".equals(root.path("stop_reason").asText())) return "";
        var text = new StringBuilder();
        for (var block : root.path("content")) {
            if ("text".equals(block.path("type").asText()) && block.path("text").isTextual()) {
                text.append(block.path("text").asText());
            }
        }
        String answer = text.toString().strip();
        var fence = JSON_FENCE.matcher(answer);
        return fence.matches() ? fence.group(1) : answer;
    }
}
