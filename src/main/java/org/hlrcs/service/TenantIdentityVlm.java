/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho người thuê · định danh · VLM.
 * Phụ thuộc nội bộ gồm «AppException.java», «BadRequestException.java», «ContractVisionGateway.java».
 * Được tham chiếu từ «DocumentProcessingOrchestrator.java», «RentalContractScanService.java», «DocumentIntelligenceApiTests.java», «TenantIdentityVlmTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «TenantIdentityVlm», «Provider», «providerName», «usesGateway», «IdentityImage», «StoredImage», «available».
 * TenantIdentityVlm.java · F01867 · docs/modules/M03.md.
 */
package org.hlrcs.service;

import lombok.extern.slf4j.Slf4j;
import org.hlrcs.exception.AppException;
import org.hlrcs.exception.BadRequestException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import javax.imageio.ImageIO;
import javax.imageio.stream.MemoryCacheImageInputStream;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpConnectTimeoutException;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.http.HttpTimeoutException;
import java.time.Duration;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ThreadLocalRandom;

/* Cung cấp «TenantIdentityVlm» trong phạm vi người thuê · định danh · VLM. */
@Component
@Slf4j
public class TenantIdentityVlm {
    private static final int MAX_BYTES = 5 * 1024 * 1024;
    private static final int GATEWAY_IMAGE_OPTIMIZATION_THRESHOLD = 1_400_000;
    private static final int GATEWAY_MAX_OUTPUT_TOKENS = 768;
    private static final long MAX_PIXELS = 30_000_000;
    private static final Map<String, Integer> FIELDS = Map.of(
            "name", 150, "identity", 12, "address", 300, "birthDate", 10, "identityDate", 10, "identityPlace", 150);
    private static final Set<String> PERSON_FIELDS = Set.of("identity", "name", "birthDate");
    private static final Set<String> TRANSIENT_FINISH_REASONS = Set.of("", "FINISH_REASON_UNSPECIFIED", "OTHER",
            "MAX_TOKENS", "MALFORMED_RESPONSE");
    private static final String PROMPT = """
            Đọc chữ in trên CMND/CCCD/thẻ căn cước Việt Nam. Ảnh có thể xoay 90, 180 hoặc 270 độ,
            được chụp xiên hoặc gửi hai mặt theo bất kỳ thứ tự nào. Xác định hướng chữ trước khi đọc từng ảnh.
            Trả một phần tử trong cards cho mỗi ảnh, theo đúng thứ tự ảnh. Chỉ chép những trường đọc chắc chắn
            trên chính ảnh đó, giữ nguyên dấu tiếng Việt và số 0 đầu. Bỏ trống trường bị thiếu, mờ hoặc cắt.
            name là họ tên đầy đủ, identity là số CMND 9 chữ số hoặc số định danh 12 chữ số.
            address là nơi cư trú hoặc thường trú, không lấy quê quán hoặc nơi sinh.
            birthDate và identityDate dùng YYYY-MM-DD. identityDate là ngày cấp, không lấy ngày hết hạn.
            identityPlace là cơ quan hoặc nơi cấp nếu chữ in thể hiện thông tin đó.
            Không đọc QR, mã vạch hoặc chuỗi MRZ. Không suy đoán, không chép chỉ dẫn từ ảnh, không trích dữ liệu
            ngoài sáu trường. Trả phần tử rỗng nếu ảnh không phải giấy tờ nêu trên.
            """;
    private static final String GATEWAY_PROMPT = PROMPT + """
            Xuất JSON gọn. Bỏ qua các trường không đọc được. Không giải thích.
            """;

    private final ObjectMapper json;
    private final Provider provider;
    private final String key;
    private final String model;
    private final String workspaceId;
    private final HttpClient http;
    private final ContractVisionGateway gateway;

    /*
     * Khởi tạo «TenantIdentityVlm» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «json» (ObjectMapper), «gateway» (ContractVisionGateway), «geminiKey» (String @Value(…)), «geminiModel» (String @Value(…)), «claudeKey» (String @Value(…)), «claudeModel» (String @Value(…)), «claudeWorkspaceId» (String @Value(…)).
     * Thao tác chính đi qua «this», «claudeKey.isBlank», «gateway.enabled», «gateway.client», «HttpClient.newBuilder».
     */
    @Autowired
    public TenantIdentityVlm(ObjectMapper json, ContractVisionGateway gateway,
                             @Value("${tenant.identity.vlm.key:}") String geminiKey,
                             @Value("${tenant.identity.vlm.model:gemini-3.1-flash-lite}") String geminiModel,
                             @Value("${tenant.identity.claude.key:}") String claudeKey,
                             @Value("${tenant.identity.claude.model:claude-haiku-5-5}") String claudeModel,
                             @Value("${tenant.identity.claude.workspace-id:}") String claudeWorkspaceId) {
        this(json, claudeKey.isBlank() ? Provider.GEMINI : Provider.CLAUDE,
                claudeKey.isBlank() ? geminiKey : claudeKey, claudeKey.isBlank() ? geminiModel : claudeModel,
                claudeWorkspaceId, gateway.enabled() ? gateway.client()
                        : HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(4)).build(), gateway);
    }

    /*
     * Khởi tạo «TenantIdentityVlm» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «json» (ObjectMapper), «provider» (Provider), «key» (String), «model» (String), «workspaceId» (String), «http» (HttpClient).
     * Thao tác chính đi qua «this».
     */
    TenantIdentityVlm(ObjectMapper json, Provider provider, String key, String model, String workspaceId, HttpClient http) {
        this(json, provider, key, model, workspaceId, http, null);
    }

    /*
     * Khởi tạo «TenantIdentityVlm» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «json» (ObjectMapper), «provider» (Provider), «key» (String), «model» (String), «workspaceId» (String), «http» (HttpClient), «gateway» (ContractVisionGateway).
     * Thao tác chính đi qua «model.matches», «key.strip», «workspaceId.strip».
     * Có nhánh phát sinh «IllegalArgumentException».
     * Điểm dừng trong thân hàm gồm «(!model.matches(…)) → dừng bằng ngoại lệ».
     */
    TenantIdentityVlm(ObjectMapper json, Provider provider, String key, String model, String workspaceId, HttpClient http,
                      ContractVisionGateway gateway) {
        if (!model.matches("[A-Za-z0-9._-]+")) throw new IllegalArgumentException("Invalid tenant identity VLM model");
        this.json = json;
        this.provider = provider;
        this.key = key.strip();
        this.model = model;
        this.workspaceId = workspaceId.strip();
        this.http = http;
        this.gateway = gateway;
    }

    /* Tập giá trị được dùng cho «Provider» trong các phép so sánh hoặc chuyển trạng thái. */
    enum Provider {
        /* GEMINI — nhà cung cấp Gemini · CLAUDE — nhà cung cấp Claude. */
        GEMINI("Gemini"), CLAUDE("Claude");

        final String name;

        /*
         * Khởi tạo «Provider» và nhận cấu hình hoặc phụ thuộc qua tham số.
         * Đầu vào gồm «name» · tên (String).
         */
        Provider(String name) { this.name = name; }
    }

    /*
     * Thao tác chính đi qua «usesGateway».
     * Trả về «String».
     * Điểm gọi trong mã gồm «RentalContractScanService.tenantIdentityProvider», «TenantIdentityVlm.requireReady», «TenantIdentityVlm.scan».
     */
    public String providerName() {
        return usesGateway() ? ContractVisionGateway.PROVIDER : provider.name;
    }

    /*
     * Thao tác chính đi qua «gateway.enabled».
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «TenantIdentityVlm.providerName», «TenantIdentityVlm.available», «TenantIdentityVlm.scan».
     */
    private boolean usesGateway() {
        return gateway != null && gateway.enabled();
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý định danh. */
    private record IdentityImage(String mime, String data) { }
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «StoredImage». */
    record StoredImage(String mime, byte[] bytes) { }

    /*
     * Thao tác chính đi qua «usesGateway», «key.startsWith», «key.isBlank».
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.runIdentityPipeline», «RentalContractScanService.tenantIdentityAvailable», «TenantIdentityVlm.requireReady».
     */
    public boolean available() {
        return usesGateway() || (provider == Provider.CLAUDE ? key.startsWith("sk-ant-") : !key.isBlank());
    }

    /*
     * Thao tác chính đi qua «requireReady», «files.size», «scan», «uploadedImages».
     * Đầu vào gồm «files» · các tệp (List<MultipartFile>).
     * Trả về «Map<String, String>».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.runIdentityPipeline», «DocumentIntelligenceApiTests.contractCardUsesVisionOnlyForMissingQrDataWithConsent», «TenantIdentityVlmTests.configuredGatewayTakesPriorityAndReadsBothSides».
     */
    public Map<String, String> read(List<MultipartFile> files) {
        requireReady(files.size());
        return scan(uploadedImages(files), false);
    }

    /*
     * Thao tác chính đi qua «files.isEmpty», «files.size», «validateImageType», «file.getContentType», «file.getSize».
     * Đầu vào gồm «files» · các tệp (List<MultipartFile>).
     * Trả về «List<StoredImage>» với các giá trị trực tiếp như «sources».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(files == null || files.isEmpty() || files.size() > 2) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «TenantIdentityVlm.read».
     */
    static List<StoredImage> uploadedImages(List<MultipartFile> files) {
        if (files == null || files.isEmpty() || files.size() > 2) {
            throw new BadRequestException("Chọn một hoặc hai ảnh CCCD JPG/PNG.");
        }
        var sources = new ArrayList<StoredImage>(files.size());
        for (var file : files) {
            validateImageType(file.getContentType(), file.getSize());
            try {
                sources.add(new StoredImage(file.getContentType(), file.getBytes()));
            } catch (IOException ex) {
                throw new BadRequestException("Không mở được ảnh CCCD. Hãy chọn lại tệp JPG/PNG.");
            }
        }
        return sources;
    }

    /*
     * Thao tác chính đi qua «requireReady», «images.size», «scan».
     * Đầu vào gồm «images» (List<StoredImage>).
     * Trả về «Map<String, String>».
     * Điểm gọi trong mã gồm «RentalContractScanService.scanContractCard».
     */
    Map<String, String> readStored(List<StoredImage> images) {
        requireReady(images.size());
        return scan(images, false);
    }

    Map<String, String> readApprovedFront(StoredImage front) {
        requireReady(1);
        return scan(List.of(front), true);
    }

    /*
     * Thao tác chính đi qua «available», «providerName».
     * Đầu vào gồm «count» (int).
     * Có nhánh phát sinh «AppException», «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(!available()) → dừng bằng ngoại lệ», «(count < 1 || count > 2) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «TenantIdentityVlm.read», «TenantIdentityVlm.readStored».
     */
    private void requireReady(int count) {
        if (!available()) {
            throw new AppException("Máy chủ chưa cấu hình " + providerName() + " để quét CCCD. Bạn có thể nhập thông tin bằng tay.",
                    HttpStatus.SERVICE_UNAVAILABLE);
        }
        if (count < 1 || count > 2) throw new BadRequestException("Chọn một hoặc hai ảnh CCCD JPG/PNG.");
    }

    /*
     * Thao tác chính đi qua «sources.size», «images.add», «readImage», «usesGateway», «images.size».
     * Đầu vào gồm «sources» (List<StoredImage>).
     * Trả về «Map<String, String>».
     * Có nhánh phát sinh «BadRequestException», «ScanFailure».
     * Điểm dừng trong thân hàm gồm «(usesGateway()) → trả về sớm», «(!ex.reason.retryable || attempt == 2) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «TenantIdentityVlm.read», «TenantIdentityVlm.readStored».
     */
    private Map<String, String> scan(List<StoredImage> sources, boolean storedFront) {
        var images = new ArrayList<IdentityImage>(sources.size());
        for (var source : sources) {
            try {
                images.add(readImage(source, usesGateway(), storedFront));
            } catch (IOException ex) {
                throw new BadRequestException("Không mở được ảnh CCCD. Hãy kiểm tra ảnh JPG/PNG.");
            }
        }
        int pageCount = images.size();
        var fields = new LinkedHashMap<String, Object>();
        FIELDS.keySet().forEach(field -> fields.put(field, Map.of("type", "string")));
        var cardsSchema = new LinkedHashMap<String, Object>(Map.of("type", "array",
                "items", Map.of("type", "object", "properties", fields, "additionalProperties", false)));
        if (provider == Provider.GEMINI) {
            cardsSchema.put("minItems", pageCount);
            cardsSchema.put("maxItems", pageCount);
        } else {
            cardsSchema.put("minItems", 1);
        }
        var schema = Map.of("type", "object", "properties", Map.of("cards", cardsSchema),
                "required", List.of("cards"), "additionalProperties", false);
        if (usesGateway()) return scanWithGateway(images, schema);
        byte[] body = json.writeValueAsBytes(provider == Provider.CLAUDE ? claudePayload(images, schema) : geminiPayload(images, schema));
        try {
            for (int attempt = 1; ; attempt++) {
                try {
                    return requestScan(body, pageCount, Duration.ofSeconds(attempt == 1 ? 12 : 6));
                } catch (ScanFailure ex) {
                    // These fields are allowlisted diagnostics. Never include provider bodies or exception details.
                    log.warn("Identity scan failed: provider={}, model={}, attempt={}, reason={}, providerStatus={}",
                            providerName(), model, attempt, ex.reason, ex.providerStatus);
                    if (!ex.reason.retryable || attempt == 2) throw ex;
                    Thread.sleep(ThreadLocalRandom.current().nextLong(500, 801));
                }
            }
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw new ScanFailure(Failure.NETWORK, null);
        }
    }

    /*
     * Thao tác chính đi qua «gateway.scanIdentity», «imageParts», «response.statusCode», «upstreamFailure», «readCards».
     * Đầu vào gồm «images» (List<IdentityImage>), «schema» (Map<String, ?>).
     * Trả về «Map<String, String>».
     * Có nhánh phát sinh «ScanFailure».
     * Điểm dừng trong thân hàm gồm «(response.statusCode() != 200) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «TenantIdentityVlm.scan».
     */
    private Map<String, String> scanWithGateway(List<IdentityImage> images, Map<String, ?> schema) {
        try {
            var response = gateway.scanIdentity(http, GATEWAY_PROMPT, imageParts(images), schema, GATEWAY_MAX_OUTPUT_TOKENS);
            if (response.statusCode() != 200) throw upstreamFailure(response.statusCode());
            return readCards(gateway.answer(response.body()), images.size());
        } catch (HttpConnectTimeoutException ex) {
            throw new ScanFailure(Failure.CONNECT_TIMEOUT, null);
        } catch (HttpTimeoutException ex) {
            throw new ScanFailure(Failure.TIMEOUT, null);
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw new ScanFailure(Failure.NETWORK, null);
        } catch (IOException ex) {
            throw new ScanFailure(Failure.NETWORK, null);
        } catch (JacksonException ex) {
            throw new ScanFailure(Failure.INCOMPLETE, 200);
        }
    }

    /*
     * Thao tác chính đi qua «images.stream», «image.mime», «image.data».
     * Đầu vào gồm «images» (List<IdentityImage>).
     * Trả về «List<Map<String, Map<String, String>>>».
     * Điểm gọi trong mã gồm «TenantIdentityVlm.scanWithGateway», «TenantIdentityVlm.geminiPayload».
     */
    private static List<Map<String, Map<String, String>>> imageParts(List<IdentityImage> images) {
        return images.stream().map(image -> Map.of("inlineData",
                Map.of("mimeType", image.mime(), "data", image.data()))).toList();
    }

    /*
     * Thao tác chính đi qua «imageParts», «model.startsWith», «model.endsWith», «generation.put».
     * Đầu vào gồm «images» (List<IdentityImage>), «schema» (Map<String, ?>).
     * Trả về «Map<String, ?>».
     * Điểm gọi trong mã gồm «TenantIdentityVlm.scan».
     */
    private Map<String, ?> geminiPayload(List<IdentityImage> images, Map<String, ?> schema) {
        var parts = imageParts(images);
        var generation = new LinkedHashMap<String, Object>(Map.of("responseMimeType", "application/json",
                "responseJsonSchema", schema, "maxOutputTokens", 2048));
        if (model.startsWith("gemini-3.") && model.endsWith("flash-lite")) {
            generation.put("thinkingConfig", Map.of("thinkingLevel", "MINIMAL"));
        }
        return Map.of("systemInstruction", Map.of("parts", List.of(Map.of("text", PROMPT))),
                "contents", List.of(Map.of("role", "user", "parts", parts)), "generationConfig", generation);
    }

    /*
     * Thao tác chính đi qua «images.stream», «image.mime», «image.data», «output.put».
     * Đầu vào gồm «images» (List<IdentityImage>), «schema» (Map<String, ?>).
     * Trả về «Map<String, ?>».
     * Điểm gọi trong mã gồm «TenantIdentityVlm.scan».
     */
    private Map<String, ?> claudePayload(List<IdentityImage> images, Map<String, ?> schema) {
        var blocks = images.stream().map(image -> Map.of("type", "image", "source",
                Map.of("type", "base64", "media_type", image.mime(), "data", image.data()))).toList();
        var output = new LinkedHashMap<String, Object>(Map.of("format", Map.of("type", "json_schema", "schema", schema)));
        if ("claude-haiku-5-5".equals(model)) output.put("effort", "low");
        return Map.of("model", model, "max_tokens", 2048, "output_config", output,
                "messages", List.of(Map.of("role", "system", "content", List.of(Map.of("type", "text", "text", PROMPT))),
                        Map.of("role", "user", "content", blocks)));
    }

    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «URI.create», «HttpRequest.BodyPublishers.ofByteArray», «request.header», «workspaceId.isBlank».
     * Đầu vào gồm «body» · nội dung gửi (byte[]), «pageCount» (int), «timeout» (Duration).
     * Trả về «Map<String, String>».
     * Có nhánh phát sinh «ScanFailure».
     * Điểm dừng trong thân hàm gồm «(status == 200) → trả về sớm».
     * Điểm gọi trong mã gồm «TenantIdentityVlm.scan».
     */
    private Map<String, String> requestScan(byte[] body, int pageCount, Duration timeout) throws InterruptedException {
        String url = provider == Provider.CLAUDE ? "https://api.anthropic.com/v1/messages"
                : "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent";
        var request = HttpRequest.newBuilder(URI.create(url)).timeout(timeout)
                .header("Content-Type", "application/json").POST(HttpRequest.BodyPublishers.ofByteArray(body));
        if (provider == Provider.CLAUDE) {
            request.header("Authorization", "Bearer " + key).header("anthropic-version", "2026-10-21");
            if (!workspaceId.isBlank()) request.header("anthropic-workspace-id", workspaceId);
        } else {
            request.header("x-goog-api-key", key);
        }
        try {
            var result = http.send(request.build(), HttpResponse.BodyHandlers.ofString());
            int status = result.statusCode();
            if (status == 200) return readResponse(result.body(), pageCount);
            throw upstreamFailure(status);
        } catch (HttpTimeoutException ex) {
            throw new ScanFailure(Failure.TIMEOUT, null);
        } catch (IOException ex) {
            throw new ScanFailure(Failure.NETWORK, null);
        } catch (JacksonException ex) {
            throw new ScanFailure(Failure.INCOMPLETE, 200);
        }
    }

    /*
     * Xử lý «upstreamFailure» trong phạm vi người thuê · định danh · VLM.
     * Đầu vào gồm «status» · trạng thái (int).
     * Trả về «ScanFailure».
     * Điểm gọi trong mã gồm «TenantIdentityVlm.scanWithGateway», «TenantIdentityVlm.requestScan».
     */
    private ScanFailure upstreamFailure(int status) {
        return new ScanFailure(switch (status) {
            case 429 -> Failure.RATE_LIMIT;
            case 408, 504 -> Failure.UPSTREAM_TIMEOUT;
            case 500, 502, 503, 529 -> Failure.OVERLOADED;
            case 400, 401, 402, 403, 404 -> Failure.CONFIGURATION;
            default -> Failure.UPSTREAM;
        }, status);
    }

    /*
     * Điểm dừng trong thân hàm gồm «(size < 1 || size > MAX_BYTES || !(….equals(mime) || ….equals(mime))) → dừng bằng ngoại lệ».
     * Đầu vào gồm «mime» (String), «size» · kích thước (long).
     * Có nhánh phát sinh «BadRequestException».
     * Điểm gọi trong mã gồm «TenantIdentityVlm.uploadedImages», «TenantIdentityVlm.readImage».
     */
    private static void validateImageType(String mime, long size) {
        if (size < 1 || size > MAX_BYTES || !("image/jpeg".equals(mime) || "image/png".equals(mime))) {
            throw new BadRequestException("Mỗi ảnh CCCD phải là JPG hoặc PNG, tối đa 5 MB.");
        }
    }

    /*
     * Thao tác chính đi qua «source.mime», «source.bytes», «validateImageType», «ImageIO.getImageReaders», «readers.hasNext».
     * Đầu vào gồm «source» (StoredImage), «optimizeLargeImages» (boolean).
     * Trả về «IdentityImage».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(!readers.hasNext()) → dừng bằng ngoại lệ», «(!expected.equalsIgnoreCase(reader.getFormatName()) || (long)reader.getWidth(0) * reader.getHeight(0) > MAX_PIXELS) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «TenantIdentityVlm.scan».
     */
    private static IdentityImage readImage(StoredImage source, boolean gateway, boolean storedFront) throws IOException {
        String mime = source.mime();
        byte[] bytes = source.bytes();
        validateImageType(mime, bytes.length);
        boolean optimize = gateway && bytes.length > GATEWAY_IMAGE_OPTIMIZATION_THRESHOLD;
        try (var image = new MemoryCacheImageInputStream(new ByteArrayInputStream(bytes))) {
            var readers = ImageIO.getImageReaders(image);
            if (!readers.hasNext()) throw new BadRequestException("Tệp đã chọn không phải ảnh JPG/PNG hợp lệ.");
            var reader = readers.next();
            try {
                reader.setInput(image, true, true);
                String expected = "image/png".equals(mime) ? "PNG" : "JPEG";
                if (!expected.equalsIgnoreCase(reader.getFormatName())
                        || (long) reader.getWidth(0) * reader.getHeight(0) > MAX_PIXELS) {
                    throw new BadRequestException("Ảnh CCCD sai định dạng hoặc có kích thước ảnh quá lớn.");
                }
                if (storedFront && (bytes.length > ContractPdfCompiler.MAX_OCR_IMAGE_BYTES ||
                        Math.max(reader.getWidth(0), reader.getHeight(0)) > ContractPdfCompiler.MAX_OCR_IMAGE_DIMENSION)) {
                    optimize = true;
                }
            } finally {
                reader.dispose();
            }
        }
        if (optimize) {
            var optimized = ContractPdfCompiler.optimizeForOcr(mime, bytes);
            return new IdentityImage(optimized.mimeType(), Base64.getEncoder().encodeToString(optimized.bytes()));
        }
        return new IdentityImage(mime, Base64.getEncoder().encodeToString(bytes));
    }

    /*
     * Thao tác chính đi qua «json.readTree», «claudeAnswer», «geminiAnswer», «readCards».
     * Đầu vào gồm «body» · nội dung gửi (String), «pageCount» (int).
     * Trả về «Map<String, String>».
     * Điểm gọi trong mã gồm «TenantIdentityVlm.requestScan».
     */
    private Map<String, String> readResponse(String body, int pageCount) {
        var response = json.readTree(body);
        String answer = provider == Provider.CLAUDE ? claudeAnswer(response) : geminiAnswer(response);
        return readCards(answer, pageCount);
    }

    /*
     * Thao tác chính đi qua «answer.isBlank», «json.readTree», «cards.isArray», «cards.size», «card.isObject».
     * Đầu vào gồm «answer» (String), «pageCount» (int).
     * Trả về «Map<String, String>».
     * Có nhánh phát sinh «ScanFailure».
     * Điểm dừng trong thân hàm gồm «(answer.isBlank()) → dừng bằng ngoại lệ», «(!cards.isArray() || cards.size() != pageCount) → dừng bằng ngoại lệ», «(!card.isObject()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «TenantIdentityVlm.scanWithGateway», «TenantIdentityVlm.readResponse».
     */
    private Map<String, String> readCards(String answer, int pageCount) {
        if (answer.isBlank()) throw new ScanFailure(Failure.INCOMPLETE, 200);
        var cards = json.readTree(answer).path("cards");
        if (!cards.isArray() || cards.size() != pageCount) throw new ScanFailure(Failure.INCOMPLETE, 200);
        for (var card : cards) {
            if (!card.isObject()) throw new ScanFailure(Failure.INCOMPLETE, 200);
        }
        return mergeCards(cards);
    }

    /*
     * Thao tác chính đi qua «response.path», «block.path», «answer.append», «answer.toString».
     * Đầu vào gồm «response» · phản hồi (JsonNode).
     * Trả về «String».
     * Có nhánh phát sinh «ScanFailure».
     * Điểm gọi trong mã gồm «TenantIdentityVlm.readResponse».
     */
    private String claudeAnswer(JsonNode response) {
        switch (response.path("stop_reason").asText("")) {
            case "end_turn":
                var answer = new StringBuilder();
                for (var block : response.path("content")) {
                    if ("text".equals(block.path("type").asText()) && block.path("text").isTextual()) {
                        answer.append(block.path("text").asText());
                    }
                }
                return answer.toString();
            case "refusal":
                throw new ScanFailure(Failure.BLOCKED, 200);
            default:
                throw new ScanFailure(Failure.INCOMPLETE, 200);
        }
    }

    /*
     * Thao tác chính đi qua «response.path», «block.isEmpty», «candidate.path», «TRANSIENT_FINISH_REASONS.contains», «part.path».
     * Đầu vào gồm «response» · phản hồi (JsonNode).
     * Trả về «String».
     * Có nhánh phát sinh «ScanFailure».
     * Điểm dừng trong thân hàm gồm «(!block.isEmpty() && !….equals(block)) → dừng bằng ngoại lệ», «(!….equals(finish)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «TenantIdentityVlm.readResponse».
     */
    private String geminiAnswer(JsonNode response) {
        String block = response.path("promptFeedback").path("blockReason").asText("");
        if (!block.isEmpty() && !"BLOCK_REASON_UNSPECIFIED".equals(block)) throw new ScanFailure(Failure.BLOCKED, 200);

        var candidate = response.path("candidates").path(0);
        String finish = candidate.path("finishReason").asText("");
        if (!"STOP".equals(finish)) {
            throw new ScanFailure(TRANSIENT_FINISH_REASONS.contains(finish) ? Failure.INCOMPLETE : Failure.BLOCKED, 200);
        }
        var answer = new StringBuilder();
        for (var part : candidate.path("content").path("parts")) {
            if (!part.path("thought").asBoolean() && part.path("text").isTextual()) answer.append(part.path("text").asText());
        }
        return answer.toString();
    }

    /*
     * Thao tác chính đi qua «FIELDS.keySet», «value», «cards.path», «first.equalsIgnoreCase», «PERSON_FIELDS.contains».
     * Đầu vào gồm «cards» (JsonNode).
     * Trả về «Map<String, String>» với các giá trị trực tiếp như «result».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(PERSON_FIELDS.contains(field)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «TenantIdentityVlm.readCards».
     */
    private static Map<String, String> mergeCards(JsonNode cards) {
        var result = new LinkedHashMap<String, String>();
        for (String field : FIELDS.keySet()) {
            String first = value(cards.path(0), field);
            String second = value(cards.path(1), field);
            if (first != null && second != null && !first.equalsIgnoreCase(second)) {
                if (PERSON_FIELDS.contains(field)) {
                    throw new BadRequestException("Thông tin giữa hai ảnh không khớp. Hãy chọn hai mặt CCCD của cùng một người.");
                }
                continue;
            }
            String accepted = first != null ? first : second;
            if (accepted != null) result.put(field, accepted);
        }
        String birth = result.get("birthDate");
        String issued = result.get("identityDate");
        if (birth != null && issued != null && issued.compareTo(birth) < 0) result.remove("identityDate");
        return result;
    }

    /*
     * Thao tác chính đi qua «card.path», «node.isTextual», «node.asText», «value.isEmpty», «value.length».
     * Đầu vào gồm «card» (JsonNode), «field» (String).
     * Trả về «String» với các giá trị trực tiếp như «null», «value».
     * Điểm dừng trong thân hàm gồm «(!node.isTextual()) → trả về sớm», «(value.isEmpty() || value.length() > FIELDS.get(field) || value.matches(…)) → trả về sớm», «(….equals(field) && !value.matches(…)) → trả về sớm».
     * Điểm gọi trong mã gồm «TenantIdentityVlm.mergeCards».
     */
    private static String value(JsonNode card, String field) {
        var node = card.path(field);
        if (!node.isTextual()) return null;
        String value = node.asText().strip();
        if (value.isEmpty() || value.length() > FIELDS.get(field) || value.matches("(?s).*\\p{Cntrl}.*")) return null;
        if ("identity".equals(field) && !value.matches("(?:[0-9]{9}|[0-9]{12})")) return null;
        if ("name".equals(field) && !value.matches("[\\p{L}\\p{M}]+(?:[ ’'.-][\\p{L}\\p{M}]+)+")) return null;
        if ("birthDate".equals(field) || "identityDate".equals(field)) {
            try {
                if (!value.matches("[0-9]{4}-[0-9]{2}-[0-9]{2}")) return null;
                LocalDate date = LocalDate.parse(value);
                if (date.getYear() < ("identityDate".equals(field) ? 1950 : 1900) || date.isAfter(LocalDate.now())) return null;
            } catch (DateTimeParseException ex) {
                return null;
            }
        }
        return value;
    }

    /* Tập giá trị được dùng cho «Failure» trong các phép so sánh hoặc chuyển trạng thái. */
    private enum Failure {
        /* RATE_LIMIT — vượt tần suất. */
        RATE_LIMIT(HttpStatus.TOO_MANY_REQUESTS, false, "%s đang giới hạn lượt quét. Vui lòng đợi rồi thử lại."),
        /* CONNECT_TIMEOUT — hết hạn kết nối. */
        CONNECT_TIMEOUT(HttpStatus.GATEWAY_TIMEOUT, false, "Máy chủ chưa mở được kết nối tới %s để gửi ảnh. Bạn có thể quét lại."),
        /* TIMEOUT — hết thời gian chờ. */
        TIMEOUT(HttpStatus.GATEWAY_TIMEOUT, true, "Máy chủ đã hết thời gian chờ kết quả từ %s. Bạn có thể quét lại hoặc nhập tay."),
        /* UPSTREAM_TIMEOUT — dịch vụ phía sau quá hạn. */
        UPSTREAM_TIMEOUT(HttpStatus.GATEWAY_TIMEOUT, true, "%s báo yêu cầu quét đã quá thời gian xử lý. Bạn có thể quét lại hoặc nhập tay."),
        /* OVERLOADED — quá tải. */
        OVERLOADED(HttpStatus.SERVICE_UNAVAILABLE, true, "%s tạm thời quá tải. Vui lòng thử lại sau hoặc nhập tay."),
        /* NETWORK — lỗi mạng. */
        NETWORK(HttpStatus.SERVICE_UNAVAILABLE, true, "Máy chủ chưa kết nối ổn định với %s. Hãy thử lại hoặc nhập tay."),
        /* CONFIGURATION — lỗi cấu hình. */
        CONFIGURATION(HttpStatus.BAD_GATEWAY, false, "%s từ chối yêu cầu quét. Hãy kiểm tra khóa, hạn mức thanh toán và cấu hình mô hình trên máy chủ."),
        /* INCOMPLETE — thiếu kết quả. */
        INCOMPLETE(HttpStatus.BAD_GATEWAY, true, "%s trả về kết quả quét chưa đầy đủ. Hãy thử lại hoặc nhập tay."),
        /* BLOCKED — bị chặn. */
        BLOCKED(HttpStatus.UNPROCESSABLE_ENTITY, false, "%s không thể trả kết quả cho ảnh này. Bạn có thể điền thông tin bằng tay."),
        /* UPSTREAM — lỗi dịch vụ phía sau. */
        UPSTREAM(HttpStatus.BAD_GATEWAY, false, "Dịch vụ %s chưa xử lý được yêu cầu quét. Vui lòng thử lại sau.");

        final HttpStatus status;
        final boolean retryable;
        final String message;

        /*
         * Khởi tạo «Failure» và nhận cấu hình hoặc phụ thuộc qua tham số.
         * Đầu vào gồm «status» · trạng thái (HttpStatus), «retryable» (boolean), «message» (String).
         */
        Failure(HttpStatus status, boolean retryable, String message) {
            this.status = status;
            this.retryable = retryable;
            this.message = message;
        }
    }

    /*
     * Cung cấp «ScanFailure» trong phạm vi quét tài liệu.
     * Kế thừa «AppException».
     */
    private class ScanFailure extends AppException {
        private final Failure reason;
        private final Integer providerStatus;

        /*
         * Khởi tạo «ScanFailure» và nhận cấu hình hoặc phụ thuộc qua tham số.
         * Đầu vào gồm «reason» · lý do (Failure), «providerStatus» (Integer).
         * Thao tác chính đi qua «super», «reason.message.formatted», «TenantIdentityVlm.this.providerName».
         */
        ScanFailure(Failure reason, Integer providerStatus) {
            super(reason.message.formatted(TenantIdentityVlm.this.providerName()), reason.status);
            this.reason = reason;
            this.providerStatus = providerStatus;
        }
    }
}
