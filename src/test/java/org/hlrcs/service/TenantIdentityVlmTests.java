package org.hlrcs.service;

import org.hlrcs.exception.AppException;
import org.hlrcs.exception.BadRequestException;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.ArgumentMatchers;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockMultipartFile;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.JsonNode;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.net.http.HttpClient;
import java.net.http.HttpConnectTimeoutException;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.http.HttpTimeoutException;
import java.nio.ByteBuffer;
import java.time.Duration;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.Flow;
import java.util.concurrent.TimeUnit;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

class TenantIdentityVlmTests {
    private final ObjectMapper json = new ObjectMapper();
    private final HttpClient http = mock(HttpClient.class);
    private final TenantIdentityVlm scanner = new TenantIdentityVlm(
            json, TenantIdentityVlm.Provider.GEMINI, "test-key", "gemini-3.1-flash-lite", "", http);

    @Test
    void readsTextFromAlreadyStoredImagesThroughTheSameScanner() throws Exception {
        var front = new TenantIdentityVlm.StoredImage("image/png", image(20, 40).getBytes());
        var back = new TenantIdentityVlm.StoredImage("image/png", image(40, 20).getBytes());
        var output = Map.of("cards", List.of(
                Map.of("name", "Nguyễn Văn Mẫu", "identity", "000000001"),
                Map.of("address", "Địa chỉ kiểm thử", "identityPlace", "Cơ quan cấp")));
        var ready = response(200, json.writeValueAsString(Map.of("stop_reason", "end_turn", "content",
                List.of(Map.of("type", "text", "text", json.writeValueAsString(output))))));
        when(http.send(any(HttpRequest.class), ArgumentMatchers.<HttpResponse.BodyHandler<String>>any())).thenReturn(ready);

        var scanned = LandlordIdentityReader.Details.fromScan(claudeScanner().readStored(List.of(front, back)));
        assertEquals("Nguyễn Văn Mẫu", scanned.landlordName());
        assertEquals("000000001", scanned.landlordIdentity());
        assertEquals("Địa chỉ kiểm thử", scanned.landlordAddress());
        assertEquals("Cơ quan cấp", scanned.landlordIdentityPlace());
    }

    @Test
    void configuredGatewayTakesPriorityAndReadsBothSides() throws Exception {
        var gateway = new ContractVisionGateway(json, "gateway-test-key", "https://hhtechapi.com/v1/",
                "claude-opus-5-5", 45, 60, 60, 90);
        var scanner = new TenantIdentityVlm(json, TenantIdentityVlm.Provider.GEMINI, "gemini-test-key",
                "gemini-3.1-flash-lite", "", http, gateway);
        var output = Map.of("cards", List.of(
                Map.of("name", "Nguyễn Văn Mẫu", "identity", "000000000012"),
                Map.of("identityDate", "2021-05-14")));
        byte[] body = json.writeValueAsBytes(Map.of("stop_reason", "end_turn", "content", List.of(
                Map.of("type", "text", "text", json.writeValueAsString(output)))));
        @SuppressWarnings("unchecked")
        HttpResponse<byte[]> ready = mock(HttpResponse.class);
        when(ready.statusCode()).thenReturn(200);
        when(ready.body()).thenReturn(body);
        when(http.sendAsync(any(HttpRequest.class), ArgumentMatchers.<HttpResponse.BodyHandler<byte[]>>any()))
                .thenReturn(CompletableFuture.completedFuture(ready));

        var bitmap = new BufferedImage(1000, 600, BufferedImage.TYPE_INT_RGB);
        var pixels = new Random(27).ints(600_000).toArray();
        bitmap.setRGB(0, 0, 1000, 600, pixels, 0, 1000);
        var png = new ByteArrayOutputStream();
        ImageIO.write(bitmap, "png", png);
        var large = new MockMultipartFile("files", "large.png", "image/png", png.toByteArray());

        assertEquals("HH Tech", scanner.providerName());
        assertEquals(Map.of("name", "Nguyễn Văn Mẫu", "identity", "000000000012", "identityDate", "2021-05-14"),
                scanner.read(List.of(large, image(40, 20))));
        var requests = ArgumentCaptor.forClass(HttpRequest.class);
        verify(http).sendAsync(requests.capture(), ArgumentMatchers.<HttpResponse.BodyHandler<byte[]>>any());
        var request = requests.getValue();
        assertEquals("https://hhtechapi.com/v1/messages", request.uri().toString());
        assertEquals(Duration.ofSeconds(60), request.timeout().orElseThrow());
        assertEquals(Duration.ofSeconds(10), gateway.client().connectTimeout().orElseThrow());
        assertEquals("Bearer gateway-test-key", request.headers().firstValue("Authorization").orElseThrow());
        assertEquals("2023-06-01", request.headers().firstValue("anthropic-version").orElseThrow());
        assertTrue(request.headers().firstValue("x-goog-api-key").isEmpty());
        var payload = requestJson(request);
        assertEquals("claude-opus-5-5", payload.path("model").asText());
        assertEquals(768, payload.path("max_tokens").asInt());
        assertTrue(payload.path("system").asText().contains("\"cards\""));
        var blocks = payload.path("messages").path(0).path("content");
        assertEquals(2, blocks.size());
        assertEquals("image", blocks.path(0).path("type").asText());
        var compressed = blocks.path(0).path("source");
        assertEquals("image/jpeg", compressed.path("media_type").asText());
        assertTrue(Base64.getDecoder().decode(compressed.path("data").asText()).length < large.getSize());
        assertEquals("image/png", blocks.path(1).path("source").path("media_type").asText());
    }

    @Test
    void gatewayRetriesAConnectTimeoutWithinTheIdentityBudget() throws Exception {
        var gateway = new ContractVisionGateway(json, "gateway-test-key", "https://hhtechapi.com/v1",
                "claude-opus-5-5", 1, 5, 60, 90);
        var scanner = new TenantIdentityVlm(json, TenantIdentityVlm.Provider.GEMINI, "gemini-test-key",
                "gemini-3.1-flash-lite", "", http, gateway);
        byte[] body = json.writeValueAsBytes(Map.of("stop_reason", "end_turn", "content", List.of(
                Map.of("type", "text", "text", "{\"cards\":[{\"identity\":\"000000000001\"}]}"))));
        @SuppressWarnings("unchecked")
        HttpResponse<byte[]> ready = mock(HttpResponse.class);
        when(ready.statusCode()).thenReturn(200);
        when(ready.body()).thenReturn(body);
        CompletableFuture<HttpResponse<byte[]>> connectTimedOut = CompletableFuture.failedFuture(
                new HttpConnectTimeoutException("connect timeout"));
        when(http.sendAsync(any(HttpRequest.class), ArgumentMatchers.<HttpResponse.BodyHandler<byte[]>>any()))
                .thenReturn(connectTimedOut)
                .thenAnswer(invocation -> CompletableFuture.supplyAsync(() -> ready,
                        CompletableFuture.delayedExecutor(1250, TimeUnit.MILLISECONDS)));

        assertEquals(Map.of("identity", "000000000001"), scanner.read(List.of(image(40, 20))));
        var requests = ArgumentCaptor.forClass(HttpRequest.class);
        verify(http, times(2)).sendAsync(requests.capture(), ArgumentMatchers.<HttpResponse.BodyHandler<byte[]>>any());
        assertEquals(Duration.ofSeconds(5), requests.getAllValues().get(0).timeout().orElseThrow());
        assertTrue(requests.getValue().timeout().orElseThrow().compareTo(Duration.ofSeconds(5)) < 0);
    }

    @Test
    void gatewayCancelsAnUnfinishedResponseAtTheTimeout() throws Exception {
        var gateway = new ContractVisionGateway(json, "gateway-test-key", "https://hhtechapi.com/v1",
                "claude-opus-5-5", 45, 1, 60, 90);
        var scanner = new TenantIdentityVlm(json, TenantIdentityVlm.Provider.GEMINI, "gemini-test-key",
                "gemini-3.1-flash-lite", "", http, gateway);
        var unfinished = new CompletableFuture<HttpResponse<byte[]>>();
        when(http.sendAsync(any(HttpRequest.class), ArgumentMatchers.<HttpResponse.BodyHandler<byte[]>>any()))
                .thenReturn(unfinished);

        var failure = assertThrows(AppException.class, () -> scanner.read(List.of(image(40, 20))));
        assertEquals(HttpStatus.GATEWAY_TIMEOUT, failure.getStatus());
        assertTrue(failure.getMessage().contains("hết thời gian chờ kết quả"));
        assertTrue(unfinished.isCancelled());
        verify(http).sendAsync(any(HttpRequest.class), ArgumentMatchers.<HttpResponse.BodyHandler<byte[]>>any());
    }

    @Test
    void gatewayReportedTimeoutIsDistinctFromOurConnectionAndIsNotRetried() throws Exception {
        var gateway = new ContractVisionGateway(json, "gateway-test-key", "https://hhtechapi.com/v1",
                "claude-opus-5-5", 45, 60, 60, 90);
        var scanner = new TenantIdentityVlm(json, TenantIdentityVlm.Provider.GEMINI, "gemini-test-key",
                "gemini-3.1-flash-lite", "", http, gateway);
        @SuppressWarnings("unchecked")
        HttpResponse<byte[]> timedOut = mock(HttpResponse.class);
        when(timedOut.statusCode()).thenReturn(504);
        when(http.sendAsync(any(HttpRequest.class), ArgumentMatchers.<HttpResponse.BodyHandler<byte[]>>any()))
                .thenReturn(CompletableFuture.completedFuture(timedOut));

        var failure = assertThrows(AppException.class, () -> scanner.read(List.of(image(40, 20))));
        assertEquals(HttpStatus.GATEWAY_TIMEOUT, failure.getStatus());
        assertTrue(failure.getMessage().contains("HH Tech báo yêu cầu quét đã quá thời gian xử lý"));
        verify(http).sendAsync(any(HttpRequest.class), ArgumentMatchers.<HttpResponse.BodyHandler<byte[]>>any());
    }

    @Test
    void retriesClaudeOverloadAndReadsTwoImagesThroughAnthropicOnly() throws Exception {
        var claude = claudeScanner();
        var overloaded = response(529, "");
        String output = json.writeValueAsString(Map.of("cards", List.of(
                Map.of("identity", "000000000012", "name", "Nguyễn Văn Mẫu"),
                Map.of("identityDate", "2021-05-14"))));
        var ready = response(200, json.writeValueAsString(Map.of("stop_reason", "end_turn", "content", List.of(
                Map.of("type", "thinking", "thinking", "ignored"), Map.of("type", "text", "text", output)))));
        when(http.send(any(HttpRequest.class), ArgumentMatchers.<HttpResponse.BodyHandler<String>>any())).thenReturn(overloaded, ready);

        assertEquals(Map.of("identity", "000000000012", "name", "Nguyễn Văn Mẫu", "identityDate", "2021-05-14"),
                claude.read(List.of(image(20, 40), image(40, 20))));
        var requests = ArgumentCaptor.forClass(HttpRequest.class);
        verify(http, times(2)).send(requests.capture(), ArgumentMatchers.<HttpResponse.BodyHandler<String>>any());
        for (var request : requests.getAllValues()) {
            assertEquals("https://api.anthropic.com/v1/messages", request.uri().toString());
            assertEquals("Bearer sk-ant-test-key", request.headers().firstValue("Authorization").orElseThrow());
            assertEquals("2026-10-21", request.headers().firstValue("anthropic-version").orElseThrow());
            assertEquals("workspace-test", request.headers().firstValue("anthropic-workspace-id").orElseThrow());
            assertTrue(request.headers().firstValue("x-goog-api-key").isEmpty());
        }
        var payload = requestJson(requests.getValue());
        assertEquals("claude-haiku-5-5", payload.path("model").asText());
        assertEquals("json_schema", payload.path("output_config").path("format").path("type").asText());
        assertEquals("system", payload.path("messages").path(0).path("role").asText());
        var images = payload.path("messages").path(1).path("content");
        assertEquals(2, images.size());
        assertEquals("image", images.path(0).path("type").asText());
        assertEquals("image/png", images.path(1).path("source").path("media_type").asText());
    }

    @Test
    void aClaudeRefusalDoesNotRetryOrSwitchProviders() throws Exception {
        var blocked = response(200, "{\"stop_reason\":\"refusal\",\"content\":[]}");
        when(http.send(any(HttpRequest.class), ArgumentMatchers.<HttpResponse.BodyHandler<String>>any())).thenReturn(blocked);
        var failure = assertThrows(AppException.class, () -> claudeScanner().read(List.of(image(20, 40))));
        assertEquals(HttpStatus.UNPROCESSABLE_ENTITY, failure.getStatus());
        assertTrue(failure.getMessage().startsWith("Claude"));
        verify(http).send(any(HttpRequest.class), ArgumentMatchers.<HttpResponse.BodyHandler<String>>any());
    }

    @Test
    void aKeyFromAnotherPlatformDoesNotTransmitIdentityImages() throws Exception {
        var scanner = new TenantIdentityVlm(json, TenantIdentityVlm.Provider.CLAUDE, "other-platform-key",
                "claude-haiku-5-5", "", http);
        var failure = assertThrows(AppException.class, () -> scanner.read(List.of(image(20, 40))));
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, failure.getStatus());
        verifyNoInteractions(http);
    }

    @Test
    void combinesTwoSidesInOneRequestAndPreservesLeadingZeros() throws Exception {
        reply(200, List.of(
                Map.of("identity", "000000000012", "name", "Nguyễn Văn Mẫu", "birthDate", "1999-03-02",
                        "address", "Phường Tân Xã", "phone", "unexpected"),
                Map.of("identityDate", "2021-05-14", "identityPlace", "Bộ Công an")));

        assertEquals(Map.of("identity", "000000000012", "name", "Nguyễn Văn Mẫu", "birthDate", "1999-03-02",
                "address", "Phường Tân Xã", "identityDate", "2021-05-14", "identityPlace", "Bộ Công an"),
                scanner.read(List.of(image(30, 45), image(45, 30))));

        var request = ArgumentCaptor.forClass(HttpRequest.class);
        verify(http).send(request.capture(), ArgumentMatchers.<HttpResponse.BodyHandler<String>>any());
        assertEquals(Duration.ofSeconds(12), request.getValue().timeout().orElseThrow());
        assertEquals("test-key", request.getValue().headers().firstValue("x-goog-api-key").orElseThrow());
    }

    @Test
    void rejectsMismatchedCardsAndDropsInvalidValues() throws Exception {
        reply(200, List.of(Map.of("identity", "000000000012"), Map.of("identity", "000000000013")));
        assertThrows(BadRequestException.class, () -> scanner.read(List.of(image(20, 40), image(40, 20))));

        reply(200, List.of(Map.of("identity", "000123", "birthDate", "1999-02-31", "name", "Nguyễn Văn Mẫu")));
        assertEquals(Map.of("name", "Nguyễn Văn Mẫu"), scanner.read(List.of(image(20, 40))));
    }

    @Test
    void rejectsAFileWithAFalseMimeTypeWithoutCallingGemini() throws Exception {
        var fake = new MockMultipartFile("files", "card.jpg", "image/jpeg", image(20, 40).getBytes());
        assertThrows(BadRequestException.class, () -> scanner.read(List.of(fake)));
        verifyNoInteractions(http);
    }

    @Test
    void retriesAtMostOnceWhenTheProviderTimesOut() throws Exception {
        when(http.send(any(HttpRequest.class), ArgumentMatchers.<HttpResponse.BodyHandler<String>>any()))
                .thenThrow(new HttpTimeoutException("test timeout"));
        var failure = assertThrows(AppException.class, () -> scanner.read(List.of(image(20, 40))));
        assertEquals(HttpStatus.GATEWAY_TIMEOUT, failure.getStatus());
        var requests = ArgumentCaptor.forClass(HttpRequest.class);
        verify(http, times(2)).send(requests.capture(), ArgumentMatchers.<HttpResponse.BodyHandler<String>>any());
        assertEquals(List.of(Duration.ofSeconds(12), Duration.ofSeconds(6)),
                requests.getAllValues().stream().map(request -> request.timeout().orElseThrow()).toList());
    }

    @Test
    void retriesProviderOverloadAndIncompleteResponses() throws Exception {
        var unavailable = response(503, "");
        var usable = response(200, cards(List.of(Map.of("identity", "000000000012"))));
        var truncated = response(200, "{\"candidates\":[{\"finishReason\":\"MAX_TOKENS\"}]}");
        when(http.send(any(HttpRequest.class), ArgumentMatchers.<HttpResponse.BodyHandler<String>>any()))
                .thenReturn(unavailable, usable, truncated, usable);
        for (int i = 0; i < 2; i++) {
            assertEquals(Map.of("identity", "000000000012"), scanner.read(List.of(image(20, 40))));
        }
        verify(http, times(4)).send(any(HttpRequest.class), ArgumentMatchers.<HttpResponse.BodyHandler<String>>any());
    }

    @Test
    void distinguishesQuotaConfigurationAndSafetyFailuresWithoutRetrying() throws Exception {
        var quota = response(429, "");
        var badKey = response(403, "");
        var blocked = response(200, "{\"candidates\":[{\"finishReason\":\"SPII\"}]}");
        var emptyCard = response(200, cards(List.of(Map.of())));
        when(http.send(any(HttpRequest.class), ArgumentMatchers.<HttpResponse.BodyHandler<String>>any()))
                .thenReturn(quota, badKey, blocked, emptyCard);

        var files = List.<org.springframework.web.multipart.MultipartFile>of(image(20, 40));
        assertEquals(HttpStatus.TOO_MANY_REQUESTS,
                assertThrows(AppException.class, () -> scanner.read(files)).getStatus());
        assertEquals(HttpStatus.BAD_GATEWAY,
                assertThrows(AppException.class, () -> scanner.read(files)).getStatus());
        assertEquals(HttpStatus.UNPROCESSABLE_ENTITY,
                assertThrows(AppException.class, () -> scanner.read(files)).getStatus());
        assertEquals(Map.of(), scanner.read(files));
        verify(http, times(4)).send(any(HttpRequest.class), ArgumentMatchers.<HttpResponse.BodyHandler<String>>any());
    }

    private void reply(int status, List<Map<String, String>> cards) throws Exception {
        var response = response(status, cards(cards));
        when(http.send(any(HttpRequest.class), ArgumentMatchers.<HttpResponse.BodyHandler<String>>any()))
                .thenReturn(response);
    }

    private static HttpResponse<String> response(int status, String body) {
        HttpResponse<String> response = mock();
        when(response.statusCode()).thenReturn(status);
        when(response.body()).thenReturn(body);
        return response;
    }

    private String cards(List<Map<String, String>> cards) {
        String data = json.writeValueAsString(Map.of("cards", cards));
        return json.writeValueAsString(Map.of("candidates",
                List.of(Map.of("finishReason", "STOP", "content", Map.of("parts", List.of(Map.of("text", data)))))));
    }

    private TenantIdentityVlm claudeScanner() {
        return new TenantIdentityVlm(json, TenantIdentityVlm.Provider.CLAUDE, "sk-ant-test-key",
                "claude-haiku-5-5", "workspace-test", http);
    }

    private JsonNode requestJson(HttpRequest request) throws Exception {
        var bytes = new ByteArrayOutputStream();
        var done = new CompletableFuture<Void>();
        request.bodyPublisher().orElseThrow().subscribe(new Flow.Subscriber<ByteBuffer>() {
            @Override public void onSubscribe(Flow.Subscription sub) { sub.request(Long.MAX_VALUE); }
            @Override public void onNext(ByteBuffer chunk) {
                var data = new byte[chunk.remaining()];
                chunk.get(data);
                bytes.writeBytes(data);
            }
            @Override public void onError(Throwable error) { done.completeExceptionally(error); }
            @Override public void onComplete() { done.complete(null); }
        });
        done.get(2, TimeUnit.SECONDS);
        return json.readTree(bytes.toByteArray());
    }

    private static MockMultipartFile image(int width, int height) throws Exception {
        var content = new ByteArrayOutputStream();
        ImageIO.write(new BufferedImage(width, height, BufferedImage.TYPE_INT_RGB), "png", content);
        return new MockMultipartFile("files", "card.png", "image/png", content.toByteArray());
    }
}
