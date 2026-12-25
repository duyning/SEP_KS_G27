/*
 * Module Thanh toán, hóa đơn và đặt cọc · Kiểm thử.
 * Bao phủ các hành vi của hóa đơn và công nợ · cấu hình · webhook qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «UserRole.java», «UserStatus.java», «JwtTokenProvider.java».
 * Điểm đọc đầu tiên gồm «BillingSettingsAndWebhookTests», «createUser», «call», «fullVietQrDynamicAmountAndBankReconciliationWebhookWorkflow».
 * BillingSettingsAndWebhookTests.java · F01890 · docs/modules/M02.md. Bảng liên quan gồm users, properties, room_types, rooms.
 */
package org.hlrcs;

import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.UserRole;
import org.hlrcs.entity.enums.UserStatus;
import org.hlrcs.repository.*;
import org.hlrcs.security.JwtTokenProvider;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.env.Environment;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;

/* Kiểm thử các trường hợp của hóa đơn và công nợ · cấu hình · webhook. */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {"app.maps.vietmap.enabled=false"})
@ActiveProfiles("test")
@TestPropertySource("classpath:application-test.properties")
class BillingSettingsAndWebhookTests {
    @Autowired RealtimeEventLogRepository realtimeEvents;
    @Autowired UserRepository users;
    @Autowired PropertyRepository properties;
    @Autowired RoomTypeRepository types;
    @Autowired RoomRepository rooms;
    @Autowired RoomTenancyRepository tenancies;
    @Autowired RoomBillRepository bills;
    @Autowired JwtTokenProvider tokens;
    @Autowired ObjectMapper json;
    @Autowired Environment env;

    private final HttpClient http = HttpClient.newHttpClient();

    /*
     * Thao tác chính đi qua «users.save», «User.builder», «UUID.randomUUID».
     * Đầu vào gồm «role» (UserRole), «name» · tên (String), «phone» · điện thoại (String).
     * Trả về «User».
     * Điểm gọi trong mã gồm «BillingSettingsAndWebhookTests.fullVietQrDynamicAmountAndBankReconciliationWebhookWorkflow».
     * H09340 · users.
     */
    private User createUser(UserRole role, String name, String phone) {
        return users.save(User.builder()
                .email("qr-" + UUID.randomUUID() + "@test.invalid")
                .fullName(name)
                .phoneNumber(phone)
                .passwordHash("unused-test-only")
                .role(role)
                .status(UserStatus.ACTIVE)
                .build());
    }

    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «URI.create», «env.getProperty», «req.header», «extraHeaders.forEach».
     * Đầu vào gồm «token» (String), «method» (String), «path» (String), «body» · nội dung gửi (Object), «extraHeaders» (Map<String, String>).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «BillingSettingsAndWebhookTests.call», «BillingSettingsAndWebhookTests.fullVietQrDynamicAmountAndBankReconciliationWebhookWorkflow».
     */
    private HttpResponse<String> call(String token, String method, String path, Object body, Map<String, String> extraHeaders) throws Exception {
        var req = HttpRequest.newBuilder(URI.create("http://localhost:" + env.getProperty("local.server.port") + path));
        if (token != null) req.header("Authorization", "Bearer " + token);
        if (body != null) req.header("Content-Type", "application/json");
        if (extraHeaders != null) extraHeaders.forEach(req::header);
        return http.send(
                req.method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(json.writeValueAsString(body))).build(),
                HttpResponse.BodyHandlers.ofString());
    }

    /*
     * Thao tác chính đi qua «call».
     * Đầu vào gồm «token» (String), «method» (String), «path» (String), «body» · nội dung gửi (Object).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «BillingSettingsAndWebhookTests.call», «BillingSettingsAndWebhookTests.fullVietQrDynamicAmountAndBankReconciliationWebhookWorkflow».
     */
    private HttpResponse<String> call(String token, String method, String path, Object body) throws Exception {
        return call(token, method, path, body, null);
    }

    /* Thao tác chính đi qua «YearMonth.now», «ZoneId.of», «ym.atDay», «createUser», «tokens.generateTokenFromUser». H09343 · properties, room_types, rooms. T00756 đối chiếu qua assertEquals, assertFalse, assertTrue. */
    @Test
    void fullVietQrDynamicAmountAndBankReconciliationWebhookWorkflow() throws Exception {
        YearMonth ym = YearMonth.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        LocalDate monthStart = ym.atDay(1);

        var owner = createUser(UserRole.ROOM_HOST, "Chủ trọ VietQR", "0909888777");
        var tenant1 = createUser(UserRole.USER, "Đào Duy Ninh", "0911222333");
        var tenant2 = createUser(UserRole.USER, "Nguyễn Lan Anh", "0911222444");
        String hostToken = tokens.generateTokenFromUser(owner);
        String tenant1Token = tokens.generateTokenFromUser(tenant1);

        var prop = properties.save(Property.builder()
                .owner(owner).name("Nhà trọ An Khang").address("Hòa Lạc").status("ACTIVE").build());
        var rt = types.save(RoomType.builder()
                .property(prop).roomType("Tiêu chuẩn").price(new BigDecimal("2200000"))
                .internetPrice(new BigDecimal("100000")).servicePrice(new BigDecimal("50000")).build());
        // Deliberately name room "P.102" to verify we NEVER produce "P.P.102"
        var room102 = rooms.save(Room.builder()
                .property(prop).roomType(rt).roomNumber("P.102").floor("Tầng 1").status("OCCUPIED")
                .leaseStartDate(monthStart).leaseEndDate(monthStart.plusMonths(6)).build());
        var room103 = rooms.save(Room.builder()
                .property(prop).roomType(rt).roomNumber("103").floor("Tầng 1").status("OCCUPIED")
                .leaseStartDate(monthStart).leaseEndDate(monthStart.plusMonths(6)).build());

        var lease1 = new RoomTenancy();
        lease1.setRoomId(room102.getRoomId());
        lease1.setOwnerId(owner.getUserId());
        lease1.setActiveRoomId(room102.getRoomId());
        lease1.setStartDate(monthStart);
        lease1.setEndDate(monthStart.plusMonths(6));
        lease1.setMonthlyRent(new BigDecimal("2200000"));
        lease1.setRentCycleMonths(1);
        lease1.setRentDueDay(5);
        lease1.setFirstRentDueDate(monthStart);
        lease1.addOccupant("Đào Duy Ninh", "0911222333", monthStart, true);
        lease1 = tenancies.save(lease1);

        var lease2 = new RoomTenancy();
        lease2.setRoomId(room103.getRoomId());
        lease2.setOwnerId(owner.getUserId());
        lease2.setActiveRoomId(room103.getRoomId());
        lease2.setStartDate(monthStart);
        lease2.setEndDate(monthStart.plusMonths(6));
        lease2.setMonthlyRent(new BigDecimal("2000000"));
        lease2.setRentCycleMonths(1);
        lease2.setRentDueDay(5);
        lease2.setFirstRentDueDate(monthStart);
        lease2.addOccupant("Nguyễn Lan Anh", "0911222444", monthStart, true);
        lease2 = tenancies.save(lease2);

        // 1. Default settings should honestly report NOT_CONFIGURED (never fake CONNECTED)
        var initialCfgRes = call(hostToken, "GET", "/api/host/billing-settings?propertyId=" + prop.getPropertyId(), null);
        assertEquals(200, initialCfgRes.statusCode());
        var initialCfg = json.readTree(initialCfgRes.body()).path("data");
        assertEquals("NOT_CONFIGURED", initialCfg.path("config").path("reconciliationStatus").asText());
        assertFalse(initialCfg.path("config").path("bankConfigured").asBoolean());
        assertTrue(initialCfg.path("banks").size() >= 10);

        // 2. Save bank account + enable WEBHOOK mode + generate webhook secret
        var saveCfgRes = call(hostToken, "PUT", "/api/host/billing-settings", Map.of(
                "propertyId", prop.getPropertyId(),
                "bankCode", "VCB",
                "accountNumber", "1029384756",
                "accountHolder", "NGUYEN VAN CHU",
                "transferPrefix", "NH",
                "requireQrBeforeSend", true,
                "reconciliationMode", "WEBHOOK",
                "reconciliationProvider", "SEPAY",
                "generateNewSecret", true
        ));
        assertEquals(200, saveCfgRes.statusCode(), saveCfgRes.body());
        var savedData = json.readTree(saveCfgRes.body()).path("data");
        String secret = savedData.path("generatedWebhookSecret").asText();
        assertNotNull(secret);
        assertTrue(secret.length() >= 16);
        assertTrue(savedData.path("settings").path("config").path("bankConfigured").asBoolean());
        // Before receiving a real webhook, status must stay DISCONNECTED (never fake CONNECTED!)
        assertEquals("DISCONNECTED", savedData.path("settings").path("config").path("reconciliationStatus").asText());
        assertTrue(savedData.path("settings").path("sampleQrDataUrl").asText().startsWith("data:image/png;base64,"));

        // Subsequent GET must NEVER expose the raw webhook secret
        var rereadCfg = json.readTree(call(hostToken, "GET", "/api/host/billing-settings?propertyId=" + prop.getPropertyId(), null).body());
        assertFalse(rereadCfg.toString().contains(secret));

        // 3. Create and issue bill for P.102 (2,200,000 + 100,000 + 50,000 = 2,350,000) and P.103 (2,000,000)
        var draft1Res = call(hostToken, "PUT", "/api/host/room-billing/draft", Map.of(
                "period", Map.of(
                        "propertyId", prop.getPropertyId(),
                        "roomId", room102.getRoomId(),
                        "tenancyKey", "t-" + lease1.getId(),
                        "month", ym.toString()
                ),
                "kind", "MAIN",
                "dueDate", monthStart.plusDays(4).toString(),
                "rentAmount", "2200000",
                "includeUtilities", false,
                "charges", List.of(
                        Map.of("label", "Internet", "amount", "100000"),
                        Map.of("label", "Dịch vụ chung", "amount", "50000")
                )
        ));
        assertEquals(200, draft1Res.statusCode(), draft1Res.body());
        var draft1 = json.readTree(draft1Res.body()).path("data");
        long bill1Id = draft1.path("id").asLong();
        var issue1Res = call(hostToken, "POST", "/api/host/room-billing/" + bill1Id + "/issue", Map.of("revision", draft1.path("revision").asInt()));
        assertEquals(200, issue1Res.statusCode(), issue1Res.body());
        var bill1 = json.readTree(issue1Res.body()).path("data");
        String paymentCode1 = bill1.path("paymentCode").asText();
        assertTrue(paymentCode1.startsWith("NH"), "Expected paymentCode starting with NH, got: " + paymentCode1);

        // Record manual partial payment of 300,000 -> outstanding becomes 2,050,000
        var pay1Res = call(hostToken, "POST", "/api/host/room-billing/" + bill1Id + "/payments", Map.of(
                "paidOn", LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh")).toString(),
                "amount", "300000",
                "method", "CASH",
                "note", "Đóng trước một phần",
                "requestKey", UUID.randomUUID().toString()
        ));
        assertEquals(200, pay1Res.statusCode(), pay1Res.body());

        // 4. Check Dispatch Preview: room label must NOT be "P.P.102", and QR must encode EXACT remaining 2,050,000!
        var previewRes = call(hostToken, "GET", "/api/host/room-billing/" + bill1Id + "/dispatch-preview", null);
        assertEquals(200, previewRes.statusCode(), previewRes.body());
        var preview = json.readTree(previewRes.body()).path("data");
        String previewTitle = preview.path("previewTitle").asText();
        String previewBody = preview.path("previewBody").asText();
        assertFalse(previewTitle.contains("P.P."), "Must not duplicate room prefix: " + previewTitle);
        assertFalse(previewBody.contains("P.P."), "Must not duplicate room prefix: " + previewBody);
        assertTrue(previewBody.contains("P.102"), "Expected P.102 in previewBody: " + previewBody);
        assertEquals(0, new BigDecimal("2050000").compareTo(new BigDecimal(preview.path("paymentQr").path("amount").asText())));
        String tc = preview.path("paymentQr").path("transferContent").asText();
        assertTrue(tc.contains("P102") && tc.contains("PHONG") && tc.length() <= 25,
                "Expected normalized VietQR transfer content for P.102, got: " + tc);
        assertTrue(tc.startsWith(paymentCode1 + " "), "The QR memo must carry the exact webhook match key");
        assertTrue(preview.path("paymentQr").path("qrDataUrl").asText().startsWith("data:image/png;base64,"));
        assertTrue(preview.path("paymentQr").path("qrPayload").asText().contains("2050000"));

        // Tenant portal also receives the exact dynamic VietQR!
        var tenantDetailRes = call(tenant1Token, "GET", "/api/tenant/bills/" + bill1Id, null);
        assertEquals(200, tenantDetailRes.statusCode(), tenantDetailRes.body());
        var tenantDetail = json.readTree(tenantDetailRes.body()).path("data");
        assertEquals(0, new BigDecimal("2050000").compareTo(new BigDecimal(tenantDetail.path("paymentQr").path("amount").asText())));
        assertTrue(tenantDetail.path("paymentQr").path("qrDataUrl").asText().startsWith("data:image/png;base64,"));
        assertEquals(tc, tenantDetail.path("paymentQr").path("transferContent").asText());

        // 5. Webhook with invalid secret MUST be rejected (401)
        var badWebhook = call(null, "POST", "/api/webhooks/bank-reconciliation/" + prop.getPropertyId(), Map.of(
                "externalTxId", "TX-BAD-1",
                "amount", "1000000",
                "transferContent", "CK " + paymentCode1,
                "accountNumber", "1029384756"
        ), Map.of("X-Webhook-Secret", "wrong-secret"));
        assertEquals(401, badWebhook.statusCode());

        // 6. Valid partial payment webhook (+1,000,000) -> paid 1,300,000, outstanding 1,050,000, status PARTIAL, status CONNECTED
        var partialWh = call(null, "POST", "/api/webhooks/bank-reconciliation/" + prop.getPropertyId(), Map.of(
                "externalTxId", "TX-VCB-001",
                "amount", "1000000",
            "transferContent", "NGUYEN DUY NINH CHUYEN " + tc,
                "accountNumber", "1029384756"
        ), Map.of("X-Webhook-Secret", secret));
        assertEquals(200, partialWh.statusCode(), partialWh.body());
        var partialWhJson = json.readTree(partialWh.body()).path("data");
        assertEquals("MATCHED", partialWhJson.path("status").asText());
        assertFalse(partialWhJson.path("duplicate").asBoolean());
        assertEquals(bill1Id, partialWhJson.path("billId").asLong());

        var afterPartial = json.readTree(call(hostToken, "GET", "/api/host/room-billing/" + bill1Id, null).body()).path("data");
        assertEquals("PARTIAL", afterPartial.path("bill").path("status").asText());
        assertEquals(0, new BigDecimal("1300000").compareTo(new BigDecimal(afterPartial.path("bill").path("paidAmount").asText())));
        assertEquals(0, new BigDecimal("1050000").compareTo(new BigDecimal(afterPartial.path("bill").path("outstanding").asText())));
        assertEquals(0, new BigDecimal("1050000").compareTo(new BigDecimal(afterPartial.path("paymentQr").path("amount").asText())));
        assertEquals("CONNECTED", afterPartial.path("paymentQr").path("reconciliationStatus").asText());

        // 7. Duplicate webhook with same externalTxId MUST be idempotent (no double credit!)
        long eventCountBeforeDuplicate=realtimeEvents.count();
        var dupWh = call(null, "POST", "/api/webhooks/bank-reconciliation/" + prop.getPropertyId(), Map.of(
                "externalTxId", "TX-VCB-001",
                "amount", "1000000",
                "transferContent", "NGUYEN DUY NINH CHUYEN " + paymentCode1,
                "accountNumber", "1029384756"
        ), Map.of("X-Webhook-Secret", secret));
        assertEquals(200, dupWh.statusCode());
        assertTrue(json.readTree(dupWh.body()).path("data").path("duplicate").asBoolean());
        assertEquals(eventCountBeforeDuplicate,realtimeEvents.count(),"A duplicate webhook must not enqueue another event");
        var afterDup = json.readTree(call(hostToken, "GET", "/api/host/room-billing/" + bill1Id, null).body()).path("data");
        assertEquals(0, new BigDecimal("1300000").compareTo(new BigDecimal(afterDup.path("bill").path("paidAmount").asText())));

        // 8. Overpayment webhook (+1,200,000 when remaining is 1,050,000) -> PAID, outstanding 0 (NO negative debt), overpaidAmount 150,000, QR hidden!
        var overWh = call(null, "POST", "/api/webhooks/bank-reconciliation/" + prop.getPropertyId(), Map.of(
                "externalTxId", "TX-VCB-002",
                "amount", "1200000",
                "transferContent", paymentCode1 + " THANH TOAN CON LAI",
                "accountNumber", "1029384756"
        ), Map.of("X-Webhook-Secret", secret));
        assertEquals(200, overWh.statusCode(), overWh.body());
        assertEquals("OVERPAID", json.readTree(overWh.body()).path("data").path("status").asText());

        var afterOver = json.readTree(call(hostToken, "GET", "/api/host/room-billing/" + bill1Id, null).body()).path("data");
        assertEquals("PAID", afterOver.path("bill").path("status").asText());
        assertEquals(0, new BigDecimal("2350000").compareTo(new BigDecimal(afterOver.path("bill").path("paidAmount").asText())));
        assertEquals(0, BigDecimal.ZERO.compareTo(new BigDecimal(afterOver.path("bill").path("outstanding").asText())));
        assertEquals(0, new BigDecimal("150000").compareTo(new BigDecimal(afterOver.path("bill").path("overpaidAmount").asText())));
        assertTrue(afterOver.path("paymentQr").path("paid").asBoolean());
        assertTrue(afterOver.path("paymentQr").path("qrDataUrl").isNull());

        // 9. Wrong transfer content webhook -> UNMATCHED queue -> manual host assignment to bill2!
        var draft2Res = call(hostToken, "PUT", "/api/host/room-billing/draft", Map.of(
                "period", Map.of(
                        "propertyId", prop.getPropertyId(),
                        "roomId", room103.getRoomId(),
                        "tenancyKey", "t-" + lease2.getId(),
                        "month", ym.toString()
                ),
                "kind", "MAIN",
                "dueDate", monthStart.plusDays(4).toString(),
                "rentAmount", "2000000",
                "includeUtilities", false,
                "charges", List.of()
        ));
        assertEquals(200, draft2Res.statusCode(), draft2Res.body());
        var draft2 = json.readTree(draft2Res.body()).path("data");
        long bill2Id = draft2.path("id").asLong();
        call(hostToken, "POST", "/api/host/room-billing/" + bill2Id + "/issue", Map.of("revision", draft2.path("revision").asInt()));

        var unmatchedWh = call(null, "POST", "/api/webhooks/bank-reconciliation/" + prop.getPropertyId(), Map.of(
                "externalTxId", "TX-VCB-UNMATCHED",
                "amount", "2000000",
                "transferContent", "CHUYEN TIEN PHONG LAN ANH",
                "accountNumber", "1029384756"
        ), Map.of("X-Webhook-Secret", secret));
        assertEquals(200, unmatchedWh.statusCode());
        var unmatchedJson = json.readTree(unmatchedWh.body()).path("data");
        assertEquals("UNMATCHED", unmatchedJson.path("status").asText());
        long unmatchedTxId = unmatchedJson.path("transactionId").asLong();

        // Reconciliation of an issued invoice still works after transition access is revoked.
        var admin = createUser(UserRole.ADMIN, "Quản trị viên đối soát", "0909888778");
        var revoked = call(tokens.generateTokenFromUser(admin), "DELETE", "/api/admin/hosts/" + owner.getUserId() + "/plan", null);
        assertEquals(200, revoked.statusCode(), revoked.body());
        assertEquals("FREE", json.readTree(revoked.body()).path("data").path("type").asString());
        var blocked = call(hostToken, "PUT", "/api/host/billing-settings", Map.of());
        assertEquals(403, blocked.statusCode(), blocked.body());

        var assignRes = call(hostToken, "POST",
                "/api/host/billing-settings/transactions/" + unmatchedTxId + "/assign",
                Map.of("billId", bill2Id));
        assertEquals(200, assignRes.statusCode(), assignRes.body());
        var bill2After = json.readTree(call(hostToken, "GET", "/api/host/room-billing/" + bill2Id, null).body()).path("data");
        assertEquals("PAID", bill2After.path("bill").path("status").asText());
        assertEquals(0, BigDecimal.ZERO.compareTo(new BigDecimal(bill2After.path("bill").path("outstanding").asText())));
    }
}
