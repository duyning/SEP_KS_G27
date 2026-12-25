/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho «PayOsClient».
 * Phụ thuộc nội bộ gồm «AppException.java».
 * Được tham chiếu từ «HostPlanPurchaseService.java», «HostPlanPayOsTests.java», «PayOsClientTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PayOsClient», «enabled», «Link», «checkoutUrl», «BankTransfer», «Created», «create».
 * PayOsClient.java · F01613 · docs/modules/M02.md.
 */
package org.hlrcs.payment.provider;

import org.hlrcs.exception.AppException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.time.Duration;
import java.time.Instant;
import java.util.HexFormat;
import java.util.Map;
import java.util.Optional;
import java.util.TreeMap;
import java.util.stream.Collectors;

/* Cung cấp «PayOsClient» trong phạm vi «PayOsClient». */
@Component
public class PayOsClient {
    private static final String REQUESTS = "https://api-merchant.payos.vn/v2/payment-requests";
    private static final String CHECKOUT = "https://pay.payos.vn/web/";
    private final ObjectMapper json;
    private final String clientId;
    private final String apiKey;
    private final String checksumKey;
    private final String returnOrigin;
    private final HttpClient http = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(4)).followRedirects(HttpClient.Redirect.NEVER).build();

    /*
     * Khởi tạo «PayOsClient» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «json» (ObjectMapper), «clientId» (String @Value(…)), «apiKey» (String @Value(…)), «checksumKey» (String @Value(…)), «returnBaseUrl» (String @Value(…)).
     * Thao tác chính đi qua «clientId.strip», «apiKey.strip», «checksumKey.strip», «returnBaseUrl.isBlank», «webOrigin».
     */
    public PayOsClient(ObjectMapper json,
                       @Value("${app.payos.client-id:}") String clientId,
                       @Value("${app.payos.api-key:}") String apiKey,
                       @Value("${app.payos.checksum-key:}") String checksumKey,
                       @Value("${app.payos.return-base-url:}") String returnBaseUrl) {
        this.json = json;
        this.clientId = clientId.strip();
        this.apiKey = apiKey.strip();
        this.checksumKey = checksumKey.strip();
        this.returnOrigin = returnBaseUrl.isBlank() ? "" : webOrigin(returnBaseUrl.strip());
    }

    /*
     * Thao tác chính đi qua «clientId.isEmpty», «apiKey.isEmpty», «checksumKey.isEmpty», «returnOrigin.isEmpty».
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «PayOsClient.verifyWebhook», «HostPlanPurchaseService.checkout», «HostPlanPurchaseService.start».
     */
    public boolean enabled() {
        return !clientId.isEmpty() && !apiKey.isEmpty() && !checksumKey.isEmpty() && !returnOrigin.isEmpty();
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Link». */
    public record Link(long orderCode, String id, long amount, long amountPaid, long amountRemaining, String status) {
        /*
         * Thao tác chính đi qua «PayOsClient.checkoutUrl».
         * Trả về «String».
         */
        public String checkoutUrl() {
            return PayOsClient.checkoutUrl(id);
        }
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý ngân hàng. */
    public record BankTransfer(String bin, String accountNumber, String accountName, String description, String qrPayload) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Created». */
    public record Created(Link link, BankTransfer bankTransfer) {}

    /*
     * Kiểm tra điều kiện «checkoutUrl» trong phạm vi «PayOsClient».
     * Đầu vào gồm «id» · định danh (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «HostPlanPurchaseService.view».
     */
    public static String checkoutUrl(String id) {
        return CHECKOUT + id;
    }

    /*
     * Thao tác chính đi qua «signature», «body.put», «expiresAt.getEpochSecond», «fetch», «request».
     * Đầu vào gồm «orderCode» (long), «amount» · số tiền (long), «expiresAt» (Instant).
     * Trả về «Created».
     * Điểm gọi trong mã gồm «HostPlanPurchaseService.start», «HostPlanPayOsTests.provider».
     */
    public Created create(long orderCode, long amount, Instant expiresAt) {
        return create(orderCode, amount, expiresAt, "GOI ", "/host/plan");
    }

    public Created createAdvertisement(long orderCode, long amount, Instant expiresAt, boolean property) {
        return create(orderCode, amount, expiresAt, "ADS ", property ? "/host/advertisements" : "/my-advertisements");
    }

    private Created create(long orderCode, long amount, Instant expiresAt, String prefix, String path) {
        String returnUrl = returnOrigin + path;
        var body = new TreeMap<String, Object>(Map.of("orderCode", orderCode, "amount", amount,
                "description", prefix + String.format(java.util.Locale.ROOT, "%05d", orderCode % 100_000),
                "returnUrl", returnUrl, "cancelUrl", returnUrl));
        String signature = signature(body, checksumKey);
        body.put("expiredAt", expiresAt.getEpochSecond());
        body.put("signature", signature);
        var signed = fetch(request(REQUESTS).header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofByteArray(json.writeValueAsBytes(body))).build(), false)
                .orElseThrow(PayOsClient::unavailable);
        return readCreated(signed);
    }

    /*
     * Thao tác chính đi qua «readLink», «data.path», «transfer.bin», «transfer.accountNumber», «fits».
     * Đầu vào gồm «data» (JsonNode).
     * Trả về «Created».
     * Điểm gọi trong mã gồm «PayOsClient.create».
     */
    static Created readCreated(JsonNode data) {
        var link = readLink(data, "paymentLinkId", false);
        var transfer = new BankTransfer(data.path("bin").asText(""), data.path("accountNumber").asText(""),
                data.path("accountName").asText(""), data.path("description").asText(""), data.path("qrCode").asText(""));
        // Tài khoản ảo payOS có thể chứa chữ cái đầu (ví dụ VQR/CAS) nên cho phép chữ và số 1..40 ký tự.
        boolean valid = "VND".equals(data.path("currency").asText(""))
                && transfer.bin().matches("[0-9]{6}") && transfer.accountNumber().matches("[A-Za-z0-9]{1,40}")
                && fits(transfer.accountName(), 200) && fits(transfer.description(), 100)
                && fits(transfer.qrPayload(), 2048);
        return new Created(link, valid ? transfer : null);
    }

    /*
     * Thao tác chính đi qua «value.isBlank», «value.length».
     * Đầu vào gồm «value» (String), «length» (int).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «PayOsClient.readCreated».
     */
    private static boolean fits(String value, int length) {
        return !value.isBlank() && value.length() <= length;
    }

    /*
     * Thao tác chính đi qua «fetch», «request», «readLink».
     * Đầu vào gồm «orderCode» (long).
     * Trả về «Optional<Link>».
     * Điểm gọi trong mã gồm «HostPlanPurchaseService.start», «HostPlanPurchaseService.reconcile», «HostPlanPayOsTests.provider».
     */
    public Optional<Link> lookup(long orderCode) {
        return fetch(request(REQUESTS + "/" + orderCode).GET().build(), true)
                .map(data -> readLink(data, "id", true));
    }

    /*
     * Thao tác chính đi qua «payload.path», «enabled», «data.isObject», «provided.matches», «invalidWebhook».
     * Đầu vào gồm «payload» (JsonNode).
     * Trả về «long».
     * Điểm dừng trong thân hàm gồm «(!enabled() || !data.isObject() || !provided.matches(…)) → dừng bằng ngoại lệ», «(!field.getValue().isValueNode()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «HostPlanPurchaseService.webhook», «HostPlanPayOsTests.provider», «PayOsClientTests.verifiesHmacOverSortedWebhookDataAndRejectsChangedAmounts».
     */
    public long verifyWebhook(JsonNode payload) {
        var data = payload.path("data");
        var provided = payload.path("signature").asText("");
        if (!enabled() || !data.isObject() || !provided.matches("[a-fA-F0-9]{64}")) throw invalidWebhook();
        var values = new TreeMap<String, Object>();
        for (var field : data.properties()) {
            if (!field.getValue().isValueNode()) throw invalidWebhook();
            var value = field.getValue().asText("");
            values.put(field.getKey(), value.equals("null") || value.equals("undefined") ? "" : value);
        }
        if (!MessageDigest.isEqual(HexFormat.of().parseHex(provided),
                HexFormat.of().parseHex(signature(values, checksumKey)))
                || !data.path("orderCode").isIntegralNumber() || !data.path("orderCode").canConvertToLong()) {
            throw invalidWebhook();
        }
        return data.path("orderCode").longValue();
    }

    /*
     * Thao tác chính đi qua «entry.getKey», «entry.getValue», «Collectors.joining», «Mac.getInstance», «mac.init».
     * Đầu vào gồm «fields» (Map<String, ?>), «key» (String).
     * Trả về «String».
     * Có nhánh phát sinh «IllegalStateException».
     * Điểm gọi trong mã gồm «PayOsClient.create», «PayOsClient.verifyWebhook».
     */
    static String signature(Map<String, ?> fields, String key) {
        String input = new TreeMap<>(fields).entrySet().stream()
                .map(entry -> entry.getKey() + "=" + entry.getValue()).collect(Collectors.joining("&"));
        try {
            var mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(key.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return HexFormat.of().formatHex(mac.doFinal(input.getBytes(StandardCharsets.UTF_8)));
        } catch (GeneralSecurityException ex) {
            throw new IllegalStateException("Could not sign the payOS request", ex);
        }
    }

    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «URI.create», «Duration.ofSeconds».
     * Đầu vào gồm «uri» (String).
     * Trả về «HttpRequest.Builder».
     * Điểm gọi trong mã gồm «PayOsClient.create», «PayOsClient.lookup».
     */
    private HttpRequest.Builder request(String uri) {
        return HttpRequest.newBuilder(URI.create(uri)).timeout(Duration.ofSeconds(8))
                .header("x-client-id", clientId).header("x-api-key", apiKey).header("Accept", "application/json");
    }

    /*
     * Thao tác chính đi qua «http.send», «HttpResponse.BodyHandlers.ofByteArray», «result.statusCode», «Optional.empty», «result.body».
     * Đầu vào gồm «request» · yêu cầu (HttpRequest), «allowNotFound» (boolean).
     * Trả về «Optional<JsonNode>».
     * Điểm dừng trong thân hàm gồm «(allowNotFound && result.statusCode() == 404) → trả về sớm», «(result.statusCode() != 200 || result.body().length > 262144) → dừng bằng ngoại lệ», «(allowNotFound && ….equals(code)) → trả về sớm».
     * Điểm gọi trong mã gồm «PayOsClient.create», «PayOsClient.lookup».
     */
    private Optional<JsonNode> fetch(HttpRequest request, boolean allowNotFound) {
        try {
            var result = http.send(request, HttpResponse.BodyHandlers.ofByteArray());
            if (allowNotFound && result.statusCode() == 404) return Optional.empty();
            if (result.statusCode() != 200 || result.body().length > 262_144) throw unavailable();
            var payload = json.readTree(result.body());
            var code = payload.path("code").asText("");
            if (allowNotFound && "101".equals(code)) return Optional.empty();
            var data = payload.path("data");
            if (!"00".equals(code) || !data.isObject()) throw unavailable();
            return Optional.of(data);
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw unavailable();
        } catch (IOException | JacksonException ex) {
            throw unavailable();
        }
    }

    /*
     * Thao tác chính đi qua «data.path», «id.matches», «status.isBlank», «integer», «unavailable».
     * Đầu vào gồm «data» (JsonNode), «idField» (String), «withAmounts» (boolean).
     * Trả về «Link».
     * Điểm gọi trong mã gồm «PayOsClient.readCreated», «PayOsClient.lookup».
     */
    private static Link readLink(JsonNode data, String idField, boolean withAmounts) {
        String id = data.path(idField).asText("");
        var code = data.path("orderCode");
        var amount = data.path("amount");
        var paid = data.path("amountPaid");
        var remaining = data.path("amountRemaining");
        String status = data.path("status").asText("");
        if (!id.matches("[a-zA-Z0-9_-]{1,80}") || status.isBlank() || !integer(code) || !integer(amount)
                || withAmounts && (!integer(paid) || !integer(remaining))) {
            throw unavailable();
        }
        return new Link(code.longValue(), id, amount.longValue(),
                withAmounts ? paid.longValue() : 0, withAmounts ? remaining.longValue() : amount.longValue(), status);
    }

    /*
     * Thao tác chính đi qua «node.isIntegralNumber», «node.canConvertToLong», «node.longValue».
     * Đầu vào gồm «node» (JsonNode).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «PayOsClient.readLink».
     */
    private static boolean integer(JsonNode node) {
        return node.isIntegralNumber() && node.canConvertToLong() && node.longValue() >= 0;
    }

    /*
     * Thao tác chính đi qua «URI.create», «uri.getHost», «uri.getRawUserInfo», «uri.getQuery», «uri.getFragment».
     * Đầu vào gồm «value» (String).
     * Trả về «String».
     * Có nhánh phát sinh «IllegalArgumentException».
     * Điểm gọi trong mã gồm «PayOsClient.PayOsClient».
     */
    private static String webOrigin(String value) {
        URI uri = URI.create(value);
        String host = uri.getHost();
        boolean loopback = "localhost".equalsIgnoreCase(host) || "127.0.0.1".equals(host);
        if (host == null || uri.getRawUserInfo() != null || uri.getQuery() != null || uri.getFragment() != null
                || (!uri.getPath().isEmpty() && !uri.getPath().equals("/"))
                || !("https".equalsIgnoreCase(uri.getScheme()) || loopback && "http".equalsIgnoreCase(uri.getScheme()))) {
            throw new IllegalArgumentException("PAYOS_RETURN_BASE_URL must be an HTTPS origin or a local HTTP origin");
        }
        return uri.getScheme() + "://" + uri.getRawAuthority();
    }

    /*
     * Xử lý «invalidWebhook» trong phạm vi webhook.
     * Trả về «AppException».
     * Điểm gọi trong mã gồm «PayOsClient.verifyWebhook».
     */
    private static AppException invalidWebhook() {
        return new AppException("Webhook payOS không hợp lệ.", HttpStatus.BAD_REQUEST);
    }

    /*
     * Xử lý «unavailable» trong phạm vi «PayOsClient».
     * Trả về «AppException».
     * Điểm gọi trong mã gồm «PayOsClient.fetch», «PayOsClient.readLink».
     */
    private static AppException unavailable() {
        return new AppException("Chưa thể xác minh với payOS. Vui lòng thử lại sau.", HttpStatus.BAD_GATEWAY);
    }
}
