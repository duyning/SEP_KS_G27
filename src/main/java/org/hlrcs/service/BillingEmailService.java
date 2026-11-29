package org.hlrcs.service;

import jakarta.mail.MessagingException;
import org.hlrcs.dto.request.RoomBillingRequest;
import org.hlrcs.entity.BankAccount;
import org.hlrcs.entity.RoomBill;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Arrays;
import java.util.Base64;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

/**
 * Branded NestHub HTML + plain-text invoice email delivery service.
 * - Uses Spring Boot JavaMailSender configured strictly through environment variables (never logs credentials).
 * - Uses email-client-compatible table layout + inline CSS (Gmail, Outlook, iOS/Android Mail), max-width 600px.
 * - Strictly separates Rent & Service vs Electricity & Water templates on a single shared layout shell.
 * - Embeds high-resolution (512px) payment QR PNG as an inline MIME CID attachment ("cid:payment-qr").
 * - Sends plain-text fallback alongside HTML (multipart/alternative).
 * - Enforces Development Test Mode banner, [TEST] prefix, and strict recipient allowlist when configured.
 */
@Service
public class BillingEmailService {
    private static final Logger log = LoggerFactory.getLogger(BillingEmailService.class);
    private static final DateTimeFormatter VN_DATE = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final ZoneId VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[A-Za-z0-9._%+\\-]+@[A-Za-z0-9.\\-]+\\.[A-Za-z]{2,}$");
    private static final Pattern DATA_URL_IMAGE = Pattern.compile("^data:(image/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=\\s]+)$");

    public static final String TEST_WARNING_TEXT = "ĐÂY LÀ HÓA ĐƠN KIỂM THỬ. VUI LÒNG KHÔNG CHUYỂN TIỀN.";

    private final ObjectProvider<JavaMailSender> mailSender;
    private final String fromAddress;
    private final String publicAppUrl;
    private final boolean testMode;
    private final Set<String> allowlist;
    private final boolean sendPaymentConfirmationEmail;

    public record EmailResult(boolean success, String errorReason) {}

    public record PaymentConfirmationEmailPayload(
            String toEmail,
            String tenantName,
            String propertyName,
            String roomNumber,
            String billCode,
            String billingPeriodLabel,
            RoomBill.InvoiceType invoiceType,
            LocalDate paidOn,
            String paymentMethodLabel,
            BigDecimal confirmedAmount,
            BigDecimal totalAmount,
            BigDecimal paidAmount,
            BigDecimal outstanding,
            Long billId
    ) {}

    public record InvoiceEmailPayload(
            String toEmail,
            String tenantName,
            String propertyName,
            String roomNumber,
            String billCode,
            String billingPeriodLabel,
            RoomBill.InvoiceType invoiceType,
            Instant issuedAt,
            LocalDate dueDate,
            boolean overdue,
            boolean reminder,
            LocalDate rentFrom,
            LocalDate rentThrough,
            BigDecimal rentAmount,
            boolean includesElectricity,
            BigDecimal electricityAmount,
            boolean includesWater,
            BigDecimal waterAmount,
            RoomBillingService.UtilitySnapshot utilitySnapshot,
            List<RoomBillingRequest.Charge> charges,
            BigDecimal totalAmount,
            BigDecimal paidAmount,
            BigDecimal outstanding,
            Long billId,
            PropertyBillingConfigService.PaymentQrView paymentQr,
            byte[] qrImageBytes,
            String qrImageContentType
    ) {}

    public BillingEmailService(
            ObjectProvider<JavaMailSender> mailSender,
            String configuredFrom,
            String mailUsername,
            String publicAppUrl) {
        this(mailSender, "", configuredFrom, mailUsername, publicAppUrl, false, "", false);
    }

    @Autowired
    public BillingEmailService(
            ObjectProvider<JavaMailSender> mailSender,
            @Value("${app.billing.email.from:${BILLING_EMAIL_FROM:}}") String billingFrom,
            @Value("${app.registration.mail-from:}") String registrationFrom,
            @Value("${spring.mail.username:}") String mailUsername,
            @Value("${app.public-url:${app.frontend-url:}}") String publicAppUrl,
            @Value("${app.billing.email.test-mode:false}") boolean testMode,
            @Value("${app.billing.email.allowlist:}") String allowlistRaw,
            @Value("${app.billing.email.send-payment-confirmation:false}") boolean sendPaymentConfirmationEmail) {
        this.mailSender = mailSender;
        this.fromAddress = billingFrom != null && !billingFrom.isBlank() ? billingFrom.trim()
                : isValidEmail(mailUsername) ? mailUsername.trim()
                : registrationFrom == null ? "" : registrationFrom.trim();
        this.publicAppUrl = publicAppUrl == null ? "" : publicAppUrl.trim().replaceFirst("/+$", "");
        this.testMode = testMode;
        this.allowlist = allowlistRaw == null || allowlistRaw.isBlank()
                ? Set.of()
                : Arrays.stream(allowlistRaw.split("[,;\\s]+"))
                        .map(String::trim)
                        .filter(s -> !s.isBlank())
                        .map(s -> s.toLowerCase(Locale.ROOT))
                        .collect(Collectors.toUnmodifiableSet());
        this.sendPaymentConfirmationEmail = sendPaymentConfirmationEmail;
    }

    public boolean isTestMode() {
        return testMode;
    }

    public Set<String> allowlist() {
        return allowlist;
    }

    public boolean isPaymentConfirmationEmailEnabled() {
        return sendPaymentConfirmationEmail;
    }

    public boolean isRecipientAllowed(String email) {
        if (email == null || email.isBlank()) return false;
        if (allowlist.isEmpty()) return true;
        return allowlist.contains(email.trim().toLowerCase(Locale.ROOT));
    }

    public boolean isConfigured() {
        return mailSender.getIfAvailable() != null && !effectiveFrom().isBlank();
    }

    public static boolean isValidEmail(String email) {
        return email != null && EMAIL_PATTERN.matcher(email.trim()).matches();
    }

    public String effectiveFrom() {
        return fromAddress;
    }

    public String publicUrl() {
        return publicAppUrl;
    }

    public boolean isLocalhostPublicUrl() {
        String lower = publicAppUrl.toLowerCase(Locale.ROOT);
        return lower.isBlank()
                || lower.contains("://localhost")
                || lower.contains("://127.0.0.1")
                || lower.contains("://0.0.0.0");
    }

    public String billUrl(Long billId) {
        if (publicAppUrl.isBlank()) return "/my-bills?billId=" + billId;
        return publicAppUrl + "/my-bills?billId=" + billId;
    }

    public String subjectFor(String roomNumber, String billingPeriodLabel, boolean reminder) {
        return subjectFor(roomNumber, billingPeriodLabel, RoomBill.InvoiceType.LEGACY_COMBINED, reminder);
    }

    public String subjectFor(String roomNumber, String billingPeriodLabel, RoomBill.InvoiceType invoiceType, boolean reminder) {
        return subjectFor(roomNumber, billingPeriodLabel, null, null, null, invoiceType, reminder);
    }

    public String subjectFor(InvoiceEmailPayload p) {
        if (p == null) return (testMode ? "[TEST] " : "") + "[NestHub] Hóa đơn";
        return subjectFor(
                p.roomNumber(),
                p.billingPeriodLabel(),
                p.rentFrom(),
                p.rentThrough(),
                p.billCode(),
                p.invoiceType(),
                p.reminder()
        );
    }

    public String subjectFor(
            String roomNumber,
            String billingPeriodLabel,
            LocalDate rentFrom,
            LocalDate rentThrough,
            String billCode,
            RoomBill.InvoiceType invoiceType,
            boolean reminder) {
        String roomName = cleanRoomName(roomNumber);
        String prefix = testMode ? "[TEST] " : "";
        RoomBill.InvoiceType effectiveType = invoiceType != null ? invoiceType : RoomBill.InvoiceType.LEGACY_COMBINED;

        if (reminder) {
            String codePart = (billCode != null && !billCode.isBlank()) ? " " + billCode.trim() : "";
            return prefix + "[NestHub] Nhắc thanh toán hóa đơn" + codePart + " - " + roomName;
        }

        return switch (effectiveType) {
            case UTILITIES ->
                    prefix + "[NestHub] Hóa đơn điện nước phòng " + roomName + " - Tháng " + safeStr(billingPeriodLabel);
            case RENT_AND_SERVICE -> {
                String periodText = resolveSubjectPeriod(billingPeriodLabel, rentFrom, rentThrough);
                yield prefix + "[NestHub] Hóa đơn tiền phòng và dịch vụ - " + roomName + " - " + periodText;
            }
            case LEGACY_COMBINED ->
                    prefix + "[NestHub] Hóa đơn " + formatRoomDisplay(roomNumber) + " - Tháng " + safeStr(billingPeriodLabel);
        };
    }

    public String paymentConfirmationSubjectFor(String billCode) {
        return (testMode ? "[TEST] " : "") + "[NestHub] Xác nhận đã nhận thanh toán - " + safeStr(billCode);
    }

    /**
     * Backward-compatible overload for simple callers.
     */
    public EmailResult sendBillEmail(
            String toEmail,
            String tenantName,
            String propertyName,
            String roomNumber,
            String monthLabel,
            String billCode,
            BigDecimal outstanding,
            LocalDate dueDate,
            Long billId) {
        return sendInvoiceEmail(new InvoiceEmailPayload(
                toEmail, tenantName, propertyName, roomNumber, billCode, monthLabel,
                RoomBill.InvoiceType.RENT_AND_SERVICE,
                Instant.now(), dueDate, false, false,
                null, null, BigDecimal.ZERO,
                false, BigDecimal.ZERO, false, BigDecimal.ZERO,
                null, List.of(),
                outstanding != null ? outstanding : BigDecimal.ZERO,
                BigDecimal.ZERO,
                outstanding != null ? outstanding : BigDecimal.ZERO,
                billId, null, null, null
        ));
    }

    public EmailResult sendInvoiceEmail(InvoiceEmailPayload payload) {
        return sendInvoiceEmail(payload, true);
    }

    EmailResult sendInvoiceEmail(InvoiceEmailPayload payload, boolean hasPortalAccess) {
        JavaMailSender sender = mailSender.getIfAvailable();
        String from = effectiveFrom();
        if (sender == null || from.isBlank()) {
            return new EmailResult(false, "Dịch vụ gửi email SMTP chưa được cấu hình trên máy chủ.");
        }
        if (payload == null || !isValidEmail(payload.toEmail())) {
            return new EmailResult(false, "Người thuê chưa có địa chỉ email hợp lệ.");
        }
        if (!isRecipientAllowed(payload.toEmail())) {
            log.warn("Blocked invoice email outside dev allowlist: billId={} to={}", payload.billId(), payload.toEmail());
            return new EmailResult(false, "Địa chỉ email không nằm trong danh sách cho phép (allowlist) của môi trường kiểm thử.");
        }

        byte[] inlineQrBytes = payload.qrImageBytes();
        String inlineQrMime = payload.qrImageContentType();
        if ((inlineQrBytes == null || inlineQrBytes.length == 0)
                && payload.paymentQr() != null
                && !payload.paymentQr().paid()
                && payload.paymentQr().qrDataUrl() != null) {
            var decoded = decodeDataUrl(payload.paymentQr().qrDataUrl());
            if (decoded != null) {
                inlineQrBytes = decoded.bytes();
                inlineQrMime = decoded.contentType();
            }
        }
        boolean hasInlineQr = inlineQrBytes != null
                && inlineQrBytes.length > 0
                && payload.outstanding() != null
                && payload.outstanding().signum() > 0;
        String subject = subjectFor(payload);
        String html = buildHtml(payload, hasInlineQr, hasPortalAccess);
        String plainText = buildPlainText(payload, hasPortalAccess);

        try {
            var mime = sender.createMimeMessage();
            var helper = new MimeMessageHelper(mime, MimeMessageHelper.MULTIPART_MODE_MIXED_RELATED, "UTF-8");
            helper.setFrom(from);
            helper.setTo(payload.toEmail().trim());
            helper.setSubject(subject);
            helper.setText(plainText, html);
            if (hasInlineQr) {
                String mimeType = (inlineQrMime == null || inlineQrMime.isBlank()) ? "image/png" : inlineQrMime;
                helper.addInline("payment-qr", new ByteArrayResource(inlineQrBytes), mimeType);
            }
            mime.saveChanges();
            String messageId = mime.getMessageID();
            sender.send(mime);
            log.info("SMTP accepted invoice email billId={} reminder={} messageId={}", payload.billId(), payload.reminder(), messageId);
            return new EmailResult(true, null);
        } catch (MailException | MessagingException ex) {
            log.warn("Invoice email delivery failed billId={}: {}", payload.billId(), ex.getMessage());
            return new EmailResult(false, "Không gửi được email: " + ex.getMessage());
        }
    }

    public EmailResult sendPaymentConfirmationEmail(PaymentConfirmationEmailPayload payload) {
        JavaMailSender sender = mailSender.getIfAvailable();
        String from = effectiveFrom();
        if (sender == null || from.isBlank()) {
            return new EmailResult(false, "Dịch vụ gửi email SMTP chưa được cấu hình trên máy chủ.");
        }
        if (payload == null || !isValidEmail(payload.toEmail())) {
            return new EmailResult(false, "Người thuê chưa có địa chỉ email hợp lệ.");
        }
        if (!isRecipientAllowed(payload.toEmail())) {
            log.warn("Blocked payment confirmation email outside dev allowlist: billId={} to={}", payload.billId(), payload.toEmail());
            return new EmailResult(false, "Địa chỉ email không nằm trong danh sách cho phép (allowlist) của môi trường kiểm thử.");
        }
        String subject = paymentConfirmationSubjectFor(payload.billCode());
        String html = buildPaymentConfirmationHtml(payload);
        String plainText = buildPaymentConfirmationPlainText(payload);
        try {
            var mime = sender.createMimeMessage();
            var helper = new MimeMessageHelper(mime, MimeMessageHelper.MULTIPART_MODE_MIXED_RELATED, "UTF-8");
            helper.setFrom(from);
            helper.setTo(payload.toEmail().trim());
            helper.setSubject(subject);
            helper.setText(plainText, html);
            sender.send(mime);
            log.info("Dispatched payment confirmation email billId={} to={}", payload.billId(), payload.toEmail());
            return new EmailResult(true, null);
        } catch (MailException | MessagingException ex) {
            log.warn("Payment confirmation email failed billId={}: {}", payload.billId(), ex.getMessage());
            return new EmailResult(false, "Không gửi được email xác nhận thanh toán: " + ex.getMessage());
        }
    }

    // ---- Shared Email Shell & Templates ----

    public String buildPaymentConfirmationHtml(PaymentConfirmationEmailPayload p) {
        String roomDisplay = formatRoomDisplay(p.roomNumber());
        String typeDisplay = p.invoiceType() == RoomBill.InvoiceType.UTILITIES
                ? "Hóa đơn tiền điện & nước"
                : p.invoiceType() == RoomBill.InvoiceType.RENT_AND_SERVICE ? "Hóa đơn tiền phòng & dịch vụ" : "Hóa đơn tổng hợp";
        String paidOnText = p.paidOn() != null ? p.paidOn().format(VN_DATE) : LocalDate.now(VN_ZONE).format(VN_DATE);
        String link = billUrl(p.billId());
        BigDecimal open = p.outstanding() != null ? p.outstanding() : BigDecimal.ZERO;

        StringBuilder body = new StringBuilder();
        body.append("<p style=\"margin:0 0 10px;font-size:15px;line-height:1.5;color:#0f172a;\">Xin chào <strong>")
                .append(esc(p.tenantName())).append("</strong>,</p>");
        body.append("<p style=\"margin:0 0 18px;font-size:14px;line-height:1.6;color:#475569;\">Chủ trọ đã xác nhận nhận khoản thanh toán <strong>")
                .append(esc(formatVnd(p.confirmedAmount()))).append("</strong> cho hóa đơn <strong>")
                .append(esc(p.billCode())).append("</strong> (")
                .append(open.signum() == 0 ? "đã hoàn tất toàn bộ hóa đơn" : "thanh toán một phần")
                .append(").</p>");

        body.append(renderHeroAmountCard(
                "SỐ TIỀN ĐÃ XÁC NHẬN",
                formatVnd(p.confirmedAmount()),
                open.signum() == 0 ? "Đã thanh toán đủ" : "Còn lại " + formatVnd(open),
                open.signum() == 0 ? "#065f46" : "#92400e",
                open.signum() == 0 ? "#ecfdf5" : "#fffbeb"
        ));

        StringBuilder metaRows = new StringBuilder();
        appendMetaRow(metaRows, "Nhà trọ", p.propertyName(), false);
        appendMetaRow(metaRows, "Phòng", roomDisplay, true);
        appendMetaRow(metaRows, "Mã hóa đơn", p.billCode(), true);
        appendMetaRow(metaRows, "Loại hóa đơn", typeDisplay, true);
        appendMetaRow(metaRows, "Kỳ thanh toán", "Tháng " + safeStr(p.billingPeriodLabel()), true);
        appendMetaRow(metaRows, "Ngày xác nhận thu", paidOnText + " (" + safeStr(p.paymentMethodLabel() != null ? p.paymentMethodLabel() : "Chuyển khoản") + ")", true);
        appendMetaRow(metaRows, "Tổng tiền hóa đơn", formatVnd(p.totalAmount()), true);
        appendMetaRow(metaRows, "Tổng đã thanh toán", formatVnd(p.paidAmount()), true);
        appendMetaRow(metaRows, "Công nợ còn lại", formatVnd(open), true);
        body.append(wrapMetaCard(metaRows.toString()));

        body.append(renderCtaButton(link, "Xem biên nhận hóa đơn"));

        return renderEmailShell(
                "Xác nhận thanh toán · " + safeStr(p.billCode()),
                "Biên nhận xác nhận thanh toán",
                body.toString(),
                true
        );
    }

    public String buildHtml(InvoiceEmailPayload p, boolean hasInlineQr) {
        return buildHtml(p, hasInlineQr, true);
    }

    private String buildHtml(InvoiceEmailPayload p, boolean hasInlineQr, boolean hasPortalAccess) {
        String roomDisplay = formatRoomDisplay(p.roomNumber());
        String issuedText = p.issuedAt() != null
                ? p.issuedAt().atZone(VN_ZONE).toLocalDate().format(VN_DATE)
                : LocalDate.now(VN_ZONE).format(VN_DATE);
        String dueText = p.dueDate() != null ? p.dueDate().format(VN_DATE) : "—";
        BigDecimal outstanding = p.outstanding() != null ? p.outstanding() : BigDecimal.ZERO;
        BigDecimal total = p.totalAmount() != null ? p.totalAmount() : outstanding;
        BigDecimal paid = p.paidAmount() != null ? p.paidAmount() : BigDecimal.ZERO;

        RoomBill.InvoiceType effectiveType = p.invoiceType() != null ? p.invoiceType() : RoomBill.InvoiceType.LEGACY_COMBINED;
        boolean isRentService = effectiveType == RoomBill.InvoiceType.RENT_AND_SERVICE;
        boolean isUtilities = effectiveType == RoomBill.InvoiceType.UTILITIES;

        String invoiceTitle = isUtilities
                ? "Hóa đơn tiền điện & nước"
                : isRentService ? "Hóa đơn tiền phòng & dịch vụ" : "Hóa đơn tiền phòng";
        String headerBadge = p.reminder()
                ? (p.overdue() ? "Nhắc thanh toán · Quá hạn" : "Nhắc thanh toán")
                : invoiceTitle;

        String periodRowLabel = isUtilities ? "Kỳ sử dụng" : "Kỳ thanh toán";
        String periodRowValue = resolveDisplayPeriod(p);

        StringBuilder body = new StringBuilder();
        body.append("<p style=\"margin:0 0 8px;font-size:15px;line-height:1.5;color:#0f172a;\">Xin chào <strong>")
                .append(esc(p.tenantName())).append("</strong>,</p>");

        String intro = p.reminder()
                ? "Chủ trọ gửi lời nhắc thanh toán cho <strong>" + esc(invoiceTitle.toLowerCase(Locale.ROOT)) + " " + esc(p.billCode())
                        + "</strong> (" + esc(periodRowValue) + ")" + (p.overdue() ? " — hóa đơn đã quá hạn thanh toán." : ".")
                : "Chủ trọ vừa phát hành <strong>" + esc(invoiceTitle.toLowerCase(Locale.ROOT)) + " " + esc(p.billCode())
                        + "</strong> cho <strong>" + esc(periodRowValue) + "</strong>.";
        if (!p.reminder() && hasPortalAccess) {
            intro += " Sau khi chuyển khoản, bạn có thể bấm \"Tôi đã thanh toán\" trên NestHub để chủ trọ kiểm tra và xác nhận.";
        }
        body.append("<p style=\"margin:0 0 18px;font-size:14px;line-height:1.6;color:#475569;\">").append(intro).append("</p>");

        // Prominent Hero Amount Card (28–32px)
        String dueChipText = outstanding.signum() <= 0
                ? "Đã thanh toán đủ"
                : (p.overdue() ? "Quá hạn · Hạn thanh toán " + dueText : "Hạn thanh toán: " + dueText);
        String dueChipColor = outstanding.signum() <= 0 ? "#065f46" : (p.overdue() ? "#b91c1c" : "#0f766e");
        String dueChipBg = outstanding.signum() <= 0 ? "#ecfdf5" : (p.overdue() ? "#fef2f2" : "#f0fdfa");
        body.append(renderHeroAmountCard(
                outstanding.signum() <= 0 ? "TRẠNG THÁI HÓA ĐƠN" : "SỐ TIỀN CẦN THANH TOÁN",
                outstanding.signum() <= 0 ? "0 đ" : formatVnd(outstanding),
                dueChipText,
                dueChipColor,
                dueChipBg
        ));

        // Clean Info Block
        StringBuilder metaRows = new StringBuilder();
        appendMetaRow(metaRows, "Nhà trọ", p.propertyName(), false);
        appendMetaRow(metaRows, "Phòng", roomDisplay, true);
        appendMetaRow(metaRows, "Mã hóa đơn", p.billCode(), true);
        appendMetaRow(metaRows, "Loại hóa đơn", isUtilities ? "Tiền điện & nước" : isRentService ? "Tiền phòng & dịch vụ" : "Hóa đơn tổng hợp", true);
        appendMetaRow(metaRows, periodRowLabel, periodRowValue, true);
        appendMetaRow(metaRows, "Ngày phát hành", issuedText, true);
        appendMetaRow(metaRows, "Hạn thanh toán", dueText + (p.overdue() ? " (Quá hạn)" : ""), true);
        body.append(wrapMetaCard(metaRows.toString()));

        // Type-Specific Line Items (STRICTLY SEPARATED)
        String itemsHeading = isUtilities
                ? "Chi tiết chỉ số & tiền điện nước"
                : isRentService ? "Chi tiết tiền phòng & dịch vụ theo hợp đồng" : "Chi tiết khoản thu";
        StringBuilder itemsRows = new StringBuilder();
        if (!isUtilities) {
            if (p.rentAmount() != null && p.rentAmount().signum() > 0) {
                String sub = (p.rentFrom() != null && p.rentThrough() != null)
                        ? p.rentFrom().format(VN_DATE) + " – " + p.rentThrough().format(VN_DATE)
                        : "Kỳ tháng " + safeStr(p.billingPeriodLabel());
                appendLineRow(itemsRows, "Tiền phòng", sub, formatVnd(p.rentAmount()), itemsRows.length() > 0);
            }
            if (p.charges() != null) {
                for (var c : p.charges()) {
                    appendLineRow(itemsRows, c.label(), "Dịch vụ theo hợp đồng", formatVnd(c.amount()), itemsRows.length() > 0);
                }
            }
        }
        if (!isRentService) {
            if (p.includesElectricity()) {
                appendLineRow(itemsRows, "Tiền điện", buildElectricityDetail(p.utilitySnapshot()), formatVnd(p.electricityAmount()), itemsRows.length() > 0);
            }
            if (p.includesWater()) {
                appendLineRow(itemsRows, "Tiền nước", buildWaterDetail(p.utilitySnapshot()), formatVnd(p.waterAmount()), itemsRows.length() > 0);
            }
        }
        if (itemsRows.isEmpty()) {
            appendLineRow(itemsRows, "Khoản phải thu (" + periodRowValue + ")", "", formatVnd(total), false);
        }

        body.append("<div style=\"font-size:13px;font-weight:700;color:#0f172a;text-transform:uppercase;letter-spacing:0.03em;margin:20px 0 8px;\">")
                .append(esc(itemsHeading)).append("</div>");
        body.append("<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"width:100%;border-collapse:collapse;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;font-size:14px;\">")
                .append(itemsRows)
                .append("<tr style=\"background:#f8fafc;\">")
                .append("<td style=\"padding:10px 14px;color:#475569;border-top:1px solid #e2e8f0;\">Tổng hóa đơn</td>")
                .append("<td style=\"padding:10px 14px;text-align:right;font-weight:700;color:#0f172a;border-top:1px solid #e2e8f0;white-space:nowrap;\">").append(esc(formatVnd(total))).append("</td>")
                .append("</tr>")
                .append("<tr style=\"background:#f8fafc;\">")
                .append("<td style=\"padding:8px 14px;color:#475569;border-top:1px solid #f1f5f9;\">Số tiền đã thanh toán</td>")
                .append("<td style=\"padding:8px 14px;text-align:right;font-weight:700;color:#059669;border-top:1px solid #f1f5f9;white-space:nowrap;\">").append(esc(formatVnd(paid))).append("</td>")
                .append("</tr>")
                .append("<tr style=\"background:#f0fdfa;\">")
                .append("<td style=\"padding:12px 14px;font-weight:700;font-size:15px;color:#0f172a;border-top:1px solid #99f6e4;\">Công nợ còn lại</td>")
                .append("<td style=\"padding:12px 14px;text-align:right;font-weight:800;font-size:17px;color:#0d9488;border-top:1px solid #99f6e4;white-space:nowrap;\">").append(esc(formatVnd(outstanding))).append("</td>")
                .append("</tr>")
                .append("</table>");

        // Payment Section (VietQR + Text Fallback)
        var qr = p.paymentQr();
        if (outstanding.signum() > 0 && qr != null && qr.bankConfigured()) {
            boolean isDynamicVietQr = qr.qrPayload() != null && !qr.qrPayload().isBlank();
            boolean isStaticUploadedQr = !isDynamicVietQr && BankAccount.SetupMethod.UPLOADED_QR.name().equals(qr.setupMethod());
            body.append("<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"width:100%;margin-top:20px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:14px;\">")
                    .append("<tr><td style=\"padding:18px;\">")
                    .append("<div style=\"font-size:14px;font-weight:700;color:#0f766e;margin:0 0 12px;\">")
                    .append(isDynamicVietQr ? "Thanh toán chuyển khoản nhanh qua VietQR" : "Thông tin chuyển khoản trực tiếp đến chủ trọ")
                    .append("</div>");

            if (hasInlineQr) {
                body.append("<div style=\"text-align:center;margin:0 0 16px;\">")
                        .append("<img src=\"cid:payment-qr\" width=\"220\" height=\"220\" alt=\"")
                        .append(esc("Mã QR thanh toán hóa đơn " + safeStr(p.billCode()) + " - " + formatVnd(outstanding)))
                        .append("\" style=\"display:inline-block;width:220px;height:220px;max-width:220px;height:auto;background:#ffffff;padding:10px;border:1px solid #e2e8f0;border-radius:12px;\" />")
                        .append("<div style=\"font-size:12.5px;color:#475569;margin-top:8px;line-height:1.45;\">")
                        .append(isDynamicVietQr
                                ? "Quét mã bằng ứng dụng ngân hàng hỗ trợ VietQR để tự điền số tiền và nội dung chuyển khoản."
                                : "Quét mã QR bằng ứng dụng ngân hàng và kiểm tra kỹ số tiền cùng nội dung chuyển khoản.")
                        .append("</div>")
                        .append("</div>");
            }

            body.append("<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"width:100%;border-collapse:collapse;font-size:13.5px;background:#ffffff;border:1px solid #e2e8f0;border-radius:10px;\">");
            if (qr.bankName() != null && !qr.bankName().isBlank()) {
                appendPaymentInfoRow(body, "Ngân hàng", qr.bankName(), false, false);
            }
            if (qr.accountHolder() != null && !qr.accountHolder().isBlank()) {
                appendPaymentInfoRow(body, "Chủ tài khoản", qr.accountHolder(), true, false);
            }
            if (qr.accountNumber() != null && !qr.accountNumber().isBlank()) {
                appendPaymentInfoRow(body, "Số tài khoản", qr.accountNumber(), true, true);
            }
            appendPaymentInfoRow(body, "Số tiền cần thanh toán", formatVnd(outstanding), true, false);
            if (qr.transferContent() != null && !qr.transferContent().isBlank()) {
                appendPaymentInfoRow(body, "Nội dung chuyển khoản", qr.transferContent(), true, true);
            }
            body.append("</table>");

            if (isStaticUploadedQr) {
                body.append("<div style=\"margin-top:12px;padding:10px 12px;background:#fffbeb;border:1px solid #fde68a;border-radius:8px;font-size:12.5px;color:#92400e;line-height:1.5;\">")
                        .append("<strong>Lưu ý mã QR tĩnh:</strong> Ảnh mã QR do chủ trọ tải lên không tự điền số tiền và nội dung. Vui lòng nhập thủ công đúng số tiền <strong>")
                        .append(esc(formatVnd(outstanding))).append("</strong> và nội dung chuyển khoản ở trên.")
                        .append("</div>");
            }

            body.append("<div style=\"margin-top:12px;font-size:12px;color:#64748b;line-height:1.5;\">")
                    .append("Lưu ý: Số tiền cần thanh toán có thể thay đổi nếu bạn đã thanh toán một phần sau khi nhận email này. ")
                    .append(hasPortalAccess
                            ? "Vui lòng mở trang chi tiết hóa đơn trên NestHub để lấy công nợ và mã QR mới nhất. Chủ trọ sẽ kiểm tra và xác nhận thủ công sau khi nhận được tiền."
                            : "Nếu đã thanh toán một phần, hãy hỏi chủ trọ số tiền còn lại trước khi chuyển khoản.")
                    .append("</div>")
                    .append("</td></tr></table>");
        }

        if (hasPortalAccess) body.append(renderCtaButton(billUrl(p.billId()), "Xem chi tiết hóa đơn"));

        return renderEmailShell(
                headerBadge,
                invoiceTitle,
                body.toString(),
                hasPortalAccess
        );
    }

    public String buildPlainText(InvoiceEmailPayload p) {
        return buildPlainText(p, true);
    }

    private String buildPlainText(InvoiceEmailPayload p, boolean hasPortalAccess) {
        StringBuilder sb = new StringBuilder();
        if (testMode) {
            sb.append("*** ").append(TEST_WARNING_TEXT).append(" ***\n\n");
        }
        RoomBill.InvoiceType effectiveType = p.invoiceType() != null ? p.invoiceType() : RoomBill.InvoiceType.LEGACY_COMBINED;
        boolean isUtilities = effectiveType == RoomBill.InvoiceType.UTILITIES;
        boolean isRentService = effectiveType == RoomBill.InvoiceType.RENT_AND_SERVICE;
        BigDecimal total = p.totalAmount() != null ? p.totalAmount() : BigDecimal.ZERO;
        BigDecimal paid = p.paidAmount() != null ? p.paidAmount() : BigDecimal.ZERO;
        BigDecimal outstanding = p.outstanding() != null ? p.outstanding() : BigDecimal.ZERO;
        String dueText = p.dueDate() != null ? p.dueDate().format(VN_DATE) : "—";

        sb.append("NESTHUB — ").append(isUtilities ? "HÓA ĐƠN TIỀN ĐIỆN & NƯỚC" : "HÓA ĐƠN TIỀN PHÒNG & DỊCH VỤ").append("\n");
        sb.append("========================================\n");
        sb.append("Xin chào ").append(safeStr(p.tenantName())).append(",\n\n");
        sb.append("Nhà trọ: ").append(safeStr(p.propertyName())).append("\n");
        sb.append("Phòng: ").append(formatRoomDisplay(p.roomNumber())).append("\n");
        sb.append("Mã hóa đơn: ").append(safeStr(p.billCode())).append("\n");
        sb.append(isUtilities ? "Kỳ sử dụng: " : "Kỳ thanh toán: ").append(resolveDisplayPeriod(p)).append("\n");
        sb.append("Hạn thanh toán: ").append(dueText).append(p.overdue() ? " (Quá hạn)" : "").append("\n\n");

        sb.append("CHI TIẾT KHOẢN THU:\n");
        if (!isUtilities) {
            if (p.rentAmount() != null && p.rentAmount().signum() > 0) {
                sb.append("- Tiền phòng: ").append(formatVnd(p.rentAmount())).append("\n");
            }
            if (p.charges() != null) {
                for (var c : p.charges()) {
                    sb.append("- ").append(safeStr(c.label())).append(": ").append(formatVnd(c.amount())).append("\n");
                }
            }
        }
        if (!isRentService) {
            if (p.includesElectricity()) {
                sb.append("- Tiền điện (").append(buildElectricityDetail(p.utilitySnapshot())).append("): ")
                        .append(formatVnd(p.electricityAmount())).append("\n");
            }
            if (p.includesWater()) {
                sb.append("- Tiền nước (").append(buildWaterDetail(p.utilitySnapshot())).append("): ")
                        .append(formatVnd(p.waterAmount())).append("\n");
            }
        }
        sb.append("\nTổng hóa đơn: ").append(formatVnd(total)).append("\n");
        sb.append("Đã thanh toán: ").append(formatVnd(paid)).append("\n");
        sb.append("CÔNG NỢ CÒN LẠI: ").append(formatVnd(outstanding)).append("\n\n");

        var qr = p.paymentQr();
        if (outstanding.signum() > 0 && qr != null && qr.bankConfigured()) {
            sb.append("THÔNG TIN CHUYỂN KHOẢN:\n");
            if (qr.bankName() != null && !qr.bankName().isBlank()) sb.append("- Ngân hàng: ").append(qr.bankName()).append("\n");
            if (qr.accountHolder() != null && !qr.accountHolder().isBlank()) sb.append("- Chủ tài khoản: ").append(qr.accountHolder()).append("\n");
            if (qr.accountNumber() != null && !qr.accountNumber().isBlank()) sb.append("- Số tài khoản: ").append(qr.accountNumber()).append("\n");
            sb.append("- Số tiền: ").append(formatVnd(outstanding)).append("\n");
            if (qr.transferContent() != null && !qr.transferContent().isBlank()) {
                sb.append("- Nội dung chuyển khoản: ").append(qr.transferContent()).append("\n");
            }
            sb.append("Lưu ý: Số tiền có thể thay đổi nếu bạn đã thanh toán một phần. ")
                    .append(hasPortalAccess ? "Mở NestHub để xem công nợ và mã QR mới nhất."
                            : "Hãy hỏi chủ trọ số tiền còn lại trước khi chuyển khoản.").append("\n\n");
        }
        if (hasPortalAccess) {
            sb.append("Xem chi tiết hóa đơn: ").append(billUrl(p.billId())).append("\n");
            if (isLocalhostPublicUrl()) {
                sb.append("(Lưu ý môi trường nội bộ: đường dẫn trỏ về máy chủ cục bộ ").append(publicAppUrl).append(")\n");
            }
        } else {
            sb.append("Bạn có thể xem hóa đơn ngay trong email này. Hãy liên hệ chủ trọ để xác nhận thanh toán hoặc hỏi về khoản thu.\n");
        }
        return sb.toString();
    }

    public String buildPaymentConfirmationPlainText(PaymentConfirmationEmailPayload p) {
        StringBuilder sb = new StringBuilder();
        if (testMode) {
            sb.append("*** ").append(TEST_WARNING_TEXT).append(" ***\n\n");
        }
        sb.append("NESTHUB — XÁC NHẬN ĐÃ NHẬN THANH TOÁN\n");
        sb.append("Xin chào ").append(safeStr(p.tenantName())).append(",\n");
        sb.append("Chủ trọ đã xác nhận nhận ").append(formatVnd(p.confirmedAmount()))
                .append(" cho hóa đơn ").append(safeStr(p.billCode())).append(" (").append(formatRoomDisplay(p.roomNumber())).append(").\n");
        sb.append("Tổng hóa đơn: ").append(formatVnd(p.totalAmount())).append("\n");
        sb.append("Tổng đã thanh toán: ").append(formatVnd(p.paidAmount())).append("\n");
        sb.append("Công nợ còn lại: ").append(formatVnd(p.outstanding())).append("\n");
        sb.append("Xem biên nhận: ").append(billUrl(p.billId())).append("\n");
        return sb.toString();
    }

    private String renderEmailShell(String headerSubtitle, String headerTitle, String bodyContent, boolean hasPortalAccess) {
        String testBanner = testMode
                ? "<tr><td style=\"background:#fef3c7;border-bottom:2px solid #f59e0b;padding:12px 20px;color:#92400e;font-size:13px;font-weight:700;text-align:center;\">"
                        + TEST_WARNING_TEXT + "</td></tr>"
                : "";
        String localNote = hasPortalAccess && isLocalhostPublicUrl()
                ? "<p style=\"margin:10px 0 0;font-size:12px;color:#92400e;text-align:center;line-height:1.45;\">Lưu ý môi trường local: đường dẫn chỉ mở được trên máy đang chạy ứng dụng (" + esc(publicAppUrl) + ").</p>"
                : "";
        String recipientNote = hasPortalAccess
                ? "Lưu ý bảo mật: Để bảo vệ thông tin thuê phòng, bạn cần đăng nhập đúng tài khoản NestHub của mình để xem hóa đơn và gửi xác nhận thanh toán."
                : "Bạn có thể xem hóa đơn ngay trong email này. Hãy liên hệ chủ trọ để xác nhận thanh toán hoặc hỏi về khoản thu.";
        return """
                <!DOCTYPE html>
                <html lang="vi">
                <head>
                  <meta charset="UTF-8" />
                  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
                  <title>NestHub — %s</title>
                </head>
                <body style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,Helvetica,sans-serif;color:#0f172a;-webkit-font-smoothing:antialiased;">
                  <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" style="width:100%%;background-color:#f1f5f9;padding:24px 12px;">
                    <tr>
                      <td align="center">
                        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%%;max-width:600px;background-color:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
                          <tr>
                            <td style="background-color:#0d9488;padding:22px 24px;color:#ffffff;">
                              <div style="font-size:20px;font-weight:800;letter-spacing:-0.02em;line-height:1.2;">NestHub</div>
                              <div style="font-size:13px;color:#ccfbf1;margin-top:4px;font-weight:500;">%s</div>
                            </td>
                          </tr>
                          %s
                          <tr>
                            <td style="padding:24px;">
                              %s
                              %s
                            </td>
                          </tr>
                          <tr>
                            <td style="background-color:#f8fafc;border-top:1px solid #e2e8f0;padding:16px 24px;font-size:12px;color:#64748b;line-height:1.55;">
                              <div>%s</div>
                              <div style="margin-top:6px;color:#94a3b8;">Email tự động từ hệ thống quản lý nhà trọ NestHub.</div>
                            </td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                  </table>
                </body>
                </html>
                """.formatted(
                esc(headerTitle),
                esc(headerSubtitle),
                testBanner,
                bodyContent,
                localNote,
                esc(recipientNote)
        );
    }

    private static String renderHeroAmountCard(String label, String amountText, String pillText, String pillColor, String pillBg) {
        return """
                <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" style="width:100%%;margin:0 0 18px;background:#f0fdfa;border:1px solid #99f6e4;border-radius:14px;">
                  <tr>
                    <td style="padding:18px 20px;text-align:center;">
                      <div style="font-size:11.5px;font-weight:700;letter-spacing:0.06em;color:#0f766e;text-transform:uppercase;">%s</div>
                      <div style="font-size:30px;font-weight:800;color:#0f172a;letter-spacing:-0.02em;margin:6px 0 10px;line-height:1.15;">%s</div>
                      <span style="display:inline-block;padding:5px 12px;border-radius:999px;background:%s;color:%s;font-size:12.5px;font-weight:700;border:1px solid #e2e8f0;">%s</span>
                    </td>
                  </tr>
                </table>
                """.formatted(esc(label), esc(amountText), pillBg, pillColor, esc(pillText));
    }

    private static String wrapMetaCard(String rowsHtml) {
        return "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"width:100%;border-collapse:collapse;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;font-size:13.5px;\">"
                + rowsHtml + "</table>";
    }

    private static void appendMetaRow(StringBuilder sb, String label, String value, boolean withTopBorder) {
        String border = withTopBorder ? "border-top:1px solid #e2e8f0;" : "";
        sb.append("<tr>")
                .append("<td style=\"padding:9px 14px;color:#64748b;").append(border).append("\">").append(esc(label)).append("</td>")
                .append("<td style=\"padding:9px 14px;text-align:right;font-weight:600;color:#0f172a;").append(border).append("\">").append(esc(value)).append("</td>")
                .append("</tr>");
    }

    private static void appendLineRow(StringBuilder sb, String title, String detail, String amount, boolean withTopBorder) {
        String border = withTopBorder ? "border-top:1px solid #f1f5f9;" : "";
        sb.append("<tr><td style=\"padding:11px 14px;").append(border).append("\">")
                .append("<div style=\"font-weight:600;color:#0f172a;\">").append(esc(title)).append("</div>");
        if (detail != null && !detail.isBlank()) {
            sb.append("<div style=\"font-size:12px;color:#64748b;margin-top:3px;line-height:1.4;\">").append(esc(detail)).append("</div>");
        }
        sb.append("</td><td style=\"padding:11px 14px;text-align:right;font-weight:700;color:#0f172a;white-space:nowrap;vertical-align:top;").append(border).append("\">")
                .append(esc(amount)).append("</td></tr>");
    }

    private static void appendPaymentInfoRow(StringBuilder sb, String label, String value, boolean withTopBorder, boolean monospace) {
        String border = withTopBorder ? "border-top:1px solid #f1f5f9;" : "";
        String valueStyle = monospace
                ? "font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:13.5px;color:#0f766e;background:#f0fdfa;padding:3px 8px;border-radius:6px;display:inline-block;"
                : "color:#0f172a;";
        sb.append("<tr>")
                .append("<td style=\"padding:9px 12px;color:#64748b;").append(border).append("\">").append(esc(label)).append("</td>")
                .append("<td style=\"padding:9px 12px;text-align:right;font-weight:700;").append(border).append("\"><span style=\"").append(valueStyle).append("\">")
                .append(esc(value)).append("</span></td>")
                .append("</tr>");
    }

    private static String renderCtaButton(String href, String label) {
        return """
                <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" style="width:100%%;margin:22px 0 6px;">
                  <tr>
                    <td align="center">
                      <a href="%s" style="display:inline-block;background-color:#0d9488;color:#ffffff;text-decoration:none;font-weight:700;font-size:14.5px;padding:13px 26px;border-radius:10px;">%s</a>
                    </td>
                  </tr>
                </table>
                """.formatted(esc(href), esc(label));
    }

    private static String resolveSubjectPeriod(String billingPeriodLabel, LocalDate rentFrom, LocalDate rentThrough) {
        if (rentFrom != null && rentThrough != null && InvoiceTransferContentService.isMultiMonthSpan(rentFrom, rentThrough)) {
            return rentFrom.format(VN_DATE) + " - " + rentThrough.format(VN_DATE);
        }
        return "Tháng " + safeStr(billingPeriodLabel);
    }

    private static String resolveDisplayPeriod(InvoiceEmailPayload p) {
        if (p.invoiceType() == RoomBill.InvoiceType.RENT_AND_SERVICE
                && p.rentFrom() != null && p.rentThrough() != null) {
            if (InvoiceTransferContentService.isMultiMonthSpan(p.rentFrom(), p.rentThrough())) {
                return p.rentFrom().format(VN_DATE) + " – " + p.rentThrough().format(VN_DATE);
            }
            return p.rentFrom().format(VN_DATE) + " – " + p.rentThrough().format(VN_DATE) + " (Tháng " + safeStr(p.billingPeriodLabel()) + ")";
        }
        return "Tháng " + safeStr(p.billingPeriodLabel());
    }

    private static String buildElectricityDetail(RoomBillingService.UtilitySnapshot snap) {
        if (snap == null || !snap.includesElectricity() || snap.electricityStart() == null) {
            return "Tiền điện đã chốt từ module Điện";
        }
        return String.format("Chỉ số: %s → %s kWh · Tiêu thụ: %s kWh · Đơn giá: %s/kWh",
                fmtNum(snap.electricityStart()), fmtNum(snap.electricityEnd()),
                fmtNum(snap.electricityConsumption()), formatVnd(snap.electricityRate()));
    }

    private static String buildWaterDetail(RoomBillingService.UtilitySnapshot snap) {
        if (snap == null || !snap.includesWater()) {
            return "Tiền nước đã chốt từ module Nước";
        }
        if ("METER".equals(snap.waterMode()) && snap.waterStart() != null) {
            return String.format("Theo đồng hồ: %s → %s m³ · Tiêu thụ: %s m³ · Đơn giá: %s/m³",
                    fmtNum(snap.waterStart()), fmtNum(snap.waterEnd()),
                    fmtNum(snap.waterConsumption()), formatVnd(snap.waterRate()));
        }
        if ("PER_PERSON".equals(snap.waterMode())) {
            return String.format("Theo đầu người: %d người × %s/người",
                    snap.occupantCount() != null ? snap.occupantCount() : 0, formatVnd(snap.waterRate()));
        }
        return "Thu cố định theo phòng: " + formatVnd(snap.waterRate()) + "/tháng";
    }

    private record DecodedImage(String contentType, byte[] bytes) {}

    private static DecodedImage decodeDataUrl(String dataUrl) {
        Matcher m = DATA_URL_IMAGE.matcher(dataUrl.trim());
        if (!m.matches()) return null;
        try {
            String mime = m.group(1).equalsIgnoreCase("image/jpg") ? "image/jpeg" : m.group(1).toLowerCase(Locale.ROOT);
            byte[] bytes = Base64.getDecoder().decode(m.group(2).replaceAll("\\s+", ""));
            return bytes.length > 0 ? new DecodedImage(mime, bytes) : null;
        } catch (IllegalArgumentException ex) {
            return null;
        }
    }

    private static String cleanRoomName(String roomNumber) {
        if (roomNumber == null || roomNumber.isBlank()) return "—";
        String clean = roomNumber.trim();
        if (clean.toLowerCase(Locale.ROOT).startsWith("phòng ")) {
            return clean.substring("phòng ".length()).trim();
        }
        return clean;
    }

    private static String formatRoomDisplay(String roomNumber) {
        if (roomNumber == null || roomNumber.isBlank()) return "Phòng";
        String clean = roomNumber.trim();
        if (clean.toLowerCase(Locale.ROOT).startsWith("phòng ")) return clean;
        return "Phòng " + clean;
    }

    private static String safeStr(String s) {
        return s == null ? "" : s;
    }

    private static String esc(String s) {
        if (s == null) return "";
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;");
    }

    private static String formatVnd(BigDecimal amount) {
        if (amount == null) return "0 đ";
        return NumberFormat.getInstance(Locale.forLanguageTag("vi-VN")).format(amount) + " đ";
    }

    private static String fmtNum(BigDecimal value) {
        if (value == null) return "—";
        return value.stripTrailingZeros().toPlainString();
    }
}
