/*
 * Module Thanh toán, hóa đơn và đặt cọc · Kiểm thử.
 * Bao phủ các hành vi của hóa đơn và công nợ · email qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «RealtimeController.java», «UserRole.java», «UserStatus.java», «BillingTestDataService.java», «BillingEmailService.java».
 * Điểm đọc đầu tiên gồm «BillingSeedAndEmailAllowlistTests», «setupMailMock», «extractHtml», «extractParts», «resetSeedIdempotencyAndIntegrityVerificationOnIsolatedTestDb», «devEmailTestModeSubjectsWarningBannerAndStrictRecipientAllowlist».
 * BillingSeedAndEmailAllowlistTests.java · F01889 · docs/modules/M02.md. Bảng liên quan gồm users, properties, room_types, rooms.
 */
package org.hlrcs;

import jakarta.mail.BodyPart;
import jakarta.mail.Multipart;
import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.UserRole;
import org.hlrcs.entity.enums.UserStatus;
import org.hlrcs.repository.*;
import org.hlrcs.seed.BillingTestDataService;
import org.hlrcs.service.BillingEmailService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/* Kiểm thử các trường hợp của hóa đơn và công nợ · email. */
/**
 * Isolated H2 integration tests for:
 * 1. BillingTestDataService (DRY_RUN, RESET_AND_SEED, idempotent SEED_ONLY, VERIFY_DATA)
 * 2. Preserving users, properties, room_types, rooms intact across reset & seed
 * 3. Development Email Test Mode ([TEST] subjects for all 4 email types + test warning banner)
 * 4. Strict Recipient Allowlist blocking emails outside Gmail/FPT test addresses
 */
@SpringBootTest(
        webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties = {
                "app.maps.vietmap.enabled=false",
                "spring.mail.username=billing@nesthub.vn",
                "app.registration.mail-from=registration@nesthub.vn",
                "app.public-url=http://localhost:5173",
                "app.billing.email.async=false",
                "app.billing.email.test-mode=true",
                "app.billing.email.allowlist=duyning28012004@gmail.com,ninhddhe186113@fpt.edu.vn",
                "app.billing.email.send-payment-confirmation=true"
        }
)
@ActiveProfiles("test")
@TestPropertySource("classpath:application-test.properties")
class BillingSeedAndEmailAllowlistTests {

    @MockitoBean
    JavaMailSender mailSender;

    @Autowired BillingTestDataService testDataService;
    @Autowired BillingEmailService emailService;
    @Autowired UserRepository users;
    @Autowired PropertyRepository properties;
    @Autowired RoomTypeRepository roomTypes;
    @Autowired RoomRepository rooms;

    /* Thao tác chính đi qua «reset», «when», «mailSender.createMimeMessage». */
    @BeforeEach
    void setupMailMock() {
        reset(mailSender);
        when(mailSender.createMimeMessage()).thenAnswer(inv -> new MimeMessage((Session) null));
    }

    /*
     * Thao tác chính đi qua «msg.saveChanges», «extractParts», «msg.getContent», «sb.toString».
     * Đầu vào gồm «msg» (MimeMessage).
     * Trả về «String».
     * Điểm gọi trong mã gồm «BillingSeedAndEmailAllowlistTests.devEmailTestModeSubjectsWarningBannerAndStrictRecipientAllowlist».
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
     * Điểm gọi trong mã gồm «BillingSeedAndEmailAllowlistTests.extractHtml», «BillingSeedAndEmailAllowlistTests.extractParts».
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

    /* Thao tác chính đi qua «users.save», «User.builder», «UUID.randomUUID», «properties.save», «Property.builder». H09338 · users, properties, room_types. T00754 đối chiếu qua assertEquals, assertFalse, assertNotNull. */
    @Test
    void resetSeedIdempotencyAndIntegrityVerificationOnIsolatedTestDb() {
        // Prepare 2 properties and 16 rooms mimicking real dev structure
        var host = users.save(User.builder()
                .email("seed-host-" + UUID.randomUUID() + "@nesthub.vn")
                .fullName("Chủ trọ Seed Test")
                .phoneNumber("0988777666")
                .passwordHash("encoded-secret")
                .role(UserRole.ROOM_HOST)
                .status(UserStatus.ACTIVE)
                .build());
        var p1 = properties.save(Property.builder().owner(host).name("Nhà trọ An Khang Test").address("Hòa Lạc").status("ACTIVE").build());
        var p2 = properties.save(Property.builder().owner(host).name("Nhà trọ Minh Phúc Test").address("Hòa Lạc").status("ACTIVE").build());
        var rt1 = roomTypes.save(RoomType.builder().property(p1).roomType("Studio").price(new BigDecimal("2200000"))
                .internetPrice(new BigDecimal("100000")).servicePrice(new BigDecimal("50000")).build());
        var rt2 = roomTypes.save(RoomType.builder().property(p2).roomType("Studio MP").price(new BigDecimal("2400000"))
                .internetPrice(new BigDecimal("100000")).servicePrice(new BigDecimal("50000")).build());
        for (int i = 1; i <= 10; i++) {
            rooms.save(Room.builder().property(p1).roomType(rt1).roomNumber("P.10" + i).floor("Tầng 1").status("VACANT").build());
        }
        for (int i = 1; i <= 6; i++) {
            rooms.save(Room.builder().property(p2).roomType(rt2).roomNumber("MP.30" + i).floor("Tầng 3").status("VACANT").build());
        }

        LocalDate refDate = LocalDate.of(2026, 11, 29);

        // 1. DRY_RUN touches 0 rows
        var dry = testDataService.execute(BillingTestDataService.Mode.DRY_RUN, refDate);
        assertEquals(dry.countsBefore(), dry.countsAfter());
        assertEquals(dry.preservedBefore(), dry.preservedAfter());

        // 2. RESET_AND_SEED populates all 16 scenarios with ZERO emails sent and 100% integrity checks passing!
        var seeded = testDataService.execute(BillingTestDataService.Mode.RESET_AND_SEED, refDate);
        assertFalse(seeded.skippedSeedBecauseAlreadyPresent());
        assertEquals(16, seeded.scenarios().size());
        assertNotNull(seeded.verification());
        assertTrue(seeded.verification().passed(), "Violations: " + seeded.verification().violations());
        assertTrue(seeded.verification().violations().isEmpty());
        assertEquals(seeded.preservedBefore().get("properties"), seeded.preservedAfter().get("properties"));
        assertEquals(seeded.preservedBefore().get("rooms"), seeded.preservedAfter().get("rooms"));
        assertEquals(seeded.preservedBefore().get("room_types"), seeded.preservedAfter().get("room_types"));
        verify(mailSender, never()).send(any(MimeMessage.class)); // NEVER sends real emails during seeding!

        // 3. Running SEED_ONLY a second time is strictly idempotent (skips, 0 duplicates!)
        var secondSeed = testDataService.execute(BillingTestDataService.Mode.SEED_ONLY, refDate);
        assertTrue(secondSeed.skippedSeedBecauseAlreadyPresent());
        assertEquals(seeded.countsAfter().get("room_bills"), secondSeed.countsAfter().get("room_bills"));
        assertEquals(seeded.countsAfter().get("rental_contracts"), secondSeed.countsAfter().get("rental_contracts"));

        // 4. VERIFY_DATA confirms 100% data integrity
        var verified = testDataService.execute(BillingTestDataService.Mode.VERIFY_DATA, refDate);
        assertTrue(verified.verification().passed(), "Violations: " + verified.verification().violations());
    }

    /* Thao tác chính đi qua «emailService.sendInvoiceEmail», «Instant.now», «LocalDate.of», «assertFalse», «blocked.success». T00755 đối chiếu qua assertFalse, assertTrue, verify. */
    @Test
    void devEmailTestModeSubjectsWarningBannerAndStrictRecipientAllowlist() throws Exception {
        // 1. Email outside allowlist MUST be blocked without invoking JavaMailSender!
        var blocked = emailService.sendInvoiceEmail(new BillingEmailService.InvoiceEmailPayload(
                "random.outsider@example.com", "Người ngoài", "Nhà trọ A", "P.101", "#001", "11/2026",
                RoomBill.InvoiceType.RENT_AND_SERVICE, Instant.now(), LocalDate.of(2026, 11, 5), false, false,
                LocalDate.of(2026, 11, 1), LocalDate.of(2026, 11, 30), new BigDecimal("2200000"),
                false, BigDecimal.ZERO, false, BigDecimal.ZERO, null, List.of(),
                new BigDecimal("2200000"), BigDecimal.ZERO, new BigDecimal("2200000"), 1L, null, null, null
        ));
        assertFalse(blocked.success());
        assertTrue(blocked.errorReason().contains("allowlist"));
        verify(mailSender, never()).send(any(MimeMessage.class));

        // 2. Email Type 1 (RENT_AND_SERVICE -> Gmail allowlisted)
        var res1 = emailService.sendInvoiceEmail(new BillingEmailService.InvoiceEmailPayload(
                "duyning28012004@gmail.com", "Đào Duy Ninh", "Nhà trọ An Khang", "P.102", "#010", "11/2026",
                RoomBill.InvoiceType.RENT_AND_SERVICE, Instant.now(), LocalDate.of(2026, 11, 5), false, false,
                LocalDate.of(2026, 11, 1), LocalDate.of(2026, 11, 30), new BigDecimal("2200000"),
                false, BigDecimal.ZERO, false, BigDecimal.ZERO, null, List.of(),
                new BigDecimal("2200000"), BigDecimal.ZERO, new BigDecimal("2200000"), 10L, null, null, null
        ));
        assertTrue(res1.success());

        // 3. Email Type 2 (UTILITIES -> FPT allowlisted)
        var res2 = emailService.sendInvoiceEmail(new BillingEmailService.InvoiceEmailPayload(
                "ninhddhe186113@fpt.edu.vn", "Duy Ninh", "Nhà trọ An Khang", "P.103", "#011", "11/2026",
                RoomBill.InvoiceType.UTILITIES, Instant.now(), LocalDate.of(2026, 12, 5), false, false,
                null, null, BigDecimal.ZERO,
                true, new BigDecimal("350000"), true, new BigDecimal("120000"), null, List.of(),
                new BigDecimal("470000"), BigDecimal.ZERO, new BigDecimal("470000"), 11L, null, null, null
        ));
        assertTrue(res2.success());

        // 4. Email Type 3 (Reminder -> Gmail allowlisted)
        var res3 = emailService.sendInvoiceEmail(new BillingEmailService.InvoiceEmailPayload(
                "duyning28012004@gmail.com", "Đào Duy Ninh", "Nhà trọ An Khang", "P.106", "#012", "11/2026",
                RoomBill.InvoiceType.RENT_AND_SERVICE, Instant.now(), LocalDate.of(2026, 11, 5), true, true,
                LocalDate.of(2026, 11, 1), LocalDate.of(2026, 12, 31), new BigDecimal("6400000"),
                false, BigDecimal.ZERO, false, BigDecimal.ZERO, null, List.of(),
                new BigDecimal("6400000"), BigDecimal.ZERO, new BigDecimal("6400000"), 12L, null, null, null
        ));
        assertTrue(res3.success());

        // 5. Email Type 4 (Payment Confirmation -> FPT allowlisted)
        var res4 = emailService.sendPaymentConfirmationEmail(new BillingEmailService.PaymentConfirmationEmailPayload(
                "ninhddhe186113@fpt.edu.vn", "Duy Ninh", "Nhà trọ An Khang", "P.101", "#019", "10/2026",
                RoomBill.InvoiceType.RENT_AND_SERVICE, LocalDate.of(2026, 11, 5), "Chuyển khoản",
                new BigDecimal("7050000"), new BigDecimal("7050000"), new BigDecimal("7050000"), BigDecimal.ZERO, 19L
        ));
        assertTrue(res4.success());

        ArgumentCaptor<MimeMessage> cap = ArgumentCaptor.forClass(MimeMessage.class);
        verify(mailSender, times(4)).send(cap.capture());
        List<MimeMessage> sent = cap.getAllValues();

        assertEquals("[TEST] [NestHub] Hóa đơn tiền phòng và dịch vụ - P.102 - Tháng 11/2026", sent.get(0).getSubject());
        assertEquals("[TEST] [NestHub] Hóa đơn điện nước phòng P.103 - Tháng 11/2026", sent.get(1).getSubject());
        assertEquals("[TEST] [NestHub] Nhắc thanh toán hóa đơn - P.106 - 01/11/2026 - 31/12/2026", sent.get(2).getSubject());
        assertEquals("[TEST] [NestHub] Xác nhận đã nhận thanh toán - P.101 - Tháng 10/2026", sent.get(3).getSubject());

        for (MimeMessage m : sent) {
            assertEquals("billing@nesthub.vn", m.getFrom()[0].toString());
            assertNotNull(m.getMessageID());
            String html = extractHtml(m);
            assertTrue(html.contains("ĐÂY LÀ HÓA ĐƠN KIỂM THỬ. VUI LÒNG KHÔNG CHUYỂN TIỀN."),
                    "Test-fixture email without real bank account must contain the test warning banner!");
            assertTrue(html.contains("NestHub"));
            assertFalse(html.contains("Mã hóa đơn"), "Email must not show redundant Mã hóa đơn row");
            assertFalse(html.contains("#010") || html.contains("#011") || html.contains("#012") || html.contains("#019"),
                    "Email must not expose technical invoice codes like #012");
        }
    }
}
