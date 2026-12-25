/*
 * Module Thanh toán, hóa đơn và đặt cọc · Kiểm thử.
 * Bao phủ các hành vi của hóa đơn và công nợ · người thuê qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «UserRole.java», «UserStatus.java», «RoomBillRepository.java», «JwtTokenProvider.java».
 * Điểm đọc đầu tiên gồm «BillingDispatchAndTenantPortalTests», «createUser», «call», «fullDispatchTenantIsolationReadingNoticePushTokensAndPaymentProofWorkflow».
 * BillingDispatchAndTenantPortalTests.java · F01888 · docs/modules/M02.md. Bảng liên quan gồm users, properties, room_types, rooms.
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

/* Kiểm thử các trường hợp của hóa đơn và công nợ · người thuê. */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {"app.maps.vietmap.enabled=false"})
@ActiveProfiles("test")
@TestPropertySource("classpath:application-test.properties")
class BillingDispatchAndTenantPortalTests {
    @Autowired UserRepository users;
    @Autowired PropertyRepository properties;
    @Autowired RoomTypeRepository types;
    @Autowired RoomRepository rooms;
    @Autowired RoomTenancyRepository tenancies;
    @Autowired RoomUtilityReadingRepository readings;
    @Autowired RoomBillRepository bills;
    @Autowired JwtTokenProvider tokens;
    @Autowired ObjectMapper json;
    @Autowired Environment env;

    private final HttpClient http = HttpClient.newHttpClient();

    /*
     * Thao tác chính đi qua «users.save», «User.builder», «UUID.randomUUID».
     * Đầu vào gồm «role» (UserRole), «name» · tên (String), «phone» · điện thoại (String).
     * Trả về «User».
     * Điểm gọi trong mã gồm «BillingDispatchAndTenantPortalTests.fullDispatchTenantIsolationReadingNoticePushTokensAndPaymentProofWorkflow».
     * H09332 · users.
     */
    private User createUser(UserRole role, String name, String phone) {
        return users.save(User.builder()
                .email("fin-" + UUID.randomUUID() + "@test.invalid")
                .fullName(name)
                .phoneNumber(phone)
                .passwordHash("unused-test-only")
                .role(role)
                .status(UserStatus.ACTIVE)
                .build());
    }

    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «URI.create», «env.getProperty», «req.header», «http.send».
     * Đầu vào gồm «token» (String), «method» (String), «path» (String), «body» · nội dung gửi (Object).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «BillingDispatchAndTenantPortalTests.fullDispatchTenantIsolationReadingNoticePushTokensAndPaymentProofWorkflow».
     */
    private HttpResponse<String> call(String token, String method, String path, Object body) throws Exception {
        var req = HttpRequest.newBuilder(URI.create("http://localhost:" + env.getProperty("local.server.port") + path));
        if (token != null) req.header("Authorization", "Bearer " + token);
        if (body != null) req.header("Content-Type", "application/json");
        return http.send(
                req.method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(json.writeValueAsString(body))).build(),
                HttpResponse.BodyHandlers.ofString());
    }

    /* Thao tác chính đi qua «YearMonth.now», «ZoneId.of», «LocalDate.now», «ym.atDay», «createUser». H09334 · properties, room_types, rooms. T00753 đối chiếu qua assertEquals, assertTrue, assertFalse. */
    @Test
    void fullDispatchTenantIsolationReadingNoticePushTokensAndPaymentProofWorkflow() throws Exception {
        YearMonth ym = YearMonth.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        LocalDate today = LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        LocalDate monthStart = ym.atDay(1);

        var owner = createUser(UserRole.ROOM_HOST, "Chủ trọ Tài Chính", "0901000001");
        var oldTenant = createUser(UserRole.USER, "Người Thuê Cũ", "0912000001");
        var newTenant = createUser(UserRole.USER, "Người Thuê Mới", "0912000002");
        String hostToken = tokens.generateTokenFromUser(owner);
        String oldTenantToken = tokens.generateTokenFromUser(oldTenant);
        String newTenantToken = tokens.generateTokenFromUser(newTenant);

        var prop = properties.save(Property.builder()
                .owner(owner).name("Nhà trọ Minh Bạch").address("Hòa Lạc").contactInfo("Vietcombank 0123456789").status("ACTIVE").build());
        var rt = types.save(RoomType.builder()
                .property(prop).roomType("Studio").price(new BigDecimal("3000000"))
                .internetPrice(new BigDecimal("100000")).servicePrice(new BigDecimal("50000")).build());
        var room104 = rooms.save(Room.builder()
                .property(prop).roomType(rt).roomNumber("104").floor("Tầng 1").status("OCCUPIED")
                .leaseStartDate(monthStart).leaseEndDate(monthStart.plusMonths(6)).build());

        // Old tenancy ended on day 1; new tenancy active from day 2 (same room!)
        LocalDate splitDay = monthStart.plusDays(1).isAfter(today) ? monthStart : monthStart.plusDays(1);
        var oldLease = new RoomTenancy();
        oldLease.setRoomId(room104.getRoomId());
        oldLease.setOwnerId(owner.getUserId());
        oldLease.setStartDate(monthStart.minusMonths(2));
        oldLease.setEndDate(monthStart.plusMonths(4));
        oldLease.setClosedDate(monthStart);
        oldLease.setMonthlyRent(new BigDecimal("2800000"));
        oldLease.setRentCycleMonths(1);
        oldLease.setRentDueDay(5);
        oldLease.setFirstRentDueDate(monthStart.minusMonths(2));
        oldLease.addOccupant("Người Thuê Cũ", "0912000001", monthStart.minusMonths(2), true);
        oldLease = tenancies.save(oldLease);

        var newLease = new RoomTenancy();
        newLease.setRoomId(room104.getRoomId());
        newLease.setOwnerId(owner.getUserId());
        newLease.setActiveRoomId(room104.getRoomId());
        newLease.setStartDate(splitDay);
        newLease.setEndDate(splitDay.plusMonths(6));
        newLease.setMonthlyRent(new BigDecimal("3000000"));
        newLease.setRentCycleMonths(1);
        newLease.setRentDueDay(5);
        newLease.setFirstRentDueDate(splitDay);
        newLease.addOccupant("Người Thuê Mới", "0912000002", splitDay, true);
        newLease = tenancies.save(newLease);

        // Finalize electricity & water for newLease ONLY
        var reading = new RoomUtilityReading();
        reading.setTenancyId(newLease.getId());
        reading.setRoomId(room104.getRoomId());
        reading.setOwnerId(owner.getUserId());
        reading.setBillingMonth(monthStart);
        reading.setPeriodStart(splitDay);
        reading.setReadOn(today);
        reading.setElectricityStart(BigDecimal.valueOf(100));
        reading.setElectricityEnd(BigDecimal.valueOf(150));
        reading.setElectricityRate(BigDecimal.valueOf(3500));
        reading.setElectricityAmount(BigDecimal.valueOf(175000));
        reading.setElectricityStatus(RoomUtilityReading.ReadingStatus.FINALIZED);
        reading.setWaterMode(RoomUtilityReading.WaterMode.METER);
        reading.setWaterStart(BigDecimal.valueOf(10));
        reading.setWaterEnd(BigDecimal.valueOf(14));
        reading.setWaterRate(BigDecimal.valueOf(30000));
        reading.setWaterAmount(BigDecimal.valueOf(120000));
        reading.setWaterStatus(RoomUtilityReading.ReadingStatus.FINALIZED);
        readings.save(reading);

        // 1. Optional reading notification does NOT create any bill or debt
        var notifyReadRes = call(hostToken, "POST", "/api/host/utilities/notify-readings", Map.of(
                "propertyId", prop.getPropertyId(),
                "month", ym.toString(),
                "utilityType", "ELECTRICITY",
                "tenancyKeys", List.of("t-" + newLease.getId())
        ));
        assertEquals(200, notifyReadRes.statusCode(), notifyReadRes.body());
        assertEquals(1, json.readTree(notifyReadRes.body()).path("data").path("sentCount").asInt());
        assertEquals(0, bills.findByOwnerIdAndPropertyIdAndBillingMonthOrderByRoomNumberAscIdDesc(owner.getUserId(), prop.getPropertyId(), monthStart).size());

        // 2. Bulk-create & issue for BOTH tenancies + verify duplicate prevention on second call
        var bulkRes = call(hostToken, "POST", "/api/host/room-billing/bulk-create", Map.of(
                "propertyId", prop.getPropertyId(),
                "month", ym.toString(),
                "tenancyKeys", List.of("t-" + oldLease.getId(), "t-" + newLease.getId()),
                "includeUtilities", true,
                "issueImmediately", true
        ));
        assertEquals(200, bulkRes.statusCode(), bulkRes.body());
        var bulkData = json.readTree(bulkRes.body()).path("data");
        assertEquals(2, bulkData.path("issuedCount").asInt(), bulkRes.body());
        long oldBillId = bulkData.path("items").get(0).path("billId").asLong();
        long newBillId = bulkData.path("items").get(1).path("billId").asLong();

        // Re-running bulk-create must skip both (no duplicate MAIN bills)
        var dupBulk = call(hostToken, "POST", "/api/host/room-billing/bulk-create", Map.of(
                "propertyId", prop.getPropertyId(),
                "month", ym.toString(),
                "tenancyKeys", List.of("t-" + oldLease.getId(), "t-" + newLease.getId()),
                "includeUtilities", true,
                "issueImmediately", true
        ));
        assertEquals(2, json.readTree(dupBulk.body()).path("data").path("skippedCount").asInt());

        // 3. Push token registration & unregistration
        var regPush = call(newTenantToken, "POST", "/api/notifications/push-tokens", Map.of(
                "token", "ExponentPushToken[test-device-123]",
                "platform", "android",
                "deviceName", "Pixel Test"
        ));
        assertEquals(200, regPush.statusCode(), regPush.body());

        // 4. Dispatch preview shows IN_APP & PUSH available for newTenant, EMAIL unavailable (SMTP not configured in test)
        var prevRes = call(hostToken, "GET", "/api/host/room-billing/" + newBillId + "/dispatch-preview", null);
        assertEquals(200, prevRes.statusCode(), prevRes.body());
        var prevData = json.readTree(prevRes.body()).path("data");
        assertTrue(prevData.path("recipient").path("hasAccount").asBoolean());
        assertTrue(prevData.path("recipient").path("hasPushToken").asBoolean());

        // 5. Send bill via IN_APP + EMAIL (EMAIL fails honestly, IN_APP succeeds, bill stays ISSUED & SENT!)
        String reqKey = UUID.randomUUID().toString();
        var sendRes = call(hostToken, "POST", "/api/host/room-billing/" + newBillId + "/send", Map.of(
                "channels", List.of("IN_APP", "EMAIL"),
                "requestKey", reqKey
        ));
        assertEquals(200, sendRes.statusCode(), sendRes.body());
        var sendData = json.readTree(sendRes.body()).path("data");
        assertTrue(sendData.path("success").asBoolean());
        assertEquals("SENT", sendData.path("dispatchStatus").asText());
        assertEquals(1, sendData.path("sendCount").asInt());

        // Retry with SAME requestKey -> idempotent deduplication (sendCount remains 1!)
        var sendDup = call(hostToken, "POST", "/api/host/room-billing/" + newBillId + "/send", Map.of(
                "channels", List.of("IN_APP", "EMAIL"),
                "requestKey", reqKey
        ));
        assertEquals(200, sendDup.statusCode());
        assertEquals(1, json.readTree(sendDup.body()).path("data").path("sendCount").asInt());
        assertTrue(json.readTree(sendDup.body()).path("data").path("channelResults").get(0).path("duplicateSkipped").asBoolean());

        // Batch send for old & new bills
        var batchPrev = call(hostToken, "POST", "/api/host/room-billing/dispatch-preview", Map.of(
                "billIds", List.of(oldBillId, newBillId)
        ));
        assertEquals(200, batchPrev.statusCode(), batchPrev.body());
        assertEquals(2, json.readTree(batchPrev.body()).path("data").path("validRecipientCount").asInt());
        assertEquals(1, json.readTree(batchPrev.body()).path("data").path("alreadySentCount").asInt());

        var batchSend = call(hostToken, "POST", "/api/host/room-billing/send-batch", Map.of(
                "billIds", List.of(oldBillId, newBillId),
                "channels", List.of("IN_APP"),
                "requestKey", UUID.randomUUID().toString()
        ));
        assertEquals(200, batchSend.statusCode(), batchSend.body());
        assertEquals(2, json.readTree(batchSend.body()).path("data").path("sentCount").asInt());

        // 6. Verify notification inbox for newTenant has unread billing notices pointing to /my-bills?billId=newBillId
        var notifFeed = call(newTenantToken, "GET", "/api/notifications?category=BILLING", null);
        assertEquals(200, notifFeed.statusCode(), notifFeed.body());
        assertTrue(json.readTree(notifFeed.body()).path("data").path("items").toString().contains("/my-bills?billId=" + newBillId));
        assertFalse(json.readTree(notifFeed.body()).path("data").path("items").toString().contains("/my-bills?billId=" + oldBillId));

        // 7. Tenant Portal isolation: oldTenant sees ONLY oldBillId; newTenant sees ONLY newBillId; cross-access returns 404!
        var oldList = call(oldTenantToken, "GET", "/api/tenant/bills", null);
        assertEquals(200, oldList.statusCode());
        assertEquals(1, json.readTree(oldList.body()).path("data").size());
        assertEquals(oldBillId, json.readTree(oldList.body()).path("data").get(0).path("id").asLong());

        var newList = call(newTenantToken, "GET", "/api/tenant/bills", null);
        assertEquals(200, newList.statusCode());
        assertEquals(1, json.readTree(newList.body()).path("data").size());
        assertEquals(newBillId, json.readTree(newList.body()).path("data").get(0).path("id").asLong());

        assertEquals(404, call(newTenantToken, "GET", "/api/tenant/bills/" + oldBillId, null).statusCode());
        assertEquals(404, call(oldTenantToken, "GET", "/api/tenant/bills/" + newBillId, null).statusCode());

        // Opening bill detail marks viewedAt! RENT_AND_SERVICE bill holds rent + contract services (no utilities mixed in)
        var newDetail = call(newTenantToken, "GET", "/api/tenant/bills/" + newBillId, null);
        assertEquals(200, newDetail.statusCode(), newDetail.body());
        var detailNode = json.readTree(newDetail.body()).path("data");
        assertFalse(detailNode.path("summary").path("viewedAt").isNull());
        assertEquals("RENT_AND_SERVICE", detailNode.path("summary").path("invoiceType").asText());
        assertEquals("0", detailNode.path("electricityAmount").asText());
        assertEquals("0", detailNode.path("waterAmount").asText());

        // 8. Payment proof submission NEVER auto-marks bill as paid!
        var proofRes = call(newTenantToken, "POST", "/api/tenant/bills/" + newBillId + "/proofs", Map.of(
                "amount", 1000000,
                "paidOn", today.toString(),
                "note", "Chuyển khoản đợt 1"
        ));
        assertEquals(200, proofRes.statusCode(), proofRes.body());
        var proofData = json.readTree(proofRes.body()).path("data");
        assertEquals("0", proofData.path("summary").path("paidAmount").asText());
        assertEquals("UNPAID", proofData.path("summary").path("status").asText());
        long proofId = proofData.path("paymentProofs").get(0).path("id").asLong();
        assertEquals("PENDING", proofData.path("paymentProofs").get(0).path("status").asText());

        // Host approves proof -> partial payment recorded + confirmation notice sent to tenant
        var approveRes = call(hostToken, "POST", "/api/host/room-billing/" + newBillId + "/proofs/" + proofId + "/approve", Map.of(
                "reviewNote", "Đã nhận đủ 1tr",
                "requestKey", UUID.randomUUID().toString()
        ));
        assertEquals(200, approveRes.statusCode(), approveRes.body());
        var approvedData = json.readTree(approveRes.body()).path("data");
        assertEquals("PARTIAL", approvedData.path("bill").path("status").asText());
        assertEquals("1000000", approvedData.path("bill").path("paidAmount").asText());
        assertEquals("APPROVED", approvedData.path("paymentProofs").get(0).path("status").asText());

        // Deactivate push token on logout
        var delPush = call(newTenantToken, "DELETE", "/api/notifications/push-tokens?token=ExponentPushToken%5Btest-device-123%5D", null);
        assertEquals(200, delPush.statusCode());
    }
}
