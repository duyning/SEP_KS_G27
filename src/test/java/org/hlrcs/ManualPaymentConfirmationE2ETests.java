/*
 * Module Thanh toán, hóa đơn và đặt cọc · Kiểm thử.
 * Bao phủ các hành vi của thanh toán qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «RoomTenancy.java», «UserRole.java», «UserStatus.java», «QrImageRenderer.java», «VietQrPayloadGenerator.java», «PaymentAuditLogRepository.java», «RoomBillPaymentProofRepository.java».
 * Điểm đọc đầu tiên gồm «ManualPaymentConfirmationE2ETests», «createUser», «RoomFixture», «createRoomFixture», «makePngBytes», «makePngDataUrl», «makeQrScreenshot».
 * ManualPaymentConfirmationE2ETests.java · F01917 · docs/modules/M02.md. Bảng liên quan gồm users, properties, room_types, rooms.
 */
package org.hlrcs;

import com.google.zxing.BinaryBitmap;
import com.google.zxing.client.j2se.BufferedImageLuminanceSource;
import com.google.zxing.common.HybridBinarizer;
import com.google.zxing.qrcode.QRCodeReader;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.UserRole;
import org.hlrcs.entity.enums.UserStatus;
import org.hlrcs.payment.vietqr.QrImageRenderer;
import org.hlrcs.payment.vietqr.VietQrPayloadGenerator;
import org.hlrcs.repository.*;
import org.hlrcs.security.JwtTokenProvider;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.env.Environment;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import javax.imageio.ImageIO;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.*;
import java.util.List;
import java.util.concurrent.*;

import static org.junit.jupiter.api.Assertions.*;

/* Kiểm thử các trường hợp của thanh toán. */
/**
 * Comprehensive End-to-End integration tests for NestHub Manual Payment Confirmation refactor:
 * - SePay Bank Hub removal verification
 * - MANUAL_ACCOUNT & UPLOADED_QR (QR-only + validation + size + magic bytes)
 * - Multi-tenant isolation & IDOR protection (landlords & tenants)
 * - Immutable invoice snapshots & QR asset preservation after QR replacement
 * - Tenant "Tôi đã thanh toán" submission (idempotency, rejection, resubmission, zero auto-paid mutation)
 * - Landlord manual confirmation (custom amount, partial payment preserving overdue, reject reason, direct payment, concurrency race, overpayment/cancelled/paid guards)
 * - Notifications & audit logs
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {"app.maps.vietmap.enabled=false"})
@ActiveProfiles("test")
@TestPropertySource("classpath:application-test.properties")
class ManualPaymentConfirmationE2ETests {

    @Autowired UserRepository users;
    @Autowired PropertyRepository properties;
    @Autowired RoomTypeRepository roomTypes;
    @Autowired RoomRepository rooms;
    @Autowired RoomTenancyRepository tenancies;
    @Autowired RoomBillRepository bills;
    @Autowired RoomBillPaymentRepository payments;
    @Autowired RoomBillPaymentProofRepository proofs;
    @Autowired InvoicePaymentSnapshotRepository snapshots;
    @Autowired PaymentQrAssetRepository qrAssets;
    @Autowired PaymentAuditLogRepository auditLogs;
    @Autowired UserNoticeRepository notices;
    @Autowired JwtTokenProvider tokens;
    @Autowired PasswordEncoder passwordEncoder;
    @Autowired ObjectMapper json;
    @Autowired Environment env;
    @Autowired QrImageRenderer qrImageRenderer;
    @Autowired VietQrPayloadGenerator vietQrPayloadGenerator;

    private final HttpClient http = HttpClient.newHttpClient();

    /*
     * Thao tác chính đi qua «users.save», «User.builder», «UUID.randomUUID», «passwordEncoder.encode».
     * Đầu vào gồm «role» (UserRole), «name» · tên (String), «phone» · điện thoại (String).
     * Trả về «User».
     * Điểm gọi trong mã gồm «ManualPaymentConfirmationE2ETests.fullManualPaymentConfirmationUploadedQrSnapshotsConcurrencyAndSecurityE2E».
     * H09769 · users.
     */
    private User createUser(UserRole role, String name, String phone) {
        return users.save(User.builder()
                .email("manual-pay-" + UUID.randomUUID() + "@test.invalid")
                .fullName(name)
                .phoneNumber(phone)
                .passwordHash(passwordEncoder.encode("SecretPass123!"))
                .role(role)
                .status(UserStatus.ACTIVE)
                .build());
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý phòng. */
    private record RoomFixture(Property property, Room room, RoomTenancy tenancy) {}

    /*
     * Thao tác chính đi qua «properties.save», «Property.builder», «roomTypes.save», «RoomType.builder», «rooms.save».
     * Đầu vào gồm «owner» (User), «propName» (String), «roomNo» (String), «tenantName» (String), «tenantPhone» (String), «monthlyRent» (BigDecimal), «monthStart» (LocalDate).
     * Trả về «RoomFixture».
     * Điểm gọi trong mã gồm «ManualPaymentConfirmationE2ETests.fullManualPaymentConfirmationUploadedQrSnapshotsConcurrencyAndSecurityE2E».
     * H09770 · properties, room_types, rooms.
     */
    private RoomFixture createRoomFixture(User owner, String propName, String roomNo,
                                          String tenantName, String tenantPhone,
                                          BigDecimal monthlyRent, LocalDate monthStart) {
        var prop = properties.save(Property.builder()
                .owner(owner).name(propName).address("Hòa Lạc, Hà Nội").status("ACTIVE").build());
        var rt = roomTypes.save(RoomType.builder()
                .property(prop).roomType("Tiêu chuẩn").price(monthlyRent)
                .internetPrice(BigDecimal.ZERO).servicePrice(BigDecimal.ZERO).build());
        var room = rooms.save(Room.builder()
                .property(prop).roomType(rt).roomNumber(roomNo).floor("Tầng 1").status("OCCUPIED")
                .leaseStartDate(monthStart).leaseEndDate(monthStart.plusMonths(6)).build());

        var tenancy = new RoomTenancy();
        tenancy.setRoomId(room.getRoomId());
        tenancy.setOwnerId(owner.getUserId());
        tenancy.setActiveRoomId(room.getRoomId());
        tenancy.setStartDate(monthStart);
        tenancy.setEndDate(monthStart.plusMonths(6));
        tenancy.setMonthlyRent(monthlyRent);
        tenancy.setRentCycleMonths(1);
        tenancy.setRentDueDay(5);
        tenancy.setFirstRentDueDate(monthStart);
        tenancy.addOccupant(tenantName, tenantPhone, monthStart, true);
        tenancy = tenancies.save(tenancy);
        return new RoomFixture(prop, room, tenancy);
    }

    /*
     * Thao tác chính đi qua «img.createGraphics», «g.setColor», «g.fillRect», «g.dispose», «ImageIO.write».
     * Đầu vào gồm «colorRgb» (int).
     * Trả về «byte[]».
     * Điểm gọi trong mã gồm «ManualPaymentConfirmationE2ETests.makePngDataUrl», «ManualPaymentConfirmationE2ETests.fullManualPaymentConfirmationUploadedQrSnapshotsConcurrencyAndSecurityE2E».
     */
    private byte[] makePngBytes(int colorRgb) throws Exception {
        BufferedImage img = new BufferedImage(32, 32, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = img.createGraphics();
        g.setColor(new Color(colorRgb));
        g.fillRect(0, 0, 32, 32);
        g.dispose();
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        ImageIO.write(img, "png", out);
        return out.toByteArray();
    }

    /*
     * Thao tác chính đi qua «Base64.getEncoder», «makePngBytes».
     * Đầu vào gồm «colorRgb» (int).
     * Trả về «String».
     * Điểm gọi trong mã gồm «ManualPaymentConfirmationE2ETests.fullManualPaymentConfirmationUploadedQrSnapshotsConcurrencyAndSecurityE2E».
     */
    private String makePngDataUrl(int colorRgb) throws Exception {
        return "data:image/png;base64," + Base64.getEncoder().encodeToString(makePngBytes(colorRgb));
    }

    /*
     * Thao tác chính đi qua «image.createGraphics», «graphics.setColor», «graphics.fillRect», «image.getWidth», «image.getHeight».
     * Đầu vào gồm «format» (String), «payloads» (String[]).
     * Trả về «byte[]».
     * Điểm gọi trong mã gồm «ManualPaymentConfirmationE2ETests.fullManualPaymentConfirmationUploadedQrSnapshotsConcurrencyAndSecurityE2E».
     */
    private byte[] makeQrScreenshot(String format, String... payloads) throws Exception {
        BufferedImage image = new BufferedImage(576, 1248, BufferedImage.TYPE_INT_RGB);
        Graphics2D graphics = image.createGraphics();
        try {
            graphics.setColor(new Color(0xE8EDF6));
            graphics.fillRect(0, 0, image.getWidth(), image.getHeight());
            graphics.setColor(Color.DARK_GRAY);
            graphics.drawString("Banking app", 25, 30);
            for (int i = 0; i < payloads.length; i++) {
                byte[] qr = qrImageRenderer.renderPngBytes(payloads[i], 215);
                graphics.drawImage(ImageIO.read(new ByteArrayInputStream(qr)), 181, 244 + 330 * i, null);
            }
            graphics.drawString("Test screenshot", 25, 1200);
        } finally {
            graphics.dispose();
        }
        var bytes = new ByteArrayOutputStream();
        assertTrue(ImageIO.write(image, format, bytes));
        return bytes.toByteArray();
    }

    /*
     * Thao tác chính đi qua «upload.path», «assertTrue», «dataUrl.startsWith», «assertEquals», «Base64.getDecoder».
     * Đầu vào gồm «upload» (JsonNode), «payload» (String).
     * Trả về «byte[]» với các giá trị trực tiếp như «png».
     * Điểm gọi trong mã gồm «ManualPaymentConfirmationE2ETests.fullManualPaymentConfirmationUploadedQrSnapshotsConcurrencyAndSecurityE2E».
     */
    private byte[] assertCroppedQr(JsonNode upload, String payload) throws Exception {
        String dataUrl = upload.path("qrImageDataUrl").asText();
        String prefix = "data:image/png;base64,";
        assertTrue(dataUrl.startsWith(prefix));
        assertEquals("image/png", upload.path("contentType").asText());
        byte[] png = Base64.getDecoder().decode(dataUrl.substring(prefix.length()));
        assertEquals(png.length, upload.path("sizeBytes").asLong());
        var image = ImageIO.read(new ByteArrayInputStream(png));
        assertEquals(image.getWidth(), image.getHeight());
        assertTrue(image.getWidth() < 576);
        assertEquals(Color.WHITE.getRGB(), image.getRGB(0, 0));
        var qr = new BinaryBitmap(new HybridBinarizer(new BufferedImageLuminanceSource(image)));
        assertEquals(payload, new QRCodeReader().decode(qr).getText());
        return png;
    }

    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «URI.create», «env.getProperty», «req.header», «http.send».
     * Đầu vào gồm «token» (String), «method» (String), «path» (String), «body» · nội dung gửi (Object).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «ManualPaymentConfirmationE2ETests.draftAndIssue», «ManualPaymentConfirmationE2ETests.fullManualPaymentConfirmationUploadedQrSnapshotsConcurrencyAndSecurityE2E».
     */
    private HttpResponse<String> callJson(String token, String method, String path, Object body) throws Exception {
        var req = HttpRequest.newBuilder(URI.create("http://localhost:" + env.getProperty("local.server.port") + path));
        if (token != null) req.header("Authorization", "Bearer " + token);
        if (body != null) req.header("Content-Type", "application/json");
        return http.send(
                req.method(method, body == null
                        ? HttpRequest.BodyPublishers.noBody()
                        : HttpRequest.BodyPublishers.ofString(json.writeValueAsString(body))).build(),
                HttpResponse.BodyHandlers.ofString());
    }

    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «URI.create», «env.getProperty», «req.header», «http.send».
     * Đầu vào gồm «token» (String), «path» (String).
     * Trả về «HttpResponse<byte[]>».
     * Điểm gọi trong mã gồm «ManualPaymentConfirmationE2ETests.fullManualPaymentConfirmationUploadedQrSnapshotsConcurrencyAndSecurityE2E».
     */
    private HttpResponse<byte[]> callBytes(String token, String path) throws Exception {
        var req = HttpRequest.newBuilder(URI.create("http://localhost:" + env.getProperty("local.server.port") + path)).GET();
        if (token != null) req.header("Authorization", "Bearer " + token);
        return http.send(req.build(), HttpResponse.BodyHandlers.ofByteArray());
    }

    /*
     * Thao tác chính đi qua «UUID.randomUUID», «out.write», «HttpRequest.newBuilder», «URI.create», «env.getProperty».
     * Đầu vào gồm «token» (String), «path» (String), «filename» (String), «contentType» (String), «data» (byte[]).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «ManualPaymentConfirmationE2ETests.fullManualPaymentConfirmationUploadedQrSnapshotsConcurrencyAndSecurityE2E».
     */
    private HttpResponse<String> uploadMultipart(String token, String path, String filename, String contentType, byte[] data) throws Exception {
        String boundary = "----NestHubTestBoundary" + UUID.randomUUID().toString().replace("-", "");
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        out.write(("--" + boundary + "\r\n").getBytes(StandardCharsets.UTF_8));
        out.write(("Content-Disposition: form-data; name=\"file\"; filename=\"" + filename + "\"\r\n").getBytes(StandardCharsets.UTF_8));
        out.write(("Content-Type: " + contentType + "\r\n\r\n").getBytes(StandardCharsets.UTF_8));
        out.write(data);
        out.write(("\r\n--" + boundary + "--\r\n").getBytes(StandardCharsets.UTF_8));

        var req = HttpRequest.newBuilder(URI.create("http://localhost:" + env.getProperty("local.server.port") + path))
                .header("Authorization", "Bearer " + token)
                .header("Content-Type", "multipart/form-data; boundary=" + boundary)
                .POST(HttpRequest.BodyPublishers.ofByteArray(out.toByteArray()))
                .build();
        return http.send(req, HttpResponse.BodyHandlers.ofString());
    }

    /*
     * Thao tác chính đi qua «callJson», «fix.property», «fix.room», «fix.tenancy», «ym.toString».
     * Đầu vào gồm «token» (String), «fix» (RoomFixture), «ym» (YearMonth), «rent» (BigDecimal), «dueDate» (LocalDate).
     * Trả về «long» với các giá trị trực tiếp như «billId».
     * Điểm gọi trong mã gồm «ManualPaymentConfirmationE2ETests.fullManualPaymentConfirmationUploadedQrSnapshotsConcurrencyAndSecurityE2E».
     */
    private long draftAndIssue(String token, RoomFixture fix, YearMonth ym, BigDecimal rent, LocalDate dueDate) throws Exception {
        var draftRes = callJson(token, "PUT", "/api/host/room-billing/draft", Map.of(
                "period", Map.of(
                        "propertyId", fix.property().getPropertyId(),
                        "roomId", fix.room().getRoomId(),
                        "tenancyKey", "t-" + fix.tenancy().getId(),
                        "month", ym.toString()
                ),
                "kind", "MAIN",
                "dueDate", dueDate.toString(),
                "rentAmount", rent,
                "includeUtilities", false,
                "charges", List.of()
        ));
        assertEquals(200, draftRes.statusCode(), draftRes.body());
        JsonNode draft = json.readTree(draftRes.body()).path("data");
        long billId = draft.path("id").asLong();
        long rev = draft.path("revision").asLong();

        var issueRes = callJson(token, "POST", "/api/host/room-billing/" + billId + "/issue", Map.of("revision", rev));
        assertEquals(200, issueRes.statusCode(), issueRes.body());
        return billId;
    }

    /* Thao tác chính đi qua «YearMonth.now», «ZoneId.of», «ym.minusMonths», «ym.atDay», «prevYm.atDay». H09779 · payment_qr_assets, room_bill_payment_proofs, user_notices. T00970 đối chiếu qua assertNotEquals, assertEquals, assertTrue. */
    @Test
    void fullManualPaymentConfirmationUploadedQrSnapshotsConcurrencyAndSecurityE2E() throws Exception {
        YearMonth ym = YearMonth.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        YearMonth prevYm = ym.minusMonths(1);
        LocalDate monthStart = ym.atDay(1);
        LocalDate prevMonthStart = prevYm.atDay(1);
        LocalDate today = LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        LocalDate pastDueDate = today.minusDays(5);

        // Users: Landlord A, Landlord B, Tenant A1, Tenant A2, Tenant B1
        var landlordA = createUser(UserRole.ROOM_HOST, "Chủ trọ A", "0908880001");
        var landlordB = createUser(UserRole.ROOM_HOST, "Chủ trọ B", "0908880002");
        var tenantA1 = createUser(UserRole.USER, "Người thuê A1", "0918880101");
        var tenantA2 = createUser(UserRole.USER, "Người thuê A2", "0918880102");
        var tenantB1 = createUser(UserRole.USER, "Người thuê B1", "0918880201");

        String tokenA = tokens.generateTokenFromUser(landlordA);
        String tokenB = tokens.generateTokenFromUser(landlordB);
        String tokenTenantA1 = tokens.generateTokenFromUser(tenantA1);
        String tokenTenantA2 = tokens.generateTokenFromUser(tenantA2);
        String tokenTenantB1 = tokens.generateTokenFromUser(tenantB1);

        var fixA1 = createRoomFixture(landlordA, "Nhà trọ A1", "101", "Người thuê A1", "0918880101",
                new BigDecimal("3000000"), prevMonthStart);
        var fixA2 = createRoomFixture(landlordA, "Nhà trọ A2", "202", "Người thuê A2", "0918880102",
                new BigDecimal("2500000"), prevMonthStart);
        var fixB1 = createRoomFixture(landlordB, "Nhà trọ B1", "301", "Người thuê B1", "0918880201",
                new BigDecimal("2800000"), monthStart);

        // 1. Removed SePay Bank Hub endpoints must no longer exist (404/403/401, never 200)
        int oldStatus = callJson(tokenA, "GET", "/api/host/payment-settings/status", null).statusCode();
        assertNotEquals(200, oldStatus, "Removed SePay Bank Hub status endpoint must not respond 200");

        // 2. Upload QR validation: reject fake/non-image file & reject > 5MB file
        var badMimeRes = uploadMultipart(tokenA, "/api/host/payment-accounts/qr-upload",
                "malicious.txt", "text/plain", "not an image".getBytes(StandardCharsets.UTF_8));
        assertEquals(400, badMimeRes.statusCode(), badMimeRes.body());

        var spoofedSigRes = uploadMultipart(tokenA, "/api/host/payment-accounts/qr-upload",
                "spoofed.png", "image/png", "THIS_IS_NOT_A_REAL_PNG_FILE_AT_ALL".getBytes(StandardCharsets.UTF_8));
        assertEquals(400, spoofedSigRes.statusCode(), spoofedSigRes.body());

        byte[] oversized = new byte[5_242_880 + 1024];
        byte[] validPngHeader = makePngBytes(0x008877);
        System.arraycopy(validPngHeader, 0, oversized, 0, validPngHeader.length);
        var tooBigRes = uploadMultipart(tokenA, "/api/host/payment-accounts/qr-upload",
                "huge.png", "image/png", oversized);
        assertTrue(tooBigRes.statusCode() == 400 || tooBigRes.statusCode() == 413,
                "Expected 400 or 413 for >5MB QR image, got " + tooBigRes.statusCode());

        var noQr = uploadMultipart(tokenA, "/api/host/payment-accounts/qr-upload",
                "no-qr.png", "image/png", makeQrScreenshot("png"));
        assertEquals(400, noQr.statusCode(), noQr.body());
        var multipleQr = uploadMultipart(tokenA, "/api/host/payment-accounts/qr-upload",
                "multiple-qr.png", "image/png", makeQrScreenshot("png", "Recipient 1", "Recipient 2"));
        assertEquals(400, multipleQr.statusCode(), multipleQr.body());
        assertTrue(multipleQr.body().contains("nhiều mã QR"), multipleQr.body());

        // 3. Upload a screenshot and create an account using only the extracted QR image.
        assertEquals(200, callJson(tokenA, "GET", "/api/banks", null).statusCode());
        String accountNumber = "00000801234";
        String recipientName = "NGƯỜI NHẬN MẪU";
        String payloadWithoutName = vietQrPayloadGenerator.buildPayload("970423", accountNumber,
                new BigDecimal("123456"), "KIEM THU");
        String withName = payloadWithoutName.substring(0, payloadWithoutName.length() - 8)
                + VietQrPayloadGenerator.tlv("59", recipientName) + "6304";
        String payload1 = withName + VietQrPayloadGenerator.crc16Ccitt(withName);
        var upload1Res = uploadMultipart(tokenA, "/api/host/payment-accounts/qr-upload",
                "qr1.png", "image/png", makeQrScreenshot("png", payload1));
        assertEquals(200, upload1Res.statusCode(), upload1Res.body());
        JsonNode upload1 = json.readTree(upload1Res.body()).path("data");
        byte[] qrPng1 = assertCroppedQr(upload1, payload1);
        JsonNode recipient = upload1.path("qrRecipient");
        assertEquals("970423", recipient.path("bankBin").asText());
        assertEquals("TPBank", recipient.path("bankShortName").asText());
        assertEquals(accountNumber, recipient.path("accountNumber").asText());
        assertEquals(recipientName, recipient.path("accountHolder").asText());
        String qrAssetId1 = upload1.path("assetId").asText();
        assertTrue(qrAssetId1.startsWith("qr-"));
        assertTrue(upload1.path("warningMessage").asText().contains("số tiền cố định"));

        // Landlord B CANNOT create an account referencing Landlord A's QR asset!
        var idorQrCreate = callJson(tokenB, "POST", "/api/host/payment-accounts", Map.of(
                "setupMethod", "UPLOADED_QR",
                "qrImageId", qrAssetId1
        ));
        assertEquals(400, idorQrCreate.statusCode(), idorQrCreate.body());

        // With the default switch off, the first QR account applies only to the selected property.
        var createQrAccRes = callJson(tokenA, "POST", "/api/host/payment-accounts", Map.of(
                "setupMethod", "UPLOADED_QR",
                "qrImageId", qrAssetId1,
                "setAsDefault", false,
                "propertyIds", List.of(fixA1.property().getPropertyId())
        ));
        assertEquals(200, createQrAccRes.statusCode(), createQrAccRes.body());
        JsonNode qrAccNode = json.readTree(createQrAccRes.body()).path("data");
        long qrAccId = qrAccNode.path("id").asLong();
        assertEquals("UPLOADED_QR", qrAccNode.path("setupMethod").asText());
        assertEquals(qrAssetId1, qrAccNode.path("qrImageId").asText());
        assertEquals(accountNumber, qrAccNode.path("qrRecipient").path("accountNumber").asText());
        assertTrue(qrAccNode.path("accountNumber").isNull());
        assertFalse(qrAccNode.path("defaultAccount").asBoolean());
        var assigned = qrAccNode.path("assignedProperties");
        assertEquals(1, assigned.size());
        assertEquals(fixA1.property().getPropertyId().intValue(), assigned.get(0).path("propertyId").asInt());
        assertEquals("CUSTOM", assigned.get(0).path("mode").asText());

        var otherPropertyRes = callJson(tokenA, "GET",
                "/api/host/properties/" + fixA2.property().getPropertyId() + "/payment-account", null);
        assertEquals(200, otherPropertyRes.statusCode(), otherPropertyRes.body());
        var otherProperty = json.readTree(otherPropertyRes.body()).path("data");
        assertEquals("MISSING_ACCOUNT", otherProperty.path("resolutionStatus").asText());

        var accountsRes = callJson(tokenA, "GET", "/api/host/payment-accounts", null);
        assertEquals(200, accountsRes.statusCode(), accountsRes.body());
        var accounts = json.readTree(accountsRes.body()).path("data").path("accounts");
        assertEquals(1, accounts.size());
        assertEquals(assigned, accounts.get(0).path("assignedProperties"));
        assertEquals("TPBank", accounts.get(0).path("bankShortName").asText());
        assertEquals("Ngân hàng TMCP Tiên Phong", accounts.get(0).path("bankName").asText());
        assertFalse(accounts.get(0).path("bankLogoUrl").asText("").isBlank());
        assertEquals(recipientName, accounts.get(0).path("accountHolder").asText());
        assertEquals("00••••1234", accounts.get(0).path("maskedAccountNumber").asText());
        assertFalse(accounts.get(0).has("accountNumber"));

        // 4. Issue invoice #1 on Property A1 using UPLOADED_QR (with pastDueDate so overdue check works!)
        long billQrOldId = draftAndIssue(tokenA, fixA1, prevYm, new BigDecimal("3000000"), pastDueDate);

        // Verify immutable snapshot & raw QR serving for tenant A1
        var detailsOldRes = callJson(tokenTenantA1, "GET", "/api/invoices/" + billQrOldId + "/payment-details", null);
        assertEquals(200, detailsOldRes.statusCode(), detailsOldRes.body());
        JsonNode detailsOld = json.readTree(detailsOldRes.body()).path("data");
        assertEquals("UPLOADED_QR", detailsOld.path("setupMethod").asText());
        assertEquals(qrAssetId1, detailsOld.path("qrImageId").asText());
        assertTrue(detailsOld.path("snapshotLocked").asBoolean());
        assertFalse(detailsOld.path("qrPayload").asText("").isBlank(), "Valid uploaded VietQR must rebuild dynamic VietQR payload");

        var rawQrOldRes = callBytes(tokenTenantA1, "/api/invoices/" + billQrOldId + "/payment-qr");
        assertEquals(200, rawQrOldRes.statusCode());
        var decodedOldQr = org.hlrcs.payment.vietqr.UploadedQrImage.readPayload(rawQrOldRes.body());
        assertTrue(decodedOldQr.contains("970423") && decodedOldQr.contains(accountNumber) && decodedOldQr.contains("3000000"),
                "Dynamic VietQR rebuilt from uploaded QR #1 must preserve BIN/account and encode exact 3,000,000 amount");

        // Access control on /api/payment-qr-assets/{id}: Landlord A & Tenant A1 allowed; Landlord B & Tenant B1 denied!
        assertEquals(200, callBytes(tokenA, "/api/payment-qr-assets/" + qrAssetId1).statusCode());
        assertEquals(200, callBytes(tokenTenantA1, "/api/payment-qr-assets/" + qrAssetId1).statusCode());
        assertEquals(404, callBytes(tokenB, "/api/payment-qr-assets/" + qrAssetId1).statusCode());
        assertEquals(404, callBytes(tokenTenantB1, "/api/payment-qr-assets/" + qrAssetId1).statusCode());

        // 5. Replace QR image on the account with QR #2 -> OLD issued invoice MUST STILL serve QR #1!
        String payload2 = vietQrPayloadGenerator.buildPayload("970436", "000112233445", null, null);
        var upload2Res = uploadMultipart(tokenA, "/api/host/payment-accounts/qr-upload",
                "qr2.jpg", "image/jpeg", makeQrScreenshot("jpg", payload2));
        assertEquals(200, upload2Res.statusCode(), upload2Res.body());
        JsonNode upload2 = json.readTree(upload2Res.body()).path("data");
        byte[] qrPng2 = assertCroppedQr(upload2, payload2);
        assertTrue(upload2.path("qrRecipient").path("accountHolder").isNull());
        String qrAssetId2 = upload2.path("assetId").asText();

        var updateQrAccRes = callJson(tokenA, "PUT", "/api/host/payment-accounts/" + qrAccId, Map.of(
                "setupMethod", "UPLOADED_QR",
                "qrImageId", qrAssetId2,
                "nickname", "QR mới tháng này",
                "setAsDefault", true,
                "confirmAccountChange", true
        ));
        assertEquals(200, updateQrAccRes.statusCode(), updateQrAccRes.body());
        var updatedQrAccount = json.readTree(updateQrAccRes.body()).path("data");
        assertTrue(updatedQrAccount.path("defaultAccount").asBoolean());
        assertEquals(2, updatedQrAccount.path("assignedProperties").size());

        // Old QR asset still exists and old invoice still serves dynamic VietQR for QR #1 recipient!
        assertTrue(qrAssets.findById(qrAssetId1).isPresent(), "Snapshot-referenced QR asset must NEVER be deleted on replacement");
        String oldAfterReplace = org.hlrcs.payment.vietqr.UploadedQrImage.readPayload(
                callBytes(tokenTenantA1, "/api/invoices/" + billQrOldId + "/payment-qr").body());
        assertTrue(oldAfterReplace.contains("970423") && oldAfterReplace.contains(accountNumber));

        // New invoice on Property A1 uses dynamic VietQR for QR #2 recipient!
        long billQrNewId = draftAndIssue(tokenA, fixA1, ym, new BigDecimal("3000000"), today.plusDays(5));
        String newQrDecoded = org.hlrcs.payment.vietqr.UploadedQrImage.readPayload(
                callBytes(tokenTenantA1, "/api/invoices/" + billQrNewId + "/payment-qr").body());
        assertTrue(newQrDecoded.contains("970436") && newQrDecoded.contains("000112233445") && newQrDecoded.contains("3000000"));

        // 6. Create MANUAL_ACCOUNT with leading zeros and assign specifically to Property A2
        var createManualRes = callJson(tokenA, "POST", "/api/host/payment-accounts", Map.of(
                "setupMethod", "MANUAL_ACCOUNT",
                "bankBin", "970436",
                "accountNumber", "000112233445",
                "accountHolder", "CHU TRO A",
                "nickname", "VCB nhà A2",
                "propertyIds", List.of(fixA2.property().getPropertyId())
        ));
        assertEquals(200, createManualRes.statusCode(), createManualRes.body());
        assertEquals("000112233445", json.readTree(createManualRes.body()).path("data").path("accountNumber").asText());

        // Issue invoice on Property A2 -> uses MANUAL_ACCOUNT VietQR
        long billManualId = draftAndIssue(tokenA, fixA2, ym, new BigDecimal("2500000"), today.plusDays(5));
        var manualDetRes = callJson(tokenTenantA2, "GET", "/api/invoices/" + billManualId + "/payment-details", null);
        assertEquals(200, manualDetRes.statusCode(), manualDetRes.body());
        assertEquals("MANUAL_ACCOUNT", json.readTree(manualDetRes.body()).path("data").path("setupMethod").asText());
        assertEquals("000112233445", json.readTree(manualDetRes.body()).path("data").path("accountNumber").asText());

        // 7. Missing account blocks BANK_TRANSFER-only issuance for Landlord B
        assertEquals(200, callJson(tokenB, "PUT", "/api/host/invoice-payment-settings", Map.of(
                "allowedPaymentMethods", "BANK_TRANSFER",
                "showQr", true,
                "showBankInformation", true,
                "showTransferContent", true
        )).statusCode());
        var bDraftRes = callJson(tokenB, "PUT", "/api/host/room-billing/draft", Map.of(
                "period", Map.of(
                        "propertyId", fixB1.property().getPropertyId(),
                        "roomId", fixB1.room().getRoomId(),
                        "tenancyKey", "t-" + fixB1.tenancy().getId(),
                        "month", ym.toString()
                ),
                "kind", "MAIN",
                "dueDate", today.plusDays(5).toString(),
                "rentAmount", new BigDecimal("2800000"),
                "includeUtilities", false,
                "charges", List.of()
        ));
        assertEquals(200, bDraftRes.statusCode(), bDraftRes.body());
        long bBillId = json.readTree(bDraftRes.body()).path("data").path("id").asLong();
        long bRev = json.readTree(bDraftRes.body()).path("data").path("revision").asLong();
        assertEquals(400, callJson(tokenB, "POST", "/api/host/room-billing/" + bBillId + "/issue", Map.of("revision", bRev)).statusCode());

        // 8. Tenant "Tôi đã thanh toán" submission -> PENDING, NEVER auto-updates paidAmount!
        String idemKey1 = "idem-" + UUID.randomUUID();
        String proofPng = makePngDataUrl(0x10B981);
        var submit1Res = callJson(tokenTenantA1, "POST", "/api/tenant/invoices/" + billQrOldId + "/payment-submissions", Map.of(
                "amount", new BigDecimal("2000000"),
                "paidOn", today.toString(),
                "reportedPaymentAt", Instant.now().minusSeconds(120).toString(),
                "note", "Chuyển trước 2 triệu",
                "proofImageData", proofPng,
                "idempotencyKey", idemKey1
        ));
        assertEquals(200, submit1Res.statusCode(), submit1Res.body());
        JsonNode afterSubmit1 = json.readTree(submit1Res.body()).path("data");
        assertEquals("0", afterSubmit1.path("summary").path("paidAmount").asText(), "Submitting confirmation MUST NOT update paidAmount!");
        assertEquals("3000000", afterSubmit1.path("summary").path("outstanding").asText());
        assertEquals("UNPAID", afterSubmit1.path("summary").path("status").asText());
        long sub1Id = afterSubmit1.path("paymentProofs").get(0).path("id").asLong();

        // Duplicate submit with SAME idempotencyKey -> idempotent, still only 1 submission row!
        var dupIdemRes = callJson(tokenTenantA1, "POST", "/api/tenant/invoices/" + billQrOldId + "/payment-submissions", Map.of(
                "amount", new BigDecimal("2000000"),
                "paidOn", today.toString(),
                "note", "Chuyển trước 2 triệu",
                "idempotencyKey", idemKey1
        ));
        assertEquals(200, dupIdemRes.statusCode(), dupIdemRes.body());
        assertEquals(1, proofs.findByBillIdOrderByCreatedAtDescIdDesc(billQrOldId).size(), "Idempotency key must prevent duplicate submission");

        // Cross-tenant IDOR: Landlord B CANNOT see, confirm, or reject Landlord A's submission; Tenant B1 CANNOT submit on Tenant A1's bill!
        assertEquals(404, callJson(tokenB, "GET", "/api/host/payment-submissions/" + sub1Id, null).statusCode());
        assertEquals(404, callJson(tokenB, "POST", "/api/host/payment-submissions/" + sub1Id + "/confirm", Map.of()).statusCode());
        assertEquals(404, callJson(tokenB, "POST", "/api/host/payment-submissions/" + sub1Id + "/reject", Map.of("reviewNote", "Hack")).statusCode());
        assertEquals(404, callJson(tokenTenantB1, "POST", "/api/tenant/invoices/" + billQrOldId + "/payment-submissions", Map.of(
                "amount", new BigDecimal("100000"), "paidOn", today.toString()
        )).statusCode());

        // Landlord A lists PENDING queue
        var queueRes = callJson(tokenA, "GET", "/api/host/payment-submissions?status=PENDING&propertyId=" + fixA1.property().getPropertyId(), null);
        assertEquals(200, queueRes.statusCode(), queueRes.body());
        JsonNode queueData = json.readTree(queueRes.body()).path("data");
        assertEquals(1, queueData.path("pendingCount").asInt());
        assertEquals(sub1Id, queueData.path("items").get(0).path("id").asLong());

        // 9. Reject requires reason -> blank rejected 400; with reason -> REJECTED & debt untouched!
        assertEquals(400, callJson(tokenA, "POST", "/api/host/payment-submissions/" + sub1Id + "/reject", Map.of("reviewNote", "   ")).statusCode());
        var rejectRes = callJson(tokenA, "POST", "/api/host/payment-submissions/" + sub1Id + "/reject", Map.of(
                "reviewNote", "Chưa nhận được giao dịch 2 triệu trong sao kê."
        ));
        assertEquals(200, rejectRes.statusCode(), rejectRes.body());
        assertEquals("0", json.readTree(rejectRes.body()).path("data").path("bill").path("paidAmount").asText());
        assertTrue(notices.findByRecipient_UserId(tenantA1.getUserId()).stream()
                .anyMatch(n -> "PAYMENT_PROOF_REJECTED".equals(n.getKind())), "Tenant must be notified on rejection");

        // 10. Tenant resubmits after rejection -> Landlord confirms DIFFERENT actual amount (1,500,000 instead of 2,000,000) on OVERDUE bill!
        var submit2Res = callJson(tokenTenantA1, "POST", "/api/tenant/invoices/" + billQrOldId + "/payment-submissions", Map.of(
                "amount", new BigDecimal("2000000"),
                "paidOn", today.toString(),
                "note", "Gửi lại biên lai đợt 1",
                "idempotencyKey", "idem-" + UUID.randomUUID()
        ));
        assertEquals(200, submit2Res.statusCode(), submit2Res.body());
        long sub2Id = json.readTree(submit2Res.body()).path("data").path("paymentProofs").get(0).path("id").asLong();

        // Overpayment on confirm (> 3,000,000) must be REJECTED (never silently clipped!)
        assertEquals(400, callJson(tokenA, "POST", "/api/host/payment-submissions/" + sub2Id + "/confirm", Map.of(
                "confirmedAmount", new BigDecimal("3500000"),
                "receivedOn", today.toString(),
                "method", "TRANSFER"
        )).statusCode());

        // Confirm partial custom amount 1,500,000 -> PARTIAL + still OVERDUE!
        var confirm2Res = callJson(tokenA, "POST", "/api/host/payment-submissions/" + sub2Id + "/confirm", Map.of(
                "confirmedAmount", new BigDecimal("1500000"),
                "receivedOn", today.toString(),
                "method", "TRANSFER",
                "reviewNote", "Thực nhận 1.500.000đ đợt 1"
        ));
        assertEquals(200, confirm2Res.statusCode(), confirm2Res.body());
        JsonNode billAfterPartial = json.readTree(confirm2Res.body()).path("data").path("bill");
        assertEquals("PARTIAL", billAfterPartial.path("status").asText());
        assertEquals("1500000", billAfterPartial.path("paidAmount").asText());
        assertEquals("1500000", billAfterPartial.path("outstanding").asText());
        assertTrue(billAfterPartial.path("overdue").asBoolean(), "Partially paid invoice past due date MUST remain overdue!");

        // Duplicate confirmation of sub2Id must be rejected 409!
        assertEquals(409, callJson(tokenA, "POST", "/api/host/payment-submissions/" + sub2Id + "/confirm", Map.of()).statusCode());

        // 11. Concurrency test: Tenant submits remaining 1,500,000, 4 threads confirm simultaneously -> strictly 1 succeeds, no double credit!
        var submit3Res = callJson(tokenTenantA1, "POST", "/api/tenant/invoices/" + billQrOldId + "/payment-submissions", Map.of(
                "amount", new BigDecimal("1500000"),
                "paidOn", today.toString(),
                "note", "Chuyển nốt 1.5 triệu",
                "idempotencyKey", "idem-" + UUID.randomUUID()
        ));
        assertEquals(200, submit3Res.statusCode(), submit3Res.body());
        long sub3Id = json.readTree(submit3Res.body()).path("data").path("paymentProofs").get(0).path("id").asLong();

        ExecutorService pool = Executors.newFixedThreadPool(4);
        CountDownLatch gate = new CountDownLatch(1);
        List<Future<Integer>> raceFutures = new ArrayList<>();
        for (int i = 0; i < 4; i++) {
            raceFutures.add(pool.submit(() -> {
                gate.await();
                return callJson(tokenA, "POST", "/api/host/payment-submissions/" + sub3Id + "/confirm", Map.of(
                        "confirmedAmount", new BigDecimal("1500000"),
                        "receivedOn", today.toString(),
                        "method", "TRANSFER"
                )).statusCode();
            }));
        }
        gate.countDown();
        int okCount = 0;
        for (Future<Integer> f : raceFutures) {
            int status = f.get(20, TimeUnit.SECONDS);
            if (status == 200) okCount++;
            else assertEquals(409, status, "Concurrent loser must fail with 409 Conflict");
        }
        pool.shutdownNow();
        assertEquals(1, okCount, "Strictly ONE concurrent confirmation may succeed!");

        // Verify billQrOldId is now PAID with exact total = 3,000,000 (NO double-credit!)
        RoomBill settled = bills.findById(billQrOldId).orElseThrow();
        assertEquals(0, settled.getPaidAmount().compareTo(new BigDecimal("3000000")));
        assertEquals(2, payments.findByBillIdOrderByPaidOnDescIdDesc(billQrOldId).size());

        // Already PAID invoice rejects new payment, new submission, and /payment-qr
        assertEquals(409, callJson(tokenTenantA1, "POST", "/api/tenant/invoices/" + billQrOldId + "/payment-submissions", Map.of(
                "amount", new BigDecimal("100000"), "paidOn", today.toString()
        )).statusCode());
        assertEquals(409, callJson(tokenA, "POST", "/api/host/invoices/" + billQrOldId + "/payments", Map.of(
                "requestKey", UUID.randomUUID().toString(),
                "amount", new BigDecimal("100000"),
                "paidOn", today.toString(),
                "method", "CASH"
        )).statusCode());
        assertEquals(409, callBytes(tokenTenantA1, "/api/invoices/" + billQrOldId + "/payment-qr").statusCode());

        // 12. Landlord direct manual payment + zero/negative/overpayment checks + GET /api/host/invoices/{id}/payments
        assertEquals(400, callJson(tokenA, "POST", "/api/host/invoices/" + billManualId + "/payments", Map.of(
                "requestKey", UUID.randomUUID().toString(),
                "amount", BigDecimal.ZERO,
                "paidOn", today.toString(),
                "method", "CASH"
        )).statusCode());
        assertEquals(400, callJson(tokenA, "POST", "/api/host/invoices/" + billManualId + "/payments", Map.of(
                "requestKey", UUID.randomUUID().toString(),
                "amount", new BigDecimal("-50000"),
                "paidOn", today.toString(),
                "method", "CASH"
        )).statusCode());
        assertEquals(400, callJson(tokenA, "POST", "/api/host/invoices/" + billManualId + "/payments", Map.of(
                "requestKey", UUID.randomUUID().toString(),
                "amount", new BigDecimal("3000000"),
                "paidOn", today.toString(),
                "method", "CASH"
        )).statusCode());

        var directPayRes = callJson(tokenA, "POST", "/api/host/invoices/" + billManualId + "/payments", Map.of(
                "requestKey", UUID.randomUUID().toString(),
                "amount", new BigDecimal("1000000"),
                "paidOn", today.toString(),
                "method", "CASH",
                "note", "Thu tiền mặt trực tiếp đợt 1"
        ));
        assertEquals(200, directPayRes.statusCode(), directPayRes.body());
        var listPayRes = callJson(tokenA, "GET", "/api/host/invoices/" + billManualId + "/payments", null);
        assertEquals(200, listPayRes.statusCode(), listPayRes.body());
        assertEquals(1, json.readTree(listPayRes.body()).path("data").size());
        assertEquals("MANUAL_HOST", json.readTree(listPayRes.body()).path("data").get(0).path("paymentSource").asText());

        // 13. CANCELLED invoice rejects payment, tenant submission, and QR generation
        RoomBill cancelledBill = bills.findById(billQrNewId).orElseThrow();
        cancelledBill.setCancelledAt(Instant.now());
        bills.saveAndFlush(cancelledBill);

        assertEquals(409, callJson(tokenTenantA1, "POST", "/api/tenant/invoices/" + billQrNewId + "/payment-submissions", Map.of(
                "amount", new BigDecimal("500000"), "paidOn", today.toString()
        )).statusCode());
        assertEquals(409, callJson(tokenA, "POST", "/api/host/invoices/" + billQrNewId + "/payments", Map.of(
                "requestKey", UUID.randomUUID().toString(),
                "amount", new BigDecimal("500000"),
                "paidOn", today.toString(),
                "method", "TRANSFER"
        )).statusCode());
        assertEquals(409, callBytes(tokenTenantA1, "/api/invoices/" + billQrNewId + "/payment-qr").statusCode());

        // 14. Audit logs & notifications verified
        var logsA = auditLogs.findTop100ByLandlordIdOrderByCreatedAtDescIdDesc(landlordA.getUserId());
        assertTrue(logsA.stream().anyMatch(l -> "PAYMENT_SUBMISSION_CONFIRMED".equals(l.getAction())));
        assertTrue(logsA.stream().anyMatch(l -> "PAYMENT_SUBMISSION_REJECTED".equals(l.getAction())));
        assertTrue(logsA.stream().anyMatch(l -> "PAYMENT_RECORDED".equals(l.getAction())));
        assertTrue(notices.findByRecipient_UserId(landlordA.getUserId()).stream()
                .anyMatch(n -> "PAYMENT_PROOF_SUBMITTED".equals(n.getKind())));
        assertTrue(notices.findByRecipient_UserId(tenantA1.getUserId()).stream()
                .anyMatch(n -> "PAYMENT_CONFIRMED".equals(n.getKind())));
    }
}
