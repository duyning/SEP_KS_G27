/*
 * Module Thanh toán, hóa đơn và đặt cọc · Kiểm thử.
 * Bao phủ các hành vi của «SeparatedInvoicesE2ETests» qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «RealtimeController.java», «RentalContractRequest.java», «UserRole.java», «UserStatus.java», «RoomBillItemRepository.java», «JwtTokenProvider.java».
 * Điểm đọc đầu tiên gồm «SeparatedInvoicesE2ETests», «ReadOnlyContractLockGuard», «inspect», «setupMailMock», «createUser», «data», «callJson».
 * SeparatedInvoicesE2ETests.java · F01934 · docs/modules/M02.md. Bảng liên quan gồm users, rental_contracts, room_tenancies, room_utility_readings.
 */
package org.hlrcs;

import jakarta.mail.BodyPart;
import jakarta.mail.Multipart;
import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import org.hibernate.resource.jdbc.spi.StatementInspector;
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
import org.springframework.mail.MailSendException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.transaction.support.TransactionSynchronizationManager;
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
import java.util.List;
import java.util.concurrent.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/* Kiểm thử các trường hợp của «SeparatedInvoicesE2ETests». */
/**
 * Full End-to-End tests for NestHub Separated Rent/Contract Services & Utility Invoices (Section 13):
 * - 1-month, 3-month, 6-month rent cycles
 * - Contract without services & contract with multiple services on independent cycles (FIXED & PER_PERSON)
 * - Creating RENT_AND_SERVICE invoice without electricity/water readings
 * - Creating UTILITIES invoice without rent schedule or rent invoice
 * - Water calculation modes: METER, PER_PERSON, FIXED, NOT_APPLICABLE (0đ), MISSING_DATA blocking
 * - Strict backend validation rejecting mixed items and new LEGACY_COMBINED creation
 * - Both invoice types in the same month for the same room + anti-duplicate on rent, services, electricity, water
 * - Two separate HTML email templates + distinct transfer contents (PHONG vs DIEN NUOC) + inline CID QR + failure & resend
 * - Separate payment confirmations (filtered by invoiceType), partial payment, concurrent race, zero cross-debt contamination
 * - Preservation of pre-existing LEGACY_COMBINED invoices & cross-landlord IDOR protection
 */
@SpringBootTest(
        webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties = {
                "app.maps.vietmap.enabled=false",
                "spring.mail.username=billing@nesthub.vn",
                "app.registration.mail-from=billing@nesthub.vn",
                "app.public-url=https://nesthub.vn",
                "app.billing.email.async=false",
                "spring.jpa.properties.hibernate.session_factory.statement_inspector=org.hlrcs.SeparatedInvoicesE2ETests$ReadOnlyContractLockGuard"
        }
)
@ActiveProfiles("test")
@TestPropertySource("classpath:application-test.properties")
class SeparatedInvoicesE2ETests {

    /* Cung cấp «ReadOnlyContractLockGuard» trong phạm vi hợp đồng. */
    public static final class ReadOnlyContractLockGuard implements StatementInspector {
        /*
         * Thao tác chính đi qua «TransactionSynchronizationManager.isCurrentTransactionReadOnly», «sql.toLowerCase», «normalized.contains».
         * Đầu vào gồm «sql» (String).
         * Trả về «String» với các giá trị trực tiếp như «sql».
         * Có nhánh phát sinh «IllegalStateException».
         * Điểm dừng trong thân hàm gồm «(normalized.contains(…) && normalized.contains(…)) → dừng bằng ngoại lệ».
         */
        @Override
        public String inspect(String sql) {
            // H2 accepts locking reads in read-only transactions. MySQL rejects them.
            if (TransactionSynchronizationManager.isCurrentTransactionReadOnly()) {
                String normalized = sql.toLowerCase(Locale.ROOT);
                if (normalized.contains(" from rental_contracts ") && normalized.contains(" for update")) {
                    throw new IllegalStateException("Cannot lock a rental contract in a read-only transaction.");
                }
            }
            return sql;
        }
    }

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
    @Autowired RoomBillItemRepository billItems;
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
     * Điểm gọi trong mã gồm «SeparatedInvoicesE2ETests.rentCyclesIndependentServicesAndUtilityIndependenceE2E», «SeparatedInvoicesE2ETests.twoInvoicesSamePeriodTwoEmailsPaymentsConcurrencyAndLegacyPreservationE2E».
     * H10019 · users.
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
     * Điểm gọi trong mã gồm «SeparatedInvoicesE2ETests.rentCyclesIndependentServicesAndUtilityIndependenceE2E», «SeparatedInvoicesE2ETests.twoInvoicesSamePeriodTwoEmailsPaymentsConcurrencyAndLegacyPreservationE2E».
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
     * Điểm gọi trong mã gồm «SeparatedInvoicesE2ETests.rentCyclesIndependentServicesAndUtilityIndependenceE2E», «SeparatedInvoicesE2ETests.twoInvoicesSamePeriodTwoEmailsPaymentsConcurrencyAndLegacyPreservationE2E».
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

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «ParsedMime». */
    private record ParsedMime(String subject, String to, String htmlBody, byte[] inlineQrBytes) {}

    /*
     * Thao tác chính đi qua «msg.saveChanges», «msg.getSubject», «msg.getAllRecipients», «extractParts», «msg.getContent».
     * Đầu vào gồm «msg» (MimeMessage).
     * Trả về «ParsedMime».
     * Điểm gọi trong mã gồm «SeparatedInvoicesE2ETests.twoInvoicesSamePeriodTwoEmailsPaymentsConcurrencyAndLegacyPreservationE2E».
     */
    private ParsedMime parseMimeMessage(MimeMessage msg) throws Exception {
        msg.saveChanges();
        String subject = msg.getSubject();
        String to = msg.getAllRecipients() != null && msg.getAllRecipients().length > 0
                ? msg.getAllRecipients()[0].toString() : "";
        StringBuilder html = new StringBuilder();
        final byte[][] qrBytes = {null};
        extractParts(msg.getContent(), html, qrBytes);
        return new ParsedMime(subject, to, html.toString(), qrBytes[0]);
    }

    /*
     * Thao tác chính đi qua «html.append», «mp.getCount», «mp.getBodyPart», «part.getContentType», «part.getHeader».
     * Đầu vào gồm «content» (Object), «html» (StringBuilder), «qrBytes» (byte[][]).
     * Điểm gọi trong mã gồm «SeparatedInvoicesE2ETests.parseMimeMessage», «SeparatedInvoicesE2ETests.extractParts».
     */
    private void extractParts(Object content, StringBuilder html, byte[][] qrBytes) throws Exception {
        if (content instanceof String s) {
            html.append(s);
        } else if (content instanceof Multipart mp) {
            for (int i = 0; i < mp.getCount(); i++) {
                BodyPart part = mp.getBodyPart(i);
                String ct = part.getContentType() != null ? part.getContentType().toLowerCase(Locale.ROOT) : "";
                String[] cidHeaders = part.getHeader("Content-ID");
                if (cidHeaders != null && cidHeaders.length > 0 && cidHeaders[0].startsWith("<payment-qr.")) {
                    qrBytes[0] = part.getInputStream().readAllBytes();
                } else if (ct.startsWith("multipart/")) {
                    extractParts(part.getContent(), html, qrBytes);
                } else if (ct.startsWith("text/html")) {
                    html.append(String.valueOf(part.getContent()));
                }
            }
        }
    }

    /*
     * Thao tác chính đi qua «room.getRoomId», «owner.getFullName», «owner.getPhoneNumber», «startDate.toString», «extraOccupants.size».
     * Đầu vào gồm «owner» (User), «prop» (Property), «room» (Room), «startDate» · ngày bắt đầu (LocalDate), «endDate» · ngày kết thúc (LocalDate), «monthlyRent» (BigDecimal), «cycleMonths» (Integer), «tenantName» (String), «tenantPhone» (String), «billingEmail» (String), «extraOccupants» (List<String[]>), «services» (List<RentalContractRequest.ContractServiceItem>).
     * Trả về «RoomTenancy».
     * Điểm gọi trong mã gồm «SeparatedInvoicesE2ETests.rentCyclesIndependentServicesAndUtilityIndependenceE2E», «SeparatedInvoicesE2ETests.twoInvoicesSamePeriodTwoEmailsPaymentsConcurrencyAndLegacyPreservationE2E».
     * H10024 · rental_contracts, room_tenancies.
     */
    private RoomTenancy createTenancyWithContract(User owner, Property prop, Room room,
                                                  LocalDate startDate, LocalDate endDate,
                                                  BigDecimal monthlyRent, Integer cycleMonths,
                                                  String tenantName, String tenantPhone, String billingEmail,
                                                  List<String[]> extraOccupants,
                                                  List<RentalContractRequest.ContractServiceItem> services) throws Exception {
        Long contractId = null;
        if (services != null) {
            var reqDto = new RentalContractRequest(
                    room.getRoomId(), "BASIC", owner.getFullName(), owner.getPhoneNumber(),
                    tenantName, tenantPhone, null, null,
                    monthlyRent, BigDecimal.ZERO, 5, "Điều khoản hợp đồng chuẩn", null, true,
                    startDate.toString(), null, null, null, null, null, null, null, null,
                    "Chuyển khoản", null, null, null, null, null,
                    BigDecimal.ZERO, BigDecimal.ZERO,
                    null, null, null, 1 + (extraOccupants != null ? extraOccupants.size() : 0),
                    startDate.toString(), null,
                    cycleMonths == null ? null : (cycleMonths == 1 ? "Hằng tháng" : cycleMonths + " tháng"),
                    false, startDate, endDate, "HD-" + room.getRoomNumber(),
                    List.of(), services, "hop-dong@example.com"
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
            contractId = contracts.save(c).getId();
        }
        var tenancy = new RoomTenancy();
        tenancy.setRoomId(room.getRoomId());
        tenancy.setOwnerId(owner.getUserId());
        tenancy.setActiveRoomId(room.getRoomId());
        tenancy.setContractId(contractId);
        tenancy.setStartDate(startDate);
        tenancy.setEndDate(endDate);
        tenancy.setMonthlyRent(monthlyRent);
        tenancy.setRentCycleMonths(cycleMonths);
        tenancy.setRentDueDay(cycleMonths != null ? 5 : null);
        tenancy.setFirstRentDueDate(cycleMonths != null ? startDate : null);
        tenancy.setBillingEmail(billingEmail);
        tenancy.addOccupant(tenantName, tenantPhone, startDate, true);
        if (extraOccupants != null) {
            for (String[] occ : extraOccupants) {
                tenancy.addOccupant(occ[0], occ[1], startDate, false);
            }
        }
        return tenancies.save(tenancy);
    }

    /*
     * Thao tác chính đi qua «r.setTenancyId», «tenancy.getId», «r.setRoomId», «room.getRoomId», «r.setOwnerId».
     * Đầu vào gồm «owner» (User), «room» (Room), «tenancy» (RoomTenancy), «ym» (YearMonth), «eStart» (BigDecimal), «eEnd» (BigDecimal), «eRate» (BigDecimal), «wMode» (RoomUtilityReading.WaterMode), «wStart» (BigDecimal), «wEnd» (BigDecimal), «wRate» (BigDecimal), «occupants» (Integer), «wAmount» (BigDecimal), «eStatus» (RoomUtilityReading.ReadingStatus), «wStatus» (RoomUtilityReading.ReadingStatus).
     * Trả về «RoomUtilityReading».
     * Điểm gọi trong mã gồm «SeparatedInvoicesE2ETests.rentCyclesIndependentServicesAndUtilityIndependenceE2E», «SeparatedInvoicesE2ETests.twoInvoicesSamePeriodTwoEmailsPaymentsConcurrencyAndLegacyPreservationE2E».
     * H10025 · room_utility_readings.
     */
    private RoomUtilityReading saveUtility(User owner, Room room, RoomTenancy tenancy, YearMonth ym,
                                           BigDecimal eStart, BigDecimal eEnd, BigDecimal eRate,
                                           RoomUtilityReading.WaterMode wMode,
                                           BigDecimal wStart, BigDecimal wEnd, BigDecimal wRate,
                                           Integer occupants, BigDecimal wAmount,
                                           RoomUtilityReading.ReadingStatus eStatus,
                                           RoomUtilityReading.ReadingStatus wStatus) {
        var r = new RoomUtilityReading();
        r.setTenancyId(tenancy.getId());
        r.setRoomId(room.getRoomId());
        r.setOwnerId(owner.getUserId());
        r.setBillingMonth(ym.atDay(1));
        r.setPeriodStart(ym.atDay(1));
        r.setReadOn(ym.atEndOfMonth());
        BigDecimal eCons = eEnd.subtract(eStart).max(BigDecimal.ZERO);
        r.setElectricityStart(eStart);
        r.setElectricityEnd(eEnd);
        r.setElectricityRate(eRate);
        r.setElectricityConsumption(eCons);
        r.setElectricityAmount(eCons.multiply(eRate));
        r.setElectricityStatus(eStatus);
        r.setElectricityReadOn(ym.atEndOfMonth());
        if (eStatus == RoomUtilityReading.ReadingStatus.FINALIZED) r.setElectricityFinalizedAt(Instant.now());

        r.setWaterMode(wMode);
        r.setWaterStart(wStart);
        r.setWaterEnd(wEnd);
        r.setWaterRate(wRate);
        r.setOccupantCount(occupants);
        if (wMode == RoomUtilityReading.WaterMode.METER && wStart != null && wEnd != null) {
            r.setWaterConsumption(wEnd.subtract(wStart).max(BigDecimal.ZERO));
        }
        r.setWaterAmount(wAmount);
        r.setWaterStatus(wStatus);
        r.setWaterReadOn(ym.atEndOfMonth());
        if (wStatus == RoomUtilityReading.ReadingStatus.FINALIZED) r.setWaterFinalizedAt(Instant.now());
        return utilityReadings.save(r);
    }

    /* Thao tác chính đi qua «YearMonth.now», «ZoneId.of», «ymNow.minusMonths», «ymStart.atDay», «createUser». H10026 · properties, property_utility_configs, room_types. T01090 đối chiếu qua assertEquals, assertTrue. */
    @Test
    void rentCyclesIndependentServicesAndUtilityIndependenceE2E() throws Exception {
        YearMonth ymNow = YearMonth.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        YearMonth ymStart = ymNow.minusMonths(1); // Month 1 = last month, Month 2 = current month!
        LocalDate startDate = ymStart.atDay(1);

        var owner = createUser(UserRole.ROOM_HOST, "Chủ trọ Tách Hóa Đơn", "0901112233", "owner-sep1-" + UUID.randomUUID() + "@nesthub.vn");
        String ownerJwt = tokens.generateTokenFromUser(owner);

        var prop = properties.save(Property.builder()
                .owner(owner).name("Nhà trọ Tách Bạch").address("Hòa Lạc").status("ACTIVE").build());
        var uCfg = new PropertyUtilityConfig();
        uCfg.setPropertyId(prop.getPropertyId());
        uCfg.setOwnerId(owner.getUserId());
        uCfg.setElectricityUnitPrice(new BigDecimal("3500"));
        uCfg.setWaterCalculationMethod(PropertyUtilityConfig.WaterCalculationMethod.METER_BASED);
        uCfg.setWaterUnitPrice(new BigDecimal("25000"));
        uCfg.setEffectiveFrom(startDate.minusMonths(1));
        utilityConfigs.save(uCfg);

        var rt = roomTypes.save(RoomType.builder()
                .property(prop).roomType("Tiêu chuẩn").price(new BigDecimal("3000000"))
                .internetPrice(BigDecimal.ZERO).servicePrice(BigDecimal.ZERO).build());

        // Room 101: 1-month cycle, NO services, NO electricity/water recorded -> RENT_AND_SERVICE MUST succeed!
        var r101 = rooms.save(Room.builder().property(prop).roomType(rt).roomNumber("101").floor("Tầng 1").status("OCCUPIED")
                .leaseStartDate(startDate).leaseEndDate(startDate.plusMonths(12)).build());
        var t101 = createTenancyWithContract(owner, prop, r101, startDate, startDate.plusMonths(12),
                new BigDecimal("3000000"), 1, "Khách 101", "0911000101", "k101@nesthub.vn", List.of(), List.of());

        // Room 102: 3-month quarterly rent cycle + 3 monthly contract services (Internet FIXED 100k, Vệ sinh PER_PERSON 30k x2=60k, Gửi xe FIXED 120k)
        var r102 = rooms.save(Room.builder().property(prop).roomType(rt).roomNumber("102").floor("Tầng 1").status("OCCUPIED")
                .leaseStartDate(startDate).leaseEndDate(startDate.plusMonths(12)).build());
        var t102 = createTenancyWithContract(owner, prop, r102, startDate, startDate.plusMonths(12),
                new BigDecimal("3000000"), 3, "Khách 102", "0911000102", "k102@nesthub.vn",
                List.<String[]>of(new String[]{"Bạn Cùng Phòng", "0911000199"}),
                List.of(
                        new RentalContractRequest.ContractServiceItem("INTERNET", "Internet", new BigDecimal("100000"), "FIXED", 1, null),
                        new RentalContractRequest.ContractServiceItem("CLEANING", "Vệ sinh", new BigDecimal("30000"), "PER_PERSON", 1, null),
                        new RentalContractRequest.ContractServiceItem("PARKING", "Gửi xe", new BigDecimal("120000"), "FIXED", 1, null)
                ));

        // Room 103: 6-month semi-annual rent cycle (6 * 2,500,000 = 15,000,000)
        var r103 = rooms.save(Room.builder().property(prop).roomType(rt).roomNumber("103").floor("Tầng 1").status("OCCUPIED")
                .leaseStartDate(startDate).leaseEndDate(startDate.plusMonths(12)).build());
        var t103 = createTenancyWithContract(owner, prop, r103, startDate, startDate.plusMonths(12),
                new BigDecimal("2500000"), 6, "Khách 103", "0911000103", "k103@nesthub.vn", List.of(), List.of());

        // Room 104: NO rent schedule (cycleMonths=null!), finalized Elec + Water METER -> UTILITIES MUST succeed without rent schedule!
        var r104 = rooms.save(Room.builder().property(prop).roomType(rt).roomNumber("104").floor("Tầng 1").status("OCCUPIED")
                .leaseStartDate(startDate).leaseEndDate(startDate.plusMonths(12)).build());
        var t104 = createTenancyWithContract(owner, prop, r104, startDate, startDate.plusMonths(12),
                new BigDecimal("2800000"), null, "Khách 104", "0911000104", "k104@nesthub.vn", List.of(), null);
        saveUtility(owner, r104, t104, ymNow,
                new BigDecimal("100"), new BigDecimal("140"), new BigDecimal("3500"),
                RoomUtilityReading.WaterMode.METER, new BigDecimal("10"), new BigDecimal("13"), new BigDecimal("25000"),
                1, new BigDecimal("75000"),
                RoomUtilityReading.ReadingStatus.FINALIZED, RoomUtilityReading.ReadingStatus.FINALIZED);

        // Room 105: Water PER_PERSON (2*80k=160k); Room 106: Water FIXED (100k); Room 108: Missing elec/water
        var r105 = rooms.save(Room.builder().property(prop).roomType(rt).roomNumber("105").floor("Tầng 1").status("OCCUPIED")
                .leaseStartDate(startDate).leaseEndDate(startDate.plusMonths(12)).build());
        var t105 = createTenancyWithContract(owner, prop, r105, startDate, startDate.plusMonths(12),
                new BigDecimal("2800000"), null, "Khách 105", "0911000105", "k105@nesthub.vn", List.of(), null);
        saveUtility(owner, r105, t105, ymNow,
                new BigDecimal("10"), new BigDecimal("30"), new BigDecimal("3500"),
                RoomUtilityReading.WaterMode.PER_PERSON, null, null, new BigDecimal("80000"),
                2, new BigDecimal("160000"),
                RoomUtilityReading.ReadingStatus.FINALIZED, RoomUtilityReading.ReadingStatus.FINALIZED);

        var r106 = rooms.save(Room.builder().property(prop).roomType(rt).roomNumber("106").floor("Tầng 1").status("OCCUPIED")
                .leaseStartDate(startDate).leaseEndDate(startDate.plusMonths(12)).build());
        var t106 = createTenancyWithContract(owner, prop, r106, startDate, startDate.plusMonths(12),
                new BigDecimal("2800000"), null, "Khách 106", "0911000106", "k106@nesthub.vn", List.of(), null);
        saveUtility(owner, r106, t106, ymNow,
                new BigDecimal("50"), new BigDecimal("70"), new BigDecimal("3500"),
                RoomUtilityReading.WaterMode.FIXED, null, null, new BigDecimal("100000"),
                1, new BigDecimal("100000"),
                RoomUtilityReading.ReadingStatus.FINALIZED, RoomUtilityReading.ReadingStatus.FINALIZED);

        var r108 = rooms.save(Room.builder().property(prop).roomType(rt).roomNumber("108").floor("Tầng 1").status("OCCUPIED")
                .leaseStartDate(startDate).leaseEndDate(startDate.plusMonths(12)).build());
        var t108 = createTenancyWithContract(owner, prop, r108, startDate, startDate.plusMonths(12),
                new BigDecimal("2800000"), null, "Khách 108", "0911000108", "k108@nesthub.vn", List.of(), null);

        // 1. Strict validation checks: reject mixed RENT+UTILITIES and reject new LEGACY_COMBINED!
        var mixRentUtil = callJson(ownerJwt, "PUT", "/api/host/room-billing/draft", Map.of(
                "period", Map.of("propertyId", prop.getPropertyId(), "roomId", r101.getRoomId(),
                        "tenancyKey", "t-" + t101.getId(), "month", ymStart.toString()),
                "kind", "MAIN", "invoiceType", "RENT_AND_SERVICE",
                "dueDate", startDate.plusDays(4).toString(), "rentAmount", 3000000,
                "includeUtilities", true, "charges", List.of()
        ));
        assertEquals(400, mixRentUtil.statusCode(), "RENT_AND_SERVICE must reject includeUtilities=true");

        var mixUtilRent = callJson(ownerJwt, "PUT", "/api/host/room-billing/draft", Map.of(
                "period", Map.of("propertyId", prop.getPropertyId(), "roomId", r104.getRoomId(),
                        "tenancyKey", "t-" + t104.getId(), "month", ymNow.toString()),
                "kind", "UTILITIES", "invoiceType", "UTILITIES",
                "dueDate", ymNow.atDay(10).toString(), "rentAmount", 2800000,
                "includeUtilities", true, "charges", List.of()
        ));
        assertEquals(400, mixUtilRent.statusCode(), "UTILITIES must reject rentAmount > 0");

        var rejectLegacy = callJson(ownerJwt, "POST", "/api/host/room-billing/bulk-create", Map.of(
                "propertyId", prop.getPropertyId(), "month", ymStart.toString(),
                "tenancyKeys", List.of("t-" + t101.getId()),
                "invoiceType", "LEGACY_COMBINED", "includeUtilities", false, "issueImmediately", false
        ));
        assertEquals(400, rejectLegacy.statusCode(), "Must never allow creating new LEGACY_COMBINED invoice");

        // 2. Month 1 Batch Create RENT_AND_SERVICE for 101 (1m, no util), 102 (3m + 3 monthly services), 103 (6m)
        var m1Bulk = callJson(ownerJwt, "POST", "/api/host/room-billing/bulk-create", Map.of(
                "propertyId", prop.getPropertyId(), "month", ymStart.toString(),
                "tenancyKeys", List.of("t-" + t101.getId(), "t-" + t102.getId(), "t-" + t103.getId()),
                "invoiceType", "RENT_AND_SERVICE", "includeUtilities", false, "issueImmediately", true
        ));
        assertEquals(200, m1Bulk.statusCode(), m1Bulk.body());
        assertEquals(3, data(m1Bulk).path("issuedCount").asInt(), m1Bulk.body());

        long b101 = data(m1Bulk).path("items").get(0).path("billId").asLong();
        long b102 = data(m1Bulk).path("items").get(1).path("billId").asLong();
        long b103 = data(m1Bulk).path("items").get(2).path("billId").asLong();

        assertEquals(0, new BigDecimal("3000000").compareTo(bills.findById(b101).orElseThrow().getTotalAmount()));
        assertEquals(RoomBill.InvoiceType.RENT_AND_SERVICE, bills.findById(b101).orElseThrow().effectiveInvoiceType());
        assertEquals(0, new BigDecimal("9280000").compareTo(bills.findById(b102).orElseThrow().getTotalAmount()),
                "3-month rent (9,000,000) + Internet (100k) + Vệ sinh 2p (60k) + Gửi xe (120k) = 9,280,000");
        assertEquals(4, billItems.findByBillIdOrderByIdAsc(b102).size(), "Must persist 1 RENT + 3 CONTRACT_SERVICE items");
        assertEquals(0, new BigDecimal("15000000").compareTo(bills.findById(b103).orElseThrow().getTotalAmount()),
                "6-month rent (6 * 2,500,000) = 15,000,000");

        // 3. Month 2 (ymNow) for Room 102 (quarterly rent already covered for Months 1-3, but monthly services ARE due!):
        //    AND Room 103 (6-month rent covered, 0 services -> NOT_DUE!)
        var m2Ledger = data(callJson(ownerJwt, "GET",
                "/api/host/room-billing?propertyId=" + prop.getPropertyId() + "&month=" + ymNow, null));
        Map<String, JsonNode> m2ByRoom = new HashMap<>();
        for (JsonNode c : m2Ledger.path("candidates")) m2ByRoom.put(c.path("roomNumber").asText(), c);

        assertEquals("hop-dong@example.com", m2ByRoom.get("102").path("tenantEmail").asText());
        assertEquals("k104@nesthub.vn", m2ByRoom.get("104").path("tenantEmail").asText());
        assertEquals("READY", m2ByRoom.get("102").path("rentServicePreparationStatus").asText(),
                "Room 102 must be READY in Month 2 for monthly services even though quarterly rent is already paid");
        assertTrue(m2ByRoom.get("102").path("rent").isNull(), "Quarterly rent must NOT be double-billed in Month 2");
        assertEquals("280000", m2ByRoom.get("102").path("rentServiceEstimatedTotal").asText());
        assertEquals("NOT_DUE", m2ByRoom.get("103").path("rentServicePreparationStatus").asText(),
                "Room 103 has 6-month rent covered and no services -> NOT_DUE");

        var m2SvcBulk = callJson(ownerJwt, "POST", "/api/host/room-billing/bulk-create", Map.of(
                "propertyId", prop.getPropertyId(), "month", ymNow.toString(),
                "tenancyKeys", List.of("t-" + t102.getId(), "t-" + t103.getId()),
                "invoiceType", "RENT_AND_SERVICE", "includeUtilities", false, "issueImmediately", true
        ));
        assertEquals(200, m2SvcBulk.statusCode(), m2SvcBulk.body());
        assertEquals(1, data(m2SvcBulk).path("issuedCount").asInt());
        assertEquals(1, data(m2SvcBulk).path("skippedCount").asInt());
        long b102M2 = data(m2SvcBulk).path("items").get(0).path("billId").asLong();
        assertEquals(0, new BigDecimal("280000").compareTo(bills.findById(b102M2).orElseThrow().getTotalAmount()));

        // 4. UTILITIES Independence: Rooms 104 (METER), 105 (PER_PERSON), 106 (FIXED) have NO rent schedule -> MUST issue!
        //    Room 108 (missing elec/water) -> MUST skip!
        assertEquals("READY", m2ByRoom.get("104").path("utilityPreparationStatus").asText());
        assertEquals("MISSING_DATA", m2ByRoom.get("108").path("utilityPreparationStatus").asText());

        var utilBulk = callJson(ownerJwt, "POST", "/api/host/room-billing/bulk-create", Map.of(
                "propertyId", prop.getPropertyId(), "month", ymNow.toString(),
                "tenancyKeys", List.of("t-" + t104.getId(), "t-" + t105.getId(), "t-" + t106.getId(), "t-" + t108.getId()),
                "invoiceType", "UTILITIES", "includeUtilities", true, "issueImmediately", true, "requireCompleteUtilities", true
        ));
        assertEquals(200, utilBulk.statusCode(), utilBulk.body());
        assertEquals(3, data(utilBulk).path("issuedCount").asInt(), utilBulk.body());
        assertEquals(1, data(utilBulk).path("skippedCount").asInt());

        long u104 = data(utilBulk).path("items").get(0).path("billId").asLong();
        long u105 = data(utilBulk).path("items").get(1).path("billId").asLong();
        long u106 = data(utilBulk).path("items").get(2).path("billId").asLong();
        assertEquals(RoomBill.InvoiceType.UTILITIES, bills.findById(u104).orElseThrow().effectiveInvoiceType());
        assertEquals(0, new BigDecimal("215000").compareTo(bills.findById(u104).orElseThrow().getTotalAmount())); // 140k + 75k
        assertEquals(0, new BigDecimal("230000").compareTo(bills.findById(u105).orElseThrow().getTotalAmount())); // 70k + 160k
        assertEquals(0, new BigDecimal("170000").compareTo(bills.findById(u106).orElseThrow().getTotalAmount())); // 70k + 100k

        // Anti-duplicate: re-running UTILITIES bulk creates 0 new bills!
        var dupUtil = callJson(ownerJwt, "POST", "/api/host/room-billing/bulk-create", Map.of(
                "propertyId", prop.getPropertyId(), "month", ymNow.toString(),
                "tenancyKeys", List.of("t-" + t104.getId()),
                "invoiceType", "UTILITIES", "includeUtilities", true, "issueImmediately", true
        ));
        assertEquals(0, data(dupUtil).path("issuedCount").asInt());
        assertEquals(1, data(dupUtil).path("skippedCount").asInt());
    }

    /* Thao tác chính đi qua «LocalDate.now», «ZoneId.of», «YearMonth.from», «ym.atDay», «createUser». H10027 · properties, property_utility_configs, room_types. T01091 đối chiếu qua assertEquals, assertNotEquals, verify. */
    @Test
    void twoInvoicesSamePeriodTwoEmailsPaymentsConcurrencyAndLegacyPreservationE2E() throws Exception {
        LocalDate today = LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        YearMonth ym = YearMonth.from(today);
        LocalDate startDate = ym.atDay(1);

        var owner = createUser(UserRole.ROOM_HOST, "Chủ trọ Hai Mẫu", "0905556677", "owner-sep2-" + UUID.randomUUID() + "@nesthub.vn");
        var otherOwner = createUser(UserRole.ROOM_HOST, "Chủ trọ Khác", "0905556688", "owner-other2-" + UUID.randomUUID() + "@nesthub.vn");
        var tenant = createUser(UserRole.USER, "Nguyễn Minh Khôi", "0915550201", "khoi-" + UUID.randomUUID() + "@nesthub.vn");
        String ownerJwt = tokens.generateTokenFromUser(owner);
        String otherJwt = tokens.generateTokenFromUser(otherOwner);
        String tenantJwt = tokens.generateTokenFromUser(tenant);

        var prop = properties.save(Property.builder()
                .owner(owner).name("Nhà trọ GreenView").address("Hòa Lạc").status("ACTIVE").build());
        var uCfg = new PropertyUtilityConfig();
        uCfg.setPropertyId(prop.getPropertyId());
        uCfg.setOwnerId(owner.getUserId());
        uCfg.setElectricityUnitPrice(new BigDecimal("3500"));
        uCfg.setWaterCalculationMethod(PropertyUtilityConfig.WaterCalculationMethod.FIXED_PER_ROOM);
        uCfg.setWaterUnitPrice(BigDecimal.ZERO); // Water NOT_APPLICABLE!
        uCfg.setEffectiveFrom(startDate.minusMonths(1));
        utilityConfigs.save(uCfg);

        var rt = roomTypes.save(RoomType.builder()
                .property(prop).roomType("Studio").price(new BigDecimal("3200000"))
                .internetPrice(new BigDecimal("100000")).servicePrice(new BigDecimal("50000")).build());

        // Room 201: will receive BOTH RENT_AND_SERVICE and UTILITIES in the SAME month!
        var r201 = rooms.save(Room.builder().property(prop).roomType(rt).roomNumber("201").floor("Tầng 2").status("OCCUPIED")
                .leaseStartDate(startDate).leaseEndDate(startDate.plusMonths(6)).build());
        var t201 = createTenancyWithContract(owner, prop, r201, startDate, startDate.plusMonths(6),
                new BigDecimal("3200000"), 1, tenant.getFullName(), tenant.getPhoneNumber(), null, List.of(),
                List.of(
                        new RentalContractRequest.ContractServiceItem("INTERNET", "Internet", new BigDecimal("100000"), "FIXED", 1, null),
                        new RentalContractRequest.ContractServiceItem("SERVICE", "Phí dịch vụ", new BigDecimal("50000"), "FIXED", 1, null)
                ));
        saveUtility(owner, r201, t201, ym,
                new BigDecimal("200"), new BigDecimal("260"), new BigDecimal("3500"),
                RoomUtilityReading.WaterMode.FIXED, null, null, BigDecimal.ZERO, 1, BigDecimal.ZERO,
                RoomUtilityReading.ReadingStatus.FINALIZED, RoomUtilityReading.ReadingStatus.UNRECORDED);

        // Room 202: pre-existing historical LEGACY_COMBINED invoice (partially paid) stored in DB before migration!
        var r202 = rooms.save(Room.builder().property(prop).roomType(rt).roomNumber("202").floor("Tầng 2").status("OCCUPIED")
                .leaseStartDate(startDate).leaseEndDate(startDate.plusMonths(6)).build());
        var t202 = createTenancyWithContract(owner, prop, r202, startDate, startDate.plusMonths(6),
                new BigDecimal("3000000"), 1, "Khách Cũ Gộp", "0915550202", "old202@nesthub.vn", List.of(), null);
        var legacyBill = new RoomBill();
        legacyBill.setOwnerId(owner.getUserId());
        legacyBill.setPropertyId(prop.getPropertyId());
        legacyBill.setRoomId(r202.getRoomId());
        legacyBill.setTenancyId(t202.getId());
        legacyBill.setRoomNumber("202");
        legacyBill.setTenantName("Khách Cũ Gộp");
        legacyBill.setBillingMonth(startDate);
        legacyBill.setKind(RoomBill.Kind.MAIN);
        legacyBill.setInvoiceType(RoomBill.InvoiceType.LEGACY_COMBINED);
        legacyBill.setDueDate(startDate.plusDays(5));
        legacyBill.setIssuedAt(Instant.now().minusSeconds(86400));
        legacyBill.setRentFrom(startDate);
        legacyBill.setRentThrough(ym.atEndOfMonth());
        legacyBill.setRentAmount(new BigDecimal("3000000"));
        legacyBill.setIncludesElectricity(true);
        legacyBill.setIncludesWater(true);
        legacyBill.setElectricityAmount(new BigDecimal("150000"));
        legacyBill.setWaterAmount(new BigDecimal("80000"));
        legacyBill.setChargesJson("[{\"label\":\"Internet\",\"amount\":100000}]");
        legacyBill.setTotalAmount(new BigDecimal("3330000"));
        legacyBill.setPaidAmount(new BigDecimal("1000000"));
        legacyBill = bills.save(legacyBill);

        // Setup manual receiving bank account
        assertEquals(200, callJson(ownerJwt, "POST", "/api/host/payment-accounts", Map.of(
                "setupMethod", "MANUAL_ACCOUNT", "bankBin", "970436",
                "accountNumber", "1122334455", "accountHolder", "CHU TRO HAI MAU",
                "setAsDefault", true, "propertyIds", List.of(prop.getPropertyId())
        )).statusCode());

        // 1. Issue BOTH RENT_AND_SERVICE and UTILITIES for Room 201 in the SAME month & send BOTH emails!
        var rentRes = callJson(ownerJwt, "POST", "/api/host/room-billing/bulk-create-and-send", Map.of(
                "propertyId", prop.getPropertyId(), "month", ym.toString(),
                "tenancyKeys", List.of("t-" + t201.getId()),
                "invoiceType", "RENT_AND_SERVICE", "includeUtilities", false, "issueImmediately", true, "sendEmail", true,
                "requestKey", UUID.randomUUID().toString()
        ));
        assertEquals(200, rentRes.statusCode(), rentRes.body());
        long rentBillId = data(rentRes).path("createResult").path("items").get(0).path("billId").asLong();

        var utilRes = callJson(ownerJwt, "POST", "/api/host/room-billing/bulk-create-and-send", Map.of(
                "propertyId", prop.getPropertyId(), "month", ym.toString(),
                "tenancyKeys", List.of("t-" + t201.getId()),
                "invoiceType", "UTILITIES", "includeUtilities", true, "issueImmediately", true,
                "requireCompleteUtilities", true, "sendEmail", true,
                "requestKey", UUID.randomUUID().toString()
        ));
        assertEquals(200, utilRes.statusCode(), utilRes.body());
        long utilBillId = data(utilRes).path("createResult").path("items").get(0).path("billId").asLong();
        assertNotEquals(rentBillId, utilBillId);

        var detail = callJson(ownerJwt, "GET", "/api/host/room-billing/" + rentBillId, null);
        assertEquals(200, detail.statusCode(), detail.body());
        assertEquals("hop-dong@example.com", data(detail).path("bill").path("contractTenantEmail").asText());
        assertEquals("hop-dong@example.com", data(detail).path("recipient").path("email").asText());

        var batchPreview = callJson(ownerJwt, "POST", "/api/host/room-billing/dispatch-preview",
                Map.of("billIds", List.of(rentBillId, utilBillId)));
        assertEquals(200, batchPreview.statusCode(), batchPreview.body());
        assertEquals(2, data(batchPreview).path("validRecipientCount").asInt());

        // 2. Verify TWO SEPARATE EMAIL TEMPLATES + DISTINCT TRANSFER CONTENTS + INLINE CID QR!
        ArgumentCaptor<MimeMessage> captor = ArgumentCaptor.forClass(MimeMessage.class);
        verify(mailSender, times(2)).send(captor.capture());
        String periodStr = String.format("%02d/%d", ym.getMonthValue(), ym.getYear());

        ParsedMime rentEmail = parseMimeMessage(captor.getAllValues().get(0));
        assertEquals("hop-dong@example.com", rentEmail.to());
        assertEquals("[NestHub] Hóa đơn tiền phòng và dịch vụ - 201 - Tháng " + periodStr, rentEmail.subject());
        assertTrue(rentEmail.htmlBody().contains("3.200.000"));
        assertTrue(rentEmail.htmlBody().contains("Internet"));
        assertTrue(rentEmail.htmlBody().contains("PHONG "), "Rent email must have PHONG transfer content");
        assertFalse(rentEmail.htmlBody().contains("Tiền điện"), "Rent email must NOT contain electricity");
        assertNotNull(rentEmail.inlineQrBytes());

        ParsedMime utilEmail = parseMimeMessage(captor.getAllValues().get(1));
        assertEquals("hop-dong@example.com", utilEmail.to());
        assertEquals("[NestHub] Hóa đơn điện nước phòng 201 - Tháng " + periodStr, utilEmail.subject());
        assertTrue(utilEmail.htmlBody().contains("210.000")); // 60 kWh * 3500
        assertTrue(utilEmail.htmlBody().contains("DIEN NUOC "), "Utility email must have DIEN NUOC transfer content");
        assertFalse(utilEmail.htmlBody().contains("Tiền phòng"), "Utility email must NOT contain rent");
        assertNotNull(utilEmail.inlineQrBytes());

        // 3. Simulate SMTP failure then Resend on utilBillId (must NOT create duplicate invoice!)
        doThrow(new MailSendException("SMTP down")).when(mailSender).send(any(MimeMessage.class));
        var failSend = callJson(ownerJwt, "POST", "/api/host/room-billing/" + utilBillId + "/send-email",
                Map.of("requestKey", UUID.randomUUID().toString()));
        assertFalse(data(failSend).path("success").asBoolean());
        assertEquals(RoomBill.EmailStatus.FAILED, bills.findById(utilBillId).orElseThrow().effectiveEmailStatus());

        doNothing().when(mailSender).send(any(MimeMessage.class));
        var okResend = callJson(ownerJwt, "POST", "/api/host/room-billing/" + utilBillId + "/send-email",
                Map.of("requestKey", UUID.randomUUID().toString()));
        assertTrue(data(okResend).path("success").asBoolean());
        assertEquals(RoomBill.EmailStatus.SENT, bills.findById(utilBillId).orElseThrow().effectiveEmailStatus());

        // 4. Tenant Portal lists BOTH bills with distinct invoiceType; Tenant submits payment confirmation ONLY on UTILITIES!
        var tenantList = data(callJson(tenantJwt, "GET", "/api/tenant/bills", null));
        assertEquals(2, tenantList.size());
        Set<String> types = new HashSet<>();
        for (JsonNode n : tenantList) types.add(n.path("invoiceType").asText());
        assertEquals(Set.of("RENT_AND_SERVICE", "UTILITIES"), types);

        var submitUtil = callJson(tenantJwt, "POST", "/api/tenant/invoices/" + utilBillId + "/payment-submissions", Map.of(
                "amount", "210000", "paidOn", today.toString(),
                "note", "Chuyển tiền điện", "idempotencyKey", UUID.randomUUID().toString()
        ));
        assertEquals(200, submitUtil.statusCode(), submitUtil.body());

        // Host filters pending confirmations by invoiceType=UTILITIES vs RENT_AND_SERVICE
        var utilSubs = data(callJson(ownerJwt, "GET",
                "/api/host/payment-submissions?status=PENDING&propertyId=" + prop.getPropertyId() + "&invoiceType=UTILITIES", null));
        assertEquals(1, utilSubs.path("items").size());
        assertEquals("UTILITIES", utilSubs.path("items").get(0).path("invoiceType").asText());
        long subId = utilSubs.path("items").get(0).path("id").asLong();

        var rentSubs = data(callJson(ownerJwt, "GET",
                "/api/host/payment-submissions?status=PENDING&propertyId=" + prop.getPropertyId() + "&invoiceType=RENT_AND_SERVICE", null));
        assertEquals(0, rentSubs.path("items").size());

        // Host confirms UTILITIES submission -> UTILITIES is PAID (0 debt), RENT_AND_SERVICE remains 100% UNCHANGED (3,350,000 debt)!
        assertEquals(200, callJson(ownerJwt, "POST", "/api/host/payment-submissions/" + subId + "/confirm", Map.of(
                "requestKey", UUID.randomUUID().toString(),
                "confirmedAmount", "210000", "receivedOn", today.toString(), "method", "TRANSFER"
        )).statusCode());

        assertEquals(0, new BigDecimal("210000").compareTo(bills.findById(utilBillId).orElseThrow().getPaidAmount()));
        assertEquals(0, BigDecimal.ZERO.compareTo(bills.findById(rentBillId).orElseThrow().getPaidAmount()),
                "Confirming UTILITIES payment must NEVER alter RENT_AND_SERVICE debt");

        // 5. Partial payment (1,000,000) + 4-thread concurrent race on remaining 2,350,000 of RENT_AND_SERVICE
        assertEquals(200, callJson(ownerJwt, "POST", "/api/host/room-billing/" + rentBillId + "/payments", Map.of(
                "requestKey", UUID.randomUUID().toString(), "amount", "1000000",
                "paidOn", today.toString(), "method", "CASH", "note", "Đợt 1"
        )).statusCode());

        ExecutorService pool = Executors.newFixedThreadPool(4);
        CountDownLatch gate = new CountDownLatch(1);
        List<Future<Integer>> futures = new ArrayList<>();
        for (int i = 0; i < 4; i++) {
            futures.add(pool.submit(() -> {
                gate.await();
                return callJson(ownerJwt, "POST", "/api/host/room-billing/" + rentBillId + "/payments", Map.of(
                        "requestKey", UUID.randomUUID().toString(), "amount", "2350000",
                        "paidOn", today.toString(), "method", "TRANSFER", "note", "Race"
                )).statusCode();
            }));
        }
        gate.countDown();
        int ok = 0;
        for (Future<Integer> f : futures) if (f.get(15, TimeUnit.SECONDS) == 200) ok++;
        pool.shutdownNow();
        assertEquals(1, ok, "Strictly 1 concurrent payment of remaining rent balance must succeed");
        assertEquals(0, new BigDecimal("3350000").compareTo(bills.findById(rentBillId).orElseThrow().getPaidAmount()));

        // 6. Verify LEGACY_COMBINED bill on Room 202 is 100% preserved & blocks duplicate creation
        var ledgerCheck = data(callJson(ownerJwt, "GET",
                "/api/host/room-billing?propertyId=" + prop.getPropertyId() + "&month=" + ym, null));
        JsonNode foundLegacy = null;
        for (JsonNode b : ledgerCheck.path("bills")) {
            if (b.path("id").asLong() == legacyBill.getId()) foundLegacy = b;
        }
        assertNotNull(foundLegacy);
        assertEquals("LEGACY_COMBINED", foundLegacy.path("invoiceType").asText());
        assertEquals("1000000", foundLegacy.path("paidAmount").asText());
        assertEquals("2330000", foundLegacy.path("outstanding").asText());

        // 7. Cross-landlord IDOR check -> 404
        assertEquals(404, callJson(otherJwt, "GET", "/api/host/room-billing/" + rentBillId, null).statusCode());
        assertEquals(404, callJson(otherJwt, "POST", "/api/host/room-billing/" + utilBillId + "/send-email",
                Map.of("requestKey", UUID.randomUUID().toString())).statusCode());
    }
}
