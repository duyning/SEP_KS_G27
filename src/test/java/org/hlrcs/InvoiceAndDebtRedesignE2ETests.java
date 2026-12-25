/*
 * Module Thanh toán, hóa đơn và đặt cọc · Kiểm thử.
 * Bao phủ các hành vi của hóa đơn qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «RealtimeController.java», «UserRole.java», «UserStatus.java», «QrImageRenderer.java», «VietQrPayloadGenerator.java», «RoomBillNotificationLogRepository.java», «JwtTokenProvider.java».
 * Điểm đọc đầu tiên gồm «InvoiceAndDebtRedesignE2ETests», «setupMailMock», «createUser», «data», «tKey», «callJson», «uploadQrImage».
 * InvoiceAndDebtRedesignE2ETests.java · F01915 · docs/modules/M02.md. Bảng liên quan gồm users, room_tenancies, room_utility_readings, properties.
 */
package org.hlrcs;

import jakarta.mail.BodyPart;
import jakarta.mail.Multipart;
import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.UserRole;
import org.hlrcs.entity.enums.UserStatus;
import org.hlrcs.payment.vietqr.QrImageRenderer;
import org.hlrcs.payment.vietqr.VietQrPayloadGenerator;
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
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/* Kiểm thử các trường hợp của hóa đơn. */
/**
 * End-to-End integration tests for NestHub Redesign Invoice & Debt Management:
 * 1. Auto-aggregation from Contract, Electricity, Water (METER / PER_PERSON / FIXED / NOT_APPLICABLE / MISSING_DATA)
 * 2. Different payment cycles (1-month, 3-month quarterly) & vacant/future rooms excluded
 * 3. Single & batch invoice creation, draft saving, duplicate prevention, cancel & re-create
 * 4. Branded HTML invoice email with inline CID QR (both MANUAL_ACCOUNT VietQR & UPLOADED_QR) & public app URL (no localhost)
 * 5. SMTP failure resilience: invoice stays issued with emailStatus=FAILED, resend succeeds without duplicate invoice
 * 6. Invalid/missing email handling & landlord inline billing-email update
 * 7. Manual payment reminder email (allowed unpaid/partial, rejected 409 for PAID)
 * 8. Immutable payment snapshot on resend after landlord switches bank account
 * 9. Manual payment confirmation (full, partial, multiple, overpayment 400, 4-thread race, overdue preserved, prior-period debt separate)
 * 10. Cancel unpaid invoice (409 on paid, 409 on post-cancel payment/email), multi-tenant IDOR 404, audit logs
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
class InvoiceAndDebtRedesignE2ETests {

    @MockitoBean
    JavaMailSender mailSender;

    @Autowired UserRepository users;
    @Autowired PropertyRepository properties;
    @Autowired RoomTypeRepository roomTypes;
    @Autowired RoomRepository rooms;
    @Autowired RoomTenancyRepository tenancies;
    @Autowired PropertyUtilityConfigRepository utilityConfigs;
    @Autowired RoomUtilityReadingRepository utilityReadings;
    @Autowired RoomBillRepository bills;
    @Autowired RoomBillNotificationLogRepository notificationLogs;
    @Autowired RoomBillPaymentRepository payments;
    @Autowired PaymentAuditLogRepository auditLogs;
    @Autowired JwtTokenProvider tokens;
    @Autowired PasswordEncoder passwordEncoder;
    @Autowired ObjectMapper json;
    @Autowired Environment env;
    @Autowired QrImageRenderer qrImageRenderer;
    @Autowired VietQrPayloadGenerator vietQrPayloadGenerator;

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
     * Điểm gọi trong mã gồm «InvoiceAndDebtRedesignE2ETests.aggregationUtilityModesCyclesMissingDataBlockingAndBatchCreationWorkEndToEnd», «InvoiceAndDebtRedesignE2ETests.emailFailureResilienceResendUploadedQrReminderInvalidEmailAndSnapshotImmutabilityWork», «InvoiceAndDebtRedesignE2ETests.partialOverdueConcurrentPaymentsCancelUnpaidAndSeparatePriorDebtWorkAccurately».
     * H09743 · users.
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
     * Điểm gọi trong mã gồm «InvoiceAndDebtRedesignE2ETests.aggregationUtilityModesCyclesMissingDataBlockingAndBatchCreationWorkEndToEnd», «InvoiceAndDebtRedesignE2ETests.emailFailureResilienceResendUploadedQrReminderInvalidEmailAndSnapshotImmutabilityWork», «InvoiceAndDebtRedesignE2ETests.partialOverdueConcurrentPaymentsCancelUnpaidAndSeparatePriorDebtWorkAccurately».
     */
    private JsonNode data(HttpResponse<String> res) {
        JsonNode root = json.readTree(res.body());
        return root.has("data") && !root.path("data").isMissingNode() && !root.path("data").isNull()
                ? root.path("data")
                : root;
    }

    /*
     * Thao tác chính đi qua «t.getId».
     * Đầu vào gồm «t» (RoomTenancy).
     * Trả về «String».
     * Điểm gọi trong mã gồm «InvoiceAndDebtRedesignE2ETests.aggregationUtilityModesCyclesMissingDataBlockingAndBatchCreationWorkEndToEnd», «InvoiceAndDebtRedesignE2ETests.emailFailureResilienceResendUploadedQrReminderInvalidEmailAndSnapshotImmutabilityWork», «InvoiceAndDebtRedesignE2ETests.partialOverdueConcurrentPaymentsCancelUnpaidAndSeparatePriorDebtWorkAccurately».
     */
    private String tKey(RoomTenancy t) {
        return "t-" + t.getId();
    }

    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «URI.create», «env.getProperty», «req.header», «http.send».
     * Đầu vào gồm «token» (String), «method» (String), «path» (String), «body» · nội dung gửi (Object).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «InvoiceAndDebtRedesignE2ETests.aggregationUtilityModesCyclesMissingDataBlockingAndBatchCreationWorkEndToEnd», «InvoiceAndDebtRedesignE2ETests.emailFailureResilienceResendUploadedQrReminderInvalidEmailAndSnapshotImmutabilityWork», «InvoiceAndDebtRedesignE2ETests.partialOverdueConcurrentPaymentsCancelUnpaidAndSeparatePriorDebtWorkAccurately».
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
     * Thao tác chính đi qua «UUID.randomUUID», «out.write», «HttpRequest.newBuilder», «URI.create», «env.getProperty».
     * Đầu vào gồm «token» (String), «bytes» (byte[]), «filename» (String), «contentType» (String).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «InvoiceAndDebtRedesignE2ETests.emailFailureResilienceResendUploadedQrReminderInvalidEmailAndSnapshotImmutabilityWork».
     */
    private HttpResponse<String> uploadQrImage(String token, byte[] bytes, String filename, String contentType) throws Exception {
        String boundary = "----NestHubInvoiceTestBoundary" + UUID.randomUUID().toString().replace("-", "");
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        out.write(("--" + boundary + "\r\n").getBytes(StandardCharsets.UTF_8));
        out.write(("Content-Disposition: form-data; name=\"file\"; filename=\"" + filename + "\"\r\n").getBytes(StandardCharsets.UTF_8));
        out.write(("Content-Type: " + contentType + "\r\n\r\n").getBytes(StandardCharsets.UTF_8));
        out.write(bytes);
        out.write(("\r\n--" + boundary + "--\r\n").getBytes(StandardCharsets.UTF_8));

        var req = HttpRequest.newBuilder(URI.create("http://localhost:" + env.getProperty("local.server.port") + "/api/host/bank-accounts/qr-upload"))
                .header("Authorization", "Bearer " + token)
                .header("Content-Type", "multipart/form-data; boundary=" + boundary)
                .POST(HttpRequest.BodyPublishers.ofByteArray(out.toByteArray()))
                .build();
        return http.send(req, HttpResponse.BodyHandlers.ofString());
    }

    /*
     * Thao tác chính đi qua «image.createGraphics», «g.setColor», «g.fillRect», «qrImageRenderer.renderPngBytes», «g.drawImage».
     * Đầu vào gồm «payload» (String).
     * Trả về «byte[]».
     * Điểm gọi trong mã gồm «InvoiceAndDebtRedesignE2ETests.emailFailureResilienceResendUploadedQrReminderInvalidEmailAndSnapshotImmutabilityWork».
     */
    private byte[] makeQrScreenshot(String payload) throws Exception {
        BufferedImage image = new BufferedImage(360, 480, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = image.createGraphics();
        g.setColor(Color.WHITE);
        g.fillRect(0, 0, 360, 480);
        byte[] qr = qrImageRenderer.renderPngBytes(payload, 240);
        g.drawImage(ImageIO.read(new ByteArrayInputStream(qr)), 60, 120, null);
        g.dispose();
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        ImageIO.write(image, "png", out);
        return out.toByteArray();
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «ParsedMime». */
    private record ParsedMime(String subject, String to, String htmlBody, byte[] inlineQrBytes, String inlineQrContentType) {}

    /*
     * Thao tác chính đi qua «msg.saveChanges», «msg.getSubject», «msg.getAllRecipients», «extractParts», «msg.getContent».
     * Đầu vào gồm «msg» (MimeMessage).
     * Trả về «ParsedMime».
     * Điểm gọi trong mã gồm «InvoiceAndDebtRedesignE2ETests.aggregationUtilityModesCyclesMissingDataBlockingAndBatchCreationWorkEndToEnd», «InvoiceAndDebtRedesignE2ETests.emailFailureResilienceResendUploadedQrReminderInvalidEmailAndSnapshotImmutabilityWork».
     */
    private ParsedMime parseMimeMessage(MimeMessage msg) throws Exception {
        msg.saveChanges();
        String subject = msg.getSubject();
        String to = msg.getAllRecipients() != null && msg.getAllRecipients().length > 0
                ? msg.getAllRecipients()[0].toString() : "";
        StringBuilder html = new StringBuilder();
        final byte[][] qrBytes = {null};
        final String[] qrType = {null};
        extractParts(msg.getContent(), html, qrBytes, qrType);
        return new ParsedMime(subject, to, html.toString(), qrBytes[0], qrType[0]);
    }

    /*
     * Thao tác chính đi qua «html.append», «mp.getCount», «mp.getBodyPart», «part.getContentType», «part.getHeader».
     * Đầu vào gồm «content» (Object), «html» (StringBuilder), «qrBytes» (byte[][]), «qrType» (String[]).
     * Điểm gọi trong mã gồm «InvoiceAndDebtRedesignE2ETests.parseMimeMessage», «InvoiceAndDebtRedesignE2ETests.extractParts».
     */
    private void extractParts(Object content, StringBuilder html, byte[][] qrBytes, String[] qrType) throws Exception {
        if (content instanceof String s) {
            html.append(s);
        } else if (content instanceof Multipart mp) {
            for (int i = 0; i < mp.getCount(); i++) {
                BodyPart part = mp.getBodyPart(i);
                String ct = part.getContentType() != null ? part.getContentType().toLowerCase(Locale.ROOT) : "";
                String[] cidHeaders = part.getHeader("Content-ID");
                if (cidHeaders != null && cidHeaders.length > 0 && cidHeaders[0].startsWith("<payment-qr.")) {
                    qrBytes[0] = part.getInputStream().readAllBytes();
                    qrType[0] = ct;
                } else if (ct.startsWith("multipart/")) {
                    extractParts(part.getContent(), html, qrBytes, qrType);
                } else if (ct.startsWith("text/html")) {
                    html.append(String.valueOf(part.getContent()));
                }
            }
        }
    }

    /*
     * Thao tác chính đi qua «tenancy.setRoomId», «room.getRoomId», «tenancy.setOwnerId», «owner.getUserId», «tenancy.setActiveRoomId».
     * Đầu vào gồm «owner» (User), «room» (Room), «startDate» · ngày bắt đầu (LocalDate), «endDate» · ngày kết thúc (LocalDate), «rent» (BigDecimal), «cycleMonths» (int), «dueDay» (int), «tenantName» (String), «tenantPhone» (String), «billingEmail» (String).
     * Trả về «RoomTenancy».
     * Điểm gọi trong mã gồm «InvoiceAndDebtRedesignE2ETests.aggregationUtilityModesCyclesMissingDataBlockingAndBatchCreationWorkEndToEnd», «InvoiceAndDebtRedesignE2ETests.emailFailureResilienceResendUploadedQrReminderInvalidEmailAndSnapshotImmutabilityWork», «InvoiceAndDebtRedesignE2ETests.partialOverdueConcurrentPaymentsCancelUnpaidAndSeparatePriorDebtWorkAccurately».
     * H09751 · room_tenancies.
     */
    private RoomTenancy createTenancy(User owner, Room room, LocalDate startDate, LocalDate endDate,
                                      BigDecimal rent, int cycleMonths, int dueDay,
                                      String tenantName, String tenantPhone, String billingEmail) {
        var tenancy = new RoomTenancy();
        tenancy.setRoomId(room.getRoomId());
        tenancy.setOwnerId(owner.getUserId());
        tenancy.setActiveRoomId(room.getRoomId());
        tenancy.setStartDate(startDate);
        tenancy.setEndDate(endDate);
        tenancy.setMonthlyRent(rent);
        tenancy.setRentCycleMonths(cycleMonths);
        tenancy.setRentDueDay(dueDay);
        tenancy.setFirstRentDueDate(startDate);
        tenancy.setBillingEmail(billingEmail);
        tenancy.addOccupant(tenantName, tenantPhone, startDate, true);
        return tenancies.save(tenancy);
    }

    /*
     * Thao tác chính đi qua «r.setTenancyId», «tenancy.getId», «r.setRoomId», «room.getRoomId», «r.setOwnerId».
     * Đầu vào gồm «owner» (User), «room» (Room), «tenancy» (RoomTenancy), «ym» (YearMonth), «elecStart» (BigDecimal), «elecEnd» (BigDecimal), «elecRate» (BigDecimal), «waterMode» (RoomUtilityReading.WaterMode), «waterStart» (BigDecimal), «waterEnd» (BigDecimal), «waterRate» (BigDecimal), «occupants» (Integer), «waterAmount» (BigDecimal), «elecStatus» (RoomUtilityReading.ReadingStatus), «waterStatus» (RoomUtilityReading.ReadingStatus).
     * Trả về «RoomUtilityReading».
     * Điểm gọi trong mã gồm «InvoiceAndDebtRedesignE2ETests.aggregationUtilityModesCyclesMissingDataBlockingAndBatchCreationWorkEndToEnd».
     * H09752 · room_utility_readings.
     */
    private RoomUtilityReading saveFinalizedUtility(User owner, Room room, RoomTenancy tenancy, YearMonth ym,
                                                    BigDecimal elecStart, BigDecimal elecEnd, BigDecimal elecRate,
                                                    RoomUtilityReading.WaterMode waterMode,
                                                    BigDecimal waterStart, BigDecimal waterEnd, BigDecimal waterRate,
                                                    Integer occupants, BigDecimal waterAmount,
                                                    RoomUtilityReading.ReadingStatus elecStatus,
                                                    RoomUtilityReading.ReadingStatus waterStatus) {
        var r = new RoomUtilityReading();
        r.setTenancyId(tenancy.getId());
        r.setRoomId(room.getRoomId());
        r.setOwnerId(owner.getUserId());
        r.setBillingMonth(ym.atDay(1));
        r.setPeriodStart(ym.atDay(1));
        r.setReadOn(ym.atEndOfMonth());
        BigDecimal eCons = elecEnd.subtract(elecStart).max(BigDecimal.ZERO);
        r.setElectricityStart(elecStart);
        r.setElectricityEnd(elecEnd);
        r.setElectricityRate(elecRate);
        r.setElectricityConsumption(eCons);
        r.setElectricityAmount(eCons.multiply(elecRate));
        r.setElectricityStatus(elecStatus);
        r.setElectricityReadOn(ym.atEndOfMonth());
        if (elecStatus == RoomUtilityReading.ReadingStatus.FINALIZED) {
            r.setElectricityFinalizedAt(Instant.now());
        }
        r.setWaterMode(waterMode);
        r.setWaterStart(waterStart);
        r.setWaterEnd(waterEnd);
        r.setWaterRate(waterRate);
        r.setOccupantCount(occupants);
        if (waterMode == RoomUtilityReading.WaterMode.METER && waterStart != null && waterEnd != null) {
            r.setWaterConsumption(waterEnd.subtract(waterStart).max(BigDecimal.ZERO));
        }
        r.setWaterAmount(waterAmount);
        r.setWaterStatus(waterStatus);
        r.setWaterReadOn(ym.atEndOfMonth());
        if (waterStatus == RoomUtilityReading.ReadingStatus.FINALIZED) {
            r.setWaterFinalizedAt(Instant.now());
        }
        return utilityReadings.save(r);
    }

    /* Thao tác chính đi qua «YearMonth.now», «ZoneId.of», «ym.atDay», «createUser», «UUID.randomUUID». H09753 · properties, property_utility_configs, room_types. T00960 đối chiếu qua assertEquals, assertTrue, assertNull. */
    @Test
    void aggregationUtilityModesCyclesMissingDataBlockingAndBatchCreationWorkEndToEnd() throws Exception {
        YearMonth ym = YearMonth.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        LocalDate monthStart = ym.atDay(1);

        var owner = createUser(UserRole.ROOM_HOST, "Chủ trọ Tổng Hợp", "0911223344", "owner-agg-" + UUID.randomUUID() + "@nesthub.vn");
        var tenantA = createUser(UserRole.USER, "Nguyễn Văn A", "0988001101", "tenant-a-" + UUID.randomUUID() + "@nesthub.vn");
        String guestEmail = "tenant-b-" + UUID.randomUUID() + "@test.invalid";
        var tenantC = createUser(UserRole.USER, "Lê Văn C", "0988001103", "tenant-c-" + UUID.randomUUID() + "@nesthub.vn");
        String ownerJwt = tokens.generateTokenFromUser(owner);

        // Property 1: Electricity 3,500/kWh + Water METER 25,000/m3
        var prop = properties.save(Property.builder()
                .owner(owner).name("Nhà trọ Ánh Dương").address("Hòa Lạc").status("ACTIVE").build());
        var utilCfg = new PropertyUtilityConfig();
        utilCfg.setPropertyId(prop.getPropertyId());
        utilCfg.setOwnerId(owner.getUserId());
        utilCfg.setElectricityUnitPrice(new BigDecimal("3500"));
        utilCfg.setWaterCalculationMethod(PropertyUtilityConfig.WaterCalculationMethod.METER_BASED);
        utilCfg.setWaterUnitPrice(new BigDecimal("25000"));
        utilCfg.setEffectiveFrom(monthStart.minusMonths(2));
        utilityConfigs.save(utilCfg);

        var rt = roomTypes.save(RoomType.builder()
                .property(prop).roomType("Studio").price(new BigDecimal("3000000"))
                .internetPrice(BigDecimal.ZERO).servicePrice(BigDecimal.ZERO).build());

        // Room 101: Monthly rent 3,000,000 + finalized elec (100->150 = 175k) + finalized water METER (10->14 = 100k) => READY
        var r101 = rooms.save(Room.builder().property(prop).roomType(rt).roomNumber("101").floor("Tầng 1").status("OCCUPIED")
                .leaseStartDate(monthStart).leaseEndDate(monthStart.plusMonths(6)).build());
        var t101 = createTenancy(owner, r101, monthStart, monthStart.plusMonths(6), new BigDecimal("3000000"),
                1, 5, tenantA.getFullName(), tenantA.getPhoneNumber(), null);
        saveFinalizedUtility(owner, r101, t101, ym,
                new BigDecimal("100"), new BigDecimal("150"), new BigDecimal("3500"),
                RoomUtilityReading.WaterMode.METER, new BigDecimal("10"), new BigDecimal("14"), new BigDecimal("25000"),
                2, new BigDecimal("100000"),
                RoomUtilityReading.ReadingStatus.FINALIZED, RoomUtilityReading.ReadingStatus.FINALIZED);

        // Room 102: Quarterly rent (cycle=3 => 9,000,000) + finalized elec + water PER_PERSON (2*80k=160k) => READY
        var r102 = rooms.save(Room.builder().property(prop).roomType(rt).roomNumber("102").floor("Tầng 1").status("OCCUPIED")
                .leaseStartDate(monthStart).leaseEndDate(monthStart.plusMonths(12)).build());
        var t102 = createTenancy(owner, r102, monthStart, monthStart.plusMonths(12), new BigDecimal("3000000"),
                3, 5, "Trần Thị B", "0988001102", guestEmail);
        saveFinalizedUtility(owner, r102, t102, ym,
                new BigDecimal("200"), new BigDecimal("240"), new BigDecimal("3500"),
                RoomUtilityReading.WaterMode.PER_PERSON, null, null, new BigDecimal("80000"),
                2, new BigDecimal("160000"),
                RoomUtilityReading.ReadingStatus.FINALIZED, RoomUtilityReading.ReadingStatus.FINALIZED);

        // Room 103: Missing electricity & water readings => MISSING_DATA (must block issuance!)
        var r103 = rooms.save(Room.builder().property(prop).roomType(rt).roomNumber("103").floor("Tầng 1").status("OCCUPIED")
                .leaseStartDate(monthStart).leaseEndDate(monthStart.plusMonths(6)).build());
        var t103 = createTenancy(owner, r103, monthStart, monthStart.plusMonths(6), new BigDecimal("2800000"),
                1, 5, tenantC.getFullName(), tenantC.getPhoneNumber(), null);

        // Room 104: Vacant room (no tenancy) => must NOT appear as billing candidate
        rooms.save(Room.builder().property(prop).roomType(rt).roomNumber("104").floor("Tầng 1").status("AVAILABLE").build());

        // Property 2: Free water (waterUnitPrice = 0 => NOT_APPLICABLE) + finalized electricity => READY even without water reading!
        var prop2 = properties.save(Property.builder()
                .owner(owner).name("Nhà trọ Miễn Nước").address("Hòa Lạc").status("ACTIVE").build());
        var utilCfg2 = new PropertyUtilityConfig();
        utilCfg2.setPropertyId(prop2.getPropertyId());
        utilCfg2.setOwnerId(owner.getUserId());
        utilCfg2.setElectricityUnitPrice(new BigDecimal("3500"));
        utilCfg2.setWaterCalculationMethod(PropertyUtilityConfig.WaterCalculationMethod.FIXED_PER_ROOM);
        utilCfg2.setWaterUnitPrice(BigDecimal.ZERO);
        utilCfg2.setEffectiveFrom(monthStart.minusMonths(1));
        utilityConfigs.save(utilCfg2);

        var rt2 = roomTypes.save(RoomType.builder()
                .property(prop2).roomType("Tiêu chuẩn").price(new BigDecimal("2500000"))
                .internetPrice(BigDecimal.ZERO).servicePrice(BigDecimal.ZERO).build());
        var r201 = rooms.save(Room.builder().property(prop2).roomType(rt2).roomNumber("201").floor("Tầng 2").status("OCCUPIED")
                .leaseStartDate(monthStart).leaseEndDate(monthStart.plusMonths(6)).build());
        var t201 = createTenancy(owner, r201, monthStart, monthStart.plusMonths(6), new BigDecimal("2500000"),
                1, 5, "Phạm D", "0988001104", "phamd@nesthub.vn");
        saveFinalizedUtility(owner, r201, t201, ym,
                new BigDecimal("50"), new BigDecimal("70"), new BigDecimal("3500"),
                RoomUtilityReading.WaterMode.FIXED, null, null, BigDecimal.ZERO,
                1, BigDecimal.ZERO,
                RoomUtilityReading.ReadingStatus.FINALIZED, RoomUtilityReading.ReadingStatus.UNRECORDED);

        // Configure manual receiving account for both properties
        var createAcc = callJson(ownerJwt, "POST", "/api/host/payment-accounts", Map.of(
                "setupMethod", "MANUAL_ACCOUNT",
                "bankBin", "970436",
                "accountNumber", "1029384756",
                "accountHolder", "CHU TRO TONG HOP",
                "setAsDefault", true,
                "propertyIds", List.of(prop.getPropertyId(), prop2.getPropertyId())
        ));
        assertEquals(200, createAcc.statusCode(), createAcc.body());

        // 1. Check ledger aggregation for Property 1
        var ledgerRes = callJson(ownerJwt, "GET",
                "/api/host/room-billing?propertyId=" + prop.getPropertyId() + "&month=" + ym, null);
        assertEquals(200, ledgerRes.statusCode(), ledgerRes.body());
        JsonNode ledger = data(ledgerRes);
        JsonNode candidates = ledger.path("candidates");
        assertEquals(3, candidates.size(), "Vacant room 104 must not appear as candidate");

        Map<String, JsonNode> byRoom = new HashMap<>();
        for (JsonNode c : candidates) byRoom.put(c.path("roomNumber").asText(), c);

        assertEquals("READY", byRoom.get("101").path("preparationStatus").asText());
        assertEquals("3000000", byRoom.get("101").path("rent").path("amount").asText());
        assertEquals("175000", byRoom.get("101").path("utilities").path("electricityAmount").asText());
        assertEquals("100000", byRoom.get("101").path("utilities").path("waterAmount").asText());
        assertEquals(tenantA.getEmail(), byRoom.get("101").path("tenantEmail").asText());

        assertEquals("READY", byRoom.get("102").path("preparationStatus").asText());
        assertEquals("9000000", byRoom.get("102").path("rent").path("amount").asText(), "Quarterly cycle=3 must auto-calculate 3 months rent");
        assertEquals("160000", byRoom.get("102").path("utilities").path("waterAmount").asText());

        assertEquals("MISSING_DATA", byRoom.get("103").path("preparationStatus").asText());
        assertTrue(byRoom.get("103").path("missingReasons").size() > 0);

        // 2. Check Property 2: Water price = 0 => NOT_APPLICABLE => READY!
        var ledger2Res = callJson(ownerJwt, "GET",
                "/api/host/room-billing?propertyId=" + prop2.getPropertyId() + "&month=" + ym, null);
        assertEquals(200, ledger2Res.statusCode(), ledger2Res.body());
        JsonNode c201 = data(ledger2Res).path("candidates").get(0);
        assertEquals("NOT_APPLICABLE", c201.path("waterStatus").asText());
        assertEquals("READY", c201.path("preparationStatus").asText());

        // 3. Batch create-and-send UTILITIES for all 3 rooms in Property 1 with requireCompleteUtilities=true:
        //    Room 101 & 102 MUST be created & issued & emailed; Room 103 (missing elec/water) MUST be skipped!
        var batchRes = callJson(ownerJwt, "POST", "/api/host/room-billing/bulk-create-and-send", Map.of(
                "propertyId", prop.getPropertyId(),
                "month", ym.toString(),
                "tenancyKeys", List.of(tKey(t101), tKey(t102), tKey(t103)),
                "invoiceType", "UTILITIES",
                "includeUtilities", true,
                "issueImmediately", true,
                "requireCompleteUtilities", true,
                "sendEmail", true,
                "requestKey", UUID.randomUUID().toString()
        ));
        assertEquals(200, batchRes.statusCode(), batchRes.body());
        JsonNode batchJson = data(batchRes);
        assertEquals(2, batchJson.path("createResult").path("issuedCount").asInt());
        assertEquals(1, batchJson.path("createResult").path("skippedCount").asInt());
        assertEquals(2, batchJson.path("dispatchResult").path("sentCount").asInt());
        assertEquals(0, batchJson.path("dispatchResult").path("failedCount").asInt());

        var dispatched = batchJson.path("dispatchResult").path("results");
        var guestDispatch = dispatched.valueStream()
                .filter(item -> "Trần Thị B".equals(item.path("tenantName").asText())).findFirst().orElseThrow();
        var linkedDispatch = dispatched.valueStream()
                .filter(item -> tenantA.getFullName().equals(item.path("tenantName").asText())).findFirst().orElseThrow();
        assertEquals(2, linkedDispatch.path("channelResults").size());
        var guestChannels = guestDispatch.path("channelResults");
        assertEquals(1, guestChannels.size());
        assertEquals("EMAIL", guestChannels.get(0).path("channel").asText());
        assertEquals("SENT", guestChannels.get(0).path("status").asText());

        long guestBillId = guestDispatch.path("billId").asLong();
        var guestLogs = notificationLogs.findByBillIdOrderBySentAtDescIdDesc(guestBillId);
        assertEquals(1, guestLogs.size());
        assertNull(guestLogs.get(0).getRecipientUserId());

        var legacy = new RoomBillNotificationLog();
        legacy.setBillId(guestBillId);
        legacy.setOwnerId(owner.getUserId());
        legacy.setRecipientName("Trần Thị B");
        legacy.setChannel(RoomBillNotificationLog.Channel.IN_APP);
        legacy.setDeliveryStatus(RoomBillNotificationLog.DeliveryStatus.FAILED);
        legacy.setRequestKey(UUID.randomUUID().toString());
        legacy.setSentAt(Instant.now().minusSeconds(1));
        notificationLogs.save(legacy);
        var guestDetail = callJson(ownerJwt, "GET", "/api/host/room-billing/" + guestBillId, null);
        assertEquals(200, guestDetail.statusCode(), guestDetail.body());
        var displayedLogs = data(guestDetail).path("notificationLogs");
        assertEquals("SKIPPED", displayedLogs.valueStream()
                .filter(item -> "IN_APP".equals(item.path("channel").asText())).findFirst().orElseThrow()
                .path("deliveryStatus").asText());

        var previewRes = callJson(ownerJwt, "POST", "/api/host/room-billing/dispatch-preview", Map.of(
                "billIds", List.of(guestBillId, linkedDispatch.path("billId").asLong())));
        assertEquals(200, previewRes.statusCode(), previewRes.body());
        assertEquals(2, data(previewRes).path("validRecipientCount").asInt());
        var emailOption = data(previewRes).path("channels").valueStream()
                .filter(item -> "EMAIL".equals(item.path("channel").asText())).findFirst().orElseThrow();
        assertTrue(emailOption.path("defaultSelected").asBoolean());

        // 4. Duplicate prevention: calling bulk-create-and-send again for 101 & 102 creates 0 new invoices!
        var dupRes = callJson(ownerJwt, "POST", "/api/host/room-billing/bulk-create-and-send", Map.of(
                "propertyId", prop.getPropertyId(),
                "month", ym.toString(),
                "tenancyKeys", List.of(tKey(t101), tKey(t102)),
                "invoiceType", "UTILITIES",
                "includeUtilities", true,
                "issueImmediately", true,
                "requireCompleteUtilities", true,
                "sendEmail", true,
                "requestKey", UUID.randomUUID().toString()
        ));
        assertEquals(200, dupRes.statusCode(), dupRes.body());
        assertEquals(0, data(dupRes).path("createResult").path("createdCount").asInt());
        assertEquals(2, data(dupRes).path("createResult").path("skippedCount").asInt());

        // 5. Inspect captured MIME emails: UTILITIES subject, HTML details, inline CID QR, public URL (no localhost!)
        ArgumentCaptor<MimeMessage> captor = ArgumentCaptor.forClass(MimeMessage.class);
        verify(mailSender, times(2)).send(captor.capture());
        List<ParsedMime> sentEmails = new ArrayList<>();
        for (MimeMessage m : captor.getAllValues()) sentEmails.add(parseMimeMessage(m));

        ParsedMime email101 = sentEmails.stream().filter(e -> e.to().contains(tenantA.getEmail())).findFirst().orElseThrow();
        String expectedPeriod = String.format("%02d/%d", ym.getMonthValue(), ym.getYear());
        assertEquals("[NestHub] Hóa đơn điện nước phòng 101 - Tháng " + expectedPeriod, email101.subject());
        assertTrue(email101.htmlBody().contains("Nguyễn Văn A"));
        assertTrue(email101.htmlBody().contains("Nhà trọ Ánh Dương"));
        assertTrue(email101.htmlBody().contains("175.000"));
        assertTrue(email101.htmlBody().contains("100.000"));
        assertTrue(email101.htmlBody().contains("275.000"));
        assertTrue(email101.htmlBody().contains("1029384756"));
        assertTrue(email101.htmlBody().contains("cid:payment-qr."));
        assertTrue(email101.htmlBody().contains("https://nesthub.vn/my-bills?billId="), "Must use APP_PUBLIC_URL");
        assertFalse(email101.htmlBody().contains("localhost"), "Production email must never contain localhost URL");
        assertNotNull(email101.inlineQrBytes(), "Inline CID QR PNG attachment must be attached");
        assertTrue(email101.inlineQrBytes().length > 100);
        assertEquals((byte) 0x89, email101.inlineQrBytes()[0], "Inline QR must be valid PNG");

        ParsedMime guestInvoice = sentEmails.stream().filter(e -> e.to().contains(guestEmail)).findFirst().orElseThrow();
        assertTrue(guestInvoice.htmlBody().contains("Trần Thị B"));
        assertTrue(guestInvoice.htmlBody().contains("300.000"));
        assertTrue(guestInvoice.htmlBody().contains("Sau khi chuyển khoản, vui lòng báo chủ trọ để kiểm tra và xác nhận thanh toán thủ công."));
        assertFalse(guestInvoice.htmlBody().contains("/my-bills"));
        assertNotNull(guestInvoice.inlineQrBytes());
    }

    /* Thao tác chính đi qua «YearMonth.now», «ZoneId.of», «ym.atDay», «createUser», «UUID.randomUUID». H09754 · properties, room_types, rooms. T00961 đối chiếu qua assertEquals, assertNotNull, assertFalse. */
    @Test
    void emailFailureResilienceResendUploadedQrReminderInvalidEmailAndSnapshotImmutabilityWork() throws Exception {
        YearMonth ym = YearMonth.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        LocalDate monthStart = ym.atDay(1);

        var owner = createUser(UserRole.ROOM_HOST, "Chủ trọ Email", "0922334455", "owner-mail-" + UUID.randomUUID() + "@nesthub.vn");
        var otherOwner = createUser(UserRole.ROOM_HOST, "Chủ trọ Khác", "0922334499", "owner-other-" + UUID.randomUUID() + "@nesthub.vn");
        String ownerJwt = tokens.generateTokenFromUser(owner);
        String otherJwt = tokens.generateTokenFromUser(otherOwner);

        var prop = properties.save(Property.builder()
                .owner(owner).name("Nhà trọ Bạch Mai").address("Hà Nội").status("ACTIVE").build());
        var rt = roomTypes.save(RoomType.builder()
                .property(prop).roomType("Khép kín").price(new BigDecimal("2600000"))
                .internetPrice(BigDecimal.ZERO).servicePrice(BigDecimal.ZERO).build());
        var room = rooms.save(Room.builder().property(prop).roomType(rt).roomNumber("301").floor("Tầng 3").status("OCCUPIED")
                .leaseStartDate(monthStart).leaseEndDate(monthStart.plusMonths(6)).build());

        // Tenancy initially has NO email (neither linked user nor billingEmail)
        var tenancy = createTenancy(owner, room, monthStart, monthStart.plusMonths(6), new BigDecimal("2600000"),
                1, 5, "Khách Chưa Có Email", "0977112233", null);

        // Upload landlord's own QR image (UPLOADED_QR) and assign to property
        String qrPayload = vietQrPayloadGenerator.buildPayload("970422", "0977665544", null, null);
        var uploadRes = uploadQrImage(ownerJwt, makeQrScreenshot(qrPayload), "my-qr.png", "image/png");
        assertEquals(200, uploadRes.statusCode(), uploadRes.body());
        String qrAssetId = data(uploadRes).path("assetId").asText();

        var accRes = callJson(ownerJwt, "POST", "/api/host/payment-accounts", Map.of(
                "setupMethod", "UPLOADED_QR",
                "qrImageId", qrAssetId,
                "accountHolder", "CHU TRO UPLOADED QR",
                "setAsDefault", true,
                "propertyIds", List.of(prop.getPropertyId())
        ));
        assertEquals(200, accRes.statusCode(), accRes.body());

        // 1. Issue invoice without email -> invoice is created & persisted, email fails gracefully with FAILED status
        var issueRes = callJson(ownerJwt, "POST", "/api/host/room-billing/bulk-create-and-send", Map.of(
                "propertyId", prop.getPropertyId(),
                "month", ym.toString(),
                "tenancyKeys", List.of(tKey(tenancy)),
                "includeUtilities", false,
                "issueImmediately", true,
                "requireCompleteUtilities", false,
                "sendEmail", true,
                "requestKey", UUID.randomUUID().toString()
        ));
        assertEquals(200, issueRes.statusCode(), issueRes.body());
        JsonNode issueJson = data(issueRes);
        assertEquals(1, issueJson.path("createResult").path("issuedCount").asInt());
        long billId = issueJson.path("createResult").path("items").get(0).path("billId").asLong();
        assertEquals(1, issueJson.path("dispatchResult").path("failedCount").asInt());

        RoomBill persisted = bills.findById(billId).orElseThrow();
        assertNotNull(persisted.getIssuedAt(), "Issued invoice MUST remain persisted even when email fails");
        assertFalse(persisted.isCancelled());
        assertEquals(RoomBill.EmailStatus.FAILED, persisted.effectiveEmailStatus());

        // 2. Invalid email update rejected 400; cross-landlord IDOR rejected 404; valid email accepted 200
        var badEmailRes = callJson(ownerJwt, "PATCH",
                "/api/host/room-billing/tenancies/" + tenancy.getId() + "/billing-email",
                Map.of("email", "not-an-email"));
        assertEquals(400, badEmailRes.statusCode());

        var idorEmailRes = callJson(otherJwt, "PATCH",
                "/api/host/room-billing/tenancies/" + tenancy.getId() + "/billing-email",
                Map.of("email", "hacker@evil.vn"));
        assertEquals(404, idorEmailRes.statusCode());

        var okEmailRes = callJson(ownerJwt, "PATCH",
                "/api/host/room-billing/tenancies/" + tenancy.getId() + "/billing-email",
                Map.of("email", "khach301@nesthub.vn"));
        assertEquals(200, okEmailRes.statusCode(), okEmailRes.body());

        // 3. Simulate SMTP failure on send-email -> invoice stays UNPAID, emailStatus=FAILED, audit INVOICE_EMAIL_FAILED
        doThrow(new MailSendException("Simulated SMTP timeout")).when(mailSender).send(any(MimeMessage.class));
        var smtpFailRes = callJson(ownerJwt, "POST",
                "/api/host/room-billing/" + billId + "/send-email",
                Map.of("requestKey", UUID.randomUUID().toString()));
        assertEquals(200, smtpFailRes.statusCode(), smtpFailRes.body());
        assertFalse(data(smtpFailRes).path("success").asBoolean(), "SMTP failure must return success=false");
        persisted = bills.findById(billId).orElseThrow();
        assertNotNull(persisted.getIssuedAt());
        assertFalse(persisted.isCancelled());
        assertEquals(RoomBill.EmailStatus.FAILED, persisted.effectiveEmailStatus());
        assertTrue(persisted.getEmailLastError().contains("SMTP"));

        // 4. Switch landlord default bank account to a brand-new MANUAL_ACCOUNT AFTER issuance:
        //    Resent email MUST still use the immutable UPLOADED_QR snapshot (CHU TRO UPLOADED QR) + fixed-amount warning!
        var newAccRes = callJson(ownerJwt, "POST", "/api/host/payment-accounts", Map.of(
                "setupMethod", "MANUAL_ACCOUNT",
                "bankBin", "970407",
                "accountNumber", "999988887777",
                "accountHolder", "TAI KHOAN MOI SAU PHAT HANH",
                "setAsDefault", true,
                "propertyIds", List.of(prop.getPropertyId())
        ));
        assertEquals(200, newAccRes.statusCode(), newAccRes.body());

        // 5. Recover SMTP & Resend email -> emailStatus=SENT, inline UPLOADED_QR attached, no duplicate invoice!
        doNothing().when(mailSender).send(any(MimeMessage.class));
        var resendRes = callJson(ownerJwt, "POST",
                "/api/host/room-billing/" + billId + "/send-email",
                Map.of("requestKey", UUID.randomUUID().toString()));
        assertEquals(200, resendRes.statusCode(), resendRes.body());
        assertTrue(data(resendRes).path("success").asBoolean(), resendRes.body());

        persisted = bills.findById(billId).orElseThrow();
        assertEquals(RoomBill.EmailStatus.SENT, persisted.effectiveEmailStatus());
        assertEquals("khach301@nesthub.vn", persisted.getEmailRecipient());
        assertEquals(1, persisted.effectiveEmailSendCount());
        assertEquals(1, bills.findAll().stream().filter(b -> b.getRoomId().equals(room.getRoomId())).count(),
                "Resending email must NEVER create a duplicate invoice");

        ArgumentCaptor<MimeMessage> resendCaptor = ArgumentCaptor.forClass(MimeMessage.class);
        verify(mailSender, atLeastOnce()).send(resendCaptor.capture());
        ParsedMime resent = parseMimeMessage(resendCaptor.getAllValues().get(resendCaptor.getAllValues().size() - 1));
        assertTrue(resent.htmlBody().contains("CHU TRO UPLOADED QR"), "Resent email must preserve original snapshot holder");
        assertFalse(resent.htmlBody().contains("999988887777"), "Resent email must NOT leak newly switched account");
        assertTrue(resent.htmlBody().contains("0977665544"), "Decoded uploaded VietQR must preserve original account number and build dynamic VietQR");
        assertNotNull(resent.inlineQrBytes(), "UPLOADED_QR email must embed inline CID QR image");

        // 6. Send manual payment reminder -> succeeds with reminder subject
        var remindRes = callJson(ownerJwt, "POST",
                "/api/host/room-billing/" + billId + "/remind-email",
                Map.of("requestKey", UUID.randomUUID().toString()));
        assertEquals(200, remindRes.statusCode(), remindRes.body());
        assertTrue(data(remindRes).path("success").asBoolean(), remindRes.body());
        verify(mailSender, atLeast(2)).send(resendCaptor.capture());
        ParsedMime reminderMsg = parseMimeMessage(resendCaptor.getAllValues().get(resendCaptor.getAllValues().size() - 1));
        assertTrue(reminderMsg.subject().startsWith("[NestHub] Nhắc thanh toán hóa đơn"));

        // 7. Cross-landlord IDOR on send-email & cancel rejected 404
        assertEquals(404, callJson(otherJwt, "POST", "/api/host/room-billing/" + billId + "/send-email",
                Map.of("requestKey", UUID.randomUUID().toString())).statusCode());
        assertEquals(404, callJson(otherJwt, "POST", "/api/host/room-billing/" + billId + "/cancel",
                Map.of("reason", "IDOR")).statusCode());

        // 8. Full payment -> reminder rejected 409, cancel rejected 409
        var payRes = callJson(ownerJwt, "POST", "/api/host/room-billing/" + billId + "/payments", Map.of(
                "requestKey", UUID.randomUUID().toString(),
                "amount", "2600000",
                "paidOn", LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh")).toString(),
                "method", "TRANSFER",
                "note", "Thanh toán đủ"
        ));
        assertEquals(200, payRes.statusCode(), payRes.body());
        assertEquals("PAID", data(payRes).path("bill").path("status").asText());

        assertEquals(409, callJson(ownerJwt, "POST", "/api/host/room-billing/" + billId + "/remind-email",
                Map.of("requestKey", UUID.randomUUID().toString())).statusCode(), "Reminder on PAID bill must return 409");
        assertEquals(409, callJson(ownerJwt, "POST", "/api/host/room-billing/" + billId + "/cancel",
                Map.of("reason", "Already paid")).statusCode(), "Cannot cancel a paid invoice");

        // Verify audit logs recorded
        List<String> actions = auditLogs.findAll().stream()
                .filter(a -> String.valueOf(billId).equals(a.getEntityId()))
                .map(PaymentAuditLog::getAction)
                .toList();
        assertTrue(actions.contains("INVOICE_ISSUED"));
        assertTrue(actions.contains("INVOICE_EMAIL_FAILED"));
        assertTrue(actions.contains("INVOICE_EMAIL_SENT"));
        assertTrue(actions.contains("INVOICE_EMAIL_REMINDER_SENT"));
    }

    /* Thao tác chính đi qua «LocalDate.now», «ZoneId.of», «YearMonth.from», «currentYm.minusMonths», «createUser». H09755 · properties, room_types, rooms. T00962 đối chiếu qua assertEquals, assertTrue, assertNotNull. */
    @Test
    void partialOverdueConcurrentPaymentsCancelUnpaidAndSeparatePriorDebtWorkAccurately() throws Exception {
        LocalDate today = LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        YearMonth currentYm = YearMonth.from(today);
        YearMonth prevYm = currentYm.minusMonths(1);

        var owner = createUser(UserRole.ROOM_HOST, "Chủ trọ Công Nợ", "0933445566", "owner-debt-" + UUID.randomUUID() + "@nesthub.vn");
        String ownerJwt = tokens.generateTokenFromUser(owner);

        var prop = properties.save(Property.builder()
                .owner(owner).name("Nhà trọ Công Nợ").address("Hòa Lạc").status("ACTIVE").build());
        var rt = roomTypes.save(RoomType.builder()
                .property(prop).roomType("Tiêu chuẩn").price(new BigDecimal("2000000"))
                .internetPrice(BigDecimal.ZERO).servicePrice(BigDecimal.ZERO).build());
        var room = rooms.save(Room.builder().property(prop).roomType(rt).roomNumber("401").floor("Tầng 4").status("OCCUPIED")
                .leaseStartDate(prevYm.atDay(1)).leaseEndDate(currentYm.plusMonths(6).atDay(1)).build());
        var tenancy = createTenancy(owner, room, prevYm.atDay(1), currentYm.plusMonths(6).atDay(1),
                new BigDecimal("2000000"), 1, 5, "Trần Công Nợ", "0966554433", "congno@nesthub.vn");

        // 1. Issue previous-month invoice with past due date (overdue!)
        var prevDraft = callJson(ownerJwt, "PUT", "/api/host/room-billing/draft", Map.of(
                "period", Map.of("propertyId", prop.getPropertyId(), "roomId", room.getRoomId(),
                        "tenancyKey", tKey(tenancy), "month", prevYm.toString()),
                "kind", "MAIN",
                "dueDate", today.minusDays(10).toString(),
                "rentAmount", "2000000",
                "includeUtilities", false,
                "charges", List.of()
        ));
        assertEquals(200, prevDraft.statusCode(), prevDraft.body());
        long prevBillId = data(prevDraft).path("id").asLong();
        long prevRev = data(prevDraft).path("revision").asLong();
        assertEquals(200, callJson(ownerJwt, "POST", "/api/host/room-billing/" + prevBillId + "/issue",
                Map.of("revision", prevRev)).statusCode());

        // 2. Partial payment (500,000) -> status=PARTIAL, outstanding=1,500,000, overdue=true preserved!
        var p1 = callJson(ownerJwt, "POST", "/api/host/room-billing/" + prevBillId + "/payments", Map.of(
                "requestKey", UUID.randomUUID().toString(),
                "amount", "500000",
                "paidOn", today.toString(),
                "method", "TRANSFER",
                "note", "Đợt 1"
        ));
        assertEquals(200, p1.statusCode(), p1.body());
        JsonNode p1Bill = data(p1).path("bill");
        assertEquals("PARTIAL", p1Bill.path("status").asText());
        assertEquals("1500000", p1Bill.path("outstanding").asText());
        assertTrue(p1Bill.path("overdue").asBoolean(), "Overdue flag must remain true after partial payment");

        // 3. Overpayment (1,600,000 > 1,500,000) rejected 400; zero/negative rejected 400
        assertEquals(400, callJson(ownerJwt, "POST", "/api/host/room-billing/" + prevBillId + "/payments", Map.of(
                "requestKey", UUID.randomUUID().toString(),
                "amount", "1600000",
                "paidOn", today.toString(),
                "method", "TRANSFER"
        )).statusCode());
        assertEquals(400, callJson(ownerJwt, "POST", "/api/host/room-billing/" + prevBillId + "/payments", Map.of(
                "requestKey", UUID.randomUUID().toString(),
                "amount", "0",
                "paidOn", today.toString(),
                "method", "TRANSFER"
        )).statusCode());

        // 4. Current-month ledger must display previous-month debt SEPARATELY in earlierDebt without double-counting into current month!
        var currLedger = callJson(ownerJwt, "GET",
                "/api/host/room-billing?propertyId=" + prop.getPropertyId() + "&month=" + currentYm, null);
        assertEquals(200, currLedger.statusCode(), currLedger.body());
        JsonNode currJson = data(currLedger);
        assertEquals(0, currJson.path("bills").size());
        assertEquals(1, currJson.path("earlierDebt").size());
        assertEquals("1500000", currJson.path("earlierDebt").get(0).path("outstanding").asText());

        // 5. Create current-month invoice, then CANCEL it -> status=CANCELLED, subsequent payment & email rejected 409,
        //    and room can be billed again cleanly after cancellation!
        var currCreate = callJson(ownerJwt, "POST", "/api/host/room-billing/bulk-create", Map.of(
                "propertyId", prop.getPropertyId(),
                "month", currentYm.toString(),
                "tenancyKeys", List.of(tKey(tenancy)),
                "includeUtilities", false,
                "issueImmediately", true
        ));
        assertEquals(200, currCreate.statusCode(), currCreate.body());
        long currBillId = data(currCreate).path("items").get(0).path("billId").asLong();

        var cancelRes = callJson(ownerJwt, "POST", "/api/host/room-billing/" + currBillId + "/cancel",
                Map.of("reason", "Sai số tiền cần lập lại"));
        assertEquals(200, cancelRes.statusCode(), cancelRes.body());
        assertEquals("CANCELLED", data(cancelRes).path("status").asText());

        assertEquals(409, callJson(ownerJwt, "POST", "/api/host/room-billing/" + currBillId + "/payments", Map.of(
                "requestKey", UUID.randomUUID().toString(),
                "amount", "2000000",
                "paidOn", today.toString(),
                "method", "CASH"
        )).statusCode(), "Payment on CANCELLED invoice must return 409");

        assertEquals(409, callJson(ownerJwt, "POST", "/api/host/room-billing/" + currBillId + "/send-email",
                Map.of("requestKey", UUID.randomUUID().toString())).statusCode(), "Email on CANCELLED invoice must return 409");

        // 6. Concurrent 4-thread race to pay remaining 1,500,000 on prevBillId: strictly 1 succeeds, paidAmount == totalAmount!
        ExecutorService pool = Executors.newFixedThreadPool(4);
        CountDownLatch gate = new CountDownLatch(1);
        List<Future<Integer>> futures = new ArrayList<>();
        for (int i = 0; i < 4; i++) {
            futures.add(pool.submit(() -> {
                gate.await();
                return callJson(ownerJwt, "POST", "/api/host/room-billing/" + prevBillId + "/payments", Map.of(
                        "requestKey", UUID.randomUUID().toString(),
                        "amount", "1500000",
                        "paidOn", today.toString(),
                        "method", "TRANSFER",
                        "note", "Concurrent pay"
                )).statusCode();
            }));
        }
        gate.countDown();
        int okCount = 0;
        for (Future<Integer> f : futures) {
            if (f.get(15, TimeUnit.SECONDS) == 200) okCount++;
        }
        pool.shutdownNow();
        assertEquals(1, okCount, "Strictly 1 concurrent payment of remaining balance must succeed");

        RoomBill finalPrev = bills.findById(prevBillId).orElseThrow();
        assertNotNull(finalPrev.getIssuedAt());
        assertFalse(finalPrev.isCancelled());
        assertEquals(0, new BigDecimal("2000000").compareTo(finalPrev.getPaidAmount()));
    }
}
