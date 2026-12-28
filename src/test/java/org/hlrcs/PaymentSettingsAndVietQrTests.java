/*
 * Module Thanh toán, hóa đơn và đặt cọc · Kiểm thử.
 * Bao phủ các hành vi của thanh toán · cấu hình · mã QR qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «RoomTenancy.java», «UserRole.java», «UserStatus.java», «VietQrPayloadValidator.java», «BankAccountRepository.java», «InvoicePaymentSnapshotRepository.java», «PaymentAuditLogRepository.java».
 * Điểm đọc đầu tiên gồm «PaymentSettingsAndVietQrTests», «createUser», «RoomFixture», «createPropertyWithRoom101», «callJson», «callBytes», «decodeQrPngBytes».
 * PaymentSettingsAndVietQrTests.java · F01922 · docs/modules/M02.md. Bảng liên quan gồm users, properties, room_types, rooms.
 */
package org.hlrcs;

import com.google.zxing.BinaryBitmap;
import com.google.zxing.LuminanceSource;
import com.google.zxing.client.j2se.BufferedImageLuminanceSource;
import com.google.zxing.common.HybridBinarizer;
import com.google.zxing.qrcode.QRCodeReader;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.UserRole;
import org.hlrcs.entity.enums.UserStatus;
import org.hlrcs.payment.vietqr.VietQrPayloadValidator;
import org.hlrcs.repository.*;
import org.hlrcs.security.JwtTokenProvider;
import org.hlrcs.service.BankDirectoryService;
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
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.math.BigDecimal;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.*;
import java.util.concurrent.*;

import static org.junit.jupiter.api.Assertions.*;

/* Kiểm thử các trường hợp của thanh toán · cấu hình · mã QR. */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {"app.maps.vietmap.enabled=false"})
@ActiveProfiles("test")
@TestPropertySource("classpath:application-test.properties")
class PaymentSettingsAndVietQrTests {

    @Autowired UserRepository users;
    @Autowired PropertyRepository properties;
    @Autowired RoomTypeRepository roomTypes;
    @Autowired RoomRepository rooms;
    @Autowired RoomTenancyRepository tenancies;
    @Autowired BankAccountRepository bankAccounts;
    @Autowired InvoicePaymentSnapshotRepository snapshots;
    @Autowired PaymentAuditLogRepository auditLogs;
    @Autowired BankDirectoryService bankDirectory;
    @Autowired VietQrPayloadValidator vietQrValidator;
    @Autowired JwtTokenProvider tokens;
    @Autowired PasswordEncoder passwordEncoder;
    @Autowired ObjectMapper json;
    @Autowired Environment env;

    private final HttpClient http = HttpClient.newHttpClient();

    /*
     * Thao tác chính đi qua «users.save», «User.builder», «UUID.randomUUID», «passwordEncoder.encode».
     * Đầu vào gồm «role» (UserRole), «name» · tên (String), «phone» · điện thoại (String).
     * Trả về «User».
     * Điểm gọi trong mã gồm «PaymentSettingsAndVietQrTests.fullMultiTenantPaymentSettingsDynamicVietQrSnapshotsAndSecuritySuite».
     * H09844 · users.
     */
    private User createUser(UserRole role, String name, String phone) {
        return users.save(User.builder()
                .email("pay-" + UUID.randomUUID() + "@test.invalid")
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
     * Đầu vào gồm «owner» (User), «propName» (String), «tenantName» (String), «tenantPhone» (String), «monthlyRent» (BigDecimal), «monthStart» (LocalDate).
     * Trả về «RoomFixture».
     * Điểm gọi trong mã gồm «PaymentSettingsAndVietQrTests.fullMultiTenantPaymentSettingsDynamicVietQrSnapshotsAndSecuritySuite».
     * H09845 · properties, room_types, rooms.
     */
    private RoomFixture createPropertyWithRoom101(User owner, String propName, String tenantName, String tenantPhone,
                                                  BigDecimal monthlyRent, LocalDate monthStart) {
        var prop = properties.save(Property.builder()
                .owner(owner).name(propName).address("Hòa Lạc, Hà Nội").status("ACTIVE").build());
        var rt = roomTypes.save(RoomType.builder()
                .property(prop).roomType("Tiêu chuẩn").price(monthlyRent)
                .internetPrice(BigDecimal.ZERO).servicePrice(BigDecimal.ZERO).build());
        var room = rooms.save(Room.builder()
                .property(prop).roomType(rt).roomNumber("101").floor("Tầng 1").status("OCCUPIED")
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
     * Thao tác chính đi qua «HttpRequest.newBuilder», «URI.create», «env.getProperty», «req.header», «http.send».
     * Đầu vào gồm «token» (String), «method» (String), «path» (String), «body» · nội dung gửi (Object).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «PaymentSettingsAndVietQrTests.fullMultiTenantPaymentSettingsDynamicVietQrSnapshotsAndSecuritySuite», «PaymentSettingsAndVietQrTests.draftAndIssue».
     */
    private HttpResponse<String> callJson(String token, String method, String path, Object body) throws Exception {
        var req = HttpRequest.newBuilder(URI.create("http://localhost:" + env.getProperty("local.server.port") + path));
        if (token != null) req.header("Authorization", "Bearer " + token);
        if (body != null) req.header("Content-Type", "application/json");
        return http.send(
                req.method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(json.writeValueAsString(body))).build(),
                HttpResponse.BodyHandlers.ofString());
    }

    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «URI.create», «env.getProperty», «req.header», «http.send».
     * Đầu vào gồm «token» (String), «path» (String).
     * Trả về «HttpResponse<byte[]>».
     * Điểm gọi trong mã gồm «PaymentSettingsAndVietQrTests.fullMultiTenantPaymentSettingsDynamicVietQrSnapshotsAndSecuritySuite».
     */
    private HttpResponse<byte[]> callBytes(String token, String path) throws Exception {
        var req = HttpRequest.newBuilder(URI.create("http://localhost:" + env.getProperty("local.server.port") + path))
                .GET();
        if (token != null) req.header("Authorization", "Bearer " + token);
        return http.send(req.build(), HttpResponse.BodyHandlers.ofByteArray());
    }

    /*
     * Thao tác chính đi qua «ImageIO.read», «assertNotNull».
     * Đầu vào gồm «pngBytes» (byte[]).
     * Trả về «String».
     * Điểm gọi trong mã gồm «PaymentSettingsAndVietQrTests.fullMultiTenantPaymentSettingsDynamicVietQrSnapshotsAndSecuritySuite».
     */
    private String decodeQrPngBytes(byte[] pngBytes) throws Exception {
        BufferedImage image = ImageIO.read(new ByteArrayInputStream(pngBytes));
        assertNotNull(image, "QR PNG image must be readable");
        LuminanceSource source = new BufferedImageLuminanceSource(image);
        BinaryBitmap bitmap = new BinaryBitmap(new HybridBinarizer(source));
        return new QRCodeReader().decode(bitmap, Map.of(com.google.zxing.DecodeHintType.TRY_HARDER, Boolean.TRUE)).getText();
    }

    /*
     * Thao tác chính đi qua «YearMonth.now», «ZoneId.of», «ym.atDay», «LocalDate.now», «createUser».
     * Có nhánh phát sinh «RuntimeException».
     * H09849 · bank_accounts, invoice_payment_snapshots, room_tenancies. T01003 đối chiếu qua assertEquals, assertTrue, assertFalse.
     */
    @Test
    void fullMultiTenantPaymentSettingsDynamicVietQrSnapshotsAndSecuritySuite() throws Exception {
        YearMonth ym = YearMonth.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        LocalDate monthStart = ym.atDay(1);
        LocalDate today = LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));

        // Fixtures: Landlord A (2 properties, both Room 101), Landlord B (1 property, Room 101), Tenant A1, Tenant A2, Tenant B1
        var landlordA = createUser(UserRole.ROOM_HOST, "Chủ trọ A", "0901110001");
        var landlordB = createUser(UserRole.ROOM_HOST, "Chủ trọ B", "0901110002");
        var tenantA1 = createUser(UserRole.USER, "Người thuê A1", "0911000101");
        var tenantA2 = createUser(UserRole.USER, "Người thuê A2", "0911000102");
        var tenantB1 = createUser(UserRole.USER, "Người thuê B1", "0911000201");

        String tokenA = tokens.generateTokenFromUser(landlordA);
        String tokenB = tokens.generateTokenFromUser(landlordB);
        String tokenTenantA1 = tokens.generateTokenFromUser(tenantA1);
        String tokenTenantB1 = tokens.generateTokenFromUser(tenantB1);

        var fixA1 = createPropertyWithRoom101(landlordA, "Nhà trọ A1", "Người thuê A1", "0911000101", new BigDecimal("3750000"), monthStart);
        var fixA2 = createPropertyWithRoom101(landlordA, "Nhà trọ A2", "Người thuê A2", "0911000102", new BigDecimal("2500000"), monthStart);
        var fixB1 = createPropertyWithRoom101(landlordB, "Nhà trọ B1", "Người thuê B1", "0911000201", new BigDecimal("3000000"), monthStart);

        // 0. Bank directory available via GET /api/banks (cached, never hardcoded on frontend)
        var banksRes = callJson(tokenA, "GET", "/api/banks?q=VCB", null);
        assertEquals(200, banksRes.statusCode(), banksRes.body());
        JsonNode vcbList = json.readTree(banksRes.body()).path("data");
        assertTrue(vcbList.size() >= 1);
        assertEquals("970436", vcbList.get(0).path("bin").asText());

        // Test case 23: External bank API error falls back cleanly to cache
        var syncOutcome = bankDirectory.syncWithFetcher(() -> {
            throw new RuntimeException("Simulated VietQR upstream timeout");
        });
        assertFalse(syncOutcome.syncedFromApi());
        assertTrue(syncOutcome.usedCacheFallback());
        assertTrue(syncOutcome.totalBanks() >= 15);

        // Test case 1 & 3: Add valid bank account with LEADING ZEROS preserved ("001234567890")
        var createA1Res = callJson(tokenA, "POST", "/api/host/bank-accounts", Map.of(
                "bankBin", "970436", // VCB
                "accountNumber", "001234567890",
                "accountHolder", "NGUYEN VAN CHU A",
                "nickname", "TK VCB chính",
                "setAsDefault", true
        ));
        assertEquals(200, createA1Res.statusCode(), createA1Res.body());
        JsonNode accA1 = json.readTree(createA1Res.body()).path("data");
        long accA1Id = accA1.path("id").asLong();
        assertEquals("001234567890", accA1.path("accountNumber").asText(), "Leading zeros MUST be preserved!");
        assertTrue(accA1.path("defaultAccount").asBoolean());
        assertEquals("MANUAL_ACCOUNT", accA1.path("setupMethod").asText());
        assertTrue(accA1.path("verificationStatus").isMissingNode(), "Must not expose bank verification status");
        assertTrue(accA1.path("providerConnectionStatus").isMissingNode(), "Must not expose Bank Hub connection status");

        // Test case 2: Prevent duplicate bank account within same landlord
        var dupRes = callJson(tokenA, "POST", "/api/host/bank-accounts", Map.of(
                "bankBin", "970436",
                "accountNumber", "001234567890",
                "accountHolder", "NGUYEN VAN CHU A"
        ));
        assertEquals(409, dupRes.statusCode(), dupRes.body());

        // Add second account for Landlord A (MBBank)
        var createA2Res = callJson(tokenA, "POST", "/api/host/bank-accounts", Map.of(
                "bankBin", "970422", // MB
                "accountNumber", "0099887766",
                "accountHolder", "NGUYEN VAN CHU A",
                "nickname", "TK MB phụ",
                "setAsDefault", false
        ));
        assertEquals(200, createA2Res.statusCode(), createA2Res.body());
        long accA2Id = json.readTree(createA2Res.body()).path("data").path("id").asLong();

        // Add one account for Landlord B (Techcombank)
        var createB1Res = callJson(tokenB, "POST", "/api/host/bank-accounts", Map.of(
                "bankBin", "970407", // TCB
                "accountNumber", "19033445566",
                "accountHolder", "TRAN THI CHU B",
                "nickname", "TK TCB B",
                "setAsDefault", true
        ));
        assertEquals(200, createB1Res.statusCode(), createB1Res.body());
        long accB1Id = json.readTree(createB1Res.body()).path("data").path("id").asLong();

        // Multi-tenant isolation: Landlord A CANNOT view or modify Landlord B's bank account!
        assertEquals(404, callJson(tokenA, "GET", "/api/host/bank-accounts/" + accB1Id, null).statusCode());
        assertEquals(404, callJson(tokenA, "PATCH", "/api/host/bank-accounts/" + accB1Id + "/default", null).statusCode());

        // Test case 4 & 5: Concurrent setDefault calls NEVER create two default accounts!
        ExecutorService pool = Executors.newFixedThreadPool(4);
        CountDownLatch startGate = new CountDownLatch(1);
        List<Future<Integer>> futures = new ArrayList<>();
        for (int i = 0; i < 4; i++) {
            final long targetId = (i % 2 == 0) ? accA1Id : accA2Id;
            futures.add(pool.submit(() -> {
                startGate.await();
                return callJson(tokenA, "PATCH", "/api/host/bank-accounts/" + targetId + "/default", null).statusCode();
            }));
        }
        startGate.countDown();
        for (Future<Integer> f : futures) {
            int code = f.get(15, TimeUnit.SECONDS);
            assertTrue(code == 200 || code == 409, "Expected 200 or 409 on concurrent default switch, got " + code);
        }
        pool.shutdownNow();
        long defaultCountA = bankAccounts.findByLandlordIdOrderByDefaultAccountDescStatusAscCreatedAtDesc(landlordA.getUserId())
                .stream().filter(BankAccount::isDefaultAccount).count();
        assertEquals(1L, defaultCountA, "Landlord A MUST have strictly 1 active default account after concurrent updates!");

        // Explicitly restore accA1 (VCB 001234567890) as Landlord A's default
        assertEquals(200, callJson(tokenA, "PATCH", "/api/host/bank-accounts/" + accA1Id + "/default", null).statusCode());

        // Draft static QR preview without persisting to database (POST /api/host/bank-accounts/qr-preview)
        long countBeforeDraftQr = bankAccounts.count();
        var draftQrRes = callJson(tokenA, "POST", "/api/host/bank-accounts/qr-preview", Map.of(
                "bankBin", "970436",
                "accountNumber", "001234567890",
                "accountHolder", "NGUYEN VAN CHU A"
        ));
        assertEquals(200, draftQrRes.statusCode(), draftQrRes.body());
        assertEquals(countBeforeDraftQr, bankAccounts.count(), "Draft QR preview must NOT persist a bank account");
        String draftQrPayload = json.readTree(draftQrRes.body()).path("data").path("qrPayload").asText();
        var decodedDraftQr = vietQrValidator.parseAndValidate(draftQrPayload);
        assertEquals("11", decodedDraftQr.pointOfInitiation());
        assertEquals("970436", decodedDraftQr.bankBin());
        assertEquals("001234567890", decodedDraftQr.accountNumber());
        assertNull(decodedDraftQr.amount());
        assertTrue(decodedDraftQr.crcValid());
        assertTrue(json.readTree(draftQrRes.body()).path("data").path("qrPngDataUrl").asText().startsWith("data:image/png;base64,"));

        // Static QR preview without amount (Tag 01 = 11, no Tag 54)
        var staticQrRes = callJson(tokenA, "GET", "/api/host/bank-accounts/" + accA1Id + "/qr-preview", null);
        assertEquals(200, staticQrRes.statusCode(), staticQrRes.body());
        String staticPayload = json.readTree(staticQrRes.body()).path("data").path("qrPayload").asText();
        var decodedStatic = vietQrValidator.parseAndValidate(staticPayload);
        assertEquals("11", decodedStatic.pointOfInitiation());
        assertEquals("970436", decodedStatic.bankBin());
        assertEquals("001234567890", decodedStatic.accountNumber());
        assertNull(decodedStatic.amount());

        // Test case 6: Assign custom bank account (accA2 MB) to Property A2
        var assignA2Res = callJson(tokenA, "PUT", "/api/host/properties/" + fixA2.property().getPropertyId() + "/payment-settings", Map.of(
                "useDefaultAccount", false,
                "bankAccountId", accA2Id
        ));
        assertEquals(200, assignA2Res.statusCode(), assignA2Res.body());
        assertEquals("VALID_CUSTOM", json.readTree(assignA2Res.body()).path("data").path("resolutionStatus").asText());

        // Test case 7: Cannot assign Landlord B's bank account to Landlord A's property OR Landlord A's account to Landlord B's property!
        assertEquals(403, callJson(tokenA, "PUT", "/api/host/properties/" + fixA1.property().getPropertyId() + "/payment-settings", Map.of(
                "useDefaultAccount", false,
                "bankAccountId", accB1Id
        )).statusCode());
        assertEquals(404, callJson(tokenA, "PUT", "/api/host/properties/" + fixB1.property().getPropertyId() + "/payment-settings", Map.of(
                "useDefaultAccount", false,
                "bankAccountId", accA1Id
        )).statusCode());

        // Invoice display settings: enabling VietQR enforces showBankInformation & showTransferContent = true
        var invSettingsRes = callJson(tokenA, "PUT", "/api/host/invoice-payment-settings", Map.of(
                "allowedPaymentMethods", "BOTH",
                "showQr", true,
                "showBankInformation", false,
                "showTransferContent", false,
                "paymentInstruction", "Quét mã QR để thanh toán trực tiếp cho chủ trọ A."
        ));
        assertEquals(200, invSettingsRes.statusCode(), invSettingsRes.body());
        JsonNode invSetData = json.readTree(invSettingsRes.body()).path("data");
        assertTrue(invSetData.path("showQr").asBoolean());
        assertTrue(invSetData.path("showBankInformation").asBoolean());
        assertTrue(invSetData.path("showTransferContent").asBoolean());

        // Test case 8: Create & issue invoices for Room "101" in Property A1, Property A2, and Property B1!
        long billA1Id = draftAndIssue(tokenA, fixA1, ym, new BigDecimal("3750000"));
        long billA2Id = draftAndIssue(tokenA, fixA2, ym, new BigDecimal("2500000"));
        long billB1Id = draftAndIssue(tokenB, fixB1, ym, new BigDecimal("3000000"));

        // Test case 17: Issuing same invoice again is idempotent (no duplicate snapshot or changed payment code)
        var snapBefore = snapshots.findByInvoiceId(billA1Id).orElseThrow();
        var reIssueRes = callJson(tokenA, "POST", "/api/host/room-billing/" + billA1Id + "/issue", Map.of("revision", 0));
        assertEquals(200, reIssueRes.statusCode(), reIssueRes.body());
        var snapAfter = snapshots.findByInvoiceId(billA1Id).orElseThrow();
        assertEquals(snapBefore.getId(), snapAfter.getId());
        assertEquals(snapBefore.getPaymentCode(), snapAfter.getPaymentCode());

        // Test case 9: Payment codes for Room 101 across properties are distinct, uppercase ASCII, NOT room number or PII
        var snapA1 = snapshots.findByInvoiceId(billA1Id).orElseThrow();
        var snapA2 = snapshots.findByInvoiceId(billA2Id).orElseThrow();
        var snapB1 = snapshots.findByInvoiceId(billB1Id).orElseThrow();
        assertNotEquals(snapA1.getPaymentCode(), snapA2.getPaymentCode());
        assertNotEquals(snapA1.getPaymentCode(), snapB1.getPaymentCode());
        assertTrue(snapA1.getPaymentCode().matches("^[A-Z0-9]{6,16}$"));
        assertFalse(snapA1.getPaymentCode().contains("101"), "Payment code must not rely on room number");

        // Test case 10, 11, 12, 13: Fetch real PNG QR bytes for A1, A2, B1 -> decode via independent ZXing -> validate EMVCo TLV & CRC16!
        byte[] qrA1Png = callBytes(tokenTenantA1, "/api/invoices/" + billA1Id + "/payment-qr?format=png").body();
        String decodedPayloadA1 = decodeQrPngBytes(qrA1Png);
        var parsedA1 = vietQrValidator.parseAndValidate(decodedPayloadA1);
        assertEquals("01", parsedA1.payloadFormatIndicator());
        assertEquals("12", parsedA1.pointOfInitiation());
        assertEquals("A000000727", parsedA1.guid());
        assertEquals("QRIBFTTA", parsedA1.serviceCode());
        assertEquals("970436", parsedA1.bankBin()); // Landlord A default VCB
        assertEquals("001234567890", parsedA1.accountNumber()); // Leading zeros preserved in real QR!
        assertEquals("704", parsedA1.currencyCode());
        assertEquals(0, new BigDecimal("3750000").compareTo(parsedA1.amount()));
        assertEquals("VN", parsedA1.countryCode());
        assertEquals(snapA1.getTransferContent(), parsedA1.transferContent());
        assertTrue(parsedA1.transferContent().contains("P101") && parsedA1.transferContent().contains("PHONG")
                && parsedA1.transferContent().length() <= 25);
        assertTrue(parsedA1.crcValid());

        byte[] qrA2Png = callBytes(tokenA, "/api/invoices/" + billA2Id + "/payment-qr?format=png").body();
        var parsedA2 = vietQrValidator.parseAndValidate(decodeQrPngBytes(qrA2Png));
        assertEquals("970422", parsedA2.bankBin()); // Property A2 custom MB account!
        assertEquals("0099887766", parsedA2.accountNumber());
        assertEquals(0, new BigDecimal("2500000").compareTo(parsedA2.amount()));

        byte[] qrB1Png = callBytes(tokenTenantB1, "/api/invoices/" + billB1Id + "/payment-qr?format=png").body();
        var parsedB1 = vietQrValidator.parseAndValidate(decodeQrPngBytes(qrB1Png));
        assertEquals("970407", parsedB1.bankBin()); // Landlord B TCB account!
        assertEquals("19033445566", parsedB1.accountNumber());
        assertEquals(0, new BigDecimal("3000000").compareTo(parsedB1.amount()));

        // Test case 18: Tenant A1 CANNOT view Tenant B1's invoice details, QR, or submit confirmation!
        assertEquals(404, callJson(tokenTenantA1, "GET", "/api/invoices/" + billB1Id + "/payment-details", null).statusCode());
        assertEquals(404, callBytes(tokenTenantA1, "/api/invoices/" + billB1Id + "/payment-qr?format=png").statusCode());
        assertEquals(404, callJson(tokenTenantA1, "POST", "/api/tenant/invoices/" + billB1Id + "/payment-confirmation", Map.of(
                "amount", "3000000", "paidOn", today.toString(), "note", "Unauthorized"
        )).statusCode());

        // Test case 15: Changing Landlord A's default account to accA2 (MB) does NOT affect already-issued billA1 (still VCB 001234567890)!
        assertEquals(200, callJson(tokenA, "PATCH", "/api/host/bank-accounts/" + accA2Id + "/default", null).statusCode());
        var billA1DetailsAfterChange = callJson(tokenTenantA1, "GET", "/api/invoices/" + billA1Id + "/payment-details", null);
        assertEquals(200, billA1DetailsAfterChange.statusCode());
        JsonNode detailsA1 = json.readTree(billA1DetailsAfterChange.body()).path("data");
        assertEquals("970436", detailsA1.path("bankBin").asText());
        assertEquals("001234567890", detailsA1.path("accountNumber").asText());
        assertTrue(detailsA1.path("snapshotLocked").asBoolean());

        // Test case 22: Tenant clicks "Tôi đã chuyển khoản" -> creates PENDING confirmation, NEVER marks PAID or updates paidAmount!
        var confirmRes = callJson(tokenTenantA1, "POST", "/api/tenant/invoices/" + billA1Id + "/payment-confirmation", Map.of(
                "amount", "1000000",
                "paidOn", today.toString(),
                "note", "Em đã chuyển khoản 1 triệu đợt 1"
        ));
        assertEquals(200, confirmRes.statusCode(), confirmRes.body());
        JsonNode afterConfirm = json.readTree(confirmRes.body()).path("data");
        assertEquals("UNPAID", afterConfirm.path("summary").path("status").asText());
        assertEquals("0", afterConfirm.path("summary").path("paidAmount").asText());
        assertEquals("3750000", afterConfirm.path("summary").path("outstanding").asText());
        assertEquals("PENDING", afterConfirm.path("paymentProofs").get(0).path("status").asText());

        // Anti-spam check: rapid duplicate confirmation rejected with 409
        assertEquals(409, callJson(tokenTenantA1, "POST", "/api/tenant/invoices/" + billA1Id + "/payment-confirmation", Map.of(
                "amount", "1000000",
                "paidOn", today.toString(),
                "note", "Spam click"
        )).statusCode());

        // Test case 19 & 20: Host records partial manual payment of 1,000,000 -> remaining becomes 2,750,000; new QR encodes 2,750,000 with SAME paymentCode!
        var payPartial = callJson(tokenA, "POST", "/api/host/room-billing/" + billA1Id + "/payments", Map.of(
                "requestKey", UUID.randomUUID().toString(),
                "amount", "1000000",
                "paidOn", today.toString(),
                "method", "TRANSFER",
                "note", "Xác nhận chuyển khoản đợt 1"
        ));
        assertEquals(200, payPartial.statusCode(), payPartial.body());
        byte[] qrA1PartialPng = callBytes(tokenTenantA1, "/api/invoices/" + billA1Id + "/payment-qr?format=png").body();
        var parsedA1Partial = vietQrValidator.parseAndValidate(decodeQrPngBytes(qrA1PartialPng));
        assertEquals(0, new BigDecimal("2750000").compareTo(parsedA1Partial.amount()));
        assertEquals(snapA1.getTransferContent(), parsedA1Partial.transferContent());
        assertEquals("001234567890", parsedA1Partial.accountNumber());

        // Test case 21: Host records remaining 2,750,000 -> PAID; active QR disappears & /payment-qr returns 409!
        var payRest = callJson(tokenA, "POST", "/api/host/room-billing/" + billA1Id + "/payments", Map.of(
                "requestKey", UUID.randomUUID().toString(),
                "amount", "2750000",
                "paidOn", today.toString(),
                "method", "TRANSFER",
                "note", "Thanh toán phần còn lại"
        ));
        assertEquals(200, payRest.statusCode(), payRest.body());
        var paidDetailsRes = callJson(tokenTenantA1, "GET", "/api/invoices/" + billA1Id + "/payment-details", null);
        JsonNode paidDetails = json.readTree(paidDetailsRes.body()).path("data");
        assertEquals("PAID", paidDetails.path("status").asText());
        assertFalse(paidDetails.path("qrActive").asBoolean());
        assertTrue(paidDetails.path("qrPngDataUrl").isNull());
        assertEquals(409, callBytes(tokenTenantA1, "/api/invoices/" + billA1Id + "/payment-qr?format=png").statusCode());

        // Test case 16: Deactivating custom bank account (accA2) with forceDeactivate leaves Property A2 INVALID_CUSTOM_INACTIVE (never silently falls back!) & blocks issuing new bill!
        assertEquals(409, callJson(tokenA, "PATCH", "/api/host/bank-accounts/" + accA2Id + "/deactivate", Map.of()).statusCode());
        var forceDeactRes = callJson(tokenA, "PATCH", "/api/host/bank-accounts/" + accA2Id + "/deactivate", Map.of("forceDeactivate", true));
        assertEquals(200, forceDeactRes.statusCode(), forceDeactRes.body());
        assertTrue(json.readTree(forceDeactRes.body()).path("data").path("affectedUnpaidInvoiceCount").asLong() >= 1L);

        // Verify Property A2 is flagged INVALID_CUSTOM_INACTIVE (not silently switched to default!)
        var propSettingsRes = callJson(tokenA, "GET", "/api/host/properties/payment-settings", null);
        assertEquals(200, propSettingsRes.statusCode());
        JsonNode propsArr = json.readTree(propSettingsRes.body()).path("data").path("properties");
        String propA2Status = null;
        for (JsonNode item : propsArr) {
            if (item.path("propertyId").asInt() == fixA2.property().getPropertyId()) {
                propA2Status = item.path("resolutionStatus").asText();
            }
        }
        assertEquals("INVALID_CUSTOM_INACTIVE", propA2Status);

        // Attempt to issue a new bill on Property A2 for previous month -> MUST be rejected (400)!
        YearMonth prevYm = ym.minusMonths(1);
        var leasePrev = new RoomTenancy();
        leasePrev.setRoomId(fixA2.room().getRoomId());
        leasePrev.setOwnerId(landlordA.getUserId());
        leasePrev.setStartDate(prevYm.atDay(1));
        leasePrev.setEndDate(prevYm.atEndOfMonth());
        leasePrev.setClosedDate(prevYm.atEndOfMonth());
        leasePrev.setMonthlyRent(new BigDecimal("2500000"));
        leasePrev.setRentCycleMonths(1);
        leasePrev.setRentDueDay(5);
        leasePrev.setFirstRentDueDate(prevYm.atDay(1));
        leasePrev.addOccupant("Khách Tháng Trước", "0911000999", prevYm.atDay(1), true);
        leasePrev = tenancies.save(leasePrev);

        var draftInvalidRes = callJson(tokenA, "PUT", "/api/host/room-billing/draft", Map.of(
                "period", Map.of(
                        "propertyId", fixA2.property().getPropertyId(),
                        "roomId", fixA2.room().getRoomId(),
                        "tenancyKey", "t-" + leasePrev.getId(),
                        "month", prevYm.toString()
                ),
                "kind", "MAIN",
                "dueDate", prevYm.atDay(5).toString(),
                "rentAmount", "2500000",
                "includeUtilities", false,
                "charges", List.of()
        ));
        assertEquals(200, draftInvalidRes.statusCode(), draftInvalidRes.body());
        JsonNode draftInvalid = json.readTree(draftInvalidRes.body()).path("data");
        var issueInvalidRes = callJson(tokenA, "POST", "/api/host/room-billing/" + draftInvalid.path("id").asLong() + "/issue",
                Map.of("revision", draftInvalid.path("revision").asLong()));
        assertEquals(400, issueInvalidRes.statusCode(), "Must block issuing when property custom account is INACTIVE");

        // Verify Audit Logs were written AND never contain raw full account numbers!
        var logsA = auditLogs.findTop100ByLandlordIdOrderByCreatedAtDescIdDesc(landlordA.getUserId());
        assertTrue(logsA.size() >= 5);
        for (PaymentAuditLog entry : logsA) {
            assertFalse(entry.getSummary().contains("001234567890"), "Audit log must never expose full account number!");
            assertFalse(entry.getSummary().contains("0099887766"), "Audit log must never expose full account number!");
        }
    }

    /*
     * Thao tác chính đi qua «callJson», «fix.property», «fix.room», «fix.tenancy», «ym.toString».
     * Đầu vào gồm «token» (String), «fix» (RoomFixture), «ym» (YearMonth), «rent» (BigDecimal).
     * Trả về «long» với các giá trị trực tiếp như «billId».
     * Điểm gọi trong mã gồm «PaymentSettingsAndVietQrTests.fullMultiTenantPaymentSettingsDynamicVietQrSnapshotsAndSecuritySuite».
     */
    private long draftAndIssue(String token, RoomFixture fix, YearMonth ym, BigDecimal rent) throws Exception {
        var draftRes = callJson(token, "PUT", "/api/host/room-billing/draft", Map.of(
                "period", Map.of(
                        "propertyId", fix.property().getPropertyId(),
                        "roomId", fix.room().getRoomId(),
                        "tenancyKey", "t-" + fix.tenancy().getId(),
                        "month", ym.toString()
                ),
                "kind", "MAIN",
                "dueDate", ym.atDay(5).toString(),
                "rentAmount", rent.toPlainString(),
                "includeUtilities", false,
                "charges", List.of()
        ));
        assertEquals(200, draftRes.statusCode(), draftRes.body());
        JsonNode draft = json.readTree(draftRes.body()).path("data");
        long billId = draft.path("id").asLong();
        var issueRes = callJson(token, "POST", "/api/host/room-billing/" + billId + "/issue",
                Map.of("revision", draft.path("revision").asLong()));
        assertEquals(200, issueRes.statusCode(), issueRes.body());
        return billId;
    }
}
