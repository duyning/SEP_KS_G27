/*
 * Module Hợp đồng, thuê phòng và định danh · Kiểm thử.
 * Bao phủ các hành vi của tài liệu qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «DocumentAiServiceClient.java», «DocxContractReader.java», «UserRole.java», «UserStatus.java», «JwtTokenProvider.java», «PhoneOtpProvider.java», «TenantIdentityVlm.java».
 * Điểm đọc đầu tiên gồm «DocumentIntelligenceApiTests», «baseUrl», «createUser», «HostFixture», «createHostFixture», «identityCardScanDecodesRotatedQrVerifiesFieldsAndEnforcesOwnerIsolation», «contractCardUsesVisionOnlyForMissingQrDataWithConsent».
 * DocumentIntelligenceApiTests.java · F01943 · docs/modules/M03.md. Bảng liên quan gồm users, properties, room_types, rooms.
 */
package org.hlrcs.document;

import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFTable;
import org.hlrcs.document.extraction.DocxContractReader;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.UserRole;
import org.hlrcs.entity.enums.UserStatus;
import org.hlrcs.repository.*;
import org.hlrcs.security.JwtTokenProvider;
import org.hlrcs.service.PhoneOtpProvider;
import org.hlrcs.service.TenantIdentityVlm;
import org.hlrcs.document.client.DocumentAiServiceClient;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.env.Environment;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.*;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

/* Kiểm thử các trường hợp của tài liệu. */
@SpringBootTest(
        webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties = {
                "document.ai.hybrid.enabled=false",
                "document.storage.local-root=./target/test-private-documents",
                "app.maps.vietmap.enabled=false",
                "rental.contract.scan.key=",
                "tenant.identity.vlm.key=",
                "tenant.identity.claude.key=",
                "xai.grok.api-key="
        }
)
@ActiveProfiles("test")
@TestPropertySource("classpath:application-test.properties")
class DocumentIntelligenceApiTests {

    @Autowired UserRepository users;
    @Autowired PropertyRepository properties;
    @Autowired RoomTypeRepository roomTypes;
    @Autowired RoomRepository rooms;
    @Autowired RentalContractRepository contracts;
    @Autowired JwtTokenProvider jwt;
    @Autowired ObjectMapper json;
    @Autowired Environment env;
    @MockitoBean PhoneOtpProvider sms;
    @MockitoBean TenantIdentityVlm vision;
    @MockitoBean DocumentAiServiceClient hybrid;

    private final HttpClient http = HttpClient.newHttpClient();

    /*
     * Thao tác chính đi qua «env.getProperty».
     * Trả về «String».
     * Điểm gọi trong mã gồm «DocumentIntelligenceApiTests.getString», «DocumentIntelligenceApiTests.getBytes», «DocumentIntelligenceApiTests.postJson».
     */
    private String baseUrl() {
        return "http://localhost:" + env.getProperty("local.server.port");
    }

    /*
     * Thao tác chính đi qua «users.save», «User.builder», «UUID.randomUUID».
     * Đầu vào gồm «role» (UserRole).
     * Trả về «User».
     * Điểm gọi trong mã gồm «DocumentIntelligenceApiTests.createHostFixture», «DocumentIntelligenceApiTests.identityCardScanDecodesRotatedQrVerifiesFieldsAndEnforcesOwnerIsolation», «DocumentIntelligenceApiTests.contractExtractDocxTemplatePreviewGenerateVersionAndDownloadWorkEndToEnd».
     * H10161 · users.
     */
    private User createUser(UserRole role) {
        return users.save(User.builder()
                .email("docai-" + UUID.randomUUID() + "@test.invalid")
                .fullName("Host Test")
                .passwordHash("unused-test-only")
                .role(role)
                .status(UserStatus.ACTIVE)
                .build());
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý chủ trọ. */
    private record HostFixture(User owner, Room room, RentalContract contract, String token) {}

    /*
     * Thao tác chính đi qua «createUser», «properties.save», «Property.builder», «roomTypes.save», «RoomType.builder».
     * Trả về «HostFixture».
     * Điểm gọi trong mã gồm «DocumentIntelligenceApiTests.identityCardScanDecodesRotatedQrVerifiesFieldsAndEnforcesOwnerIsolation», «DocumentIntelligenceApiTests.contractCardUsesVisionOnlyForMissingQrDataWithConsent», «DocumentIntelligenceApiTests.contractExtractDocxTemplatePreviewGenerateVersionAndDownloadWorkEndToEnd».
     * H10162 · properties, room_types, rooms.
     */
    private HostFixture createHostFixture() {
        User owner = createUser(UserRole.ROOM_HOST);
        Property p = properties.save(Property.builder()
                .owner(owner).name("Nhà trọ Hòa Lạc").address("Thạch Hòa, Thạch Thất, Hà Nội").status("ACTIVE").build());
        RoomType rt = roomTypes.save(RoomType.builder()
                .property(p).roomType("Studio").price(new BigDecimal("3500000")).build());
        Room room = rooms.save(Room.builder()
                .property(p).roomType(rt).roomNumber("P.301").floor("Tầng 3").status("OCCUPIED").build());

        RentalContract c = new RentalContract();
        c.setRoomId(room.getRoomId());
        c.setOwnerId(owner.getUserId());
        c.setStatus("ACTIVE");
        c.setContractNumber("HD-2026-301");
        c.setPropertyName(p.getName());
        c.setPropertyAddress(p.getAddress());
        c.setRoomNumber(room.getRoomNumber());
        c.setStartDate(LocalDate.of(2026, 6, 1));
        c.setEndDate(LocalDate.of(2027, 6, 1));
        c.setInitialElectricityReading(new BigDecimal("1250"));
        c.setDetailsJson("""
                {"landlordName":"TRẦN QUỐC BẢO","landlordPhone":"0911223344","landlordIdentity":"001085001122",
                 "tenantName":"NGUYỄN VĂN AN","tenantPhone":"0912345678","tenantIdentity":"001204012345",
                 "rent":3500000,"deposit":3500000,"electricityPrice":3800,"waterPrice":100000,"terms":"Hai bên tuân thủ nội quy nhà trọ."}
                """);
        c = contracts.save(c);
        return new HostFixture(owner, room, c, jwt.generateTokenFromUser(owner));
    }

    /* Thao tác chính đi qua «createHostFixture», «createUser», «jwt.generateTokenFromUser», «DocumentIntelligenceUnitTests.generateQrCardPng», «postMultipart». T01160 đối chiếu qua assertThat. */
    @Test
    void identityCardScanDecodesRotatedQrVerifiesFieldsAndEnforcesOwnerIsolation() throws Exception {
        HostFixture hostA = createHostFixture();
        User hostB = createUser(UserRole.ROOM_HOST);
        String tokenB = jwt.generateTokenFromUser(hostB);

        byte[] rotatedQr = DocumentIntelligenceUnitTests.generateQrCardPng(
                "001204012345|012345678|NGUYỄN VĂN AN|15082002|Nam|Thạch Hòa, Thạch Thất, Hà Nội|20062021",
                90, true, false);

        HttpResponse<String> scanResp = postMultipart(
                hostA.token(),
                "/api/identity-cards/scan",
                Map.of("roomId", String.valueOf(hostA.room().getRoomId()), "consent", "false"),
                List.of(new FilePart("files", "cccd-front.png", "image/png", rotatedQr))
        );
        assertThat(scanResp.statusCode()).isEqualTo(200);
        JsonNode data = json.readTree(scanResp.body()).path("data");
        assertThat(data.path("qrDecoded").asBoolean()).isTrue();
        assertThat(data.path("pipelineMode").asText()).isEqualTo("QR_ONLY");
        assertThat(data.path("fields").path("idNumber").path("normalizedValue").asText()).isEqualTo("001204012345");
        assertThat(data.path("legacyFlatFields").path("tenantIdentity").asText()).isEqualTo("001204012345");
        assertThat(data.path("validation").path("valid").asBoolean()).isTrue();

        String docUuid = data.path("documentId").asText();
        assertThat(docUuid).isNotBlank();

        // Owner A can view status
        HttpResponse<String> statusA = getString(hostA.token(), "/api/documents/" + docUuid + "/status");
        assertThat(statusA.statusCode()).isEqualTo(200);
        assertThat(json.readTree(statusA.body()).path("data").path("status").asText()).isEqualTo("READY_FOR_REVIEW");

        // Owner B MUST be blocked (HTTP 403 Forbidden) from reading Owner A's identity document!
        HttpResponse<String> statusB = getString(tokenB, "/api/documents/" + docUuid + "/status");
        assertThat(statusB.statusCode()).isEqualTo(403);

        // Confirm reviewed identity fields
        HttpResponse<String> confirmResp = postJson(hostA.token(), "/api/documents/" + docUuid + "/confirm", Map.of(
                "idNumber", "001204012345",
                "fullName", "NGUYỄN VĂN AN",
                "dateOfBirth", "2002-08-15",
                "issueDate", "2021-06-20"
        ));
        assertThat(confirmResp.statusCode()).isEqualTo(200);
        assertThat(json.readTree(confirmResp.body()).path("data").path("status").asText()).isEqualTo("CONFIRMED");
    }

    /* Thao tác chính đi qua «createHostFixture», «host.room», «when», «vision.available», «hybrid.isHybridEnabled». T01161 đối chiếu qua assertThat, verify. Thiết lập phụ thuộc qua when. */
    @Test
    void contractCardUsesVisionOnlyForMissingQrDataWithConsent() throws Exception {
        var host = createHostFixture();
        var params = Map.of("roomId", host.room().getRoomId().toString(), "consent", "true");
        String path = "/api/identity-cards/scan";
        when(vision.available()).thenReturn(true);
        when(hybrid.isHybridEnabled()).thenReturn(true);
        var card = new FilePart("files", "card.png", "image/png", DocumentIntelligenceUnitTests.generateQrCardPng(
                "001204012345||NGUYỄN VĂN AN|15082002|Nam|Hà Nội|20062021", 0, true, false));
        var qr = postMultipart(host.token(), path, params, List.of(card));
        assertThat(qr.statusCode()).isEqualTo(200);
        assertThat(json.readTree(qr.body()).path("data").path("pipelineMode").asText()).isEqualTo("QR_ONLY");
        verify(vision, never()).read(anyList());

        var unreadable = new FilePart("files", "other.png", "image/png", DocumentIntelligenceUnitTests.generateQrCardPng(
                "not-a-citizen-card", 0, true, false));
        var noConsent = postMultipart(host.token(), path, Map.of("roomId", params.get("roomId"), "consent", "false"), List.of(unreadable));
        assertThat(noConsent.statusCode()).isEqualTo(200);
        verify(vision, never()).read(anyList());
        when(vision.read(anyList())).thenReturn(Map.of("identity", "001204012345", "name", "Nguyễn Văn An"));
        var fallback = postMultipart(host.token(), path, params, List.of(unreadable));
        var result = json.readTree(fallback.body()).path("data");
        assertThat(result.path("pipelineMode").asText()).isEqualTo("VLM_ONLY");
        assertThat(result.path("legacyFlatFields").path("identity").asText()).isEqualTo("001204012345");
        verify(vision).read(anyList());

        var other = new FilePart("files", "back.png", "image/png", DocumentIntelligenceUnitTests.generateQrCardPng(
                "001204012346||NGUYỄN VĂN BÌNH|15082002|Nam|Hà Nội|20062021", 0, true, false));
        assertThat(postMultipart(host.token(), path, params, List.of(card, other)).statusCode()).isEqualTo(400);
        verify(hybrid, never()).scanIdentityCard(any(), any(), any(), any());
    }

    /* Thao tác chính đi qua «createHostFixture», «createUser», «jwt.generateTokenFromUser», «buildSampleContractDocx», «postMultipart». T01162 đối chiếu qua assertThat. */
    @Test
    void contractExtractDocxTemplatePreviewGenerateVersionAndDownloadWorkEndToEnd() throws Exception {
        HostFixture hostA = createHostFixture();
        User hostB = createUser(UserRole.ROOM_HOST);
        String tokenB = jwt.generateTokenFromUser(hostB);

        byte[] sampleDocx = buildSampleContractDocx();

        // 1. Extract structured fields from DOCX via /api/contracts/extract
        HttpResponse<String> extractResp = postMultipart(
                hostA.token(),
                "/api/contracts/extract",
                Map.of("roomId", String.valueOf(hostA.room().getRoomId()), "consent", "false"),
                List.of(new FilePart("files", "hop-dong-mau.docx", DocxContractReader.DOCX_MIME, sampleDocx))
        );
        assertThat(extractResp.statusCode()).isEqualTo(200);
        JsonNode extData = json.readTree(extractResp.body()).path("data");
        assertThat(extData.path("extractionMethod").asText()).isEqualTo("DOCX_TEXT");
        assertThat(extData.path("legacyFlatFields").path("rent").asText()).isEqualTo("3500000");
        assertThat(extData.path("tables").isArray()).isTrue();
        assertThat(extData.path("tables").size()).isGreaterThanOrEqualTo(1);

        // 2. Upload same DOCX via /api/documents/upload twice -> second upload is deduplicated by SHA-256!
        HttpResponse<String> up1 = postMultipart(hostA.token(), "/api/documents/upload",
                Map.of("category", "RENTAL_CONTRACT"),
                List.of(new FilePart("file", "hop-dong-mau.docx", DocxContractReader.DOCX_MIME, sampleDocx)));
        HttpResponse<String> up2 = postMultipart(hostA.token(), "/api/documents/upload",
                Map.of("category", "RENTAL_CONTRACT"),
                List.of(new FilePart("file", "hop-dong-mau.docx", DocxContractReader.DOCX_MIME, sampleDocx)));
        assertThat(up1.statusCode()).isEqualTo(200);
        assertThat(up2.statusCode()).isEqualTo(200);
        assertThat(json.readTree(up2.body()).path("data").path("deduplicated").asBoolean()).isTrue();

        // 3. Preview contract template
        HttpResponse<String> prevResp = postJson(hostA.token(), "/api/contracts/preview", Map.of(
                "templateCode", "nesthub-default-v1",
                "roomId", hostA.room().getRoomId(),
                "variables", Map.of("tenantName", "NGUYỄN VĂN AN", "rent", "3500000", "startDate", "2026-06-01", "endDate", "2027-06-01")
        ));
        assertThat(prevResp.statusCode()).isEqualTo(200);
        assertThat(json.readTree(prevResp.body()).path("data").path("renderedTextPreview").asText()).contains("NGUYỄN VĂN AN", "3.500.000");

        // 4. Generate v1 and v2 contract DOCX + PDF
        HttpResponse<String> gen1 = postJson(hostA.token(), "/api/contracts/generate", Map.of(
                "contractId", hostA.contract().getId(),
                "templateCode", "nesthub-default-v1"
        ));
        assertThat(gen1.statusCode()).isEqualTo(200);
        assertThat(json.readTree(gen1.body()).path("data").path("versionNumber").asInt()).isEqualTo(1);

        HttpResponse<String> gen2 = postJson(hostA.token(), "/api/contracts/generate", Map.of(
                "contractId", hostA.contract().getId(),
                "templateCode", "nesthub-default-v1"
        ));
        assertThat(gen2.statusCode()).isEqualTo(200);
        assertThat(json.readTree(gen2.body()).path("data").path("versionNumber").asInt()).isEqualTo(2);

        // 5. Download DOCX and PDF
        HttpResponse<byte[]> dlDocx = getBytes(hostA.token(), "/api/contracts/" + hostA.contract().getId() + "/download?format=docx&version=1");
        assertThat(dlDocx.statusCode()).isEqualTo(200);
        assertThat(dlDocx.body().length).isGreaterThan(1000);
        assertThat((char) dlDocx.body()[0]).isEqualTo('P');
        assertThat((char) dlDocx.body()[1]).isEqualTo('K');

        HttpResponse<byte[]> dlPdf = getBytes(hostA.token(), "/api/contracts/" + hostA.contract().getId() + "/download?format=pdf&version=1");
        assertThat(dlPdf.statusCode()).isEqualTo(200);
        assertThat(new String(dlPdf.body(), 0, 5, StandardCharsets.US_ASCII)).isEqualTo("%PDF-");

        // 6. Cross-host download MUST be rejected (HTTP 403)
        HttpResponse<byte[]> dlForbidden = getBytes(tokenB, "/api/contracts/" + hostA.contract().getId() + "/download?format=pdf&version=1");
        assertThat(dlForbidden.statusCode()).isEqualTo(403);

        // 7. Backward compatibility: legacy /api/host/rental-contracts/scan now also supports .docx!
        HttpResponse<String> legacyScan = postMultipart(
                hostA.token(),
                "/api/host/rental-contracts/scan",
                Map.of("roomId", String.valueOf(hostA.room().getRoomId()), "consent", "true"),
                List.of(new FilePart("files", "hop-dong-mau.docx", DocxContractReader.DOCX_MIME, sampleDocx))
        );
        assertThat(legacyScan.statusCode()).isEqualTo(200);
        assertThat(json.readTree(legacyScan.body()).path("data").path("pages").path(0).path("extractionMethod").asText())
                .isEqualTo("DOCX_TEXT");
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «FilePart». */
    private record FilePart(String field, String filename, String contentType, byte[] bytes) {}

    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «URI.create», «baseUrl», «http.send», «HttpResponse.BodyHandlers.ofString».
     * Đầu vào gồm «token» (String), «path» (String).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «DocumentIntelligenceApiTests.identityCardScanDecodesRotatedQrVerifiesFieldsAndEnforcesOwnerIsolation».
     */
    private HttpResponse<String> getString(String token, String path) throws Exception {
        HttpRequest req = HttpRequest.newBuilder(URI.create(baseUrl() + path))
                .header("Authorization", "Bearer " + token)
                .GET().build();
        return http.send(req, HttpResponse.BodyHandlers.ofString());
    }

    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «URI.create», «baseUrl», «http.send», «HttpResponse.BodyHandlers.ofByteArray».
     * Đầu vào gồm «token» (String), «path» (String).
     * Trả về «HttpResponse<byte[]>».
     * Điểm gọi trong mã gồm «DocumentIntelligenceApiTests.contractExtractDocxTemplatePreviewGenerateVersionAndDownloadWorkEndToEnd».
     */
    private HttpResponse<byte[]> getBytes(String token, String path) throws Exception {
        HttpRequest req = HttpRequest.newBuilder(URI.create(baseUrl() + path))
                .header("Authorization", "Bearer " + token)
                .GET().build();
        return http.send(req, HttpResponse.BodyHandlers.ofByteArray());
    }

    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «URI.create», «baseUrl», «HttpRequest.BodyPublishers.ofString», «json.writeValueAsString».
     * Đầu vào gồm «token» (String), «path» (String), «body» · nội dung gửi (Object).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «DocumentIntelligenceApiTests.identityCardScanDecodesRotatedQrVerifiesFieldsAndEnforcesOwnerIsolation», «DocumentIntelligenceApiTests.contractExtractDocxTemplatePreviewGenerateVersionAndDownloadWorkEndToEnd».
     */
    private HttpResponse<String> postJson(String token, String path, Object body) throws Exception {
        HttpRequest req = HttpRequest.newBuilder(URI.create(baseUrl() + path))
                .header("Authorization", "Bearer " + token)
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(json.writeValueAsString(body)))
                .build();
        return http.send(req, HttpResponse.BodyHandlers.ofString());
    }

    /*
     * Thao tác chính đi qua «UUID.randomUUID», «fields.entrySet», «out.write», «e.getKey», «e.getValue».
     * Đầu vào gồm «token» (String), «path» (String), «fields» (Map<String, String>), «files» · các tệp (List<FilePart>).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «DocumentIntelligenceApiTests.identityCardScanDecodesRotatedQrVerifiesFieldsAndEnforcesOwnerIsolation», «DocumentIntelligenceApiTests.contractCardUsesVisionOnlyForMissingQrDataWithConsent», «DocumentIntelligenceApiTests.contractExtractDocxTemplatePreviewGenerateVersionAndDownloadWorkEndToEnd».
     */
    private HttpResponse<String> postMultipart(String token, String path, Map<String, String> fields, List<FilePart> files) throws Exception {
        String boundary = "----TestBoundary" + UUID.randomUUID().toString().replace("-", "");
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        for (var e : fields.entrySet()) {
            out.write(("--" + boundary + "\r\nContent-Disposition: form-data; name=\"" + e.getKey() + "\"\r\n\r\n" + e.getValue() + "\r\n").getBytes(StandardCharsets.UTF_8));
        }
        for (FilePart f : files) {
            out.write(("--" + boundary + "\r\nContent-Disposition: form-data; name=\"" + f.field() + "\"; filename=\"" + f.filename() + "\"\r\nContent-Type: " + f.contentType() + "\r\n\r\n").getBytes(StandardCharsets.UTF_8));
            out.write(f.bytes());
            out.write("\r\n".getBytes(StandardCharsets.UTF_8));
        }
        out.write(("--" + boundary + "--\r\n").getBytes(StandardCharsets.UTF_8));
        HttpRequest req = HttpRequest.newBuilder(URI.create(baseUrl() + path))
                .header("Authorization", "Bearer " + token)
                .header("Content-Type", "multipart/form-data; boundary=" + boundary)
                .POST(HttpRequest.BodyPublishers.ofByteArray(out.toByteArray()))
                .build();
        return http.send(req, HttpResponse.BodyHandlers.ofString());
    }

    /*
     * Thao tác chính đi qua «doc.createParagraph», «doc.createTable», «t.getRow», «doc.write», «out.toByteArray».
     * Trả về «byte[]».
     * Điểm gọi trong mã gồm «DocumentIntelligenceApiTests.contractExtractDocxTemplatePreviewGenerateVersionAndDownloadWorkEndToEnd».
     */
    private static byte[] buildSampleContractDocx() throws Exception {
        try (XWPFDocument doc = new XWPFDocument()) {
            doc.createParagraph().createRun().setText("HỢP ĐỒNG THUÊ PHÒNG TRỌ SỐ HĐ-2026-TEST");
            doc.createParagraph().createRun().setText("BÊN THUÊ (BÊN B): Ông/bà: NGUYỄN VĂN AN");
            doc.createParagraph().createRun().setText("Số CMND/CCCD: 001204012345 | Số điện thoại: 0912345678");
            doc.createParagraph().createRun().setText("Hợp đồng có giá trị kể từ 01/06/2026 đến 01/06/2027.");
            XWPFTable t = doc.createTable(2, 2);
            t.getRow(0).getCell(0).setText("Giá thuê:");
            t.getRow(0).getCell(1).setText("3.500.000 VNĐ/tháng");
            t.getRow(1).getCell(0).setText("Tiền đặt cọc:");
            t.getRow(1).getCell(1).setText("3.500.000 VNĐ");
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            doc.write(out);
            return out.toByteArray();
        }
    }
}
