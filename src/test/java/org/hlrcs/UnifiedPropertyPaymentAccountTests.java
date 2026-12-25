/*
 * Module Thanh toán, hóa đơn và đặt cọc · Kiểm thử.
 * Bao phủ các hành vi của nhà trọ · thanh toán · tài khoản qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «RoomTenancy.java», «RegistrationStatus.java», «UserRole.java», «UserStatus.java», «DepositLogRepository.java», «InvoicePaymentSnapshotRepository.java», «JwtTokenProvider.java».
 * Điểm đọc đầu tiên gồm «UnifiedPropertyPaymentAccountTests», «createHost», «PropertyFixture», «createApprovedProperty», «callJson», «seedLinkedSepayConnection», «encryptAesGcm».
 * UnifiedPropertyPaymentAccountTests.java · F01939 · docs/modules/M02.md. Bảng liên quan gồm users, property_registrations, properties, room_types.
 */
package org.hlrcs;

import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.RegistrationStatus;
import org.hlrcs.entity.enums.UserRole;
import org.hlrcs.entity.enums.UserStatus;
import org.hlrcs.repository.*;
import org.hlrcs.security.JwtTokenProvider;
import org.hlrcs.service.SepayBillingAccountBridge;
import org.hlrcs.service.SepayLinkService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.env.Environment;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;

/* Kiểm thử các trường hợp của nhà trọ · thanh toán · tài khoản. */
/**
 * End-to-end verification of the Unified Property Payment Account & Multi-Account SePay Reconciliation model:
 * - Each property uses ONE unified payment account for BOTH room deposits AND all invoices.
 * - Different properties of the same landlord can use DIFFERENT bank accounts and reconcile independently via SePay.
 * - Changing a property's payment account only affects NEW deposits & NEW invoices; existing snapshots stay immutable
 *   and continue reconciling against their original account.
 * - Duplicate webhooks are idempotent; cross-account transfers are rejected as ACCOUNT_MISMATCH.
 * - Unconfigured or static-QR properties cannot use automated SEPAY_TRANSFER deposits.
 * - Strict multi-tenant isolation prevents assigning another landlord's bank account or property.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {
        "app.maps.vietmap.enabled=false",
        "app.sepay.poll-enabled=false"
})
@ActiveProfiles("test")
@TestPropertySource("classpath:application-test.properties")
class UnifiedPropertyPaymentAccountTests {

    @Autowired UserRepository users;
    @Autowired PropertyRegistrationRepository registrations;
    @Autowired PropertyRepository properties;
    @Autowired RoomTypeRepository roomTypes;
    @Autowired RoomRepository rooms;
    @Autowired RoomTenancyRepository tenancies;
    @Autowired RoomBillRepository bills;
    @Autowired BankAccountRepository bankAccounts;
    @Autowired HostSubscriptionRepository hostSubscriptions;
    @Autowired SepayConnectionRepository sepayConnections;
    @Autowired DepositLogRepository depositLogs;
    @Autowired DepositTransactionLogRepository depositTxLogs;
    @Autowired InvoicePaymentSnapshotRepository invoiceSnapshots;
    @Autowired SepayBillingAccountBridge sepayBridge;
    @Autowired SepayLinkService sepayLinkService;
    @Autowired JwtTokenProvider tokens;
    @Autowired PasswordEncoder passwordEncoder;
    @Autowired ObjectMapper json;
    @Autowired Environment env;

    private final HttpClient http = HttpClient.newHttpClient();

    /*
     * Thao tác chính đi qua «users.save», «User.builder», «UUID.randomUUID», «passwordEncoder.encode», «sub.setHostId».
     * Đầu vào gồm «name» · tên (String), «phone» · điện thoại (String).
     * Trả về «User» với các giá trị trực tiếp như «host».
     * Điểm gọi trong mã gồm «UnifiedPropertyPaymentAccountTests.unifiedPropertyPaymentAccountMultiAccountReconciliationSnapshotImmutabilityAndIsolation».
     * H10109 · users.
     */
    private User createHost(String name, String phone) {
        User host = users.save(User.builder()
                .email("unified-" + UUID.randomUUID() + "@test.invalid")
                .fullName(name)
                .phoneNumber(phone)
                .passwordHash(passwordEncoder.encode("SecretPass123!"))
                .role(UserRole.ROOM_HOST)
                .status(UserStatus.ACTIVE)
                .build());
        var sub = new HostSubscription();
        sub.setHostId(host.getUserId());
        sub.setActiveHostId(host.getUserId());
        sub.setPlanName("Pro Test");
        sub.setPlanType("PAID");
        sub.setPrice(BigDecimal.valueOf(299000));
        sub.setSheetSync(true);
        sub.setUtilityBilling(true);
        sub.setEInvoice(true);
        sub.setRoomDeposit(true);
        sub.setStartsAt(Instant.now().minusSeconds(60));
        sub.setExpiresAt(Instant.now().plusSeconds(86400 * 30L));
        hostSubscriptions.saveAndFlush(sub);
        return host;
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý nhà trọ. */
    private record PropertyFixture(Property property, Room vacantRoom, Room occupiedRoom, RoomTenancy tenancy) {}

    /*
     * Thao tác chính đi qua «registrations.save», «PropertyRegistration.builder», «properties.save», «Property.builder», «roomTypes.save».
     * Đầu vào gồm «owner» (User), «name» · tên (String), «tenantPhone» (String), «monthStart» (LocalDate).
     * Trả về «PropertyFixture».
     * Điểm gọi trong mã gồm «UnifiedPropertyPaymentAccountTests.unifiedPropertyPaymentAccountMultiAccountReconciliationSnapshotImmutabilityAndIsolation».
     * H10110 · property_registrations, properties, room_types.
     */
    private PropertyFixture createApprovedProperty(User owner, String name, String tenantPhone, LocalDate monthStart) {
        var reg = registrations.save(PropertyRegistration.builder()
                .user(owner)
                .name(name)
                .address("Hòa Lạc, Hà Nội")
                .status(RegistrationStatus.APPROVED)
                .build());
        var prop = properties.save(Property.builder()
                .owner(owner)
                .registration(reg)
                .name(name)
                .address("Hòa Lạc, Hà Nội")
                .status("ACTIVE")
                .build());
        var rt = roomTypes.save(RoomType.builder()
                .property(prop)
                .roomType("Studio")
                .price(new BigDecimal("2500000"))
                .deposit(new BigDecimal("1000000"))
                .internetPrice(BigDecimal.ZERO)
                .servicePrice(BigDecimal.ZERO)
                .build());
        var vacant = rooms.save(Room.builder()
                .property(prop)
                .roomType(rt)
                .roomNumber("101")
                .floor("Tầng 1")
                .status("VACANT")
                .publicVisible(true)
                .build());
        var occupied = rooms.save(Room.builder()
                .property(prop)
                .roomType(rt)
                .roomNumber("102")
                .floor("Tầng 1")
                .status("OCCUPIED")
                .publicVisible(false)
                .leaseStartDate(monthStart)
                .leaseEndDate(monthStart.plusMonths(6))
                .build());
        var tenancy = new RoomTenancy();
        tenancy.setRoomId(occupied.getRoomId());
        tenancy.setOwnerId(owner.getUserId());
        tenancy.setActiveRoomId(occupied.getRoomId());
        tenancy.setStartDate(monthStart);
        tenancy.setEndDate(monthStart.plusMonths(6));
        tenancy.setMonthlyRent(new BigDecimal("2500000"));
        tenancy.setRentCycleMonths(1);
        tenancy.setRentDueDay(5);
        tenancy.setFirstRentDueDate(monthStart);
        tenancy.addOccupant("Khách thuê " + name, tenantPhone, monthStart, true);
        tenancy = tenancies.save(tenancy);
        return new PropertyFixture(prop, vacant, occupied, tenancy);
    }

    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «URI.create», «env.getProperty», «req.header», «headers.forEach».
     * Đầu vào gồm «token» (String), «method» (String), «path» (String), «body» · nội dung gửi (Object), «headers» (Map<String, String>).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «UnifiedPropertyPaymentAccountTests.callJson», «UnifiedPropertyPaymentAccountTests.unifiedPropertyPaymentAccountMultiAccountReconciliationSnapshotImmutabilityAndIsolation», «UnifiedPropertyPaymentAccountTests.createAndIssueBill».
     */
    private HttpResponse<String> callJson(String token, String method, String path, Object body, Map<String, String> headers) throws Exception {
        var req = HttpRequest.newBuilder(URI.create("http://localhost:" + env.getProperty("local.server.port") + path));
        if (token != null) req.header("Authorization", "Bearer " + token);
        if (body != null) req.header("Content-Type", "application/json");
        if (headers != null) headers.forEach(req::header);
        return http.send(
                req.method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(json.writeValueAsString(body))).build(),
                HttpResponse.BodyHandlers.ofString());
    }

    /*
     * Thao tác chính đi qua «callJson».
     * Đầu vào gồm «token» (String), «method» (String), «path» (String), «body» · nội dung gửi (Object).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «UnifiedPropertyPaymentAccountTests.callJson», «UnifiedPropertyPaymentAccountTests.unifiedPropertyPaymentAccountMultiAccountReconciliationSnapshotImmutabilityAndIsolation», «UnifiedPropertyPaymentAccountTests.createAndIssueBill».
     */
    private HttpResponse<String> callJson(String token, String method, String path, Object body) throws Exception {
        return callJson(token, method, path, body, null);
    }

    /*
     * Thao tác chính đi qua «conn.setOwnerId», «host.getUserId», «UUID.randomUUID», «env.getProperty», «java.security.MessageDigest.getInstance».
     * Đầu vào gồm «host» (User), «primarySepayAccountId» (String), «bankBin» (String), «bankCode» (String), «bankName» (String), «accNumber» (String).
     * Trả về «String» với các giá trị trực tiếp như «rawWebhookKey».
     * Điểm gọi trong mã gồm «UnifiedPropertyPaymentAccountTests.unifiedPropertyPaymentAccountMultiAccountReconciliationSnapshotImmutabilityAndIsolation».
     */
    /** Seeds an encrypted SePayConnection for testing without making outbound calls to SePay. */
    private String seedLinkedSepayConnection(User host, String primarySepayAccountId, String bankBin, String bankCode, String bankName, String accNumber) throws Exception {
        var conn = new SepayConnection();
        conn.setOwnerId(host.getUserId());
        String rawWebhookKey = "whk-" + UUID.randomUUID().toString().replace("-", "");
        // Use SepayLinkService's AES-GCM helper via reflection-free approach: encrypt using the exact same AES key from app.jwt.secret
        String secret = env.getProperty("app.jwt.secret");
        byte[] key = java.security.MessageDigest.getInstance("SHA-256").digest(("sepay:" + secret).getBytes(java.nio.charset.StandardCharsets.UTF_8));
        conn.setPersonalTokenCipher(encryptAesGcm(key, "test-sepay-token-1234567890"));
        conn.setWebhookKeyCipher(encryptAesGcm(key, rawWebhookKey));
        conn.setPersonalAccountId(primarySepayAccountId);
        conn.setBankBin(bankBin);
        conn.setBankCode(bankCode);
        conn.setBankName(bankName);
        conn.setAccountNumber(accNumber);
        conn.setAccountHolder("CHU TRO UNIFIED");
        conn.setPollFrom(Instant.now().minusSeconds(300));
        conn.setLastSyncedAt(Instant.now());
        conn.setSyncError(null);
        sepayConnections.saveAndFlush(conn);
        return rawWebhookKey;
    }

    /*
     * Thao tác chính đi qua «javax.crypto.Cipher.getInstance», «cipher.init», «cipher.doFinal», «plaintext.getBytes», «System.arraycopy».
     * Đầu vào gồm «key» (byte[]), «plaintext» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «UnifiedPropertyPaymentAccountTests.seedLinkedSepayConnection».
     */
    private static String encryptAesGcm(byte[] key, String plaintext) throws Exception {
        var cipher = javax.crypto.Cipher.getInstance("AES/GCM/NoPadding");
        byte[] iv = new byte[12];
        new java.security.SecureRandom().nextBytes(iv);
        cipher.init(javax.crypto.Cipher.ENCRYPT_MODE, new javax.crypto.spec.SecretKeySpec(key, "AES"), new javax.crypto.spec.GCMParameterSpec(128, iv));
        byte[] encrypted = cipher.doFinal(plaintext.getBytes(java.nio.charset.StandardCharsets.UTF_8));
        byte[] out = new byte[12 + encrypted.length];
        System.arraycopy(iv, 0, out, 0, 12);
        System.arraycopy(encrypted, 0, out, 12, encrypted.length);
        return Base64.getEncoder().encodeToString(out);
    }

    /* Thao tác chính đi qua «YearMonth.now», «ZoneId.of», «ym.atDay», «LocalDate.now», «createHost». H10115 · invoice_payment_snapshots, room_bills, deposit_logs. T01136 đối chiếu qua assertEquals, assertTrue, assertFalse. */
    @Test
    void unifiedPropertyPaymentAccountMultiAccountReconciliationSnapshotImmutabilityAndIsolation() throws Exception {
        YearMonth ym = YearMonth.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        LocalDate monthStart = ym.atDay(1);
        LocalDate today = LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));

        var hostA = createHost("Chủ trọ A", "0905111001");
        var hostB = createHost("Chủ trọ B", "0905111002");
        String tokenA = tokens.generateTokenFromUser(hostA);
        String tokenB = tokens.generateTokenFromUser(hostB);

        var prop1 = createApprovedProperty(hostA, "Nhà trọ A1", "0915000101", monthStart);
        var prop2 = createApprovedProperty(hostA, "Nhà trọ A2", "0915000102", monthStart);
        var prop3 = createApprovedProperty(hostA, "Nhà trọ A3 (chưa gán SePay)", "0915000103", monthStart);
        var propB = createApprovedProperty(hostB, "Nhà trọ B1", "0915000201", monthStart);

        // 1. Seed SePay connection for Host A with TWO SePay-supported accounts (VCB & MB)
        String sepayAccId1 = UUID.randomUUID().toString();
        String sepayAccId2 = UUID.randomUUID().toString();
        String webhookKey = seedLinkedSepayConnection(hostA, sepayAccId1, "970436", "VCB", "Vietcombank", "0011223344");
        sepayBridge.synchronizeAll(hostA.getUserId(), List.of(
                new SepayBillingAccountBridge.SepayBankAccountMetadata(sepayAccId1, "970436", "VCB", "Vietcombank", "0011223344", "CHU TRO A"),
                new SepayBillingAccountBridge.SepayBankAccountMetadata(sepayAccId2, "970422", "MB", "MBBank", "0055667788", "CHU TRO A")
        ));

        // Add a 3rd manual account (ACB) NOT linked to SePay
        var createAcbRes = callJson(tokenA, "POST", "/api/host/payment-accounts", Map.of(
                "bankBin", "970416",
                "accountNumber", "88990011",
                "accountHolder", "CHU TRO A",
                "nickname", "TK ACB thủ công",
                "setAsDefault", false
        ));
        assertEquals(200, createAcbRes.statusCode(), createAcbRes.body());
        long acbId = json.readTree(createAcbRes.body()).path("data").path("id").asLong();

        // Add an account for Host B for cross-tenant isolation testing
        var createHostBAcc = callJson(tokenB, "POST", "/api/host/payment-accounts", Map.of(
                "bankBin", "970407",
                "accountNumber", "1903998877",
                "accountHolder", "CHU TRO B",
                "setAsDefault", true
        ));
        assertEquals(200, createHostBAcc.statusCode(), createHostBAcc.body());
        long hostBAccId = json.readTree(createHostBAcc.body()).path("data").path("id").asLong();

        // Fetch Host A accounts and verify sepaySupported flags
        var listAccRes = callJson(tokenA, "GET", "/api/host/payment-accounts", null);
        assertEquals(200, listAccRes.statusCode(), listAccRes.body());
        JsonNode accountsArr = json.readTree(listAccRes.body()).path("data").path("accounts");
        Long vcbId = null;
        Long mbId = null;
        for (JsonNode item : accountsArr) {
            String masked = item.path("maskedAccountNumber").asText();
            if (masked.endsWith("3344")) {
                vcbId = item.path("id").asLong();
                assertTrue(item.path("sepaySupported").asBoolean(), "VCB account must report sepaySupported=true");
            } else if (masked.endsWith("7788")) {
                mbId = item.path("id").asLong();
                assertTrue(item.path("sepaySupported").asBoolean(), "MB account must report sepaySupported=true");
            } else if (masked.endsWith("0011")) {
                assertFalse(item.path("sepaySupported").asBoolean(), "Manual ACB account must report sepaySupported=false");
            }
        }
        assertNotNull(vcbId);
        assertNotNull(mbId);

        // Verify SePay summary reports 2 supported accounts
        var sepaySummaryRes = callJson(tokenA, "GET", "/api/host/sepay", null);
        assertEquals(200, sepaySummaryRes.statusCode(), sepaySummaryRes.body());
        JsonNode sepaySummary = json.readTree(sepaySummaryRes.body()).path("data");
        assertTrue(sepaySummary.path("linked").asBoolean());
        assertEquals(2, sepaySummary.path("supportedAccountCount").asInt());

        // 2. Assign Property 1 -> VCB, Property 2 -> MB, Property 3 -> ACB (non-SePay)
        assertEquals(200, callJson(tokenA, "PUT", "/api/host/properties/" + prop1.property().getPropertyId() + "/payment-settings",
                Map.of("useDefaultAccount", false, "bankAccountId", vcbId)).statusCode());
        assertEquals(200, callJson(tokenA, "PUT", "/api/host/properties/" + prop2.property().getPropertyId() + "/payment-settings",
                Map.of("useDefaultAccount", false, "bankAccountId", mbId)).statusCode());
        assertEquals(200, callJson(tokenA, "PUT", "/api/host/properties/" + prop3.property().getPropertyId() + "/payment-settings",
                Map.of("useDefaultAccount", false, "bankAccountId", acbId)).statusCode());

        // Multi-tenant isolation: Host A CANNOT assign Host B's bank account to Prop 1 (403)
        assertEquals(403, callJson(tokenA, "PUT", "/api/host/properties/" + prop1.property().getPropertyId() + "/payment-settings",
                Map.of("useDefaultAccount", false, "bankAccountId", hostBAccId)).statusCode());
        // Host A CANNOT bulk-assign Host B's property (403)
        assertEquals(403, callJson(tokenA, "PUT", "/api/host/properties/payment-settings/bulk",
                Map.of("propertyIds", List.of(propB.property().getPropertyId()), "useDefaultAccount", false, "bankAccountId", vcbId)).statusCode());

        // 3. Public viewing rooms reflect per-property unified transfer availability
        var view1 = json.readTree(callJson(null, "GET", "/api/public/houses/" + prop1.property().getPropertyId() + "/viewing-rooms", null).body()).path("data");
        var view2 = json.readTree(callJson(null, "GET", "/api/public/houses/" + prop2.property().getPropertyId() + "/viewing-rooms", null).body()).path("data");
        var view3 = json.readTree(callJson(null, "GET", "/api/public/houses/" + prop3.property().getPropertyId() + "/viewing-rooms", null).body()).path("data");
        assertTrue(view1.path("transferEnabled").asBoolean(), "Property 1 (VCB on SePay) must allow transfer deposits");
        assertTrue(view2.path("transferEnabled").asBoolean(), "Property 2 (MB on SePay) must allow transfer deposits");
        assertFalse(view3.path("transferEnabled").asBoolean(), "Property 3 (ACB not on SePay) must NOT allow SePay transfer deposits");

        // Property 3 rejects SEPAY_TRANSFER deposit cleanly (never borrows Prop 1's VCB account!)
        var badDep3 = callJson(null, "POST", "/api/public/houses/" + prop3.property().getPropertyId() + "/deposits", Map.of(
                "roomId", prop3.vacantRoom().getRoomId(),
                "name", "Khách C",
                "phone", "0912000003",
                "email", "khachc@test.invalid",
                "method", "SEPAY_TRANSFER"
        ));
        assertEquals(400, badDep3.statusCode(), badDep3.body());

        // 4. Create deposit on Property 1 -> MUST use VCB 0011223344; Property 2 -> MUST use MB 0055667788
        var dep1Res = callJson(null, "POST", "/api/public/houses/" + prop1.property().getPropertyId() + "/deposits", Map.of(
                "roomId", prop1.vacantRoom().getRoomId(),
                "name", "Khách A1",
                "phone", "0912000001",
                "email", "khacha1@test.invalid",
                "method", "SEPAY_TRANSFER"
        ));
        assertEquals(200, dep1Res.statusCode(), dep1Res.body());
        JsonNode dep1 = json.readTree(dep1Res.body()).path("data").path("order");
        String dep1Code = dep1.path("orderCode").asText();
        assertEquals("0011223344", dep1.path("accountNumber").asText());
        assertEquals("VCB", dep1.path("bank").asText());

        var dep2Res = callJson(null, "POST", "/api/public/houses/" + prop2.property().getPropertyId() + "/deposits", Map.of(
                "roomId", prop2.vacantRoom().getRoomId(),
                "name", "Khách A2",
                "phone", "0912000002",
                "email", "khacha2@test.invalid",
                "method", "SEPAY_TRANSFER"
        ));
        assertEquals(200, dep2Res.statusCode(), dep2Res.body());
        JsonNode dep2 = json.readTree(dep2Res.body()).path("data").path("order");
        String dep2Code = dep2.path("orderCode").asText();
        assertEquals("0055667788", dep2.path("accountNumber").asText());
        assertEquals("MB", dep2.path("bank").asText());

        // 5. Issue invoices on Property 1 & Property 2 -> MUST use VCB & MB respectively (same unified account as deposits!)
        long bill1Id = createAndIssueBill(tokenA, prop1, ym, monthStart);
        long bill2Id = createAndIssueBill(tokenA, prop2, ym, monthStart);

        var snap1 = invoiceSnapshots.findByInvoiceId(bill1Id).orElseThrow();
        var snap2 = invoiceSnapshots.findByInvoiceId(bill2Id).orElseThrow();
        assertEquals("0011223344", snap1.getAccountNumber(), "Prop 1 invoice must use Prop 1 unified VCB account");
        assertEquals("0055667788", snap2.getAccountNumber(), "Prop 2 invoice must use Prop 2 unified MB account");

        String bill1Code = bills.findById(bill1Id).orElseThrow().getPaymentCode();
        String bill2Code = bills.findById(bill2Id).orElseThrow().getPaymentCode();

        // 6. SWITCH Property 1 from VCB to MB BEFORE payments arrive!
        //    Existing deposit (dep1) and existing invoice (bill1) MUST stay immutable on VCB (0011223344) and still reconcile!
        assertEquals(200, callJson(tokenA, "PUT", "/api/host/properties/" + prop1.property().getPropertyId() + "/payment-settings",
                Map.of("useDefaultAccount", false, "bankAccountId", mbId)).statusCode());

        // Cross-account transfer (sending dep1Code to MB 0055667788 instead of original VCB 0011223344) MUST be rejected as ACCOUNT_MISMATCH
        assertEquals(201, callJson(null, "POST", "/api/webhook/sepay/" + hostA.getUserId(), Map.of(
                "id", "ev-wrong-acc-1",
                "transferType", "in",
                "transferAmount", "1000000",
                "accountNumber", "0055667788",
                "content", "CK " + dep1Code,
                "referenceCode", "REF-WRONG-1",
                "transactionDate", today + " 10:00:00"
        ), Map.of("Authorization", "Apikey " + webhookKey)).statusCode());
        assertEquals("WAITING_TRANSFER", depositLogs.findByOrderCode(dep1Code).orElseThrow().getStatus(),
                "Transfer to wrong account MUST NOT confirm deposit");

        // Now send valid SePay webhooks to ORIGINAL accounts:
        // - dep1 -> VCB 0011223344 (even after Prop 1 switched to MB!)
        // - dep2 -> MB 0055667788
        // - bill1 -> VCB 0011223344 (original snapshot!)
        // - bill2 -> MB 0055667788 (second SePay account!)
        assertEquals(201, callJson(null, "POST", "/api/webhook/sepay/" + hostA.getUserId(), Map.of(
                "id", "ev-dep1-ok",
                "transferType", "in",
                "transferAmount", "1000000",
                "accountNumber", "0011223344",
                "content", "DAT COC " + dep1Code,
                "referenceCode", "REF-DEP1-OK",
                "transactionDate", today + " 10:05:00"
        ), Map.of("Authorization", "Apikey " + webhookKey)).statusCode());
        assertEquals("PAID", depositLogs.findByOrderCode(dep1Code).orElseThrow().getStatus(),
                "Existing deposit on VCB must still reconcile after property switched to MB");

        assertEquals(201, callJson(null, "POST", "/api/webhook/sepay/" + hostA.getUserId(), Map.of(
                "id", "ev-dep2-ok",
                "transferType", "in",
                "transferAmount", "1000000",
                "accountNumber", "0055667788",
                "content", "DAT COC " + dep2Code,
                "referenceCode", "REF-DEP2-OK",
                "transactionDate", today + " 10:06:00"
        ), Map.of("Authorization", "Apikey " + webhookKey)).statusCode());
        assertEquals("PAID", depositLogs.findByOrderCode(dep2Code).orElseThrow().getStatus(),
                "Property 2 deposit on second SePay account (MB) must reconcile automatically");

        assertEquals(201, callJson(null, "POST", "/api/webhook/sepay/" + hostA.getUserId(), Map.of(
                "id", "ev-bill1-ok",
                "transferType", "in",
                "transferAmount", "2500000",
                "accountNumber", "0011223344",
                "content", "THANH TOAN " + bill1Code,
                "referenceCode", "REF-BILL1-OK",
                "transactionDate", today + " 10:07:00"
        ), Map.of("Authorization", "Apikey " + webhookKey)).statusCode());
        assertEquals(0, new BigDecimal("2500000").compareTo(bills.findById(bill1Id).orElseThrow().getPaidAmount()),
                "Issued invoice snapshot on VCB must still reconcile after property switched to MB");

        // Send bill2 webhook TWICE with same referenceCode to prove idempotency (no double payment!)
        Map<String, Object> bill2Payload = Map.of(
                "id", "ev-bill2-ok",
                "transferType", "in",
                "transferAmount", "2500000",
                "accountNumber", "0055667788",
                "content", "THANH TOAN " + bill2Code,
                "referenceCode", "REF-BILL2-OK",
                "transactionDate", today + " 10:08:00"
        );
        assertEquals(201, callJson(null, "POST", "/api/webhook/sepay/" + hostA.getUserId(), bill2Payload,
                Map.of("Authorization", "Apikey " + webhookKey)).statusCode());
        assertEquals(201, callJson(null, "POST", "/api/webhook/sepay/" + hostA.getUserId(), bill2Payload,
                Map.of("Authorization", "Apikey " + webhookKey)).statusCode());
        assertEquals(0, new BigDecimal("2500000").compareTo(bills.findById(bill2Id).orElseThrow().getPaidAmount()),
                "Property 2 invoice on MB must reconcile once and stay idempotent on duplicate webhook");
    }

    /*
     * Thao tác chính đi qua «callJson», «fix.property», «fix.occupiedRoom», «fix.tenancy», «ym.toString».
     * Đầu vào gồm «hostToken» (String), «fix» (PropertyFixture), «ym» (YearMonth), «monthStart» (LocalDate).
     * Trả về «long» với các giá trị trực tiếp như «billId».
     * Điểm gọi trong mã gồm «UnifiedPropertyPaymentAccountTests.unifiedPropertyPaymentAccountMultiAccountReconciliationSnapshotImmutabilityAndIsolation».
     */
    private long createAndIssueBill(String hostToken, PropertyFixture fix, YearMonth ym, LocalDate monthStart) throws Exception {
        var draftRes = callJson(hostToken, "PUT", "/api/host/room-billing/draft", Map.of(
                "period", Map.of(
                        "propertyId", fix.property().getPropertyId(),
                        "roomId", fix.occupiedRoom().getRoomId(),
                        "tenancyKey", "t-" + fix.tenancy().getId(),
                        "month", ym.toString()
                ),
                "kind", "MAIN",
                "dueDate", monthStart.plusDays(4).toString(),
                "rentAmount", "2500000",
                "includeUtilities", false,
                "charges", List.of()
        ));
        assertEquals(200, draftRes.statusCode(), draftRes.body());
        JsonNode draft = json.readTree(draftRes.body()).path("data");
        long billId = draft.path("id").asLong();
        var issueRes = callJson(hostToken, "POST", "/api/host/room-billing/" + billId + "/issue",
                Map.of("revision", draft.path("revision").asInt()));
        assertEquals(200, issueRes.statusCode(), issueRes.body());
        return billId;
    }
}
