/*
 * Module Thanh toán, hóa đơn và đặt cọc · Kiểm thử.
 * Bao phủ các hành vi của hóa đơn và công nợ qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «RealtimeController.java», «RentalContractRequest.java», «UserRole.java», «UserStatus.java», «JwtTokenProvider.java».
 * Điểm đọc đầu tiên gồm «MultiMonthPrepaidBillingE2ETests», «setupMailMock», «createUser», «data», «callJson», «createTenancy», «saveUtility».
 * MultiMonthPrepaidBillingE2ETests.java · F01919 · docs/modules/M02.md. Bảng liên quan gồm users, rental_contracts, room_tenancies, room_utility_readings.
 */
package org.hlrcs;

import jakarta.mail.BodyPart;
import jakarta.mail.Multipart;
import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import org.hlrcs.dto.request.RentalContractRequest;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.UserRole;
import org.hlrcs.entity.enums.UserStatus;
import org.hlrcs.repository.*;
import org.hlrcs.security.JwtTokenProvider;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.env.Environment;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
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
import java.util.*;
import java.util.concurrent.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/* Kiểm thử các trường hợp của hóa đơn và công nợ. */
/**
 * Full End-to-End verification for NestHub Multi-Month Billing Cycles & Prepaid Rent (Section 9):
 * 1. Cycles: 1, 2, 3, 6, 12 months
 * 2. Exact Section 2 scenario: 2,200,000 rent + 150,000 service x 3m (01/11/2026 - 31/01/2027 = 7,050,000):
 *    Nov=PAID, Dec=PREPAID, Jan=PREPAID, Feb=READY_TO_BILL; zero revenue double-counting in Dec/Jan
 * 3. Partial payment, unpaid, overdue across months in cycle; paidThroughDate NEVER inferred from partial payment;
 *    carryover debt preserved when entering new cycle
 * 4. Cross-year cycle, mid-month start (15th), month-end & leap-year start (2028-01-31 -> 2028-02-29)
 * 5. Service with shorter cycle than prepaid rent (service-only invoice in prepaid month)
 * 6. Mid-cycle contract expiry (exact proration) + contract renewal extending into next cycle
 * 7. Billing cycle change mid-tenancy (applies strictly from next unbilled period, never mutates historical bills)
 * 8. Independent monthly UTILITY invoicing & utility email while rent is PREPAID
 * 9. Anti-duplicate protection, no prepaid rent emails, cross-owner authorization, and concurrent bulk-create safety
 */
@SpringBootTest(
        webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties = {
                "app.maps.vietmap.enabled=false",
                "spring.mail.username=billing@nesthub.vn",
                "app.registration.mail-from=billing@nesthub.vn",
                "app.public-url=https://nesthub.vn",
                "app.billing.email.async=false"
        }
)
@ActiveProfiles("test")
@TestPropertySource("classpath:application-test.properties")
class MultiMonthPrepaidBillingE2ETests {

    @MockitoBean
    JavaMailSender mailSender;

    @Autowired UserRepository users;
    @Autowired PropertyRepository properties;
    @Autowired RoomTypeRepository roomTypes;
    @Autowired RoomRepository rooms;
    @Autowired RentalContractRepository contracts;
    @Autowired RoomTenancyRepository tenancies;
    @Autowired PropertyUtilityConfigRepository utilityConfigs;
    @Autowired RoomUtilityReadingRepository utilityReadings;
    @Autowired RoomBillRepository bills;
    @Autowired JwtTokenProvider tokens;
    @Autowired PasswordEncoder passwordEncoder;
    @Autowired ObjectMapper json;
    @Autowired Environment env;

    private final HttpClient http = HttpClient.newHttpClient();

    /* Thao tác chính đi qua «reset», «when», «mailSender.createMimeMessage». */
    @BeforeEach
    void setupMailMock() {
        reset(mailSender);
        when(mailSender.createMimeMessage()).thenAnswer(inv -> new MimeMessage((Session) null));
    }

    /*
     * Thao tác chính đi qua «users.save», «User.builder», «passwordEncoder.encode».
     * Đầu vào gồm «role» (UserRole), «name» · tên (String), «phone» · điện thoại (String), «email» · địa chỉ thư điện tử (String).
     * Trả về «User».
     * Điểm gọi trong mã gồm «MultiMonthPrepaidBillingE2ETests.prepaid3MonthCycleZeroDoubleCountingPartialCarryoverAndIndependentUtilitiesE2E», «MultiMonthPrepaidBillingE2ETests.allCycleLengthsMidMonthMonthEndLeapYearExpiryRenewalAndCycleChangeE2E».
     * H09802 · users.
     */
    private User createUser(UserRole role, String name, String phone, String email) {
        return users.save(User.builder()
                .email(email)
                .fullName(name)
                .phoneNumber(phone)
                .passwordHash(passwordEncoder.encode("SecretPass123!"))
                .role(role)
                .status(UserStatus.ACTIVE)
                .build());
    }

    /*
     * Thao tác chính đi qua «json.readTree», «res.body», «root.has», «root.path».
     * Đầu vào gồm «res» (HttpResponse<String>).
     * Trả về «JsonNode».
     * Điểm gọi trong mã gồm «MultiMonthPrepaidBillingE2ETests.prepaid3MonthCycleZeroDoubleCountingPartialCarryoverAndIndependentUtilitiesE2E», «MultiMonthPrepaidBillingE2ETests.allCycleLengthsMidMonthMonthEndLeapYearExpiryRenewalAndCycleChangeE2E».
     */
    private JsonNode data(HttpResponse<String> res) {
        JsonNode root = json.readTree(res.body());
        return root.has("data") && !root.path("data").isMissingNode() && !root.path("data").isNull()
                ? root.path("data") : root;
    }

    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «URI.create», «env.getProperty», «req.header», «http.send».
     * Đầu vào gồm «token» (String), «method» (String), «path» (String), «body» · nội dung gửi (Object).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «MultiMonthPrepaidBillingE2ETests.prepaid3MonthCycleZeroDoubleCountingPartialCarryoverAndIndependentUtilitiesE2E», «MultiMonthPrepaidBillingE2ETests.allCycleLengthsMidMonthMonthEndLeapYearExpiryRenewalAndCycleChangeE2E».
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
     * Thao tác chính đi qua «room.getRoomId», «owner.getFullName», «owner.getPhoneNumber», «startDate.toString», «firstDueDate.toString».
     * Đầu vào gồm «owner» (User), «prop» (Property), «room» (Room), «startDate» · ngày bắt đầu (LocalDate), «endDate» · ngày kết thúc (LocalDate), «monthlyRent» (BigDecimal), «cycleMonths» (int), «dueDay» (int), «firstDueDate» (LocalDate), «tenantName» (String), «tenantPhone» (String), «email» · địa chỉ thư điện tử (String), «services» (List<RentalContractRequest.ContractServiceItem>).
     * Trả về «RoomTenancy».
     * Điểm gọi trong mã gồm «MultiMonthPrepaidBillingE2ETests.prepaid3MonthCycleZeroDoubleCountingPartialCarryoverAndIndependentUtilitiesE2E», «MultiMonthPrepaidBillingE2ETests.allCycleLengthsMidMonthMonthEndLeapYearExpiryRenewalAndCycleChangeE2E».
     * H09805 · rental_contracts, room_tenancies.
     */
    private RoomTenancy createTenancy(User owner, Property prop, Room room,
                                      LocalDate startDate, LocalDate endDate,
                                      BigDecimal monthlyRent, int cycleMonths, int dueDay, LocalDate firstDueDate,
                                      String tenantName, String tenantPhone, String email,
                                      List<RentalContractRequest.ContractServiceItem> services) throws Exception {
        var reqDto = new RentalContractRequest(
                room.getRoomId(), "BASIC", owner.getFullName(), owner.getPhoneNumber(),
                tenantName, tenantPhone, null, null,
                monthlyRent, BigDecimal.ZERO, dueDay, "Hợp đồng chuẩn", null, true,
                startDate.toString(), null, null, null, null, null, null, null, null,
                "Chuyển khoản", null, null, null, null, null,
                BigDecimal.ZERO, BigDecimal.ZERO,
                null, null, null, 1,
                firstDueDate.toString(), null,
                cycleMonths == 1 ? "Hằng tháng" : cycleMonths + " tháng",
                false, startDate, endDate, "HD-" + room.getRoomNumber(),
                List.of(), services != null ? services : List.of(), email
        );
        var c = new RentalContract();
        c.setRoomId(room.getRoomId());
        c.setOwnerId(owner.getUserId());
        c.setStatus("ACTIVE");
        c.setPropertyName(prop.getName());
        c.setRoomNumber(room.getRoomNumber());
        c.setStartDate(startDate);
        c.setEndDate(endDate);
        c.setDetailsJson(json.writeValueAsString(reqDto));
        c = contracts.save(c);

        var t = new RoomTenancy();
        t.setRoomId(room.getRoomId());
        t.setOwnerId(owner.getUserId());
        t.setActiveRoomId(room.getRoomId());
        t.setContractId(c.getId());
        t.setStartDate(startDate);
        t.setEndDate(endDate);
        t.setMonthlyRent(monthlyRent);
        t.setRentCycleMonths(cycleMonths);
        t.setRentDueDay(dueDay);
        t.setFirstRentDueDate(firstDueDate);
        t.setBillingEmail(email);
        t.addOccupant(tenantName, tenantPhone, startDate, true);
        return tenancies.save(t);
    }

    /*
     * Thao tác chính đi qua «r.setTenancyId», «tenancy.getId», «r.setRoomId», «room.getRoomId», «r.setOwnerId».
     * Đầu vào gồm «owner» (User), «room» (Room), «tenancy» (RoomTenancy), «ym» (YearMonth), «eStart» (BigDecimal), «eEnd» (BigDecimal), «eRate» (BigDecimal), «wStart» (BigDecimal), «wEnd» (BigDecimal), «wRate» (BigDecimal).
     * Trả về «RoomUtilityReading».
     * Điểm gọi trong mã gồm «MultiMonthPrepaidBillingE2ETests.prepaid3MonthCycleZeroDoubleCountingPartialCarryoverAndIndependentUtilitiesE2E».
     * H09806 · room_utility_readings.
     */
    private RoomUtilityReading saveUtility(User owner, Room room, RoomTenancy tenancy, YearMonth ym,
                                           BigDecimal eStart, BigDecimal eEnd, BigDecimal eRate,
                                           BigDecimal wStart, BigDecimal wEnd, BigDecimal wRate) {
        var r = new RoomUtilityReading();
        r.setTenancyId(tenancy.getId());
        r.setRoomId(room.getRoomId());
        r.setOwnerId(owner.getUserId());
        r.setBillingMonth(ym.atDay(1));
        r.setPeriodStart(ym.atDay(1));
        r.setReadOn(ym.atEndOfMonth());
        BigDecimal eCons = eEnd.subtract(eStart);
        r.setElectricityStart(eStart);
        r.setElectricityEnd(eEnd);
        r.setElectricityRate(eRate);
        r.setElectricityConsumption(eCons);
        r.setElectricityAmount(eCons.multiply(eRate));
        r.setElectricityStatus(RoomUtilityReading.ReadingStatus.FINALIZED);
        r.setElectricityReadOn(ym.atEndOfMonth());
        r.setElectricityFinalizedAt(Instant.now());

        BigDecimal wCons = wEnd.subtract(wStart);
        r.setWaterMode(RoomUtilityReading.WaterMode.METER);
        r.setWaterStart(wStart);
        r.setWaterEnd(wEnd);
        r.setWaterRate(wRate);
        r.setOccupantCount(1);
        r.setWaterConsumption(wCons);
        r.setWaterAmount(wCons.multiply(wRate));
        r.setWaterStatus(RoomUtilityReading.ReadingStatus.FINALIZED);
        r.setWaterReadOn(ym.atEndOfMonth());
        r.setWaterFinalizedAt(Instant.now());
        return utilityReadings.save(r);
    }

    @Test
    void deferredCheckoutAndSameDayHandoverRevalidateApproval() throws Exception {
        var owner = createUser(UserRole.ROOM_HOST, "Chủ trọ tất toán", "0904442233", UUID.randomUUID() + "@test.vn");
        var token = tokens.generateTokenFromUser(owner);
        var property = properties.save(Property.builder().owner(owner).name("Nhà tất toán").status("ACTIVE").build());
        var id = property.getPropertyId();
        var type = roomTypes.save(RoomType.builder().property(property).roomType("Studio").price(BigDecimal.valueOf(3100000)).build());
        var start = LocalDate.of(2026, 11, 26);
        var end = LocalDate.of(2027, 6, 30);
        var room = rooms.save(Room.builder().property(property).roomType(type).roomNumber("501").floor("5")
                .status("OCCUPIED").leaseStartDate(start).leaseEndDate(end).build());
        var tenant = createTenancy(owner, property, room, start, end, type.getPrice(), 1, 5, start,
                "Khách cũ", "0911111111", "old@test.vn", List.of(
                        new RentalContractRequest.ContractServiceItem("NET", "Internet", BigDecimal.valueOf(310000), "FIXED", 1, null)));
        var config = new PropertyUtilityConfig();
        config.setPropertyId(id);
        config.setOwnerId(owner.getUserId());
        config.setEffectiveFrom(start.withDayOfMonth(1));
        config.setElectricityUnitPrice(BigDecimal.valueOf(3000));
        config.setWaterCalculationMethod(PropertyUtilityConfig.WaterCalculationMethod.FIXED_PER_ROOM);
        config.setWaterUnitPrice(BigDecimal.valueOf(310000));
        utilityConfigs.save(config);
        String url = "/api/host/room-billing?propertyId=" + id + "&month=";
        var nov = findCandidate(data(callJson(token, "GET", url + "2026-11", null)), "501");
        assertEquals("0", nov.path("rentServiceEstimatedTotal").asText());
        assertTrue(nov.path("deferredToNextMonth").asBoolean());
        var dec = findCandidate(data(callJson(token, "GET", url + "2026-12", null)), "501");
        assertEquals("3616667", dec.path("rent").path("amount").asText());
        assertEquals("361667", dec.path("serviceFeeTotal").asText());
        var prepayment = new RoomBill();
        prepayment.setOwnerId(owner.getUserId());
        prepayment.setPropertyId(id);
        prepayment.setRoomId(room.getRoomId());
        prepayment.setTenancyId(tenant.getId());
        prepayment.setRoomNumber("501");
        prepayment.setTenantName("Khách cũ");
        prepayment.setKind(RoomBill.Kind.MAIN);
        prepayment.setInvoiceType(RoomBill.InvoiceType.RENT_AND_SERVICE);
        prepayment.setBillingMonth(LocalDate.of(2026,12,1));
        prepayment.setRentFrom(start);
        prepayment.setRentThrough(LocalDate.of(2026,12,31));
        prepayment.setDueDate(LocalDate.of(2026,12,5));
        prepayment.setRentAmount(BigDecimal.valueOf(3616667));
        prepayment.setPaidAmount(prepayment.getRentAmount());
        prepayment.setTotalAmount(prepayment.getRentAmount());
        prepayment.setElectricityAmount(BigDecimal.ZERO);
        prepayment.setWaterAmount(BigDecimal.ZERO);
        prepayment.setChargesJson("[]");
        prepayment.setIssuedAt(Instant.now());
        // An invoice issued before the carry-forward rule already accounts for November.
        var previous = new RoomBill();
        org.springframework.beans.BeanUtils.copyProperties(prepayment, previous);
        previous.setBillingMonth(start.withDayOfMonth(1));
        previous.setRentThrough(LocalDate.of(2026, 11, 30));
        previous.setRentAmount(BigDecimal.valueOf(516667));
        previous.setPaidAmount(previous.getRentAmount());
        previous.setTotalAmount(previous.getRentAmount());
        previous = bills.saveAndFlush(previous);
        var remainder = findCandidate(data(callJson(token, "GET", url + "2026-12", null)), "501");
        assertEquals("2026-12-01", remainder.path("rent").path("from").asText());
        assertEquals("3100000", remainder.path("rent").path("amount").asText());
        previous.setCancelledAt(Instant.now());
        bills.saveAndFlush(previous);
        bills.saveAndFlush(prepayment);
        var date = LocalDate.of(2026,12,10);
        var close = callJson(token, "POST", "/api/host/rooms/" + room.getRoomId() + "/tenancies/t-" + tenant.getId() + "/close",
                Map.of("date", date.toString(), "previousElectricityReading", 0, "finalElectricityReading", 10));
        assertEquals(200, close.statusCode(), close.body());
        var checkout = data(callJson(token, "GET", url + "2026-12", null)).path("settlements").get(0);
        assertNotNull(checkout);
        var totals = checkout.path("totals");
        assertEquals("1516667", totals.path("rent").asText());
        assertEquals("151667", totals.path("water").asText());
        assertEquals("30000", totals.path("electricity").asText());
        assertEquals("1766666", totals.path("refund").asText());
        String approve = "/api/host/room-billing/settlements/" + tenant.getId() + "/approve?propertyId=" + id;
        var ok = callJson(token, "POST", approve, totals);
        assertEquals(200, ok.statusCode(), ok.body());
        createTenancy(owner, property, room, date, end, type.getPrice(), 1, 5, date,
                "Khách mới", "0911111112", "new@test.vn", List.of());
        var revised = data(callJson(token, "GET", url + "2026-12", null)).path("settlements").get(0);
        assertTrue(revised.path("changed").asBoolean());
        assertTrue(revised.path("approvedAt").isNull());
        assertEquals("2026-12-09", revised.path("totals").path("chargedThrough").asText());
        assertEquals("1886666", revised.path("totals").path("refund").asText());
        assertEquals(409, callJson(token, "POST", approve, totals).statusCode());
        assertEquals(200, callJson(token, "POST", approve, revised.path("totals")).statusCode());
        assertEquals("3616667", bills.findById(prepayment.getId()).orElseThrow().getTotalAmount().toPlainString());
    }

    private JsonNode findCandidate(JsonNode ledger, String roomNumber) {
        for (JsonNode c : ledger.path("candidates")) {
            if (roomNumber.equals(c.path("roomNumber").asText())) return c;
        }
        fail("Candidate not found for room " + roomNumber);
        return null;
    }

    /*
     * Thao tác chính đi qua «msg.saveChanges», «extractParts», «msg.getContent», «sb.toString».
     * Đầu vào gồm «msg» (MimeMessage).
     * Trả về «String».
     * Điểm gọi trong mã gồm «MultiMonthPrepaidBillingE2ETests.prepaid3MonthCycleZeroDoubleCountingPartialCarryoverAndIndependentUtilitiesE2E».
     */
    private String extractHtml(MimeMessage msg) throws Exception {
        msg.saveChanges();
        StringBuilder sb = new StringBuilder();
        extractParts(msg.getContent(), sb);
        return sb.toString();
    }

    /*
     * Thao tác chính đi qua «sb.append», «mp.getCount», «mp.getBodyPart», «p.getContentType», «ct.startsWith».
     * Đầu vào gồm «content» (Object), «sb» (StringBuilder).
     * Điểm gọi trong mã gồm «MultiMonthPrepaidBillingE2ETests.extractHtml», «MultiMonthPrepaidBillingE2ETests.extractParts».
     */
    private void extractParts(Object content, StringBuilder sb) throws Exception {
        if (content instanceof String s) sb.append(s);
        else if (content instanceof Multipart mp) {
            for (int i = 0; i < mp.getCount(); i++) {
                BodyPart p = mp.getBodyPart(i);
                String ct = p.getContentType() != null ? p.getContentType().toLowerCase(Locale.ROOT) : "";
                if (ct.startsWith("multipart/")) extractParts(p.getContent(), sb);
                else if (ct.startsWith("text/html")) sb.append(String.valueOf(p.getContent()));
            }
        }
    }

    /* Thao tác chính đi qua «createUser», «UUID.randomUUID», «tokens.generateTokenFromUser», «properties.save», «Property.builder». H09810 · properties, property_utility_configs, room_types. T00982 đối chiếu qua assertEquals, assertFalse, assertTrue. Thiết lập phụ thuộc qua when. */
    @Test
    void prepaid3MonthCycleZeroDoubleCountingPartialCarryoverAndIndependentUtilitiesE2E() throws Exception {
        var owner = createUser(UserRole.ROOM_HOST, "Chủ trọ Chu Kỳ", "0903331111", "owner-mm1-" + UUID.randomUUID() + "@nesthub.vn");
        var otherOwner = createUser(UserRole.ROOM_HOST, "Chủ trọ Khác", "0903339999", "owner-mm2-" + UUID.randomUUID() + "@nesthub.vn");
        var tenant101 = createUser(UserRole.USER, "Nguyễn Văn A", "0912345101", "tenant101-" + UUID.randomUUID() + "@nesthub.vn");
        String ownerJwt = tokens.generateTokenFromUser(owner);
        String otherJwt = tokens.generateTokenFromUser(otherOwner);
        String tenantJwt = tokens.generateTokenFromUser(tenant101);

        var prop = properties.save(Property.builder()
                .owner(owner).name("Nhà trọ Đa Chu Kỳ").address("Hòa Lạc").status("ACTIVE").build());
        var uCfg = new PropertyUtilityConfig();
        uCfg.setPropertyId(prop.getPropertyId());
        uCfg.setOwnerId(owner.getUserId());
        uCfg.setElectricityUnitPrice(new BigDecimal("3500"));
        uCfg.setWaterCalculationMethod(PropertyUtilityConfig.WaterCalculationMethod.METER_BASED);
        uCfg.setWaterUnitPrice(new BigDecimal("25000"));
        uCfg.setEffectiveFrom(LocalDate.of(2026, 1, 1));
        utilityConfigs.save(uCfg);

        var rt = roomTypes.save(RoomType.builder()
                .property(prop).roomType("Tiêu chuẩn").price(new BigDecimal("2200000"))
                .internetPrice(BigDecimal.ZERO).servicePrice(BigDecimal.ZERO).build());

        // Setup host receiving bank account so VietQR & email work cleanly
        assertEquals(200, callJson(ownerJwt, "POST", "/api/host/bank-accounts", Map.of(
                "bankBin", "970436", "accountNumber", "001122334455", "accountHolder", "CHU TRO CHU KY", "isDefault", true
        )).statusCode());

        // Room 101: Exact Section 2 example!
        // Rent 2,200,000/month + Service 150,000/month, both 3-month cycle, 2026-11-01 .. 2027-10-31 -> Q1 = 7,050,000 (01/11/2026 - 31/01/2027)
        var r101 = rooms.save(Room.builder().property(prop).roomType(rt).roomNumber("101").floor("Tầng 1").status("OCCUPIED")
                .leaseStartDate(LocalDate.of(2026, 11, 1)).leaseEndDate(LocalDate.of(2027, 10, 31)).build());
        var t101 = createTenancy(owner, prop, r101,
                LocalDate.of(2026, 11, 1), LocalDate.of(2027, 10, 31),
                new BigDecimal("2200000"), 3, 5, LocalDate.of(2026, 11, 5),
                "Nguyễn Văn A", "0912345101", tenant101.getEmail(),
                List.of(new RentalContractRequest.ContractServiceItem("SVC", "Phí dịch vụ", new BigDecimal("150000"), "FIXED", 3, null)));

        // Room 102: 3-month cycle (2,200,000 + 150,000 = 7,050,000) -> will be PARTIALLY PAID to test carryover debt!
        var r102 = rooms.save(Room.builder().property(prop).roomType(rt).roomNumber("102").floor("Tầng 1").status("OCCUPIED")
                .leaseStartDate(LocalDate.of(2026, 11, 1)).leaseEndDate(LocalDate.of(2027, 10, 31)).build());
        var t102 = createTenancy(owner, prop, r102,
                LocalDate.of(2026, 11, 1), LocalDate.of(2027, 10, 31),
                new BigDecimal("2200000"), 3, 5, LocalDate.of(2026, 11, 5),
                "Trần Thị B", "0912345102", "b102@nesthub.vn",
                List.of(new RentalContractRequest.ContractServiceItem("SVC", "Phí dịch vụ", new BigDecimal("150000"), "FIXED", 3, null)));

        // Room 103: 3-month rent (2,200,000 x 3 = 6,600,000) + 1-month Parking service (120,000/month) -> service due during prepaid months!
        var r103 = rooms.save(Room.builder().property(prop).roomType(rt).roomNumber("103").floor("Tầng 1").status("OCCUPIED")
                .leaseStartDate(LocalDate.of(2026, 11, 1)).leaseEndDate(LocalDate.of(2027, 10, 31)).build());
        var t103 = createTenancy(owner, prop, r103,
                LocalDate.of(2026, 11, 1), LocalDate.of(2027, 10, 31),
                new BigDecimal("2200000"), 3, 5, LocalDate.of(2026, 11, 5),
                "Lê Văn C", "0912345103", "c103@nesthub.vn",
                List.of(new RentalContractRequest.ContractServiceItem("PARKING", "Gửi xe", new BigDecimal("120000"), "FIXED", 1, null)));

        // --- STEP 1: Issue 2026-11 bills for Rooms 101, 102, 103 ---
        var novBulk = callJson(ownerJwt, "POST", "/api/host/room-billing/bulk-create-and-send", Map.of(
                "propertyId", prop.getPropertyId(), "month", "2026-11",
                "tenancyKeys", List.of("t-" + t101.getId(), "t-" + t102.getId(), "t-" + t103.getId()),
                "invoiceType", "RENT_AND_SERVICE", "includeUtilities", false, "issueImmediately", true, "sendEmail", true
        ));
        assertEquals(200, novBulk.statusCode(), novBulk.body());
        JsonNode novItems = data(novBulk).path("createResult").path("items");
        assertEquals(3, data(novBulk).path("createResult").path("issuedCount").asInt());
        long bill101Nov = novItems.get(0).path("billId").asLong();
        long bill102Nov = novItems.get(1).path("billId").asLong();
        long bill103Nov = novItems.get(2).path("billId").asLong();

        assertEquals(0, new BigDecimal("7050000").compareTo(bills.findById(bill101Nov).orElseThrow().getTotalAmount()));
        assertEquals(LocalDate.of(2026, 11, 1), bills.findById(bill101Nov).orElseThrow().getRentFrom());
        assertEquals(LocalDate.of(2027, 1, 31), bills.findById(bill101Nov).orElseThrow().getRentThrough());
        assertEquals(0, new BigDecimal("6720000").compareTo(bills.findById(bill103Nov).orElseThrow().getTotalAmount()));

        // Verify tenant submitting proof does NOT automatically mark PAID!
        var proofRes = callJson(tenantJwt, "POST", "/api/tenant/bills/" + bill101Nov + "/proofs", Map.of(
                "amount", 7050000, "paidOn", "2026-11-05", "note", "Em đã chuyển đủ 3 tháng"
        ));
        assertEquals(200, proofRes.statusCode(), proofRes.body());
        assertEquals("UNPAID", bills.findById(bill101Nov).orElseThrow().getPaidAmount().signum() == 0 ? "UNPAID" : "PAID");

        // Verify Dec 2026 shows PENDING_CONFIRMATION (NOT PREPAID!) before host confirms payment!
        var decBeforeConfirm = data(callJson(ownerJwt, "GET",
                "/api/host/room-billing?propertyId=" + prop.getPropertyId() + "&month=2026-12", null));
        JsonNode c101DecBefore = findCandidate(decBeforeConfirm, "101");
        assertEquals("PENDING_CONFIRMATION", c101DecBefore.path("monthlyBillingStatus").asText());
        assertFalse(c101DecBefore.path("rentPrepaid").asBoolean());
        assertTrue(c101DecBefore.path("paidThroughDate").isNull());

        // Host confirms full payment for Room 101 (7,050,000 on 2026-11-05) & Room 103 (6,720,000 on 2026-11-05)
        // Host records PARTIAL payment for Room 102 (3,000,000 on 2026-11-05, leaving 4,050,000 debt!)
        long proofId101 = data(proofRes).path("paymentProofs").get(0).path("id").asLong();
        assertEquals(200, callJson(ownerJwt, "POST", "/api/host/room-billing/" + bill101Nov + "/proofs/" + proofId101 + "/approve",
                Map.of("reviewNote", "Đã nhận đủ 7.050.000đ")).statusCode());
        assertEquals(200, callJson(ownerJwt, "POST", "/api/host/room-billing/" + bill103Nov + "/payments", Map.of(
                "requestKey", UUID.randomUUID().toString(), "amount", 6720000, "paidOn", "2026-11-05", "method", "TRANSFER", "note", "Đủ quý 1"
        )).statusCode());
        assertEquals(200, callJson(ownerJwt, "POST", "/api/host/room-billing/" + bill102Nov + "/payments", Map.of(
                "requestKey", UUID.randomUUID().toString(), "amount", 3000000, "paidOn", "2026-11-05", "method", "TRANSFER", "note", "Đóng đợt 1"
        )).statusCode());

        // --- STEP 2: Verify 2026-11 Ledger & Stats ---
        var novLedger = data(callJson(ownerJwt, "GET",
                "/api/host/room-billing?propertyId=" + prop.getPropertyId() + "&month=2026-11", null));
        JsonNode c101Nov = findCandidate(novLedger, "101");
        assertEquals("PAID", c101Nov.path("monthlyBillingStatus").asText());
        assertEquals("2027-01-31", c101Nov.path("paidThroughDate").asText());
        assertEquals("2027-02-01", c101Nov.path("nextBillingDate").asText());

        JsonNode novStats = novLedger.path("rentServiceStats");
        // Issued in Nov: 7,050,000 + 7,050,000 + 6,720,000 = 20,820,000
        assertEquals("20820000", novStats.path("issuedInMonthTotal").asText());
        // Collected in Nov: 7,050,000 + 3,000,000 + 6,720,000 = 16,770,000
        assertEquals("16770000", novStats.path("collectedInMonthTotal").asText());
        assertEquals("4050000", novStats.path("debtInMonthTotal").asText());
        assertEquals(0, novStats.path("prepaidRoomCount").asInt());

        // --- STEP 3: Verify 2026-12 & 2027-01 -> PREPAID, PARTIAL/OVERDUE debt, ZERO revenue double-counting! ---
        var decLedger = data(callJson(ownerJwt, "GET",
                "/api/host/room-billing?propertyId=" + prop.getPropertyId() + "&month=2026-12", null));
        JsonNode c101Dec = findCandidate(decLedger, "101");
        assertEquals("PREPAID", c101Dec.path("monthlyBillingStatus").asText());
        assertTrue(c101Dec.path("rentPrepaid").asBoolean());
        assertFalse(c101Dec.path("canCreateServiceOnlyBill").asBoolean());
        assertEquals("2027-01-31", c101Dec.path("paidThroughDate").asText());
        assertEquals("2027-02-01", c101Dec.path("nextBillingDate").asText());
        assertEquals(bill101Nov, c101Dec.path("coveringBill").path("id").asLong());
        assertEquals("7050000", c101Dec.path("coveringBill").path("paidAmount").asText());
        assertEquals("0", c101Dec.path("coveringBill").path("outstanding").asText());

        // Room 102 (partially paid, due 2026-11-05 < today 2026-11-29 -> OVERDUE, paidThroughDate MUST be null!)
        JsonNode c102Dec = findCandidate(decLedger, "102");
        assertFalse(c102Dec.path("rentPrepaid").asBoolean());
        assertTrue(c102Dec.path("paidThroughDate").isNull(), "Partial payment must NEVER infer paidThroughDate!");
        assertEquals("OVERDUE", c102Dec.path("monthlyBillingStatus").asText());
        assertEquals("3000000", c102Dec.path("coveringBill").path("paidAmount").asText());
        assertEquals("4050000", c102Dec.path("coveringBill").path("outstanding").asText());

        // Room 103: Rent PREPAID through 2027-01-31, BUT monthly Parking (120k) IS due -> canCreateServiceOnlyBill!
        JsonNode c103Dec = findCandidate(decLedger, "103");
        assertTrue(c103Dec.path("rentPrepaid").asBoolean());
        assertTrue(c103Dec.path("canCreateServiceOnlyBill").asBoolean());
        assertEquals("READY_TO_BILL", c103Dec.path("monthlyBillingStatus").asText());
        assertEquals("120000", c103Dec.path("rentServiceEstimatedTotal").asText());

        // ZERO double-counting of Nov's 20,820,000 revenue or 16,770,000 cash collection in Dec!
        JsonNode decStats = decLedger.path("rentServiceStats");
        assertEquals("0", decStats.path("issuedInMonthTotal").asText(), "Dec must NOT re-count Nov issued revenue!");
        assertEquals("0", decStats.path("collectedInMonthTotal").asText(), "Dec must NOT re-count Nov collected cash!");
        assertEquals("4050000", decStats.path("carryoverDebtTotal").asText(), "Carryover debt from Room 102 preserved");
        assertEquals(2, decStats.path("prepaidRoomCount").asInt(), "Rooms 101 and 103 have prepaid rent");
        assertTrue(new BigDecimal(decStats.path("recognizedMonthlyAccrualTotal").asText()).signum() > 0,
                "Separate accrual recognition metric works without polluting issued/collected");

        // Verify Jan 2027 also shows PREPAID for Room 101 with zero duplicate revenue
        var janLedger = data(callJson(ownerJwt, "GET",
                "/api/host/room-billing?propertyId=" + prop.getPropertyId() + "&month=2027-01", null));
        JsonNode c101Jan = findCandidate(janLedger, "101");
        assertEquals("PREPAID", c101Jan.path("monthlyBillingStatus").asText());
        assertEquals("2027-01-31", c101Jan.path("paidThroughDate").asText());
        assertEquals("2027-02-01", c101Jan.path("nextBillingDate").asText());
        assertEquals("0", janLedger.path("rentServiceStats").path("issuedInMonthTotal").asText());
        assertEquals("0", janLedger.path("rentServiceStats").path("collectedInMonthTotal").asText());

        // --- STEP 4: Anti-duplicate rent creation & NO prepaid rent email in Dec 2026! ---
        reset(mailSender);
        when(mailSender.createMimeMessage()).thenAnswer(inv -> new MimeMessage((Session) null));
        var decDupAttempt = callJson(ownerJwt, "POST", "/api/host/room-billing/bulk-create-and-send", Map.of(
                "propertyId", prop.getPropertyId(), "month", "2026-12",
                "tenancyKeys", List.of("t-" + t101.getId(), "t-" + t102.getId()),
                "invoiceType", "RENT_AND_SERVICE", "includeUtilities", false, "issueImmediately", true, "sendEmail", true
        ));
        assertEquals(200, decDupAttempt.statusCode(), decDupAttempt.body());
        assertEquals(0, data(decDupAttempt).path("createResult").path("issuedCount").asInt());
        assertEquals(2, data(decDupAttempt).path("createResult").path("skippedCount").asInt());
        verify(mailSender, never()).send(any(MimeMessage.class)); // ZERO emails sent for prepaid/covered rooms!

        // Direct draft attempt for rent in Dec must be rejected (400)
        assertEquals(400, callJson(ownerJwt, "PUT", "/api/host/room-billing/draft", Map.of(
                "period", Map.of("propertyId", prop.getPropertyId(), "roomId", r101.getRoomId(), "tenancyKey", "t-" + t101.getId(), "month", "2026-12"),
                "kind", "MAIN", "invoiceType", "RENT_AND_SERVICE", "dueDate", "2026-12-05",
                "rentAmount", 2200000, "includeUtilities", false, "charges", List.of()
        )).statusCode());

        // Service-only invoice for Room 103 in Dec (Parking 120k, rent=0) MUST succeed!
        var decSvcRes = callJson(ownerJwt, "POST", "/api/host/room-billing/bulk-create", Map.of(
                "propertyId", prop.getPropertyId(), "month", "2026-12",
                "tenancyKeys", List.of("t-" + t103.getId()),
                "invoiceType", "RENT_AND_SERVICE", "includeUtilities", false, "issueImmediately", true
        ));
        assertEquals(200, decSvcRes.statusCode(), decSvcRes.body());
        assertEquals(1, data(decSvcRes).path("issuedCount").asInt());
        long bill103DecSvc = data(decSvcRes).path("items").get(0).path("billId").asLong();
        var b103Dec = bills.findById(bill103DecSvc).orElseThrow();
        assertEquals(0, BigDecimal.ZERO.compareTo(b103Dec.getRentAmount()));
        assertEquals(0, new BigDecimal("120000").compareTo(b103Dec.getTotalAmount()));

        // --- STEP 5: Independent UTILITY invoice & email in Dec 2026 while Room 101 rent is PREPAID! ---
        saveUtility(owner, r101, t101, YearMonth.of(2026, 12),
                new BigDecimal("100"), new BigDecimal("150"), new BigDecimal("3500"),
                new BigDecimal("10"), new BigDecimal("14"), new BigDecimal("25000"));
        var decUtilRes = callJson(ownerJwt, "POST", "/api/host/room-billing/bulk-create-and-send", Map.of(
                "propertyId", prop.getPropertyId(), "month", "2026-12",
                "tenancyKeys", List.of("t-" + t101.getId()),
                "invoiceType", "UTILITIES", "includeUtilities", true, "issueImmediately", true, "sendEmail", true
        ));
        assertEquals(200, decUtilRes.statusCode(), decUtilRes.body());
        assertEquals(1, data(decUtilRes).path("createResult").path("issuedCount").asInt());
        long utilBill101Dec = data(decUtilRes).path("createResult").path("items").get(0).path("billId").asLong();
        assertEquals(0, new BigDecimal("275000").compareTo(bills.findById(utilBill101Dec).orElseThrow().getTotalAmount()));

        ArgumentCaptor<MimeMessage> mailCap = ArgumentCaptor.forClass(MimeMessage.class);
        verify(mailSender, times(1)).send(mailCap.capture());
        assertTrue(mailCap.getValue().getSubject().contains("điện nước"));
        assertTrue(extractHtml(mailCap.getValue()).contains("DIEN NUOC"));

        // --- STEP 6: Enter New Cycle 2027-02 -> Room 101 READY_TO_BILL; Room 102 keeps old debt AND can bill Cycle 2! ---
        var febLedger = data(callJson(ownerJwt, "GET",
                "/api/host/room-billing?propertyId=" + prop.getPropertyId() + "&month=2027-02", null));
        JsonNode c101Feb = findCandidate(febLedger, "101");
        assertEquals("READY_TO_BILL", c101Feb.path("monthlyBillingStatus").asText());
        assertEquals("2027-02-01", c101Feb.path("billingPeriodStart").asText());
        assertEquals("2027-04-30", c101Feb.path("billingPeriodEnd").asText());
        assertEquals("7050000", c101Feb.path("rentServiceEstimatedTotal").asText());

        // Room 102 still owes 4,050,000 + Room 103 owes 120,000 Dec service bill = 4,170,000 carryoverDebtTotal, AND Room 102 is READY_TO_BILL for Cycle 2!
        JsonNode c102Feb = findCandidate(febLedger, "102");
        assertEquals("READY_TO_BILL", c102Feb.path("monthlyBillingStatus").asText());
        assertEquals("4170000", febLedger.path("rentServiceStats").path("carryoverDebtTotal").asText());

        // Concurrent bulk-create race for 2027-02 Room 101 -> ONLY ONE invoice created!
        ExecutorService pool = Executors.newFixedThreadPool(2);
        Callable<HttpResponse<String>> raceTask = () -> callJson(ownerJwt, "POST", "/api/host/room-billing/bulk-create", Map.of(
                "propertyId", prop.getPropertyId(), "month", "2027-02",
                "tenancyKeys", List.of("t-" + t101.getId()),
                "invoiceType", "RENT_AND_SERVICE", "includeUtilities", false, "issueImmediately", true
        ));
        var f1 = pool.submit(raceTask);
        var f2 = pool.submit(raceTask);
        var r1 = f1.get(15, TimeUnit.SECONDS);
        var r2 = f2.get(15, TimeUnit.SECONDS);
        pool.shutdown();
        int totalFebIssued = (r1.statusCode() == 200 ? data(r1).path("issuedCount").asInt() : 0)
                + (r2.statusCode() == 200 ? data(r2).path("issuedCount").asInt() : 0);
        assertEquals(1, totalFebIssued, "Concurrent bulk-create must issue strictly 1 invoice for 2027-02");

        // Cross-owner security check -> 404
        assertEquals(404, callJson(otherJwt, "GET",
                "/api/host/room-billing?propertyId=" + prop.getPropertyId() + "&month=2026-12", null).statusCode());
        assertEquals(404, callJson(otherJwt, "GET", "/api/host/room-billing/" + bill101Nov, null).statusCode());
    }

    /* Thao tác chính đi qua «createUser», «UUID.randomUUID», «tokens.generateTokenFromUser», «properties.save», «Property.builder». H09811 · properties, room_types, rooms. T00983 đối chiếu qua assertEquals, assertTrue. */
    @Test
    void allCycleLengthsMidMonthMonthEndLeapYearExpiryRenewalAndCycleChangeE2E() throws Exception {
        var owner = createUser(UserRole.ROOM_HOST, "Chủ trọ Edge Cases", "0904442222", "owner-edge-" + UUID.randomUUID() + "@nesthub.vn");
        String ownerJwt = tokens.generateTokenFromUser(owner);
        var prop = properties.save(Property.builder()
                .owner(owner).name("Nhà trọ Chu Kỳ Đặc Biệt").address("Hòa Lạc").status("ACTIVE").build());
        var rt = roomTypes.save(RoomType.builder()
                .property(prop).roomType("Studio").price(new BigDecimal("2000000"))
                .internetPrice(BigDecimal.ZERO).servicePrice(BigDecimal.ZERO).build());

        // 1. Cycles 1m, 2m, 6m, 12m
        var r1m = rooms.save(Room.builder().property(prop).roomType(rt).roomNumber("201").floor("T2").status("OCCUPIED")
                .leaseStartDate(LocalDate.of(2026, 11, 1)).leaseEndDate(LocalDate.of(2028, 10, 31)).build());
        createTenancy(owner, prop, r1m, LocalDate.of(2026, 11, 1), LocalDate.of(2028, 10, 31),
                new BigDecimal("2000000"), 1, 5, LocalDate.of(2026, 11, 5), "Khách 1m", "0910000201", "k201@test.vn", List.of());

        var r2m = rooms.save(Room.builder().property(prop).roomType(rt).roomNumber("202").floor("T2").status("OCCUPIED")
                .leaseStartDate(LocalDate.of(2026, 11, 1)).leaseEndDate(LocalDate.of(2028, 10, 31)).build());
        createTenancy(owner, prop, r2m, LocalDate.of(2026, 11, 1), LocalDate.of(2028, 10, 31),
                new BigDecimal("2000000"), 2, 5, LocalDate.of(2026, 11, 5), "Khách 2m", "0910000202", "k202@test.vn", List.of());

        var r6m = rooms.save(Room.builder().property(prop).roomType(rt).roomNumber("206").floor("T2").status("OCCUPIED")
                .leaseStartDate(LocalDate.of(2026, 11, 1)).leaseEndDate(LocalDate.of(2028, 10, 31)).build());
        createTenancy(owner, prop, r6m, LocalDate.of(2026, 11, 1), LocalDate.of(2028, 10, 31),
                new BigDecimal("2000000"), 6, 5, LocalDate.of(2026, 11, 5), "Khách 6m", "0910000206", "k206@test.vn", List.of());

        var r12m = rooms.save(Room.builder().property(prop).roomType(rt).roomNumber("212").floor("T2").status("OCCUPIED")
                .leaseStartDate(LocalDate.of(2026, 11, 1)).leaseEndDate(LocalDate.of(2028, 10, 31)).build());
        createTenancy(owner, prop, r12m, LocalDate.of(2026, 11, 1), LocalDate.of(2028, 10, 31),
                new BigDecimal("2000000"), 12, 5, LocalDate.of(2026, 11, 5), "Khách 12m", "0910000212", "k212@test.vn", List.of());

        // 2. Mid-month start, three calendar months per invoice.
        var rMid = rooms.save(Room.builder().property(prop).roomType(rt).roomNumber("301").floor("T3").status("OCCUPIED")
                .leaseStartDate(LocalDate.of(2026, 11, 15)).leaseEndDate(LocalDate.of(2027, 11, 14)).build());
        var tMid = createTenancy(owner, prop, rMid, LocalDate.of(2026, 11, 15), LocalDate.of(2027, 11, 14),
                new BigDecimal("2000000"), 3, 15, LocalDate.of(2026, 11, 15), "Khách Giữa Tháng", "0910000301", "k301@test.vn",
                List.of(new RentalContractRequest.ContractServiceItem("SVC", "Phí dịch vụ", new BigDecimal("150000"), "FIXED", 3, null)));

        // 3. Month-end & leap-year start (January 31 only, then all of February).
        var rLeap = rooms.save(Room.builder().property(prop).roomType(rt).roomNumber("302").floor("T3").status("OCCUPIED")
                .leaseStartDate(LocalDate.of(2028, 1, 31)).leaseEndDate(LocalDate.of(2028, 12, 31)).build());
        createTenancy(owner, prop, rLeap, LocalDate.of(2028, 1, 31), LocalDate.of(2028, 12, 31),
                new BigDecimal("2000000"), 1, 31, LocalDate.of(2028, 1, 31), "Khách Năm Nhuận", "0910000302", "k302@test.vn", List.of());

        // 4. Contract expiring mid-cycle (2026-11-01..2026-12-15 on 3m cycle) -> will also test Renewal!
        var rExp = rooms.save(Room.builder().property(prop).roomType(rt).roomNumber("303").floor("T3").status("OCCUPIED")
                .leaseStartDate(LocalDate.of(2026, 11, 1)).leaseEndDate(LocalDate.of(2026, 12, 15)).build());
        var tExp = createTenancy(owner, prop, rExp, LocalDate.of(2026, 11, 1), LocalDate.of(2026, 12, 15),
                new BigDecimal("3100000"), 3, 5, LocalDate.of(2026, 11, 5), "Khách Hết Hạn", "0910000303", "k303@test.vn", List.of());

        // 5. Cycle change mid-tenancy (starts 3m: 2026-11-01..2027-01-31, then switched to 1m -> 2027-02-01..2027-02-28!)
        var rChg = rooms.save(Room.builder().property(prop).roomType(rt).roomNumber("304").floor("T3").status("OCCUPIED")
                .leaseStartDate(LocalDate.of(2026, 11, 1)).leaseEndDate(LocalDate.of(2027, 10, 31)).build());
        var tChg = createTenancy(owner, prop, rChg, LocalDate.of(2026, 11, 1), LocalDate.of(2027, 10, 31),
                new BigDecimal("2200000"), 3, 5, LocalDate.of(2026, 11, 5), "Khách Đổi Chu Kỳ", "0910000304", "k304@test.vn", List.of());

        // Verify 2026-11 amounts & periods across all cycles
        var nov = data(callJson(ownerJwt, "GET", "/api/host/room-billing?propertyId=" + prop.getPropertyId() + "&month=2026-11", null));
        assertEquals("2000000", findCandidate(nov, "201").path("rentServiceEstimatedTotal").asText());
        assertEquals("2026-11-30", findCandidate(nov, "201").path("billingPeriodEnd").asText());

        assertEquals("4000000", findCandidate(nov, "202").path("rentServiceEstimatedTotal").asText());
        assertEquals("2026-12-31", findCandidate(nov, "202").path("billingPeriodEnd").asText());

        assertEquals("12000000", findCandidate(nov, "206").path("rentServiceEstimatedTotal").asText());
        assertEquals("2027-04-30", findCandidate(nov, "206").path("billingPeriodEnd").asText());

        assertEquals("24000000", findCandidate(nov, "212").path("rentServiceEstimatedTotal").asText());
        assertEquals("2027-10-31", findCandidate(nov, "212").path("billingPeriodEnd").asText());

        // Partial November (16/30), then full December and January.
        JsonNode cMidNov = findCandidate(nov, "301");
        assertEquals("2026-11-15", cMidNov.path("billingPeriodStart").asText());
        assertEquals("2027-01-31", cMidNov.path("billingPeriodEnd").asText());
        assertEquals("2027-02-01", cMidNov.path("nextBillingDate").asText());
        assertEquals("5066667", cMidNov.path("rent").path("amount").asText());
        assertEquals("5446667", cMidNov.path("rentServiceEstimatedTotal").asText());

        // The next three calendar months start on February 1.
        var midBulk = callJson(ownerJwt, "POST", "/api/host/room-billing/bulk-create", Map.of(
                "propertyId", prop.getPropertyId(), "month", "2026-11",
                "tenancyKeys", List.of("t-" + tMid.getId()),
                "invoiceType", "RENT_AND_SERVICE", "includeUtilities", false, "issueImmediately", true
        ));
        assertEquals(1, data(midBulk).path("issuedCount").asInt());
        var feb = data(callJson(ownerJwt, "GET", "/api/host/room-billing?propertyId=" + prop.getPropertyId() + "&month=2027-02", null));
        JsonNode cMidFeb = findCandidate(feb, "301");
        assertEquals("READY_TO_BILL", cMidFeb.path("monthlyBillingStatus").asText());
        assertEquals("2027-02-01", cMidFeb.path("billingPeriodStart").asText());
        assertEquals("2027-04-30", cMidFeb.path("billingPeriodEnd").asText());

        // January 31 rolls into February, including leap day.
        var jan28 = data(callJson(ownerJwt, "GET", "/api/host/room-billing?propertyId=" + prop.getPropertyId() + "&month=2028-01", null));
        JsonNode cLeapJan = findCandidate(jan28, "302");
        assertTrue(cLeapJan.path("rent").isNull());
        assertEquals("2028-02-01", cLeapJan.path("nextBillingDate").asText());
        assertEquals("0", cLeapJan.path("rentServiceEstimatedTotal").asText());
        var feb28 = data(callJson(ownerJwt, "GET", "/api/host/room-billing?propertyId=" + prop.getPropertyId() + "&month=2028-02", null));
        JsonNode cLeapFeb = findCandidate(feb28, "302");
        assertEquals("2064516", cLeapFeb.path("rentServiceEstimatedTotal").asText());
        assertEquals("2028-01-31", cLeapFeb.path("billingPeriodStart").asText());
        assertEquals("2028-02-29", cLeapFeb.path("billingPeriodEnd").asText());
        assertEquals("2028-03-01", cLeapFeb.path("nextBillingDate").asText());

        // Mid-cycle contract expiry 303: 3,100,000/month for 2026-11-01..2026-12-15 -> 1 full month (3.1M) + 15/31 of Dec (1.5M) = 4,600,000!
        JsonNode cExpNov = findCandidate(nov, "303");
        assertEquals("2026-11-01", cExpNov.path("billingPeriodStart").asText());
        assertEquals("2026-12-15", cExpNov.path("billingPeriodEnd").asText());
        assertEquals("4600000", cExpNov.path("rentServiceEstimatedTotal").asText());
        assertTrue(cExpNov.path("nextBillingDate").isNull(), "No next billing date when contract ends at cycle end");

        // Renew contract 303 (extend endDate to 2027-06-30) -> nextBillingDate appears and 2027-02 is billable!
        tExp.setEndDate(LocalDate.of(2027, 6, 30));
        tenancies.saveAndFlush(tExp);
        rExp.setLeaseEndDate(LocalDate.of(2027, 6, 30));
        rooms.saveAndFlush(rExp);
        var novAfterRenew = data(callJson(ownerJwt, "GET", "/api/host/room-billing?propertyId=" + prop.getPropertyId() + "&month=2026-11", null));
        JsonNode cExpRenewed = findCandidate(novAfterRenew, "303");
        assertEquals("2027-01-31", cExpRenewed.path("billingPeriodEnd").asText());
        assertEquals("2027-02-01", cExpRenewed.path("nextBillingDate").asText());

        // Cycle change mid-tenancy 304: Issue 3-month Q1 (6,600,000 for 2026-11-01..2027-01-31), then switch to 1-month cycle!
        var chgBulk = callJson(ownerJwt, "POST", "/api/host/room-billing/bulk-create", Map.of(
                "propertyId", prop.getPropertyId(), "month", "2026-11",
                "tenancyKeys", List.of("t-" + tChg.getId()),
                "invoiceType", "RENT_AND_SERVICE", "includeUtilities", false, "issueImmediately", true
        ));
        assertEquals(1, data(chgBulk).path("issuedCount").asInt());
        long billChgQ1 = data(chgBulk).path("items").get(0).path("billId").asLong();

        // Update schedule to 1 month -> applies from 2027-02-01, NEVER mutating Q1!
        var schedChg = callJson(ownerJwt, "PUT", "/api/host/room-billing/schedule", Map.of(
                "period", Map.of("propertyId", prop.getPropertyId(), "roomId", rChg.getRoomId(),
                        "tenancyKey", "t-" + tChg.getId(), "month", "2026-11"),
                "cycleMonths", 1, "dueDay", 5, "firstDueDate", "2027-02-05"
        ));
        assertEquals(200, schedChg.statusCode(), schedChg.body());
        assertEquals(0, new BigDecimal("6600000").compareTo(bills.findById(billChgQ1).orElseThrow().getTotalAmount()),
                "Historical Q1 invoice must remain intact after cycle change");

        var febAfterChg = data(callJson(ownerJwt, "GET", "/api/host/room-billing?propertyId=" + prop.getPropertyId() + "&month=2027-02", null));
        JsonNode cChgFeb = findCandidate(febAfterChg, "304");
        assertEquals(1, cChgFeb.path("billingCycleMonths").asInt());
        assertEquals("2027-02-01", cChgFeb.path("billingPeriodStart").asText());
        assertEquals("2027-02-28", cChgFeb.path("billingPeriodEnd").asText());
        assertEquals("2200000", cChgFeb.path("rentServiceEstimatedTotal").asText());
    }
}
