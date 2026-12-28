/*
 * Module Thanh toán, hóa đơn và đặt cọc · Kiểm thử.
 * Bao phủ các hành vi của mã QR · email qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «RealtimeController.java», «RoomBillingRequest.java», «UserRole.java», «UserStatus.java», «AppException.java», «BadRequestException.java», «QrImageRenderer.java».
 * Điểm đọc đầu tiên gồm «DynamicVietQrAndEmailRedesignTests», «setUp», «tearDown», «authenticate», «transferContentGeneratorCoversAllInvoiceTypesMultiMonthSpecialCharsAndDuplicates», «uploadedVietQrRebuildsDynamicQrStrippingFixedAmountAndDetectsConflicts», «nonVietQrUploadedImageFallsBackToStaticWarningWithoutFabricatingBankData».
 * DynamicVietQrAndEmailRedesignTests.java · F01908 · docs/modules/M02.md. Bảng liên quan gồm users, properties, room_types, rooms.
 */
package org.hlrcs;

import jakarta.mail.BodyPart;
import jakarta.mail.Multipart;
import jakarta.mail.Part;
import jakarta.mail.Session;
import jakarta.mail.internet.ContentType;
import jakarta.mail.internet.MimeMessage;
import org.hlrcs.dto.request.RoomBillingRequest;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.UserRole;
import org.hlrcs.entity.enums.UserStatus;
import org.hlrcs.exception.AppException;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.payment.vietqr.QrImageRenderer;
import org.hlrcs.payment.vietqr.UploadedQrImage;
import org.hlrcs.payment.vietqr.VietQrPayloadGenerator;
import org.hlrcs.payment.vietqr.VietQrPayloadValidator;
import org.hlrcs.repository.*;
import org.hlrcs.service.*;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;

/* Kiểm thử các trường hợp của mã QR · email. */
@SpringBootTest
@ActiveProfiles("test")
class DynamicVietQrAndEmailRedesignTests {

    @Autowired InvoiceTransferContentService transferContentService;
    @Autowired VietQrPayloadGenerator payloadGenerator;
    @Autowired VietQrPayloadValidator payloadValidator;
    @Autowired QrImageRenderer qrImageRenderer;
    @Autowired PaymentQrAssetService qrAssetService;
    @Autowired BankAccountService bankAccountService;
    @Autowired InvoicePaymentService invoicePaymentService;
    @Autowired InvoicePaymentSnapshotService snapshotService;
    @Autowired PaymentAccountResolver accountResolver;
    @Autowired UserRepository users;
    @Autowired PropertyRepository properties;
    @Autowired RoomTypeRepository roomTypes;
    @Autowired RoomRepository rooms;
    @Autowired BankRepository banks;
    @Autowired BankAccountRepository bankAccounts;
    @Autowired PropertyPaymentSettingRepository propertyPaymentSettings;
    @Autowired RoomBillRepository bills;
    @Autowired RoomBillPaymentRepository payments;
    @Autowired InvoicePaymentSnapshotRepository snapshots;

    private User host;
    private Property property;
    private Room room;

    /* Thao tác chính đi qua «UUID.randomUUID», «host.setFullName», «host.setEmail», «host.setPhoneNumber», «host.setPasswordHash». H09560 · users, properties, room_types. */
    @BeforeEach
    void setUp() {
        String suffix = UUID.randomUUID().toString().substring(0, 6);
        host = new User();
        host.setFullName("Host QR Test " + suffix);
        host.setEmail("host-qr-" + suffix + "@test.local");
        host.setPhoneNumber("0912" + (100000 + new Random().nextInt(899999)));
        host.setPasswordHash("x");
        host.setRole(UserRole.ROOM_HOST);
        host.setStatus(UserStatus.ACTIVE);
        host.setCreatedAt(java.time.LocalDateTime.now());
        host = users.saveAndFlush(host);

        property = new Property();
        property.setOwner(host);
        property.setName("Nhà trọ An Khang " + suffix);
        property.setAddress("Hòa Lạc");
        property.setStatus("ACTIVE");
        property = properties.saveAndFlush(property);

        RoomType rt = new RoomType();
        rt.setProperty(property);
        rt.setRoomType("Phòng Tiêu Chuẩn " + suffix);
        rt.setPrice(BigDecimal.valueOf(2200000));
        rt.setAreaSqm(22f);
        rt = roomTypes.saveAndFlush(rt);

        room = new Room();
        room.setProperty(property);
        room.setRoomType(rt);
        room.setRoomNumber("P.101");
        room.setFloor("1");
        room.setStatus("OCCUPIED");
        room = rooms.saveAndFlush(room);

        if (banks.findByBin("970436").isEmpty()) {
            Bank vcb = new Bank();
            vcb.setBin("970436");
            vcb.setBankCode("VCB");
            vcb.setName("Ngân hàng TMCP Ngoại thương Việt Nam");
            vcb.setShortName("Vietcombank");
            vcb.setTransferSupported(true);
            vcb.setCreatedAt(Instant.now());
            vcb.setUpdatedAt(Instant.now());
            banks.saveAndFlush(vcb);
        }
        if (banks.findByBin("970422").isEmpty()) {
            Bank mb = new Bank();
            mb.setBin("970422");
            mb.setBankCode("MB");
            mb.setName("Ngân hàng TMCP Quân đội");
            mb.setShortName("MBBank");
            mb.setTransferSupported(true);
            mb.setCreatedAt(Instant.now());
            mb.setUpdatedAt(Instant.now());
            banks.saveAndFlush(mb);
        }

        authenticate(host);
    }

    /* Thao tác chính đi qua «SecurityContextHolder.clearContext». */
    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    /*
     * Thao tác chính đi qua «user.getEmail», «SecurityContextHolder.getContext».
     * Đầu vào gồm «user» (User).
     * Điểm gọi trong mã gồm «DynamicVietQrAndEmailRedesignTests.setUp».
     */
    private void authenticate(User user) {
        var auth = new UsernamePasswordAuthenticationToken(user.getEmail(), null, List.of());
        SecurityContextHolder.getContext().setAuthentication(auth);
    }

    /* Thao tác chính đi qua «transferContentService.generate», «host.getUserId», «property.getPropertyId», «room.getRoomId», «LocalDate.of». T00864 đối chiếu qua assertEquals, assertTrue. */
    @Test
    void transferContentGeneratorCoversAllInvoiceTypesMultiMonthSpecialCharsAndDuplicates() {
        // 1. Utilities single month
        var util = transferContentService.generate(new InvoiceTransferContentService.Input(
                10L, "#010", host.getUserId(), property.getPropertyId(), "Nhà trọ An Khang",
                room.getRoomId(), "P.101", RoomBill.InvoiceType.UTILITIES,
                LocalDate.of(2026, 11, 1), null, null,
                false, false, true, true, false, false
        ));
        assertEquals("P101 DIEN NUOC T1126", util.vietQrTransferContent());
        assertTrue(util.vietQrTransferContent().length() <= 25);

        // 2. Rent only 1 month
        var rentOnly = transferContentService.generate(new InvoiceTransferContentService.Input(
                11L, "#011", host.getUserId(), property.getPropertyId(), "Nhà trọ An Khang",
                room.getRoomId(), "P.102", RoomBill.InvoiceType.RENT_AND_SERVICE,
                LocalDate.of(2026, 11, 1), LocalDate.of(2026, 11, 1), LocalDate.of(2026, 11, 30),
                true, false, false, false, false, false
        ));
        assertEquals("P102 TIEN PHONG T1126", rentOnly.vietQrTransferContent());
        assertTrue(rentOnly.vietQrTransferContent().length() <= 25);

        // 3. Rent + Services 1 month
        var rentSvc = transferContentService.generate(new InvoiceTransferContentService.Input(
                12L, "#012", host.getUserId(), property.getPropertyId(), "Nhà trọ An Khang",
                room.getRoomId(), "P.102", RoomBill.InvoiceType.RENT_AND_SERVICE,
                LocalDate.of(2026, 11, 1), LocalDate.of(2026, 11, 1), LocalDate.of(2026, 11, 30),
                true, true, false, false, false, false
        ));
        assertEquals("P102 PHONG DV T1126", rentSvc.vietQrTransferContent());
        assertTrue(rentSvc.vietQrTransferContent().length() <= 25);

        // 4. Multi-month rent crossing new year (3 months)
        var multi3 = transferContentService.generate(new InvoiceTransferContentService.Input(
                13L, "#013", host.getUserId(), property.getPropertyId(), "Nhà trọ An Khang",
                room.getRoomId(), "P.103", RoomBill.InvoiceType.RENT_AND_SERVICE,
                LocalDate.of(2026, 11, 1), LocalDate.of(2026, 11, 1), LocalDate.of(2027, 1, 31),
                true, true, false, false, false, false
        ));
        assertEquals("P103 PHONG 1126 0127", multi3.vietQrTransferContent());
        assertEquals("01/11/2026 - 31/01/2027", multi3.billingPeriodLabel());
        assertTrue(multi3.vietQrTransferContent().length() <= 25);

        // 5. Long room name with Vietnamese accents, special chars, emoji, newline
        var exotic = transferContentService.generate(new InvoiceTransferContentService.Input(
                14L, "#014", host.getUserId(), property.getPropertyId(), "Nhà trọ An Khang",
                room.getRoomId(), "Phòng ĐẶC BIỆT #102-VIP 🎉\nTầng 3", RoomBill.InvoiceType.UTILITIES,
                LocalDate.of(2026, 12, 1), null, null,
                false, false, true, true, false, false
        ));
        assertTrue(exotic.vietQrTransferContent().length() <= 25);
        assertTrue(exotic.vietQrTransferContent().matches("[A-Z0-9 ]+"));
        assertTrue(exotic.vietQrTransferContent().contains("T1226"), "Must preserve period T1226: " + exotic.vietQrTransferContent());

        // 6. Duplicate room name across properties -> adds property abbreviation
        var dupRoom = transferContentService.generate(new InvoiceTransferContentService.Input(
                15L, "#015", host.getUserId(), property.getPropertyId(), "Nhà trọ An Khang",
                room.getRoomId(), "P.101", RoomBill.InvoiceType.UTILITIES,
                LocalDate.of(2026, 11, 1), null, null,
                false, false, true, true, true, false
        ));
        assertTrue(dupRoom.vietQrTransferContent().length() <= 25);
        assertTrue(dupRoom.vietQrTransferContent().contains("AK"), "Expected property code AK: " + dupRoom.vietQrTransferContent());
        assertTrue(dupRoom.vietQrTransferContent().contains("P101"));
        assertTrue(dupRoom.vietQrTransferContent().contains("T1126"));

        // 7. Duplicate same type & period -> adds invoice disambiguation suffix
        var dupPeriod = transferContentService.generate(new InvoiceTransferContentService.Input(
                42L, "#042", host.getUserId(), property.getPropertyId(), "Nhà trọ An Khang",
                room.getRoomId(), "P.101", RoomBill.InvoiceType.UTILITIES,
                LocalDate.of(2026, 11, 1), null, null,
                false, false, true, true, false, true
        ));
        assertTrue(dupPeriod.vietQrTransferContent().length() <= 25);
        assertTrue(dupPeriod.vietQrTransferContent().contains("H42"), "Expected invoice suffix H42: " + dupPeriod.vietQrTransferContent());
        assertTrue(dupPeriod.vietQrTransferContent().contains("T1126"));
    }

    /* Thao tác chính đi qua «payloadGenerator.buildPayload», «BigDecimal.valueOf», «qrImageRenderer.renderPngBytes», «qrAssetService.uploadQrImage», «assertNotNull». H09564 · room_bills. T00865 đối chiếu qua assertNotNull, assertEquals, assertThrows. */
    @Test
    void uploadedVietQrRebuildsDynamicQrStrippingFixedAmountAndDetectsConflicts() {
        // Build an uploaded VietQR image that contains a FIXED amount (9,999,999) and old memo
        String fixedOriginalPayload = payloadGenerator.buildPayload("970436", "0123456789", BigDecimal.valueOf(9999999), "OLD FIXED MEMO");
        byte[] uploadedQrPng = qrImageRenderer.renderPngBytes(fixedOriginalPayload, 400);

        var uploadResult = qrAssetService.uploadQrImage(
                new MockMultipartFile("file", "landlord-qr.png", "image/png", uploadedQrPng));
        assertNotNull(uploadResult.qrRecipient());
        assertEquals("970436", uploadResult.qrRecipient().bankBin());
        assertEquals("0123456789", uploadResult.qrRecipient().accountNumber());

        // Conflict check: manual bank BIN (MB 970422) vs decoded QR BIN (VCB 970436) -> MUST REJECT!
        assertThrows(BadRequestException.class, () -> bankAccountService.createAccount(
                new BankAccountService.CreateRequest(
                        BankAccount.SetupMethod.UPLOADED_QR,
                        "970422", null, null, "0123456789", "NGUYEN VAN TEST",
                        "Conflict Bank", uploadResult.assetId(), true, List.of(property.getPropertyId())
                )
        ));

        // Conflict check: manual account number mismatch -> MUST REJECT!
        assertThrows(BadRequestException.class, () -> bankAccountService.createAccount(
                new BankAccountService.CreateRequest(
                        BankAccount.SetupMethod.UPLOADED_QR,
                        "970436", null, null, "9999888877", "NGUYEN VAN TEST",
                        "Conflict Account", uploadResult.assetId(), true, List.of(property.getPropertyId())
                )
        ));

        // Matching / auto-extracted upload saves cleanly (qrRecipient exposes extracted VietQR BIN & account)
        var createdAccount = bankAccountService.createAccount(
                new BankAccountService.CreateRequest(
                        BankAccount.SetupMethod.UPLOADED_QR,
                        null, null, null, null, "NGUYEN VAN TEST",
                        "Vietcombank QR", uploadResult.assetId(), true, List.of(property.getPropertyId())
                )
        );
        assertNotNull(createdAccount.qrRecipient());
        assertEquals("970436", createdAccount.qrRecipient().bankBin());
        assertEquals("0123456789", createdAccount.qrRecipient().accountNumber());

        // Create issued Utilities invoice (645,000 VND) and snapshot
        RoomBill bill = createIssuedBill(RoomBill.InvoiceType.UTILITIES, BigDecimal.valueOf(645000), BigDecimal.ZERO, null, null);
        var resolved = accountResolver.resolveForProperty(property.getPropertyId(), host.getUserId());
        var snap = snapshotService.createSnapshotIfAbsent(bill, resolved, bill.getPaymentCode());
        assertEquals("P101 DIEN NUOC T1126", snap.getTransferContent());

        // Dynamic QR MUST strip original 9,999,999 and encode 645000 + P101 DIEN NUOC T1126!
        var qrBin = invoicePaymentService.getInvoicePaymentQr(bill.getId(), 512);
        assertNotNull(qrBin.qrPayload());
        String decodedPngText = UploadedQrImage.readPayload(qrBin.pngBytes());
        var decoded = payloadValidator.parseAndValidate(decodedPngText);
        assertEquals("12", decoded.pointOfInitiation());
        assertEquals("970436", decoded.bankBin());
        assertEquals("0123456789", decoded.accountNumber());
        assertEquals("704", decoded.currencyCode());
        assertEquals(0, BigDecimal.valueOf(645000).compareTo(decoded.amount()));
        assertEquals("P101 DIEN NUOC T1126", decoded.transferContent());
        assertTrue(decoded.crcValid());

        // Partial payment (200,000 confirmed) -> QR regenerates with 445,000!
        bill.setPaidAmount(BigDecimal.valueOf(200000));
        bill = bills.saveAndFlush(bill);
        var qrAfterPartial = invoicePaymentService.getInvoicePaymentQr(bill.getId(), 320);
        var decodedPartial = payloadValidator.parseAndValidate(UploadedQrImage.readPayload(qrAfterPartial.pngBytes()));
        assertEquals(0, BigDecimal.valueOf(445000).compareTo(decodedPartial.amount()));
        assertEquals("P101 DIEN NUOC T1126", decodedPartial.transferContent());

        // Landlord changes default account to MB (970422) -> historical invoice STILL uses immutable VCB snapshot!
        bankAccountService.createAccount(
                new BankAccountService.CreateRequest(
                        BankAccount.SetupMethod.MANUAL_ACCOUNT,
                        "970422", null, null, "8888666644", "TRAN MOI",
                        "New MB", null, true, List.of(property.getPropertyId())
                )
        );
        var qrAfterAccountChange = invoicePaymentService.getInvoicePaymentQr(bill.getId(), 320);
        var decodedImmutable = payloadValidator.parseAndValidate(UploadedQrImage.readPayload(qrAfterAccountChange.pngBytes()));
        assertEquals("970436", decodedImmutable.bankBin());
        assertEquals("0123456789", decodedImmutable.accountNumber());
        assertEquals(0, BigDecimal.valueOf(445000).compareTo(decodedImmutable.amount()));

        // Full payment -> QR disabled (409 conflict)
        bill.setPaidAmount(BigDecimal.valueOf(645000));
        bill = bills.saveAndFlush(bill);
        final Long paidBillId = bill.getId();
        assertThrows(AppException.class, () -> invoicePaymentService.getInvoicePaymentQr(paidBillId, 320));
        var paidDetails = invoicePaymentService.getPaymentDetails(paidBillId);
        assertFalse(paidDetails.qrActive());
        assertNull(paidDetails.qrPayload());

        // Cancelled bill -> QR disabled
        RoomBill cancelled = createIssuedBill(RoomBill.InvoiceType.RENT_AND_SERVICE, BigDecimal.valueOf(2200000), BigDecimal.ZERO,
                LocalDate.of(2026, 11, 1), LocalDate.of(2026, 11, 30));
        cancelled.setCancelledAt(Instant.now());
        bills.saveAndFlush(cancelled);
        assertThrows(AppException.class, () -> invoicePaymentService.getInvoicePaymentQr(cancelled.getId(), 320));
    }

    /* Thao tác chính đi qua «qrImageRenderer.renderPngBytes», «qrAssetService.uploadQrImage», «assertNull», «uploaded.qrRecipient», «assertTrue». T00866 đối chiếu qua assertNull, assertTrue, assertFalse. */
    @Test
    void nonVietQrUploadedImageFallsBackToStaticWarningWithoutFabricatingBankData() {
        byte[] nonVietQrPng = qrImageRenderer.renderPngBytes("NESTHUB-TEST-QR-DO-NOT-TRANSFER-STATIC", 320);
        var uploaded = qrAssetService.uploadQrImage(
                new MockMultipartFile("file", "test-static.png", "image/png", nonVietQrPng));
        assertNull(uploaded.qrRecipient());
        assertTrue(uploaded.warningMessage().contains("không thể tự điền số tiền"));

        bankAccountService.createAccount(
                new BankAccountService.CreateRequest(
                        BankAccount.SetupMethod.UPLOADED_QR,
                        null, null, null, null, null,
                        "Static Test QR", uploaded.assetId(), true, List.of(property.getPropertyId())
                )
        );

        var preview = invoicePaymentService.previewDraftPayment(new InvoicePaymentService.DraftPaymentPreviewRequest(
                property.getPropertyId(), room.getRoomId(), "P.101", "UTILITIES", "2026-11",
                null, null, BigDecimal.valueOf(500000), false, false
        ));
        assertTrue(preview.bankConfigured());
        assertFalse(preview.dynamicQr());
        assertNull(preview.qrPayload());
        assertNotNull(preview.qrPngDataUrl());
        assertEquals("P101 DIEN NUOC T1126", preview.transferContent());
        assertTrue(preview.warningMessage().contains("không thể tự điền số tiền"));
    }

    /* Thao tác chính đi qua «Session.getInstance», «sent.add», «assertEquals», «emailService.effectiveFrom», «emailService.subjectFor». T00867 đối chiếu qua assertEquals, assertFalse, assertTrue. */
    @Test
    void redesignedEmailTemplatesSubjectsPlainTextAndInline512pxQrRoundTrip() throws Exception {
        List<MimeMessage> sent = new ArrayList<>();
        JavaMailSender fakeSender = new JavaMailSenderImpl() {
            /*
             * Thao tác chính đi qua «Session.getInstance».
             * Trả về «MimeMessage».
             */
            @Override
            public MimeMessage createMimeMessage() {
                return new MimeMessage(Session.getInstance(new Properties()));
            }
            /*
             * Thao tác chính đi qua «sent.add».
             * Đầu vào gồm «mimeMessage» (MimeMessage).
             */
            @Override
            public void send(MimeMessage mimeMessage) {
                sent.add(mimeMessage);
            }
        };
        ObjectProvider<JavaMailSender> provider = new ObjectProvider<>() {
            /*
             * Đọc hoặc tra cứu «getObject» trong phạm vi mã QR · email.
             * Đầu vào gồm «args» (Object[]).
             * Trả về «JavaMailSender» với các giá trị trực tiếp như «fakeSender».
             */
            @Override public JavaMailSender getObject(Object... args) { return fakeSender; }
            /*
             * Đọc hoặc tra cứu «getIfAvailable» trong phạm vi mã QR · email.
             * Trả về «JavaMailSender» với các giá trị trực tiếp như «fakeSender».
             */
            @Override public JavaMailSender getIfAvailable() { return fakeSender; }
            /*
             * Đọc hoặc tra cứu «getIfUnique» trong phạm vi mã QR · email.
             * Trả về «JavaMailSender» với các giá trị trực tiếp như «fakeSender».
             */
            @Override public JavaMailSender getIfUnique() { return fakeSender; }
            /*
             * Đọc hoặc tra cứu «getObject» trong phạm vi mã QR · email.
             * Trả về «JavaMailSender» với các giá trị trực tiếp như «fakeSender».
             */
            @Override public JavaMailSender getObject() { return fakeSender; }
        };

        var emailService = new BillingEmailService(
                provider, "hoadon@nesthub.local", "dangky@nesthub.local", "smtp@nesthub.local",
                "http://127.0.0.1:5173", true,
                "duyning28012004@gmail.com,ninhddhe186113@fpt.edu.vn", true);
        assertEquals("hoadon@nesthub.local", emailService.effectiveFrom());

        // 1. Verify exact subjects without technical billCode (#021)
        assertEquals("[TEST] [NestHub] Hóa đơn điện nước phòng P.101 - Tháng 11/2026",
                emailService.subjectFor("P.101", "11/2026", null, null, "#019", RoomBill.InvoiceType.UTILITIES, false));
        assertEquals("[TEST] [NestHub] Hóa đơn tiền phòng và dịch vụ - P.102 - Tháng 11/2026",
                emailService.subjectFor("P.102", "11/2026", LocalDate.of(2026, 11, 1), LocalDate.of(2026, 11, 30), "#020", RoomBill.InvoiceType.RENT_AND_SERVICE, false));
        assertEquals("[TEST] [NestHub] Hóa đơn tiền phòng và dịch vụ - P.103 - 01/11/2026 - 31/01/2027",
                emailService.subjectFor("P.103", "11/2026", LocalDate.of(2026, 11, 1), LocalDate.of(2027, 1, 31), "#021", RoomBill.InvoiceType.RENT_AND_SERVICE, false));
        assertEquals("[TEST] [NestHub] Nhắc thanh toán hóa đơn - P.103 - 01/11/2026 - 31/01/2027",
                emailService.subjectFor("P.103", "11/2026", LocalDate.of(2026, 11, 1), LocalDate.of(2027, 1, 31), "#021", RoomBill.InvoiceType.RENT_AND_SERVICE, true));

        // 2. Allowlist blocks external email
        String dynPayload = payloadGenerator.buildPayload("970436", "0123456789", BigDecimal.valueOf(645000), "P101 DIEN NUOC T1126");
        byte[] qr512 = qrImageRenderer.renderPngBytes(dynPayload, 512);
        var testFixtureQrView = new PropertyBillingConfigService.PaymentQrView(
                true, false, null, dynPayload, "VCB", "Vietcombank", "0123456789", "CHU TRO TEST",
                "645000", "P101 DIEN NUOC T1126",
                PropertyBillingConfig.ReconciliationMode.MANUAL,
                PropertyBillingConfig.ReconciliationStatus.DISCONNECTED
        );

        var blockedRes = emailService.sendInvoiceEmail(new BillingEmailService.InvoiceEmailPayload(
                "stranger@outside.com", "Khách Ngoài", "Nhà trọ An Khang", "P.101", "#099", "11/2026",
                RoomBill.InvoiceType.UTILITIES, Instant.now(), LocalDate.of(2026, 11, 25), false, false,
                null, null, BigDecimal.ZERO, true, BigDecimal.valueOf(525000), true, BigDecimal.valueOf(120000),
                null, List.of(), BigDecimal.valueOf(645000), BigDecimal.ZERO, BigDecimal.valueOf(645000),
                99L, testFixtureQrView, qr512, "image/png"
        ));
        assertFalse(blockedRes.success());
        assertEquals(0, sent.size());

        // 3. The sent message includes a related HTML body and a downloadable QR.
        var okRes = emailService.sendInvoiceEmail(new BillingEmailService.InvoiceEmailPayload(
                "duyning28012004@gmail.com", "Đào Duy Ninh", "Nhà trọ An Khang", "P.101", "#099", "11/2026",
                RoomBill.InvoiceType.UTILITIES, Instant.now(), LocalDate.of(2026, 11, 25), false, false,
                null, null, BigDecimal.ZERO, true, BigDecimal.valueOf(525000), true, BigDecimal.valueOf(120000),
                null, List.of(), BigDecimal.valueOf(645000), BigDecimal.ZERO, BigDecimal.valueOf(645000),
                99L, testFixtureQrView, qr512, "image/png"
        ));
        assertTrue(okRes.success());
        assertEquals(1, sent.size());

        MimeMessage msg = readWireMessage(sent.get(0));
        assertEquals("[TEST] [NestHub] Hóa đơn điện nước phòng P.101 - Tháng 11/2026", msg.getSubject());
        assertTrue(msg.isMimeType("multipart/mixed"));
        Multipart mixed = (Multipart) msg.getContent();
        assertEquals(2, mixed.getCount());
        assertTrue(mixed.getBodyPart(0).isMimeType("multipart/alternative"));
        Multipart alternatives = (Multipart) mixed.getBodyPart(0).getContent();
        assertEquals(2, alternatives.getCount());
        assertTrue(alternatives.getBodyPart(0).isMimeType("text/plain"));
        BodyPart relatedBody = alternatives.getBodyPart(1);
        assertTrue(relatedBody.isMimeType("multipart/related"));
        ContentType relatedType = new ContentType(relatedBody.getContentType());
        assertEquals("text/html", relatedType.getParameter("type"));
        Multipart related = (Multipart) relatedBody.getContent();
        BodyPart htmlRoot = related.getBodyPart(0);
        assertTrue(htmlRoot.isMimeType("text/html"));
        assertEquals(relatedType.getParameter("start"), htmlRoot.getHeader("Content-ID")[0]);

        BodyPart attachment = mixed.getBodyPart(1);
        assertTrue(Part.ATTACHMENT.equalsIgnoreCase(attachment.getDisposition()));
        assertTrue(attachment.isMimeType("image/png"));
        assertEquals("vietqr-thanh-toan.png", attachment.getFileName());
        try (var image = attachment.getInputStream()) {
            assertArrayEquals(qr512, image.readAllBytes(), "Downloadable QR must contain the same current invoice QR");
        }

        // Extract text/plain, text/html, and inline CID images mapped by Content-ID
        List<String> texts = new ArrayList<>();
        List<String> htmls = new ArrayList<>();
        Map<String, byte[]> inlineByCid = new LinkedHashMap<>();
        Map<String, String> dispositionByCid = new LinkedHashMap<>();
        collectPartsByCid(msg.getContent(), texts, htmls, inlineByCid, dispositionByCid);

        String qrCid = contentId(inlineByCid, "payment-qr.");
        String logoCid = contentId(inlineByCid, "nesthub-logo.");
        assertFalse(texts.isEmpty(), "Must include plain-text fallback");
        assertFalse(htmls.isEmpty(), "Must include HTML email body");
        assertTrue(inlineByCid.containsKey(qrCid), "Must include inline CID <" + qrCid + ">");
        assertTrue(inlineByCid.containsKey(logoCid), "Must include inline CID <" + logoCid + ">");
        assertTrue(dispositionByCid.get(qrCid).toLowerCase(Locale.ROOT).contains("inline"));
        assertTrue(dispositionByCid.get(qrCid).contains("vietqr-thanh-toan.png"));

        String plain = texts.get(0);
        String html = htmls.get(0);
        assertTrue(plain.contains("P101 DIEN NUOC T1126"));
        assertTrue(plain.contains("645.000"));
        assertFalse(plain.contains("#099"), "Plain text must not contain #099");
        assertFalse(plain.contains("Mã hóa đơn"), "Plain text must not contain Mã hóa đơn");
        assertTrue(html.contains(BillingEmailService.TEST_WARNING_TEXT), "Simulated test account must retain warning banner");
        assertTrue(html.contains("cid:" + qrCid));
        assertTrue(html.contains("cid:" + logoCid));
        assertFalse(html.contains("#099"), "HTML must not contain #099");
        assertFalse(html.contains("Mã hóa đơn"), "HTML must not contain Mã hóa đơn row");
        assertFalse(html.contains("src=\"http://localhost"), "Img src must never reference localhost");
        assertTrue(html.contains("P101 DIEN NUOC T1126"));
        assertTrue(html.contains("Tiền điện"));
        assertTrue(html.contains("Tiền nước"));
        assertFalse(html.contains("Dịch vụ theo hợp đồng"), "Utilities email must not include contract services");

        // Independently decode the inline email QR PNG attachment -> must match 645000 + P101 DIEN NUOC T1126!
        assertTrue(BillingEmailService.isValidImageBytes(inlineByCid.get(qrCid), "image/png"));
        assertTrue(BillingEmailService.isValidImageBytes(inlineByCid.get(logoCid), "image/png"));
        String decodedEmailQr = UploadedQrImage.readPayload(inlineByCid.get(qrCid));
        var validated = payloadValidator.parseAndValidate(decodedEmailQr);
        assertEquals("970436", validated.bankBin());
        assertEquals("0123456789", validated.accountNumber());
        assertEquals(0, BigDecimal.valueOf(645000).compareTo(validated.amount()));
        assertEquals("P101 DIEN NUOC T1126", validated.transferContent());
        assertTrue(validated.crcValid());
    }

    /* Thao tác chính đi qua «Session.getInstance», «sent.add», «payloadGenerator.buildPayload», «BigDecimal.valueOf», «qrImageRenderer.renderPngBytes». T00868 đối chiếu qua assertTrue, assertEquals, assertFalse. */
    @Test
    void officialInvoiceEmailHidesTestBannerHandlesPartialPaidAllTypesAndRejectsCorruptQr() throws Exception {
        List<MimeMessage> sent = new ArrayList<>();
        JavaMailSender fakeSender = new JavaMailSenderImpl() {
            /*
             * Thao tác chính đi qua «Session.getInstance».
             * Trả về «MimeMessage».
             */
            @Override
            public MimeMessage createMimeMessage() {
                return new MimeMessage(Session.getInstance(new Properties()));
            }
            /*
             * Thao tác chính đi qua «sent.add».
             * Đầu vào gồm «mimeMessage» (MimeMessage).
             */
            @Override
            public void send(MimeMessage mimeMessage) {
                sent.add(mimeMessage);
            }
        };
        ObjectProvider<JavaMailSender> provider = new ObjectProvider<>() {
            /*
             * Đọc hoặc tra cứu «getObject» trong phạm vi mã QR · email.
             * Đầu vào gồm «args» (Object[]).
             * Trả về «JavaMailSender» với các giá trị trực tiếp như «fakeSender».
             */
            @Override public JavaMailSender getObject(Object... args) { return fakeSender; }
            /*
             * Đọc hoặc tra cứu «getIfAvailable» trong phạm vi mã QR · email.
             * Trả về «JavaMailSender» với các giá trị trực tiếp như «fakeSender».
             */
            @Override public JavaMailSender getIfAvailable() { return fakeSender; }
            /*
             * Đọc hoặc tra cứu «getIfUnique» trong phạm vi mã QR · email.
             * Trả về «JavaMailSender» với các giá trị trực tiếp như «fakeSender».
             */
            @Override public JavaMailSender getIfUnique() { return fakeSender; }
            /*
             * Đọc hoặc tra cứu «getObject» trong phạm vi mã QR · email.
             * Trả về «JavaMailSender» với các giá trị trực tiếp như «fakeSender».
             */
            @Override public JavaMailSender getObject() { return fakeSender; }
        };

        // Even with testMode=true in dev config, an official invoice with a real receiving bank account
        // MUST NOT show "ĐÂY LÀ HÓA ĐƠN KIỂM THỬ" or "[TEST]"!
        var emailService = new BillingEmailService(
                provider, "hoadon@nesthub.vn", "dangky@nesthub.vn", "smtp@nesthub.vn",
                "http://localhost:5173", true,
                "duyning28012004@gmail.com,ninhddhe186113@fpt.edu.vn", true);

        // 1. Official UTILITIES invoice: 357,000 elec + 30,000 water = 387,000 VND, real MB bank account
        String payload387 = payloadGenerator.buildPayload("970422", "0988777666", BigDecimal.valueOf(387000), "P102 DIEN NUOC T1126");
        byte[] qr387 = qrImageRenderer.renderPngBytes(payload387, 512);
        var realQr387 = new PropertyBillingConfigService.PaymentQrView(
                true, false, null, payload387, "MB", "MBBank", "0988777666", "NGUYEN VAN MINH",
                "387000", "P102 DIEN NUOC T1126",
                PropertyBillingConfig.ReconciliationMode.MANUAL,
                PropertyBillingConfig.ReconciliationStatus.DISCONNECTED
        );
        var utilSnap = new RoomBillingService.UtilitySnapshot(
                true, BigDecimal.valueOf(100), BigDecimal.valueOf(202), BigDecimal.valueOf(102), BigDecimal.valueOf(3500), "357000", LocalDate.of(2026, 11, 28),
                true, "PER_PERSON", null, null, null, BigDecimal.valueOf(30000), 1, "30000", LocalDate.of(2026, 11, 28)
        );
        var r1 = emailService.sendInvoiceEmail(new BillingEmailService.InvoiceEmailPayload(
                "duyning28012004@gmail.com", "Đào Duy Ninh", "Nhà trọ An Khang", "P.102", "#043", "11/2026",
                RoomBill.InvoiceType.UTILITIES, Instant.now(), LocalDate.of(2026, 12, 5), false, false,
                null, null, BigDecimal.ZERO, true, BigDecimal.valueOf(357000), true, BigDecimal.valueOf(30000),
                utilSnap, List.of(), BigDecimal.valueOf(387000), BigDecimal.ZERO, BigDecimal.valueOf(387000),
                43L, realQr387, qr387, "image/png"
        ));
        assertTrue(r1.success());

        MimeMessage m1 = readWireMessage(sent.get(0));
        assertEquals("[NestHub] Hóa đơn điện nước phòng P.102 - Tháng 11/2026", m1.getSubject());
        List<String> t1 = new ArrayList<>(), h1 = new ArrayList<>();
        Map<String, byte[]> c1 = new LinkedHashMap<>();
        Map<String, String> d1 = new LinkedHashMap<>();
        collectPartsByCid(m1.getContent(), t1, h1, c1, d1);
        assertFalse(h1.get(0).contains(BillingEmailService.TEST_WARNING_TEXT), "Official invoice must NOT display test warning banner");
        assertFalse(h1.get(0).contains("#043"), "Official invoice must NOT display #043");
        assertFalse(h1.get(0).contains("Mã hóa đơn"), "Official invoice must NOT display Mã hóa đơn");
        assertTrue(h1.get(0).contains("Thanh toán bằng VietQR"));
        assertTrue(h1.get(0).contains("100 → 202 kWh"));
        String firstQrCid = contentId(c1, "payment-qr.");
        assertTrue(h1.get(0).contains("cid:" + firstQrCid));
        var dec387 = payloadValidator.parseAndValidate(UploadedQrImage.readPayload(c1.get(firstQrCid)));
        assertEquals("970422", dec387.bankBin());
        assertEquals("0988777666", dec387.accountNumber());
        assertEquals("704", dec387.currencyCode());
        assertEquals(0, BigDecimal.valueOf(387000).compareTo(dec387.amount()));
        assertEquals("P102 DIEN NUOC T1126", dec387.transferContent());
        assertTrue(dec387.crcValid());

        // 2. Partial payment (100,000 confirmed) + resend -> QR amount MUST be 287,000!
        String payload287 = payloadGenerator.buildPayload("970422", "0988777666", BigDecimal.valueOf(287000), "P102 DIEN NUOC T1126");
        byte[] qr287 = qrImageRenderer.renderPngBytes(payload287, 512);
        var realQr287 = new PropertyBillingConfigService.PaymentQrView(
                true, false, null, payload287, "MB", "MBBank", "0988777666", "NGUYEN VAN MINH",
                "287000", "P102 DIEN NUOC T1126",
                PropertyBillingConfig.ReconciliationMode.MANUAL,
                PropertyBillingConfig.ReconciliationStatus.DISCONNECTED
        );
        var r2 = emailService.sendInvoiceEmail(new BillingEmailService.InvoiceEmailPayload(
                "duyning28012004@gmail.com", "Đào Duy Ninh", "Nhà trọ An Khang", "P.102", "#043", "11/2026",
                RoomBill.InvoiceType.UTILITIES, Instant.now(), LocalDate.of(2026, 12, 5), false, true,
                null, null, BigDecimal.ZERO, true, BigDecimal.valueOf(357000), true, BigDecimal.valueOf(30000),
                utilSnap, List.of(), BigDecimal.valueOf(387000), BigDecimal.valueOf(100000), BigDecimal.valueOf(287000),
                43L, realQr287, qr287, "image/png"
        ));
        assertTrue(r2.success());
        MimeMessage m2 = readWireMessage(sent.get(1));
        assertEquals("[NestHub] Nhắc thanh toán hóa đơn - P.102 - Tháng 11/2026", m2.getSubject());
        List<String> t2 = new ArrayList<>(), h2 = new ArrayList<>();
        Map<String, byte[]> c2 = new LinkedHashMap<>();
        Map<String, String> d2 = new LinkedHashMap<>();
        collectPartsByCid(m2.getContent(), t2, h2, c2, d2);
        String reminderQrCid = contentId(c2, "payment-qr.");
        assertNotEquals(firstQrCid, reminderQrCid, "Resends must reference a new image, even in the same email thread");
        assertNotEquals(contentId(c1, "nesthub-logo."), contentId(c2, "nesthub-logo."));
        assertTrue(h2.get(0).contains("cid:" + reminderQrCid));
        var dec287 = payloadValidator.parseAndValidate(UploadedQrImage.readPayload(c2.get(reminderQrCid)));
        assertEquals(0, BigDecimal.valueOf(287000).compareTo(dec287.amount()));

        // 3. Full payment (outstanding == 0) -> NO QR inline part & displays "Đã thanh toán"!
        var r3 = emailService.sendInvoiceEmail(new BillingEmailService.InvoiceEmailPayload(
                "duyning28012004@gmail.com", "Đào Duy Ninh", "Nhà trọ An Khang", "P.102", "#043", "11/2026",
                RoomBill.InvoiceType.UTILITIES, Instant.now(), LocalDate.of(2026, 12, 5), false, false,
                null, null, BigDecimal.ZERO, true, BigDecimal.valueOf(357000), true, BigDecimal.valueOf(30000),
                utilSnap, List.of(), BigDecimal.valueOf(387000), BigDecimal.valueOf(387000), BigDecimal.ZERO,
                43L, realQr287, null, null
        ));
        assertTrue(r3.success());
        MimeMessage m3 = sent.get(2);
        m3.saveChanges();
        List<String> t3 = new ArrayList<>(), h3 = new ArrayList<>();
        Map<String, byte[]> c3 = new LinkedHashMap<>();
        Map<String, String> d3 = new LinkedHashMap<>();
        collectPartsByCid(m3.getContent(), t3, h3, c3, d3);
        assertTrue(m3.isMimeType("multipart/alternative"), "Paid invoice has no downloadable QR");
        assertFalse(c3.keySet().stream().anyMatch(cid -> cid.startsWith("payment-qr.")));
        assertTrue(h3.get(0).contains("Đã thanh toán"));

        // 4. Multi-month RENT_AND_SERVICE with itemized contract services (unit price + quantity)
        String payloadMulti = payloadGenerator.buildPayload("970422", "0988777666", BigDecimal.valueOf(7050000), "P102 PHONG 1126 0127");
        byte[] qrMulti = qrImageRenderer.renderPngBytes(payloadMulti, 512);
        var realQrMulti = new PropertyBillingConfigService.PaymentQrView(
                true, false, null, payloadMulti, "MB", "MBBank", "0988777666", "NGUYEN VAN MINH",
                "7050000", "P102 PHONG 1126 0127",
                PropertyBillingConfig.ReconciliationMode.MANUAL,
                PropertyBillingConfig.ReconciliationStatus.DISCONNECTED
        );
        var svcItems = List.of(
                new BillingEmailService.ServiceLineItem("Internet cáp quang", "FIXED", 3,
                        LocalDate.of(2026, 11, 1), LocalDate.of(2027, 1, 31),
                        BigDecimal.valueOf(3), BigDecimal.valueOf(100000), BigDecimal.valueOf(300000)),
                new BillingEmailService.ServiceLineItem("Vệ sinh chung", "FIXED", 3,
                        LocalDate.of(2026, 11, 1), LocalDate.of(2027, 1, 31),
                        BigDecimal.valueOf(3), BigDecimal.valueOf(50000), BigDecimal.valueOf(150000))
        );
        var r4 = emailService.sendInvoiceEmail(new BillingEmailService.InvoiceEmailPayload(
                "duyning28012004@gmail.com", "Đào Duy Ninh", "Nhà trọ An Khang", "P.102", "#055", "11/2026",
                RoomBill.InvoiceType.RENT_AND_SERVICE, Instant.now(), LocalDate.of(2026, 11, 5), false, false,
                LocalDate.of(2026, 11, 1), LocalDate.of(2027, 1, 31), BigDecimal.valueOf(6600000),
                false, BigDecimal.ZERO, false, BigDecimal.ZERO, null, List.of(),
                BigDecimal.valueOf(7050000), BigDecimal.ZERO, BigDecimal.valueOf(7050000),
                55L, realQrMulti, qrMulti, "image/png", svcItems, 3
        ));
        assertTrue(r4.success());
        MimeMessage m4 = sent.get(3);
        m4.saveChanges();
        List<String> t4 = new ArrayList<>(), h4 = new ArrayList<>();
        Map<String, byte[]> c4 = new LinkedHashMap<>();
        Map<String, String> d4 = new LinkedHashMap<>();
        collectPartsByCid(m4.getContent(), t4, h4, c4, d4);
        assertTrue(h4.get(0).contains("Chu kỳ 3 tháng/lần"));
        assertTrue(h4.get(0).contains("Internet cáp quang"));
        assertFalse(h4.get(0).contains("Tiền điện"), "Rent email must not show electricity");
        assertFalse(h4.get(0).contains("#055"), "Rent email must not show #055");
        var decMulti = payloadValidator.parseAndValidate(UploadedQrImage.readPayload(c4.get(contentId(c4, "payment-qr."))));
        assertEquals(0, BigDecimal.valueOf(7050000).compareTo(decMulti.amount()));
        assertEquals("P102 PHONG 1126 0127", decMulti.transferContent());

        // 5. Corrupt QR PNG bytes MUST fail safely without sending broken email!
        var rCorrupt = emailService.sendInvoiceEmail(new BillingEmailService.InvoiceEmailPayload(
                "duyning28012004@gmail.com", "Đào Duy Ninh", "Nhà trọ An Khang", "P.102", "#043", "11/2026",
                RoomBill.InvoiceType.UTILITIES, Instant.now(), LocalDate.of(2026, 12, 5), false, false,
                null, null, BigDecimal.ZERO, true, BigDecimal.valueOf(357000), true, BigDecimal.valueOf(30000),
                utilSnap, List.of(), BigDecimal.valueOf(387000), BigDecimal.ZERO, BigDecimal.valueOf(387000),
                43L, realQr387, "NOT-A-VALID-PNG".getBytes(), "image/png"
        ));
        assertFalse(rCorrupt.success());
        assertEquals(4, sent.size(), "Corrupt QR must not send broken email");
    }

    /*
     * Thao tác chính đi qua «b.setOwnerId», «host.getUserId», «b.setPropertyId», «property.getPropertyId», «b.setRoomId».
     * Đầu vào gồm «type» · loại (RoomBill.InvoiceType), «total» (BigDecimal), «paid» (BigDecimal), «rentFrom» (LocalDate), «rentThrough» (LocalDate).
     * Trả về «RoomBill».
     * Điểm gọi trong mã gồm «DynamicVietQrAndEmailRedesignTests.uploadedVietQrRebuildsDynamicQrStrippingFixedAmountAndDetectsConflicts».
     * H09580 · room_bills.
     */
    private RoomBill createIssuedBill(RoomBill.InvoiceType type, BigDecimal total, BigDecimal paid,
                                      LocalDate rentFrom, LocalDate rentThrough) {
        RoomBill b = new RoomBill();
        b.setOwnerId(host.getUserId());
        b.setPropertyId(property.getPropertyId());
        b.setRoomId(room.getRoomId());
        b.setTenancyId(1000L + new Random().nextInt(90000));
        b.setRoomNumber(room.getRoomNumber());
        b.setTenantName("Đào Duy Ninh");
        b.setBillingMonth(LocalDate.of(2026, 11, 1));
        b.setKind(type == RoomBill.InvoiceType.UTILITIES ? RoomBill.Kind.UTILITIES : RoomBill.Kind.MAIN);
        b.setInvoiceType(type);
        b.setDueDate(LocalDate.of(2026, 11, 25));
        b.setRentFrom(rentFrom);
        b.setRentThrough(rentThrough);
        b.setRentAmount(type == RoomBill.InvoiceType.UTILITIES ? BigDecimal.ZERO : total);
        b.setIncludesElectricity(type == RoomBill.InvoiceType.UTILITIES);
        b.setIncludesWater(type == RoomBill.InvoiceType.UTILITIES);
        b.setElectricityAmount(type == RoomBill.InvoiceType.UTILITIES ? total : BigDecimal.ZERO);
        b.setWaterAmount(BigDecimal.ZERO);
        b.setChargesJson("[]");
        b.setTotalAmount(total);
        b.setPaidAmount(paid);
        b.setIssuedAt(Instant.now());
        b.setPaymentCode("NH" + UUID.randomUUID().toString().replace("-", "").substring(0, 6).toUpperCase(Locale.ROOT));
        b.setRevision(1L);
        return bills.saveAndFlush(b);
    }

    /*
     * Thao tác chính đi qua «sent.writeTo», «Session.getInstance», «bytes.toByteArray».
     * Đầu vào gồm «sent» (MimeMessage).
     * Trả về «MimeMessage».
     * Điểm gọi trong mã gồm «DynamicVietQrAndEmailRedesignTests.redesignedEmailTemplatesSubjectsPlainTextAndInline512pxQrRoundTrip», «DynamicVietQrAndEmailRedesignTests.officialInvoiceEmailHidesTestBannerHandlesPartialPaidAllTypesAndRejectsCorruptQr».
     */
    private static MimeMessage readWireMessage(MimeMessage sent) throws Exception {
        var bytes = new ByteArrayOutputStream();
        sent.writeTo(bytes);
        return new MimeMessage(Session.getInstance(new Properties()), new ByteArrayInputStream(bytes.toByteArray()));
    }

    /*
     * Thao tác chính đi qua «images.keySet», «cid.startsWith».
     * Đầu vào gồm «images» (Map<String, byte[]>), «prefix» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «DynamicVietQrAndEmailRedesignTests.redesignedEmailTemplatesSubjectsPlainTextAndInline512pxQrRoundTrip», «DynamicVietQrAndEmailRedesignTests.officialInvoiceEmailHidesTestBannerHandlesPartialPaidAllTypesAndRejectsCorruptQr».
     */
    private static String contentId(Map<String, byte[]> images, String prefix) {
        return images.keySet().stream().filter(cid -> cid.startsWith(prefix)).findFirst().orElseThrow();
    }

    /*
     * Thao tác chính đi qua «mp.getCount», «mp.getBodyPart», «part.getContent», «part.getContentType», «collectPartsByCid».
     * Đầu vào gồm «content» (Object), «texts» (List<String>), «htmls» (List<String>), «inlineByCid» (Map<String, byte[]>), «dispositionByCid» (Map<String, String>).
     * Điểm dừng trong thân hàm gồm «(cids == null || cids.length == 0) → bỏ qua lượt này».
     * Điểm gọi trong mã gồm «DynamicVietQrAndEmailRedesignTests.redesignedEmailTemplatesSubjectsPlainTextAndInline512pxQrRoundTrip», «DynamicVietQrAndEmailRedesignTests.officialInvoiceEmailHidesTestBannerHandlesPartialPaidAllTypesAndRejectsCorruptQr», «DynamicVietQrAndEmailRedesignTests.collectPartsByCid».
     */
    private static void collectPartsByCid(Object content, List<String> texts, List<String> htmls,
                                          Map<String, byte[]> inlineByCid, Map<String, String> dispositionByCid) throws Exception {
        if (content instanceof Multipart mp) {
            for (int i = 0; i < mp.getCount(); i++) {
                BodyPart part = mp.getBodyPart(i);
                Object partContent = part.getContent();
                String ct = part.getContentType().toLowerCase(Locale.ROOT);
                if (partContent instanceof Multipart) {
                    collectPartsByCid(partContent, texts, htmls, inlineByCid, dispositionByCid);
                } else if (ct.startsWith("text/plain")) {
                    texts.add(String.valueOf(partContent));
                } else if (ct.startsWith("text/html")) {
                    htmls.add(String.valueOf(partContent));
                } else if (ct.startsWith("image/")) {
                    String[] cids = part.getHeader("Content-ID");
                    if (cids == null || cids.length == 0) continue;
                    String cid = cids[0].replace("<", "").replace(">", "").trim();
                    String[] disps = part.getHeader("Content-Disposition");
                    String disp = (disps != null && disps.length > 0) ? disps[0] : "";
                    try (InputStream is = part.getInputStream()) {
                        inlineByCid.put(cid, is.readAllBytes());
                        dispositionByCid.put(cid, disp);
                    }
                }
            }
        }
    }
}
