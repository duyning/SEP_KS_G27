package org.hlrcs;

import jakarta.mail.BodyPart;
import jakarta.mail.Multipart;
import jakarta.mail.Session;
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

import java.io.InputStream;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;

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

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    private void authenticate(User user) {
        var auth = new UsernamePasswordAuthenticationToken(user.getEmail(), null, List.of());
        SecurityContextHolder.getContext().setAuthentication(auth);
    }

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

    @Test
    void redesignedEmailTemplatesSubjectsPlainTextAndInline512pxQrRoundTrip() throws Exception {
        List<MimeMessage> sent = new ArrayList<>();
        JavaMailSender fakeSender = new JavaMailSenderImpl() {
            @Override
            public MimeMessage createMimeMessage() {
                return new MimeMessage(Session.getInstance(new Properties()));
            }
            @Override
            public void send(MimeMessage mimeMessage) {
                sent.add(mimeMessage);
            }
        };
        ObjectProvider<JavaMailSender> provider = new ObjectProvider<>() {
            @Override public JavaMailSender getObject(Object... args) { return fakeSender; }
            @Override public JavaMailSender getIfAvailable() { return fakeSender; }
            @Override public JavaMailSender getIfUnique() { return fakeSender; }
            @Override public JavaMailSender getObject() { return fakeSender; }
        };

        var emailService = new BillingEmailService(
                provider, "hoadon@nesthub.local", "dangky@nesthub.local", "smtp@nesthub.local",
                "http://127.0.0.1:5173", true,
                "duyning28012004@gmail.com,ninhddhe186113@fpt.edu.vn", true);
        assertEquals("hoadon@nesthub.local", emailService.effectiveFrom());

        // 1. Verify exact subjects with [TEST] prefix
        assertEquals("[TEST] [NestHub] Hóa đơn điện nước phòng P.101 - Tháng 11/2026",
                emailService.subjectFor("P.101", "11/2026", null, null, "#019", RoomBill.InvoiceType.UTILITIES, false));
        assertEquals("[TEST] [NestHub] Hóa đơn tiền phòng và dịch vụ - P.102 - Tháng 11/2026",
                emailService.subjectFor("P.102", "11/2026", LocalDate.of(2026, 11, 1), LocalDate.of(2026, 11, 30), "#020", RoomBill.InvoiceType.RENT_AND_SERVICE, false));
        assertEquals("[TEST] [NestHub] Hóa đơn tiền phòng và dịch vụ - P.103 - 01/11/2026 - 31/01/2027",
                emailService.subjectFor("P.103", "11/2026", LocalDate.of(2026, 11, 1), LocalDate.of(2027, 1, 31), "#021", RoomBill.InvoiceType.RENT_AND_SERVICE, false));
        assertEquals("[TEST] [NestHub] Nhắc thanh toán hóa đơn #021 - P.103",
                emailService.subjectFor("P.103", "11/2026", LocalDate.of(2026, 11, 1), LocalDate.of(2027, 1, 31), "#021", RoomBill.InvoiceType.RENT_AND_SERVICE, true));

        // 2. Allowlist blocks external email
        String dynPayload = payloadGenerator.buildPayload("970436", "0123456789", BigDecimal.valueOf(645000), "P101 DIEN NUOC T1126");
        byte[] qr512 = qrImageRenderer.renderPngBytes(dynPayload, 512);
        var qrView = new PropertyBillingConfigService.PaymentQrView(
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
                99L, qrView, qr512, "image/png"
        ));
        assertFalse(blockedRes.success());
        assertEquals(0, sent.size());

        // 3. Allowed email sends multipart (plain text + HTML + inline 512px CID QR that decodes back to exact dynamic VietQR!)
        var okRes = emailService.sendInvoiceEmail(new BillingEmailService.InvoiceEmailPayload(
                "duyning28012004@gmail.com", "Đào Duy Ninh", "Nhà trọ An Khang", "P.101", "#099", "11/2026",
                RoomBill.InvoiceType.UTILITIES, Instant.now(), LocalDate.of(2026, 11, 25), false, false,
                null, null, BigDecimal.ZERO, true, BigDecimal.valueOf(525000), true, BigDecimal.valueOf(120000),
                null, List.of(), BigDecimal.valueOf(645000), BigDecimal.ZERO, BigDecimal.valueOf(645000),
                99L, qrView, qr512, "image/png"
        ));
        assertTrue(okRes.success());
        assertEquals(1, sent.size());

        MimeMessage msg = sent.get(0);
        msg.saveChanges();
        assertEquals("[TEST] [NestHub] Hóa đơn điện nước phòng P.101 - Tháng 11/2026", msg.getSubject());

        // Extract text/plain, text/html, and inline CID QR PNG bytes recursively
        List<String> texts = new ArrayList<>();
        List<String> htmls = new ArrayList<>();
        List<byte[]> inlinePngs = new ArrayList<>();
        collectParts(msg.getContent(), texts, htmls, inlinePngs);

        assertFalse(texts.isEmpty(), "Must include plain-text fallback");
        assertFalse(htmls.isEmpty(), "Must include HTML email body");
        assertFalse(inlinePngs.isEmpty(), "Must include inline CID QR PNG");

        String plain = texts.get(0);
        String html = htmls.get(0);
        assertTrue(plain.contains("P101 DIEN NUOC T1126"));
        assertTrue(plain.contains("645.000"));
        assertTrue(html.contains(BillingEmailService.TEST_WARNING_TEXT));
        assertTrue(html.contains("cid:payment-qr"));
        assertTrue(html.contains("P101 DIEN NUOC T1126"));
        assertTrue(html.contains("Tiền điện"));
        assertTrue(html.contains("Tiền nước"));
        assertFalse(html.contains("Dịch vụ theo hợp đồng"), "Utilities email must not include contract services");

        // Independently decode the inline email QR PNG attachment -> must match 645000 + P101 DIEN NUOC T1126!
        String decodedEmailQr = UploadedQrImage.readPayload(inlinePngs.get(0));
        var validated = payloadValidator.parseAndValidate(decodedEmailQr);
        assertEquals("970436", validated.bankBin());
        assertEquals("0123456789", validated.accountNumber());
        assertEquals(0, BigDecimal.valueOf(645000).compareTo(validated.amount()));
        assertEquals("P101 DIEN NUOC T1126", validated.transferContent());
        assertTrue(validated.crcValid());
    }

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

    private static void collectParts(Object content, List<String> texts, List<String> htmls, List<byte[]> inlinePngs) throws Exception {
        if (content instanceof Multipart mp) {
            for (int i = 0; i < mp.getCount(); i++) {
                BodyPart part = mp.getBodyPart(i);
                Object partContent = part.getContent();
                String ct = part.getContentType().toLowerCase(Locale.ROOT);
                if (partContent instanceof Multipart) {
                    collectParts(partContent, texts, htmls, inlinePngs);
                } else if (ct.startsWith("text/plain")) {
                    texts.add(String.valueOf(partContent));
                } else if (ct.startsWith("text/html")) {
                    htmls.add(String.valueOf(partContent));
                } else if (ct.startsWith("image/png")) {
                    try (InputStream is = part.getInputStream()) {
                        inlinePngs.add(is.readAllBytes());
                    }
                }
            }
        }
    }
}
