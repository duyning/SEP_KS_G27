/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho hóa đơn và công nợ · email · dịch vụ.
 * Phụ thuộc nội bộ gồm «RoomBillingRequest.java», «BankAccount.java», «RoomBill.java», «Service.java», «MessagingService.java».
 * Được tham chiếu từ «BillingNotificationService.java», «ContractSigningEmail.java», «DepositEmailNotifications.java», «PropertyGroupInvitationEmail.java», «BillingSeedAndEmailAllowlistTests.java», «DepositOutcomeTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «BillingEmailService», «EmailResult», «ServiceLineItem», «PaymentConfirmationEmailPayload», «InvoiceEmailPayload», «isTestMode», «allowlist».
 * BillingEmailService.java · F01731 · docs/modules/M02.md.
 */
package org.hlrcs.service;

import jakarta.activation.DataHandler;
import jakarta.mail.Message;
import jakarta.mail.MessagingException;
import jakarta.mail.Part;
import jakarta.mail.internet.ContentType;
import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeBodyPart;
import jakarta.mail.internet.MimeMessage;
import jakarta.mail.internet.MimeMultipart;
import jakarta.mail.util.ByteArrayDataSource;
import org.hlrcs.dto.request.RoomBillingRequest;
import org.hlrcs.entity.BankAccount;
import org.hlrcs.entity.RoomBill;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.text.NumberFormat;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Base64;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

/* Cung cấp «BillingEmailService» trong phạm vi hóa đơn và công nợ · email · dịch vụ. */
/**
 * Branded NestHub HTML + plain-text invoice email delivery service.
 *
 * Key guarantees:
 * - Clean table-based HTML layout with inline CSS (max-width 600px, #F5F7F8 outer bg, #FFFFFF card, NestHub teal #0D9488).
 * - Strictly separates RENT_AND_SERVICE and UTILITIES templates on a shared branded shell.
 * - Zero technical invoice codes (#043), UUIDs, or "Mã hóa đơn" rows exposed in visible email text
 *   (invoice ID is retained strictly in DB, API, audit log, and the CTA deep-link URL).
 * - Links the embedded logo and VietQR to the HTML using unique MIME Content-IDs.
 * - Includes a QR attachment for email clients that hide inline images.
 * - Validates PNG/image magic bytes before embedding; never embeds localhost URLs or SVG images.
 * - Never stamps official invoices with real bank details as test invoices; only shows the test warning
 *   banner when testMode is enabled for simulated/test-fixture accounts or test payloads without real bank details.
 */
@Service
public class BillingEmailService {
    private static final Logger log = LoggerFactory.getLogger(BillingEmailService.class);
    private static final DateTimeFormatter VN_DATE = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final ZoneId VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[A-Za-z0-9._%+\\-]+@[A-Za-z0-9.\\-]+\\.[A-Za-z]{2,}$");
    private static final Pattern DATA_URL_IMAGE = Pattern.compile("^data:(image/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=\\s]+)$");

    private static final String QR_IMAGE_NAME = "payment-qr";
    private static final String LOGO_IMAGE_NAME = "nesthub-logo";
    public static final String TEST_WARNING_TEXT = "ĐÂY LÀ HÓA ĐƠN KIỂM THỬ. VUI LÒNG KHÔNG CHUYỂN TIỀN.";

    private final ObjectProvider<JavaMailSender> mailSender;
    private final String fromAddress;
    private final String publicAppUrl;
    private final boolean testMode;
    private final Set<String> allowlist;
    private final boolean sendPaymentConfirmationEmail;

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý email. */
    public record EmailResult(boolean success, String errorReason) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý dịch vụ. */
    public record ServiceLineItem(
            String label,
            String billingMethod,
            Integer cycleMonths,
            LocalDate periodFrom,
            LocalDate periodThrough,
            BigDecimal quantity,
            BigDecimal unitPrice,
            BigDecimal amount
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý thanh toán · email. */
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

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý hóa đơn · email. */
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
            String qrImageContentType,
            List<ServiceLineItem> serviceItems,
            Integer billingCycleMonths
    ) {
        /*
         * Khởi tạo «InvoiceEmailPayload» và nhận cấu hình hoặc phụ thuộc qua tham số.
         * Đầu vào gồm «toEmail» (String), «tenantName» (String), «propertyName» (String), «roomNumber» (String), «billCode» (String), «billingPeriodLabel» (String), «invoiceType» (RoomBill.InvoiceType), «issuedAt» (Instant), «dueDate» (LocalDate), «overdue» (boolean), «reminder» (boolean), «rentFrom» (LocalDate), «rentThrough» (LocalDate), «rentAmount» (BigDecimal), «includesElectricity» (boolean), «electricityAmount» (BigDecimal), «includesWater» (boolean), «waterAmount» (BigDecimal), «utilitySnapshot» (RoomBillingService.UtilitySnapshot), «charges» (List<RoomBillingRequest.Charge>), «totalAmount» (BigDecimal), «paidAmount» (BigDecimal), «outstanding» (BigDecimal), «billId» (Long), «paymentQr» (PropertyBillingConfigService.PaymentQrView), «qrImageBytes» (byte[]), «qrImageContentType» (String).
         * Thao tác chính đi qua «this».
         */
        /**
         * Backward-compatible 27-argument constructor preserved for existing callers and tests.
         */
        public InvoiceEmailPayload(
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
        ) {
            this(toEmail, tenantName, propertyName, roomNumber, billCode, billingPeriodLabel, invoiceType,
                    issuedAt, dueDate, overdue, reminder, rentFrom, rentThrough, rentAmount,
                    includesElectricity, electricityAmount, includesWater, waterAmount,
                    utilitySnapshot, charges, totalAmount, paidAmount, outstanding, billId,
                    paymentQr, qrImageBytes, qrImageContentType, List.of(), null);
        }
    }

    /*
     * Khởi tạo «BillingEmailService» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «mailSender» (ObjectProvider<JavaMailSender>), «configuredFrom» (String), «mailUsername» (String), «publicAppUrl» (String).
     * Thao tác chính đi qua «this».
     */
    public BillingEmailService(
            ObjectProvider<JavaMailSender> mailSender,
            String configuredFrom,
            String mailUsername,
            String publicAppUrl) {
        this(mailSender, "", configuredFrom, mailUsername, publicAppUrl, false, "", false);
    }

    /*
     * Khởi tạo «BillingEmailService» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «mailSender» (ObjectProvider<JavaMailSender>), «billingFrom» (String @Value(…)), «registrationFrom» (String @Value(…)), «mailUsername» (String @Value(…)), «publicAppUrl» (String @Value(…)), «testMode» (boolean @Value(…)), «allowlistRaw» (String @Value(…)), «sendPaymentConfirmationEmail» (boolean @Value(…)).
     * Thao tác chính đi qua «billingFrom.isBlank», «billingFrom.trim», «isValidEmail», «mailUsername.trim», «registrationFrom.trim».
     */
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

    /*
     * Kiểm tra điều kiện «isTestMode» trong phạm vi hóa đơn và công nợ · email · dịch vụ.
     * Trả về «boolean» với các giá trị trực tiếp như «testMode».
     * Điểm gọi trong mã gồm «ContractSigningEmail.sendInvitation», «DepositEmailNotifications.drain», «PropertyGroupInvitationEmail.sendInvitation».
     */
    public boolean isTestMode() {
        return testMode;
    }

    /*
     * Xử lý «allowlist» trong phạm vi hóa đơn và công nợ · email · dịch vụ.
     * Trả về «Set<String>» với các giá trị trực tiếp như «allowlist».
     */
    public Set<String> allowlist() {
        return allowlist;
    }

    /*
     * Kiểm tra điều kiện «isPaymentConfirmationEmailEnabled» trong phạm vi thanh toán · email.
     * Trả về «boolean» với các giá trị trực tiếp như «sendPaymentConfirmationEmail».
     * Điểm gọi trong mã gồm «BillingNotificationService.notifyPaymentConfirmed».
     */
    public boolean isPaymentConfirmationEmailEnabled() {
        return sendPaymentConfirmationEmail;
    }

    /*
     * Thao tác chính đi qua «email.isBlank», «allowlist.isEmpty», «allowlist.contains», «email.trim».
     * Đầu vào gồm «email» · địa chỉ thư điện tử (String).
     * Trả về «boolean» với các giá trị trực tiếp như «false», «true».
     * Điểm dừng trong thân hàm gồm «(email == null || email.isBlank()) → trả về sớm», «(allowlist.isEmpty()) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingEmailService.sendInvoiceEmail», «BillingEmailService.sendPaymentConfirmationEmail», «BillingNotificationService.notifyPaymentConfirmed».
     */
    public boolean isRecipientAllowed(String email) {
        if (email == null || email.isBlank()) return false;
        if (allowlist.isEmpty()) return true;
        return allowlist.contains(email.trim().toLowerCase(Locale.ROOT));
    }

    /*
     * Thao tác chính đi qua «mailSender.getIfAvailable», «effectiveFrom».
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «BillingNotificationService.previewBatch», «BillingNotificationService.notifyPaymentConfirmed», «BillingNotificationService.buildChannelOptions».
     */
    public boolean isConfigured() {
        return mailSender.getIfAvailable() != null && !effectiveFrom().isBlank();
    }

    /*
     * Thao tác chính đi qua «EMAIL_PATTERN.matcher», «email.trim».
     * Đầu vào gồm «email» · địa chỉ thư điện tử (String).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «BillingEmailService.BillingEmailService», «BillingEmailService.sendInvoiceEmail», «BillingEmailService.sendPaymentConfirmationEmail».
     */
    public static boolean isValidEmail(String email) {
        return email != null && EMAIL_PATTERN.matcher(email.trim()).matches();
    }

    /*
     * Xử lý «effectiveFrom» trong phạm vi hóa đơn và công nợ · email · dịch vụ.
     * Trả về «String» với các giá trị trực tiếp như «fromAddress».
     * Điểm gọi trong mã gồm «BillingEmailService.isConfigured», «BillingEmailService.sendInvoiceEmail», «BillingEmailService.sendPaymentConfirmationEmail».
     */
    public String effectiveFrom() {
        return fromAddress;
    }

    /*
     * Xử lý «publicUrl» trong phạm vi hóa đơn và công nợ · email · dịch vụ.
     * Trả về «String» với các giá trị trực tiếp như «publicAppUrl».
     */
    public String publicUrl() {
        return publicAppUrl;
    }

    /*
     * Thao tác chính đi qua «publicAppUrl.toLowerCase», «lower.isBlank», «lower.contains».
     * Trả về «boolean».
     */
    public boolean isLocalhostPublicUrl() {
        String lower = publicAppUrl.toLowerCase(Locale.ROOT);
        return lower.isBlank()
                || lower.contains("://localhost")
                || lower.contains("://127.0.0.1")
                || lower.contains("://0.0.0.0");
    }

    /*
     * Thao tác chính đi qua «publicAppUrl.isBlank».
     * Đầu vào gồm «billId» (Long).
     * Trả về «String».
     * Điểm dừng trong thân hàm gồm «(publicAppUrl.isBlank()) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingEmailService.buildPaymentConfirmationHtml», «BillingEmailService.buildHtml», «BillingEmailService.buildPlainText».
     */
    public String billUrl(Long billId) {
        if (publicAppUrl.isBlank()) return "/my-bills?billId=" + billId;
        return publicAppUrl + "/my-bills?billId=" + billId;
    }

    /*
     * Thao tác chính đi qua «isSimulatedPaymentAccount», «qr.bankConfigured».
     * Đầu vào gồm «qr» (PropertyBillingConfigService.PaymentQrView).
     * Trả về «boolean» với các giá trị trực tiếp như «true».
     * Điểm dừng trong thân hàm gồm «(isSimulatedPaymentAccount(qr)) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingEmailService.subjectFor», «BillingEmailService.buildHtml», «BillingEmailService.buildPlainText».
     */
    /**
     * Determines whether an invoice uses simulated/test-fixture receiving details.
     * Official invoices with real landlord bank details NEVER display the test warning banner.
     */
    public boolean shouldShowTestWarning(PropertyBillingConfigService.PaymentQrView qr) {
        if (isSimulatedPaymentAccount(qr)) {
            return true;
        }
        return testMode && (qr == null || !qr.bankConfigured());
    }

    /*
     * Thao tác chính đi qua «qr.bankConfigured», «safeStr», «qr.bankName», «qr.accountHolder», «qr.accountNumber».
     * Đầu vào gồm «qr» (PropertyBillingConfigService.PaymentQrView).
     * Trả về «boolean» với các giá trị trực tiếp như «false», «true».
     * Điểm dừng trong thân hàm gồm «(qr == null || !qr.bankConfigured()) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingEmailService.shouldShowTestWarning».
     */
    public static boolean isSimulatedPaymentAccount(PropertyBillingConfigService.PaymentQrView qr) {
        if (qr == null || !qr.bankConfigured()) return false;
        String combined = (safeStr(qr.bankName()) + " " + safeStr(qr.accountHolder()) + " " + safeStr(qr.accountNumber()))
                .toUpperCase(Locale.ROOT);
        if (combined.contains("KHONG CHUYEN TIEN")
                || combined.contains("KHÔNG CHUYỂN TIỀN")
                || combined.contains("DO NOT TRANSFER")
                || combined.contains("NGÂN HÀNG TEST")
                || combined.contains("NGAN HANG TEST")
                || combined.contains("CHU TRO TEST")
                || combined.contains("TEST QR")
                || combined.contains("MOCK")
                || combined.contains("FAKE")
                || combined.contains("DEMO")) {
            return true;
        }
        String accDigits = safeStr(qr.accountNumber()).replaceAll("\\s+", "");
        return accDigits.startsWith("00000000")
                || "1234567890".equals(accDigits)
                || "0123456789".equals(accDigits)
                || "9999999999".equals(accDigits);
    }

    /*
     * Thao tác chính đi qua «subjectFor».
     * Đầu vào gồm «roomNumber» (String), «billingPeriodLabel» (String), «reminder» (boolean).
     * Trả về «String».
     * Điểm gọi trong mã gồm «BillingEmailService.subjectFor», «BillingEmailService.sendInvoiceEmail».
     */
    public String subjectFor(String roomNumber, String billingPeriodLabel, boolean reminder) {
        return subjectFor(roomNumber, billingPeriodLabel, RoomBill.InvoiceType.LEGACY_COMBINED, reminder);
    }

    /*
     * Thao tác chính đi qua «subjectFor».
     * Đầu vào gồm «roomNumber» (String), «billingPeriodLabel» (String), «invoiceType» (RoomBill.InvoiceType), «reminder» (boolean).
     * Trả về «String».
     * Điểm gọi trong mã gồm «BillingEmailService.subjectFor», «BillingEmailService.sendInvoiceEmail».
     */
    public String subjectFor(String roomNumber, String billingPeriodLabel, RoomBill.InvoiceType invoiceType, boolean reminder) {
        return subjectFor(roomNumber, billingPeriodLabel, null, null, null, invoiceType, reminder);
    }

    /*
     * Thao tác chính đi qua «shouldShowTestWarning», «p.paymentQr», «isServiceOnlyRentBill», «buildSubject», «p.roomNumber».
     * Đầu vào gồm «p» (InvoiceEmailPayload).
     * Trả về «String».
     * Điểm dừng trong thân hàm gồm «(p == null) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingEmailService.subjectFor», «BillingEmailService.sendInvoiceEmail».
     */
    public String subjectFor(InvoiceEmailPayload p) {
        if (p == null) return (testMode ? "[TEST] " : "") + "[NestHub] Hóa đơn";
        boolean showTestPrefix = shouldShowTestWarning(p.paymentQr());
        boolean serviceOnly = isServiceOnlyRentBill(p);
        return buildSubject(
                p.roomNumber(),
                p.billingPeriodLabel(),
                p.rentFrom(),
                p.rentThrough(),
                p.invoiceType(),
                p.reminder(),
                serviceOnly,
                showTestPrefix
        );
    }

    /*
     * Thao tác chính đi qua «buildSubject».
     * Đầu vào gồm «roomNumber» (String), «billingPeriodLabel» (String), «rentFrom» (LocalDate), «rentThrough» (LocalDate), «billCode» (String), «invoiceType» (RoomBill.InvoiceType), «reminder» (boolean).
     * Trả về «String».
     * Điểm gọi trong mã gồm «BillingEmailService.subjectFor», «BillingEmailService.sendInvoiceEmail».
     */
    public String subjectFor(
            String roomNumber,
            String billingPeriodLabel,
            LocalDate rentFrom,
            LocalDate rentThrough,
            String billCode,
            RoomBill.InvoiceType invoiceType,
            boolean reminder) {
        return buildSubject(roomNumber, billingPeriodLabel, rentFrom, rentThrough, invoiceType, reminder, false, testMode);
    }

    /*
     * Thao tác chính đi qua «cleanRoomName», «resolveSubjectPeriod», «safeStr», «formatRoomDisplay».
     * Đầu vào gồm «roomNumber» (String), «billingPeriodLabel» (String), «rentFrom» (LocalDate), «rentThrough» (LocalDate), «invoiceType» (RoomBill.InvoiceType), «reminder» (boolean), «serviceOnly» (boolean), «includeTestPrefix» (boolean).
     * Trả về «String».
     * Điểm dừng trong thân hàm gồm «(reminder) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingEmailService.subjectFor».
     */
    private static String buildSubject(
            String roomNumber,
            String billingPeriodLabel,
            LocalDate rentFrom,
            LocalDate rentThrough,
            RoomBill.InvoiceType invoiceType,
            boolean reminder,
            boolean serviceOnly,
            boolean includeTestPrefix) {
        String roomName = cleanRoomName(roomNumber);
        String prefix = includeTestPrefix ? "[TEST] " : "";
        RoomBill.InvoiceType effectiveType = invoiceType != null ? invoiceType : RoomBill.InvoiceType.LEGACY_COMBINED;
        String periodText = resolveSubjectPeriod(billingPeriodLabel, rentFrom, rentThrough);

        if (reminder) {
            return prefix + "[NestHub] Nhắc thanh toán hóa đơn - " + roomName + " - " + periodText;
        }

        return switch (effectiveType) {
            case UTILITIES ->
                    prefix + "[NestHub] Hóa đơn điện nước phòng " + roomName + " - Tháng " + safeStr(billingPeriodLabel);
            case RENT_AND_SERVICE -> {
                String label = serviceOnly ? "Hóa đơn dịch vụ" : "Hóa đơn tiền phòng và dịch vụ";
                yield prefix + "[NestHub] " + label + " - " + roomName + " - " + periodText;
            }
            case LEGACY_COMBINED ->
                    prefix + "[NestHub] Hóa đơn " + formatRoomDisplay(roomNumber) + " - Tháng " + safeStr(billingPeriodLabel);
        };
    }

    /*
     * Thao tác chính đi qua «safeStr», «clean.startsWith», «clean.isBlank».
     * Đầu vào gồm «roomOrPeriodLabel» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «BillingEmailService.sendPaymentConfirmationEmail».
     */
    public String paymentConfirmationSubjectFor(String roomOrPeriodLabel) {
        String clean = safeStr(roomOrPeriodLabel).trim();
        if (clean.startsWith("#")) clean = "";
        String suffix = clean.isBlank() ? "" : " - " + clean;
        return (testMode ? "[TEST] " : "") + "[NestHub] Xác nhận đã nhận thanh toán" + suffix;
    }

    /*
     * Thao tác chính đi qua «sendInvoiceEmail», «Instant.now».
     * Đầu vào gồm «toEmail» (String), «tenantName» (String), «propertyName» (String), «roomNumber» (String), «monthLabel» (String), «billCode» (String), «outstanding» (BigDecimal), «dueDate» (LocalDate), «billId» (Long).
     * Trả về «EmailResult».
     */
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

    /*
     * Thao tác chính đi qua «sendInvoiceEmail».
     * Đầu vào gồm «payload» (InvoiceEmailPayload).
     * Trả về «EmailResult».
     * Điểm gọi trong mã gồm «BillingEmailService.sendBillEmail», «BillingEmailService.sendInvoiceEmail», «BillingNotificationService.dispatchBillInternal».
     */
    public EmailResult sendInvoiceEmail(InvoiceEmailPayload payload) {
        return sendInvoiceEmail(payload, true);
    }

    /*
     * Thao tác chính đi qua «mailSender.getIfAvailable», «effectiveFrom», «from.isBlank», «isValidEmail», «payload.toEmail».
     * Đầu vào gồm «payload» (InvoiceEmailPayload), «hasPortalAccess» (boolean).
     * Trả về «EmailResult».
     * Điểm dừng trong thân hàm gồm «(sender == null || from.isBlank()) → trả về sớm», «(payload == null || !isValidEmail(payload.toEmail())) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingEmailService.sendBillEmail», «BillingEmailService.sendInvoiceEmail», «BillingNotificationService.dispatchBillInternal».
     */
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

        BigDecimal outstanding = payload.outstanding() != null ? payload.outstanding() : BigDecimal.ZERO;
        byte[] inlineQrBytes = payload.qrImageBytes();
        String inlineQrMime = payload.qrImageContentType();

        // Fallback decode from data URL if caller did not pass raw PNG bytes directly
        if ((inlineQrBytes == null || inlineQrBytes.length == 0)
                && outstanding.signum() > 0
                && payload.paymentQr() != null
                && !payload.paymentQr().paid()
                && payload.paymentQr().qrDataUrl() != null) {
            var decoded = decodeDataUrl(payload.paymentQr().qrDataUrl());
            if (decoded != null) {
                inlineQrBytes = decoded.bytes();
                inlineQrMime = decoded.contentType();
            }
        }

        // Strict image validation: never attach corrupt/empty bytes or broken QR CID
        boolean qrExpected = outstanding.signum() > 0
                && payload.paymentQr() != null
                && payload.paymentQr().bankConfigured()
                && !payload.paymentQr().paid()
                && ((payload.paymentQr().qrPayload() != null && !payload.paymentQr().qrPayload().isBlank())
                        || (inlineQrBytes != null && inlineQrBytes.length > 0));

        if (inlineQrBytes != null && inlineQrBytes.length > 0) {
            String effectiveMime = (inlineQrMime == null || inlineQrMime.isBlank()) ? "image/png" : inlineQrMime.trim().toLowerCase(Locale.ROOT);
            if (!isValidImageBytes(inlineQrBytes, effectiveMime)) {
                log.error("Refusing to send invoice email with invalid QR image bytes: billId={} size={} mime={}",
                        payload.billId(), inlineQrBytes.length, effectiveMime);
                return new EmailResult(false, "Ảnh mã QR thanh toán không hợp lệ. Vui lòng thử lại hoặc kiểm tra thiết lập thanh toán.");
            }
            inlineQrMime = effectiveMime;
        } else if (qrExpected) {
            log.error("Refusing to send invoice email claiming VietQR ready without QR PNG bytes: billId={}", payload.billId());
            return new EmailResult(false, "Không thể tạo ảnh mã QR VietQR cho hóa đơn. Vui lòng thử lại.");
        }

        String qrContentId = inlineQrBytes != null && inlineQrBytes.length > 0 && qrExpected
                ? newContentId(QR_IMAGE_NAME) : null;
        byte[] logoBytes = NestHubBrandLogoRenderer.getLogoPngBytes();
        String logoContentId = isValidImageBytes(logoBytes, "image/png") ? newContentId(LOGO_IMAGE_NAME) : null;

        String subject = subjectFor(payload);
        String html = buildHtml(payload, qrContentId, logoContentId, hasPortalAccess);
        String plainText = buildPlainText(payload, hasPortalAccess);

        try {
            var mime = sender.createMimeMessage();
            List<InlineImagePart> inlineImages = new ArrayList<>();
            if (logoContentId != null) {
                inlineImages.add(new InlineImagePart(logoContentId, logoBytes, "nesthub-logo.png", "image/png"));
            }
            InlineImagePart qrImage = null;
            if (qrContentId != null) {
                qrImage = new InlineImagePart(qrContentId, inlineQrBytes, filenameForMime(inlineQrMime), inlineQrMime);
                inlineImages.add(qrImage);
            }
            populateMimeMessage(mime, from, payload.toEmail().trim(), subject, plainText, html, inlineImages, qrImage);
            String messageId = mime.getMessageID();
            sender.send(mime);
            log.info("SMTP accepted invoice email billId={} reminder={} hasQr={} messageId={}",
                    payload.billId(), payload.reminder(), qrContentId != null, messageId);
            return new EmailResult(true, null);
        } catch (MailException | MessagingException ex) {
            log.warn("Invoice email delivery failed billId={}: {}", payload.billId(), ex.getMessage());
            return new EmailResult(false, "Không gửi được email: " + ex.getMessage());
        }
    }

    /*
     * Thao tác chính đi qua «mailSender.getIfAvailable», «effectiveFrom», «from.isBlank», «isValidEmail», «payload.toEmail».
     * Đầu vào gồm «payload» (PaymentConfirmationEmailPayload).
     * Trả về «EmailResult».
     * Điểm dừng trong thân hàm gồm «(sender == null || from.isBlank()) → trả về sớm», «(payload == null || !isValidEmail(payload.toEmail())) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingNotificationService.notifyPaymentConfirmed», «BillingSeedAndEmailAllowlistTests.devEmailTestModeSubjectsWarningBannerAndStrictRecipientAllowlist».
     */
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
        String subject = paymentConfirmationSubjectFor(
                cleanRoomName(payload.roomNumber()) + " - Tháng " + safeStr(payload.billingPeriodLabel()));
        byte[] logoBytes = NestHubBrandLogoRenderer.getLogoPngBytes();
        String logoContentId = isValidImageBytes(logoBytes, "image/png") ? newContentId(LOGO_IMAGE_NAME) : null;
        String html = buildPaymentConfirmationHtml(payload, logoContentId);
        String plainText = buildPaymentConfirmationPlainText(payload);
        try {
            var mime = sender.createMimeMessage();
            List<InlineImagePart> inlineImages = logoContentId != null
                    ? List.of(new InlineImagePart(logoContentId, logoBytes, "nesthub-logo.png", "image/png"))
                    : List.of();
            populateMimeMessage(mime, from, payload.toEmail().trim(), subject, plainText, html, inlineImages, null);
            sender.send(mime);
            log.info("Dispatched payment confirmation email billId={} to={}", payload.billId(), payload.toEmail());
            return new EmailResult(true, null);
        } catch (MailException | MessagingException ex) {
            log.warn("Payment confirmation email failed billId={}: {}", payload.billId(), ex.getMessage());
            return new EmailResult(false, "Không gửi được email xác nhận thanh toán: " + ex.getMessage());
        }
    }

    // ---- Shared Branded Email Shell & Templates ----

    /*
     * Thao tác chính đi qua «buildPaymentConfirmationHtml», «newContentId».
     * Đầu vào gồm «p» (PaymentConfirmationEmailPayload).
     * Trả về «String».
     * Điểm gọi trong mã gồm «BillingEmailService.sendPaymentConfirmationEmail», «BillingEmailService.buildPaymentConfirmationHtml».
     */
    public String buildPaymentConfirmationHtml(PaymentConfirmationEmailPayload p) {
        return buildPaymentConfirmationHtml(p, newContentId(LOGO_IMAGE_NAME));
    }

    /*
     * Thao tác chính đi qua «formatRoomDisplay», «p.roomNumber», «p.invoiceType», «p.paidOn», «LocalDate.now».
     * Đầu vào gồm «p» (PaymentConfirmationEmailPayload), «logoContentId» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «BillingEmailService.sendPaymentConfirmationEmail», «BillingEmailService.buildPaymentConfirmationHtml».
     */
    private String buildPaymentConfirmationHtml(PaymentConfirmationEmailPayload p, String logoContentId) {
        String roomDisplay = formatRoomDisplay(p.roomNumber());
        String typeDisplay = p.invoiceType() == RoomBill.InvoiceType.UTILITIES
                ? "Hóa đơn tiền điện & nước"
                : p.invoiceType() == RoomBill.InvoiceType.RENT_AND_SERVICE ? "Hóa đơn tiền phòng & dịch vụ" : "Hóa đơn tiền phòng";
        String paidOnText = p.paidOn() != null ? p.paidOn().format(VN_DATE) : LocalDate.now(VN_ZONE).format(VN_DATE);
        String link = billUrl(p.billId());
        BigDecimal open = p.outstanding() != null ? p.outstanding() : BigDecimal.ZERO;

        StringBuilder body = new StringBuilder();
        body.append("<p style=\"margin:0 0 8px;font-size:15px;line-height:1.55;color:#0f172a;\">Xin chào <strong>")
                .append(esc(p.tenantName())).append("</strong>,</p>");
        body.append("<p style=\"margin:0 0 20px;font-size:15px;line-height:1.6;color:#475569;\">Chủ trọ đã xác nhận nhận khoản thanh toán <strong>")
                .append(esc(formatVnd(p.confirmedAmount()))).append("</strong> cho ")
                .append(esc(typeDisplay.toLowerCase(Locale.ROOT))).append(" kỳ tháng ")
                .append(esc(safeStr(p.billingPeriodLabel()))).append(" (")
                .append(open.signum() == 0 ? "đã thanh toán đủ" : "thanh toán một phần")
                .append(").</p>");

        body.append(renderHeroAmountCard(
                "SỐ TIỀN ĐÃ XÁC NHẬN",
                formatVnd(p.confirmedAmount()),
                open.signum() == 0 ? "Đã thanh toán đủ" : "Còn lại: " + formatVnd(open),
                open.signum() == 0 ? "#065f46" : "#92400e",
                open.signum() == 0 ? "#ecfdf5" : "#fffbeb"
        ));

        StringBuilder metaRows = new StringBuilder();
        appendMetaRow(metaRows, "Nhà trọ", p.propertyName(), false);
        appendMetaRow(metaRows, "Phòng", roomDisplay, true);
        appendMetaRow(metaRows, "Kỳ thanh toán", "Tháng " + safeStr(p.billingPeriodLabel()), true);
        appendMetaRow(metaRows, "Ngày xác nhận", paidOnText + " (" + safeStr(p.paymentMethodLabel() != null ? p.paymentMethodLabel() : "Chuyển khoản") + ")", true);
        appendMetaRow(metaRows, "Tổng hóa đơn", formatVnd(p.totalAmount()), true);
        appendMetaRow(metaRows, "Đã thanh toán", formatVnd(p.paidAmount()), true);
        appendMetaRow(metaRows, "Còn phải thanh toán", formatVnd(open), true);
        body.append(wrapMetaCard(metaRows.toString()));

        body.append(renderCtaButton(link, "Xem chi tiết hóa đơn"));

        return renderEmailShell(
                "Xác nhận thanh toán",
                "Tháng " + safeStr(p.billingPeriodLabel()),
                body.toString(),
                logoContentId,
                true,
                testMode, false
        );
    }

    /*
     * Thao tác chính đi qua «buildHtml», «newContentId».
     * Đầu vào gồm «p» (InvoiceEmailPayload), «hasInlineQr» (boolean).
     * Trả về «String».
     * Điểm gọi trong mã gồm «BillingEmailService.sendInvoiceEmail», «BillingEmailService.buildHtml».
     */
    public String buildHtml(InvoiceEmailPayload p, boolean hasInlineQr) {
        return buildHtml(p, hasInlineQr ? newContentId(QR_IMAGE_NAME) : null, newContentId(LOGO_IMAGE_NAME), true);
    }

    /*
     * Thao tác chính đi qua «formatRoomDisplay», «p.roomNumber», «p.issuedAt», «LocalDate.now», «p.dueDate».
     * Đầu vào gồm «p» (InvoiceEmailPayload), «qrContentId» (String), «logoContentId» (String), «hasPortalAccess» (boolean).
     * Trả về «String».
     * Điểm gọi trong mã gồm «BillingEmailService.sendInvoiceEmail», «BillingEmailService.buildHtml».
     */
    private String buildHtml(InvoiceEmailPayload p, String qrContentId, String logoContentId, boolean hasPortalAccess) {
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
        boolean isServiceOnly = isServiceOnlyRentBill(p);
        boolean isPaid = outstanding.signum() <= 0;

        String invoiceTitle = isUtilities
                ? "Hóa đơn tiền điện & nước"
                : isServiceOnly ? "Hóa đơn dịch vụ theo hợp đồng"
                : isRentService ? "Hóa đơn tiền phòng & dịch vụ" : "Hóa đơn tiền phòng";

        String periodRowLabel = isUtilities ? "Kỳ sử dụng" : "Kỳ thanh toán";
        String periodRowValue = resolveDisplayPeriod(p);
        String headerPeriod = p.reminder()
                ? (p.overdue() ? "Nhắc thanh toán · Quá hạn · " + periodRowValue : "Nhắc thanh toán · " + periodRowValue)
                : periodRowValue;

        StringBuilder body = new StringBuilder();

        // Greeting (zero #043 or technical identifiers!)
        body.append("<p style=\"margin:0 0 8px;font-size:15px;line-height:1.55;color:#0f172a;\">Xin chào <strong>")
                .append(esc(p.tenantName())).append("</strong>,</p>");

        String greetingLead;
        if (isPaid) {
            greetingLead = "Hóa đơn " + esc(invoiceTitle.toLowerCase(Locale.ROOT)) + " (" + esc(periodRowValue)
                    + ") của bạn đã được thanh toán đủ. Cảm ơn bạn đã hoàn tất đúng hạn.";
        } else if (p.reminder()) {
            greetingLead = "Chủ trọ gửi lời nhắc thanh toán cho " + esc(invoiceTitle.toLowerCase(Locale.ROOT))
                    + " (" + esc(periodRowValue) + ") của bạn."
                    + (p.overdue() ? " Hóa đơn đã quá hạn thanh toán, vui lòng thanh toán sớm." : " Vui lòng thanh toán trước ngày đến hạn.");
        } else {
            greetingLead = "Chủ trọ đã gửi " + esc(invoiceTitle.toLowerCase(Locale.ROOT))
                    + " " + esc(periodRowValue.toLowerCase(Locale.ROOT)) + " của bạn. Vui lòng thanh toán trước ngày đến hạn.";
        }
        body.append("<p style=\"margin:0 0 20px;font-size:15px;line-height:1.6;color:#475569;\">").append(greetingLead).append("</p>");

        // Payment Summary Hero Card (28–32px prominent amount + due date)
        String dueChipText = isPaid
                ? "Đã thanh toán"
                : (p.overdue() ? "Quá hạn · Hạn thanh toán " + dueText : "Hạn thanh toán: " + dueText);
        String dueChipColor = isPaid ? "#065f46" : (p.overdue() ? "#b91c1c" : "#0f766e");
        String dueChipBg = isPaid ? "#ecfdf5" : (p.overdue() ? "#fef2f2" : "#ffffff");
        body.append(renderHeroAmountCard(
                isPaid ? "TRẠNG THÁI THANH TOÁN" : "SỐ TIỀN CẦN THANH TOÁN",
                isPaid ? "Đã thanh toán" : formatVnd(outstanding),
                dueChipText,
                dueChipColor,
                dueChipBg
        ));

        // Clean Invoice Information (ONLY 4 rows — no Mã hóa đơn, no redundant Loại hóa đơn / Hạn thanh toán)
        StringBuilder metaRows = new StringBuilder();
        appendMetaRow(metaRows, "Nhà trọ", p.propertyName(), false);
        appendMetaRow(metaRows, "Phòng", roomDisplay, true);
        appendMetaRow(metaRows, periodRowLabel, periodRowValue, true);
        appendMetaRow(metaRows, "Ngày phát hành", issuedText, true);
        body.append(wrapMetaCard(metaRows.toString()));

        // Type-Specific Invoice Items (STRICTLY SEPARATED)
        String itemsHeading = isUtilities
                ? "Chi tiết tiền điện & nước"
                : isServiceOnly ? "Chi tiết dịch vụ theo hợp đồng" : "Chi tiết tiền phòng & dịch vụ";
        StringBuilder itemsRows = new StringBuilder();

        if (!isUtilities) {
            if (p.rentAmount() != null && p.rentAmount().signum() > 0) {
                String cycleText = resolveRentCycleDescription(p);
                String spanText = (p.rentFrom() != null && p.rentThrough() != null)
                        ? p.rentFrom().format(VN_DATE) + " – " + p.rentThrough().format(VN_DATE)
                        : "Tháng " + safeStr(p.billingPeriodLabel());
                String detail = cycleText.isBlank() ? spanText : (cycleText + " · " + spanText);
                appendLineRow(itemsRows, "Tiền phòng", detail, formatVnd(p.rentAmount()), itemsRows.length() > 0);
            }
            if (p.serviceItems() != null && !p.serviceItems().isEmpty()) {
                for (var svc : p.serviceItems()) {
                    appendLineRow(itemsRows, svc.label(), buildServiceDetail(svc), formatVnd(svc.amount()), itemsRows.length() > 0);
                }
            } else if (p.charges() != null) {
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
            appendLineRow(itemsRows, "Khoản thu (" + periodRowValue + ")", "", formatVnd(total), false);
        }

        body.append("<div style=\"font-size:13px;font-weight:700;color:#0f172a;text-transform:uppercase;letter-spacing:0.04em;margin:22px 0 8px;\">")
                .append(esc(itemsHeading)).append("</div>");
        body.append("<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"width:100%;border-collapse:collapse;font-size:14.5px;border-top:1px solid #e2e8f0;border-bottom:1px solid #e2e8f0;\">")
                .append(itemsRows)
                .append("</table>");

        // Clean Total Section
        body.append("<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"width:100%;border-collapse:collapse;margin-top:12px;font-size:14.5px;\">")
                .append("<tr>")
                .append("<td style=\"padding:6px 4px;color:#64748b;\">Tổng hóa đơn</td>")
                .append("<td style=\"padding:6px 4px;text-align:right;font-weight:600;color:#0f172a;white-space:nowrap;\">").append(esc(formatVnd(total))).append("</td>")
                .append("</tr>")
                .append("<tr>")
                .append("<td style=\"padding:6px 4px;color:#64748b;\">Đã thanh toán</td>")
                .append("<td style=\"padding:6px 4px;text-align:right;font-weight:600;color:#059669;white-space:nowrap;\">").append(esc(formatVnd(paid))).append("</td>")
                .append("</tr>")
                .append("<tr>")
                .append("<td style=\"padding:10px 4px 4px;border-top:1px solid #e2e8f0;font-weight:700;font-size:15.5px;color:#0f172a;\">Còn phải thanh toán</td>")
                .append("<td style=\"padding:10px 4px 4px;border-top:1px solid #e2e8f0;text-align:right;font-weight:800;font-size:18px;color:")
                .append(isPaid ? "#059669" : "#0d9488").append(";white-space:nowrap;\">").append(esc(formatVnd(outstanding))).append("</td>")
                .append("</tr>")
                .append("</table>");

        // Payment Section (VietQR + Clean Bank Info — HIDDEN when paid / outstanding == 0)
        var qr = p.paymentQr();
        if (!isPaid && qr != null && qr.bankConfigured()) {
            boolean isDynamicVietQr = qr.qrPayload() != null && !qr.qrPayload().isBlank();
            boolean isStaticUploadedQr = !isDynamicVietQr && BankAccount.SetupMethod.UPLOADED_QR.name().equals(qr.setupMethod());

            body.append("<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"width:100%;margin-top:22px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;\">")
                    .append("<tr><td style=\"padding:20px;\">")
                    .append("<div style=\"font-size:16px;font-weight:700;color:#0f172a;margin:0 0 14px;text-align:center;\">")
                    .append(isStaticUploadedQr ? "Thông tin chuyển khoản" : "Thanh toán bằng VietQR")
                    .append("</div>");

            if (qrContentId != null) {
                body.append("<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"width:100%;margin:0 0 16px;\">")
                        .append("<tr><td align=\"center\">")
                        .append("<div style=\"display:inline-block;background:#ffffff;padding:12px;border:1px solid #e2e8f0;border-radius:12px;\">")
                        .append("<img src=\"cid:").append(qrContentId).append("\" alt=\"Quét VietQR để thanh toán\" width=\"240\" height=\"240\" style=\"display:block;width:240px;height:240px;max-width:100%;border:0;\" />")
                        .append("</div>")
                        .append("<p style=\"margin:8px 0 0;font-size:13px;color:#475569;\">Bạn cũng có thể mở ảnh VietQR đính kèm để quét.</p>")
                        .append("</td></tr></table>");
            }

            body.append("<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"width:100%;border-collapse:collapse;font-size:14px;background:#ffffff;border:1px solid #e2e8f0;border-radius:10px;\">");
            boolean firstRow = true;
            if (qr.bankName() != null && !qr.bankName().isBlank()) {
                appendPaymentInfoRow(body, "Ngân hàng", qr.bankName(), !firstRow, false);
                firstRow = false;
            }
            if (qr.accountHolder() != null && !qr.accountHolder().isBlank()) {
                appendPaymentInfoRow(body, "Chủ tài khoản", qr.accountHolder(), !firstRow, false);
                firstRow = false;
            }
            if (qr.accountNumber() != null && !qr.accountNumber().isBlank()) {
                appendPaymentInfoRow(body, "Số tài khoản", qr.accountNumber(), !firstRow, true);
                firstRow = false;
            }
            appendPaymentInfoRow(body, "Số tiền chuyển khoản", formatVnd(outstanding), !firstRow, false);
            if (qr.transferContent() != null && !qr.transferContent().isBlank()) {
                appendPaymentInfoRow(body, "Nội dung chuyển khoản", qr.transferContent(), true, true);
            }
            body.append("</table>");

            if (isStaticUploadedQr) {
                body.append("<p style=\"margin:12px 0 0;padding:10px 12px;background:#fffbeb;border:1px solid #fde68a;border-radius:8px;font-size:13px;color:#92400e;line-height:1.5;\">")
                        .append("Mã QR tĩnh không tự điền số tiền và nội dung. Vui lòng nhập đúng số tiền <strong>")
                        .append(esc(formatVnd(outstanding))).append("</strong> và nội dung chuyển khoản ở trên.")
                        .append("</p>");
            } else {
                body.append("<p style=\"margin:12px 0 0;font-size:13px;color:#64748b;text-align:center;line-height:1.5;\">")
                        .append("Mở ứng dụng ngân hàng, quét mã VietQR và kiểm tra lại số tiền cùng nội dung chuyển khoản trước khi xác nhận.")
                        .append("</p>");
            }

            body.append("</td></tr></table>");
        } else if (isPaid) {
            body.append("<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"width:100%;margin-top:20px;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:12px;\">")
                    .append("<tr><td style=\"padding:14px 16px;text-align:center;font-size:14px;font-weight:600;color:#065f46;\">")
                    .append("Hóa đơn đã thanh toán đủ — không cần chuyển khoản thêm.")
                    .append("</td></tr></table>");
        }

        if (hasPortalAccess) {
            body.append(renderCtaButton(billUrl(p.billId()), "Xem chi tiết hóa đơn"));
        }

        return renderEmailShell(
                invoiceTitle,
                headerPeriod,
                body.toString(),
                logoContentId,
                hasPortalAccess,
                shouldShowTestWarning(p.paymentQr()), automaticReconciliation(p.paymentQr())
        );
    }

    /*
     * Thao tác chính đi qua «buildPlainText».
     * Đầu vào gồm «p» (InvoiceEmailPayload).
     * Trả về «String».
     * Điểm gọi trong mã gồm «BillingEmailService.sendInvoiceEmail», «BillingEmailService.buildPlainText».
     */
    public String buildPlainText(InvoiceEmailPayload p) {
        return buildPlainText(p, true);
    }

    /*
     * Thao tác chính đi qua «shouldShowTestWarning», «p.paymentQr», «sb.append», «p.invoiceType», «isServiceOnlyRentBill».
     * Đầu vào gồm «p» (InvoiceEmailPayload), «hasPortalAccess» (boolean).
     * Trả về «String».
     * Điểm gọi trong mã gồm «BillingEmailService.sendInvoiceEmail», «BillingEmailService.buildPlainText».
     */
    private String buildPlainText(InvoiceEmailPayload p, boolean hasPortalAccess) {
        StringBuilder sb = new StringBuilder();
        if (shouldShowTestWarning(p.paymentQr())) {
            sb.append("*** ").append(TEST_WARNING_TEXT).append(" ***\n\n");
        }
        RoomBill.InvoiceType effectiveType = p.invoiceType() != null ? p.invoiceType() : RoomBill.InvoiceType.LEGACY_COMBINED;
        boolean isUtilities = effectiveType == RoomBill.InvoiceType.UTILITIES;
        boolean isRentService = effectiveType == RoomBill.InvoiceType.RENT_AND_SERVICE;
        boolean isServiceOnly = isServiceOnlyRentBill(p);
        BigDecimal total = p.totalAmount() != null ? p.totalAmount() : BigDecimal.ZERO;
        BigDecimal paid = p.paidAmount() != null ? p.paidAmount() : BigDecimal.ZERO;
        BigDecimal outstanding = p.outstanding() != null ? p.outstanding() : BigDecimal.ZERO;
        String dueText = p.dueDate() != null ? p.dueDate().format(VN_DATE) : "—";
        String issuedText = p.issuedAt() != null
                ? p.issuedAt().atZone(VN_ZONE).toLocalDate().format(VN_DATE)
                : LocalDate.now(VN_ZONE).format(VN_DATE);
        String title = isUtilities
                ? "HÓA ĐƠN TIỀN ĐIỆN & NƯỚC"
                : isServiceOnly ? "HÓA ĐƠN DỊCH VỤ THEO HỢP ĐỒNG" : "HÓA ĐƠN TIỀN PHÒNG & DỊCH VỤ";

        sb.append("NESTHUB — ").append(title).append("\n");
        sb.append("========================================\n");
        sb.append("Xin chào ").append(safeStr(p.tenantName())).append(",\n\n");
        sb.append("Nhà trọ: ").append(safeStr(p.propertyName())).append("\n");
        sb.append("Phòng: ").append(formatRoomDisplay(p.roomNumber())).append("\n");
        sb.append(isUtilities ? "Kỳ sử dụng: " : "Kỳ thanh toán: ").append(resolveDisplayPeriod(p)).append("\n");
        sb.append("Ngày phát hành: ").append(issuedText).append("\n");
        sb.append("Hạn thanh toán: ").append(dueText).append(p.overdue() ? " (Quá hạn)" : "").append("\n\n");

        sb.append("CHI TIẾT KHOẢN THU:\n");
        if (!isUtilities) {
            if (p.rentAmount() != null && p.rentAmount().signum() > 0) {
                sb.append("- Tiền phòng: ").append(formatVnd(p.rentAmount())).append("\n");
            }
            if (p.serviceItems() != null && !p.serviceItems().isEmpty()) {
                for (var svc : p.serviceItems()) {
                    sb.append("- ").append(safeStr(svc.label())).append(": ").append(formatVnd(svc.amount())).append("\n");
                }
            } else if (p.charges() != null) {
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
        sb.append("Còn phải thanh toán: ").append(formatVnd(outstanding)).append("\n\n");

        var qr = p.paymentQr();
        if (outstanding.signum() > 0 && qr != null && qr.bankConfigured()) {
            sb.append("THANH TOÁN BẰNG VIETQR / CHUYỂN KHOẢN:\n");
            if (qr.bankName() != null && !qr.bankName().isBlank()) sb.append("- Ngân hàng: ").append(qr.bankName()).append("\n");
            if (qr.accountHolder() != null && !qr.accountHolder().isBlank()) sb.append("- Chủ tài khoản: ").append(qr.accountHolder()).append("\n");
            if (qr.accountNumber() != null && !qr.accountNumber().isBlank()) sb.append("- Số tài khoản: ").append(qr.accountNumber()).append("\n");
            sb.append("- Số tiền chuyển khoản: ").append(formatVnd(outstanding)).append("\n");
            if (qr.transferContent() != null && !qr.transferContent().isBlank()) {
                sb.append("- Nội dung chuyển khoản: ").append(qr.transferContent()).append("\n");
            }
            sb.append(automaticReconciliation(qr)
                    ? "\nGiữ đúng mã chuyển khoản. NestHub tự cập nhật công nợ khi nhận được giao dịch khớp; nếu chưa cập nhật, vui lòng liên hệ chủ trọ.\n\n"
                    : "\nSau khi chuyển khoản, chủ trọ sẽ kiểm tra và xác nhận thanh toán thủ công cho bạn.\n\n");
        } else if (outstanding.signum() <= 0) {
            sb.append("Trạng thái: Đã thanh toán đủ.\n\n");
        }

        if (hasPortalAccess) {
            sb.append("Xem chi tiết hóa đơn: ").append(billUrl(p.billId())).append("\n");
        }
        sb.append("Email được gửi tự động từ hệ thống quản lý nhà trọ NestHub.\n");
        return sb.toString();
    }

    /*
     * Thao tác chính đi qua «sb.append», «safeStr», «p.tenantName», «formatVnd», «p.confirmedAmount».
     * Đầu vào gồm «p» (PaymentConfirmationEmailPayload).
     * Trả về «String».
     * Điểm gọi trong mã gồm «BillingEmailService.sendPaymentConfirmationEmail».
     */
    public String buildPaymentConfirmationPlainText(PaymentConfirmationEmailPayload p) {
        StringBuilder sb = new StringBuilder();
        if (testMode) {
            sb.append("*** ").append(TEST_WARNING_TEXT).append(" ***\n\n");
        }
        sb.append("NESTHUB — XÁC NHẬN ĐÃ NHẬN THANH TOÁN\n");
        sb.append("Xin chào ").append(safeStr(p.tenantName())).append(",\n");
        sb.append("Chủ trọ đã xác nhận nhận ").append(formatVnd(p.confirmedAmount()))
                .append(" cho ").append(formatRoomDisplay(p.roomNumber()))
                .append(" (Tháng ").append(safeStr(p.billingPeriodLabel())).append(").\n");
        sb.append("Tổng hóa đơn: ").append(formatVnd(p.totalAmount())).append("\n");
        sb.append("Đã thanh toán: ").append(formatVnd(p.paidAmount())).append("\n");
        sb.append("Còn phải thanh toán: ").append(formatVnd(p.outstanding())).append("\n");
        sb.append("Xem chi tiết hóa đơn: ").append(billUrl(p.billId())).append("\n");
        return sb.toString();
    }

    /*
     * Thao tác chính đi qua «qr.reconciliationMode».
     * Đầu vào gồm «qr» (PropertyBillingConfigService.PaymentQrView).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «BillingEmailService.buildHtml», «BillingEmailService.buildPlainText».
     */
    private static boolean automaticReconciliation(PropertyBillingConfigService.PaymentQrView qr) {
        return qr!=null && qr.reconciliationMode()==org.hlrcs.entity.PropertyBillingConfig.ReconciliationMode.WEBHOOK;
    }

    /*
     * Thao tác chính đi qua «esc».
     * Đầu vào gồm «invoiceTypeTitle» (String), «periodSubtitle» (String), «bodyContent» (String), «logoContentId» (String), «hasPortalAccess» (boolean), «showTestBanner» (boolean), «automatic» (boolean).
     * Trả về «String».
     * Điểm gọi trong mã gồm «BillingEmailService.buildPaymentConfirmationHtml», «BillingEmailService.buildHtml».
     */
    private String renderEmailShell(
            String invoiceTypeTitle,
            String periodSubtitle,
            String bodyContent,
            String logoContentId,
            boolean hasPortalAccess,
            boolean showTestBanner, boolean automatic) {
        String testBanner = showTestBanner
                ? "<tr><td style=\"background:#fef3c7;border-bottom:2px solid #f59e0b;padding:12px 20px;color:#92400e;font-size:13px;font-weight:700;text-align:center;\">"
                        + TEST_WARNING_TEXT + "</td></tr>"
                : "";
        String logoHtml = logoContentId != null
                ? "<td width=\"44\" valign=\"middle\" style=\"padding-right:12px;\"><img src=\"cid:" + logoContentId
                        + "\" alt=\"NestHub\" width=\"36\" height=\"36\" style=\"display:block;width:36px;height:36px;border:0;\" /></td>"
                : "";
        String confirmNote = automatic
                ? "Giữ đúng mã chuyển khoản để NestHub tự động cập nhật công nợ khi giao dịch khớp. Nếu chưa cập nhật, vui lòng liên hệ chủ trọ."
                : hasPortalAccess
                ? "Sau khi chuyển khoản, chủ trọ sẽ kiểm tra giao dịch thực tế và xác nhận thanh toán thủ công cho bạn trên NestHub."
                : "Sau khi chuyển khoản, vui lòng báo chủ trọ để kiểm tra và xác nhận thanh toán thủ công.";

        return """
                <!DOCTYPE html>
                <html lang="vi">
                <head>
                  <meta charset="UTF-8" />
                  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
                  <title>NestHub — %s</title>
                </head>
                <body style="margin:0;padding:0;background-color:#F5F7F8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,Helvetica,sans-serif;color:#0f172a;-webkit-font-smoothing:antialiased;">
                  <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" style="width:100%%;background-color:#F5F7F8;padding:24px 12px;">
                    <tr>
                      <td align="center">
                        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%%;max-width:600px;background-color:#FFFFFF;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;">
                          <tr>
                            <td style="background-color:#0d9488;padding:22px 24px;color:#ffffff;">
                              <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" style="width:100%%;border-collapse:collapse;">
                                <tr>
                                  %s
                                  <td valign="middle">
                                    <div style="font-size:13px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#ccfbf1;line-height:1.2;">NestHub</div>
                                    <div style="font-size:20px;font-weight:800;color:#ffffff;letter-spacing:-0.015em;margin-top:3px;line-height:1.25;">%s</div>
                                    <div style="font-size:13.5px;color:#e6fffa;margin-top:3px;font-weight:500;">%s</div>
                                  </td>
                                </tr>
                              </table>
                            </td>
                          </tr>
                          %s
                          <tr>
                            <td style="padding:24px;">
                              %s
                            </td>
                          </tr>
                          <tr>
                            <td style="background-color:#f8fafc;border-top:1px solid #e2e8f0;padding:18px 24px;font-size:12.5px;color:#64748b;line-height:1.55;">
                              <div style="color:#475569;">%s</div>
                              <div style="margin-top:8px;color:#94a3b8;"><strong style="color:#0f766e;">NestHub</strong> · Email này được gửi tự động, vui lòng không trả lời trực tiếp.</div>
                            </td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                  </table>
                </body>
                </html>
                """.formatted(
                esc(invoiceTypeTitle),
                logoHtml,
                esc(invoiceTypeTitle),
                esc(periodSubtitle),
                testBanner,
                bodyContent,
                esc(confirmNote)
        );
    }

    /*
     * Thao tác chính đi qua «esc».
     * Đầu vào gồm «label» (String), «amountText» (String), «pillText» (String), «pillColor» (String), «pillBg» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «BillingEmailService.buildPaymentConfirmationHtml», «BillingEmailService.buildHtml».
     */
    private static String renderHeroAmountCard(String label, String amountText, String pillText, String pillColor, String pillBg) {
        return """
                <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" style="width:100%%;margin:0 0 20px;background:#f0fdfa;border:1px solid #99f6e4;border-radius:12px;">
                  <tr>
                    <td style="padding:20px;text-align:center;">
                      <div style="font-size:12px;font-weight:700;letter-spacing:0.06em;color:#0f766e;text-transform:uppercase;">%s</div>
                      <div style="font-size:30px;font-weight:800;color:#0f172a;letter-spacing:-0.02em;margin:8px 0 10px;line-height:1.15;">%s</div>
                      <span style="display:inline-block;padding:5px 14px;border-radius:999px;background:%s;color:%s;font-size:13px;font-weight:700;border:1px solid #cbd5e1;">%s</span>
                    </td>
                  </tr>
                </table>
                """.formatted(esc(label), esc(amountText), pillBg, pillColor, esc(pillText));
    }

    /*
     * Xử lý «wrapMetaCard» trong phạm vi hóa đơn và công nợ · email · dịch vụ.
     * Đầu vào gồm «rowsHtml» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «BillingEmailService.buildPaymentConfirmationHtml», «BillingEmailService.buildHtml».
     */
    private static String wrapMetaCard(String rowsHtml) {
        return "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"width:100%;border-collapse:collapse;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;font-size:14px;\">"
                + rowsHtml + "</table>";
    }

    /*
     * Thao tác chính đi qua «sb.append», «esc».
     * Đầu vào gồm «sb» (StringBuilder), «label» (String), «value» (String), «withTopBorder» (boolean).
     * Điểm gọi trong mã gồm «BillingEmailService.buildPaymentConfirmationHtml», «BillingEmailService.buildHtml».
     */
    private static void appendMetaRow(StringBuilder sb, String label, String value, boolean withTopBorder) {
        String border = withTopBorder ? "border-top:1px solid #e2e8f0;" : "";
        sb.append("<tr>")
                .append("<td style=\"padding:10px 14px;color:#64748b;").append(border).append("\">").append(esc(label)).append("</td>")
                .append("<td style=\"padding:10px 14px;text-align:right;font-weight:600;color:#0f172a;").append(border).append("\">").append(esc(value)).append("</td>")
                .append("</tr>");
    }

    /*
     * Thao tác chính đi qua «sb.append», «esc», «detail.isBlank».
     * Đầu vào gồm «sb» (StringBuilder), «title» · tiêu đề (String), «detail» (String), «amount» · số tiền (String), «withTopBorder» (boolean).
     * Điểm gọi trong mã gồm «BillingEmailService.buildHtml».
     */
    private static void appendLineRow(StringBuilder sb, String title, String detail, String amount, boolean withTopBorder) {
        String border = withTopBorder ? "border-top:1px solid #f1f5f9;" : "";
        sb.append("<tr><td style=\"padding:12px 4px;").append(border).append("\">")
                .append("<div style=\"font-weight:600;color:#0f172a;font-size:14.5px;\">").append(esc(title)).append("</div>");
        if (detail != null && !detail.isBlank()) {
            sb.append("<div style=\"font-size:13px;color:#64748b;margin-top:3px;line-height:1.45;\">").append(esc(detail)).append("</div>");
        }
        sb.append("</td><td style=\"padding:12px 4px;text-align:right;font-weight:700;color:#0f172a;font-size:14.5px;white-space:nowrap;vertical-align:top;").append(border).append("\">")
                .append(esc(amount)).append("</td></tr>");
    }

    /*
     * Thao tác chính đi qua «sb.append», «esc».
     * Đầu vào gồm «sb» (StringBuilder), «label» (String), «value» (String), «withTopBorder» (boolean), «monospace» (boolean).
     * Điểm gọi trong mã gồm «BillingEmailService.buildHtml».
     */
    private static void appendPaymentInfoRow(StringBuilder sb, String label, String value, boolean withTopBorder, boolean monospace) {
        String border = withTopBorder ? "border-top:1px solid #f1f5f9;" : "";
        String valueStyle = monospace
                ? "font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:14px;color:#0f766e;background:#f0fdfa;padding:3px 8px;border-radius:6px;display:inline-block;"
                : "color:#0f172a;";
        sb.append("<tr>")
                .append("<td style=\"padding:10px 14px;color:#64748b;").append(border).append("\">").append(esc(label)).append("</td>")
                .append("<td style=\"padding:10px 14px;text-align:right;font-weight:700;").append(border).append("\"><span style=\"").append(valueStyle).append("\">")
                .append(esc(value)).append("</span></td>")
                .append("</tr>");
    }

    /*
     * Thao tác chính đi qua «esc».
     * Đầu vào gồm «href» (String), «label» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «BillingEmailService.buildPaymentConfirmationHtml», «BillingEmailService.buildHtml».
     */
    private static String renderCtaButton(String href, String label) {
        return """
                <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" style="width:100%%;margin:22px 0 4px;">
                  <tr>
                    <td align="center">
                      <a href="%s" style="display:inline-block;background-color:#0d9488;color:#ffffff;text-decoration:none;font-weight:700;font-size:15px;padding:13px 28px;border-radius:10px;">%s</a>
                    </td>
                  </tr>
                </table>
                """.formatted(esc(href), esc(label));
    }

    /*
     * Thao tác chính đi qua «p.invoiceType», «p.rentAmount», «p.serviceItems», «p.charges».
     * Đầu vào gồm «p» (InvoiceEmailPayload).
     * Trả về «boolean» với các giá trị trực tiếp như «false».
     * Điểm dừng trong thân hàm gồm «(p == null || p.invoiceType() != RoomBill.InvoiceType.RENT_AND_SERVICE) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingEmailService.subjectFor», «BillingEmailService.buildHtml», «BillingEmailService.buildPlainText».
     */
    private static boolean isServiceOnlyRentBill(InvoiceEmailPayload p) {
        if (p == null || p.invoiceType() != RoomBill.InvoiceType.RENT_AND_SERVICE) return false;
        boolean hasRent = p.rentAmount() != null && p.rentAmount().signum() > 0;
        boolean hasServices = (p.serviceItems() != null && !p.serviceItems().isEmpty())
                || (p.charges() != null && !p.charges().isEmpty());
        return !hasRent && hasServices;
    }

    /*
     * Thao tác chính đi qua «p.billingCycleMonths», «p.rentFrom», «p.rentThrough», «ChronoUnit.MONTHS.between».
     * Đầu vào gồm «p» (InvoiceEmailPayload).
     * Trả về «String».
     * Điểm dừng trong thân hàm gồm «(months == null || months <= 1) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingEmailService.buildHtml».
     */
    private static String resolveRentCycleDescription(InvoiceEmailPayload p) {
        Integer months = p.billingCycleMonths();
        if (months == null && p.rentFrom() != null && p.rentThrough() != null) {
            long approxMonths = ChronoUnit.MONTHS.between(p.rentFrom().withDayOfMonth(1), p.rentThrough().plusDays(1).withDayOfMonth(1));
            if (approxMonths >= 1) months = (int) approxMonths;
        }
        if (months == null || months <= 1) return "Chu kỳ hằng tháng";
        return "Chu kỳ " + months + " tháng/lần";
    }

    /*
     * Thao tác chính đi qua «svc.billingMethod», «sb.append», «svc.quantity», «svc.unitPrice», «fmtNum».
     * Đầu vào gồm «svc» (ServiceLineItem).
     * Trả về «String».
     * Điểm gọi trong mã gồm «BillingEmailService.buildHtml».
     */
    private static String buildServiceDetail(ServiceLineItem svc) {
        StringBuilder sb = new StringBuilder();
        if ("PER_PERSON".equalsIgnoreCase(svc.billingMethod())) {
            sb.append("Theo đầu người");
        } else {
            sb.append("Dịch vụ theo hợp đồng");
        }
        if (svc.quantity() != null && svc.unitPrice() != null && svc.unitPrice().signum() > 0) {
            sb.append(" · ").append(fmtNum(svc.quantity())).append(" × ").append(formatVnd(svc.unitPrice()));
        } else if (svc.unitPrice() != null && svc.unitPrice().signum() > 0) {
            sb.append(" · Đơn giá ").append(formatVnd(svc.unitPrice()));
        }
        return sb.toString();
    }

    /*
     * Thao tác chính đi qua «InvoiceTransferContentService.isMultiMonthSpan», «rentFrom.format», «rentThrough.format», «safeStr».
     * Đầu vào gồm «billingPeriodLabel» (String), «rentFrom» (LocalDate), «rentThrough» (LocalDate).
     * Trả về «String».
     * Điểm dừng trong thân hàm gồm «(rentFrom != null && rentThrough != null && InvoiceTransferContentService.isMultiMonthSpan(rentFrom, rentThrough)) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingEmailService.buildSubject».
     */
    private static String resolveSubjectPeriod(String billingPeriodLabel, LocalDate rentFrom, LocalDate rentThrough) {
        if (rentFrom != null && rentThrough != null && InvoiceTransferContentService.isMultiMonthSpan(rentFrom, rentThrough)) {
            return rentFrom.format(VN_DATE) + " - " + rentThrough.format(VN_DATE);
        }
        return "Tháng " + safeStr(billingPeriodLabel);
    }

    /*
     * Thao tác chính đi qua «p.invoiceType», «p.rentFrom», «p.rentThrough», «InvoiceTransferContentService.isMultiMonthSpan», «safeStr».
     * Đầu vào gồm «p» (InvoiceEmailPayload).
     * Trả về «String».
     * Điểm dừng trong thân hàm gồm «(InvoiceTransferContentService.isMultiMonthSpan(p.rentFrom(), p.rentThrough())) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingEmailService.buildHtml», «BillingEmailService.buildPlainText».
     */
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

    /*
     * Thao tác chính đi qua «snap.includesElectricity», «snap.electricityStart», «fmtNum», «snap.electricityEnd», «snap.electricityConsumption».
     * Đầu vào gồm «snap» (RoomBillingService.UtilitySnapshot).
     * Trả về «String».
     * Điểm dừng trong thân hàm gồm «(snap == null || !snap.includesElectricity() || snap.electricityStart() == null) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingEmailService.buildHtml», «BillingEmailService.buildPlainText».
     */
    private static String buildElectricityDetail(RoomBillingService.UtilitySnapshot snap) {
        if (snap == null || !snap.includesElectricity() || snap.electricityStart() == null) {
            return "Tiền điện đã chốt kỳ này";
        }
        return String.format("Chỉ số: %s → %s kWh · Tiêu thụ: %s kWh · Đơn giá: %s/kWh",
                fmtNum(snap.electricityStart()), fmtNum(snap.electricityEnd()),
                fmtNum(snap.electricityConsumption()), formatVnd(snap.electricityRate()));
    }

    /*
     * Thao tác chính đi qua «snap.includesWater», «snap.waterMode», «snap.waterStart», «fmtNum», «snap.waterEnd».
     * Đầu vào gồm «snap» (RoomBillingService.UtilitySnapshot).
     * Trả về «String».
     * Điểm dừng trong thân hàm gồm «(snap == null || !snap.includesWater()) → trả về sớm», «(….equals(snap.waterMode()) && snap.waterStart() != null) → trả về sớm», «(….equals(snap.waterMode())) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingEmailService.buildHtml», «BillingEmailService.buildPlainText».
     */
    private static String buildWaterDetail(RoomBillingService.UtilitySnapshot snap) {
        if (snap == null || !snap.includesWater()) {
            return "Tiền nước đã chốt kỳ này";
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

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «InlineImagePart». */
    private record InlineImagePart(String contentId, byte[] bytes, String filename, String mimeType) {}

    /*
     * Thao tác chính đi qua «UUID.randomUUID».
     * Đầu vào gồm «name» · tên (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «BillingEmailService.sendInvoiceEmail», «BillingEmailService.sendPaymentConfirmationEmail», «BillingEmailService.buildPaymentConfirmationHtml».
     */
    private static String newContentId(String name) {
        return name + "." + UUID.randomUUID() + "@nesthub.vn";
    }

    /*
     * Thao tác chính đi qua «mime.setFrom», «mime.setRecipient», «mime.setSubject», «StandardCharsets.UTF_8.name», «plainPart.setText».
     * Đầu vào gồm «mime» (MimeMessage), «from» (String), «to» (String), «subject» (String), «plainText» (String), «html» (String), «inlineImages» (List<InlineImagePart>), «downloadableQr» (InlineImagePart).
     * Điểm gọi trong mã gồm «BillingEmailService.sendInvoiceEmail», «BillingEmailService.sendPaymentConfirmationEmail».
     */
    private static void populateMimeMessage(
            MimeMessage mime,
            String from,
            String to,
            String subject,
            String plainText,
            String html,
            List<InlineImagePart> inlineImages,
            InlineImagePart downloadableQr) throws MessagingException {
        mime.setFrom(new InternetAddress(from));
        mime.setRecipient(Message.RecipientType.TO, new InternetAddress(to));
        mime.setSubject(subject, StandardCharsets.UTF_8.name());

        MimeMultipart alternative = new MimeMultipart("alternative");

        MimeBodyPart plainPart = new MimeBodyPart();
        plainPart.setText(plainText, StandardCharsets.UTF_8.name(), "plain");
        alternative.addBodyPart(plainPart);

        if (!inlineImages.isEmpty()) {
            var rootId = "<" + newContentId("email-html") + ">";
            MimeMultipart related = new MimeMultipart("related");

            MimeBodyPart htmlPart = new MimeBodyPart();
            htmlPart.setText(html, StandardCharsets.UTF_8.name(), "html");
            htmlPart.setContentID(rootId);
            related.addBodyPart(htmlPart);

            for (InlineImagePart img : inlineImages) {
                MimeBodyPart part = imagePart(img, Part.INLINE);
                part.setContentID("<" + img.contentId() + ">");
                part.setHeader("X-Attachment-Id", img.contentId());
                related.addBodyPart(part);
            }

            MimeBodyPart relatedWrapper = new MimeBodyPart();
            relatedWrapper.setContent(related);
            ContentType relatedType = new ContentType(related.getContentType());
            relatedType.setParameter("type", "text/html");
            relatedType.setParameter("start", rootId);
            relatedWrapper.setHeader("Content-Type", relatedType.toString());
            alternative.addBodyPart(relatedWrapper);
        } else {
            MimeBodyPart htmlPart = new MimeBodyPart();
            htmlPart.setText(html, StandardCharsets.UTF_8.name(), "html");
            alternative.addBodyPart(htmlPart);
        }

        if (downloadableQr == null) {
            mime.setContent(alternative);
        } else {
            MimeMultipart mixed = new MimeMultipart("mixed");
            MimeBodyPart body = new MimeBodyPart();
            body.setContent(alternative);
            mixed.addBodyPart(body);
            mixed.addBodyPart(imagePart(downloadableQr, Part.ATTACHMENT));
            mime.setContent(mixed);
        }
        mime.saveChanges();
    }

    /*
     * Thao tác chính đi qua «part.setDataHandler», «image.bytes», «image.mimeType», «part.setDisposition», «part.setFileName».
     * Đầu vào gồm «image» (InlineImagePart), «disposition» (String).
     * Trả về «MimeBodyPart» với các giá trị trực tiếp như «part».
     * Điểm gọi trong mã gồm «BillingEmailService.populateMimeMessage».
     */
    private static MimeBodyPart imagePart(InlineImagePart image, String disposition) throws MessagingException {
        MimeBodyPart part = new MimeBodyPart();
        part.setDataHandler(new DataHandler(new ByteArrayDataSource(image.bytes(), image.mimeType())));
        part.setDisposition(disposition);
        part.setFileName(image.filename());
        part.setHeader("Content-Transfer-Encoding", "base64");
        return part;
    }

    /*
     * Điểm dừng trong thân hàm gồm «(….equalsIgnoreCase(mimeType) || ….equalsIgnoreCase(mimeType)) → trả về sớm», «(….equalsIgnoreCase(mimeType)) → trả về sớm».
     * Đầu vào gồm «mimeType» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «BillingEmailService.sendInvoiceEmail».
     */
    private static String filenameForMime(String mimeType) {
        if ("image/jpeg".equalsIgnoreCase(mimeType) || "image/jpg".equalsIgnoreCase(mimeType)) {
            return "vietqr-thanh-toan.jpg";
        }
        if ("image/webp".equalsIgnoreCase(mimeType)) {
            return "vietqr-thanh-toan.webp";
        }
        return "vietqr-thanh-toan.png";
    }

    /*
     * Thao tác chính đi qua «declaredMime.isBlank», «declaredMime.trim».
     * Đầu vào gồm «bytes» (byte[]), «declaredMime» (String).
     * Trả về «boolean» với các giá trị trực tiếp như «false», «isPng», «isJpeg».
     * Điểm dừng trong thân hàm gồm «(bytes == null || bytes.length < 12) → trả về sớm», «(declaredMime == null || declaredMime.isBlank()) → trả về sớm», «(….equals(m)) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingEmailService.sendInvoiceEmail», «BillingEmailService.sendPaymentConfirmationEmail».
     */
    public static boolean isValidImageBytes(byte[] bytes, String declaredMime) {
        if (bytes == null || bytes.length < 12) return false;
        boolean isPng = (bytes[0] & 0xFF) == 0x89 && bytes[1] == 0x50 && bytes[2] == 0x4E && bytes[3] == 0x47
                && bytes[4] == 0x0D && bytes[5] == 0x0A && bytes[6] == 0x1A && bytes[7] == 0x0A;
        boolean isJpeg = (bytes[0] & 0xFF) == 0xFF && (bytes[1] & 0xFF) == 0xD8 && (bytes[2] & 0xFF) == 0xFF;
        boolean isWebp = bytes[0] == 'R' && bytes[1] == 'I' && bytes[2] == 'F' && bytes[3] == 'F'
                && bytes[8] == 'W' && bytes[9] == 'E' && bytes[10] == 'B' && bytes[11] == 'P';
        if (declaredMime == null || declaredMime.isBlank()) {
            return isPng || isJpeg || isWebp;
        }
        String m = declaredMime.trim().toLowerCase(Locale.ROOT);
        if ("image/png".equals(m)) return isPng;
        if ("image/jpeg".equals(m) || "image/jpg".equals(m)) return isJpeg;
        if ("image/webp".equals(m)) return isWebp;
        return false;
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «DecodedImage». */
    private record DecodedImage(String contentType, byte[] bytes) {}

    /*
     * Thao tác chính đi qua «DATA_URL_IMAGE.matcher», «dataUrl.trim», «m.matches», «m.group», «Base64.getDecoder».
     * Đầu vào gồm «dataUrl» (String).
     * Trả về «DecodedImage» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(!m.matches()) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingEmailService.sendInvoiceEmail».
     */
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

    /*
     * Thao tác chính đi qua «roomNumber.isBlank», «roomNumber.trim», «clean.toLowerCase», «clean.substring».
     * Đầu vào gồm «roomNumber» (String).
     * Trả về «String» với các giá trị trực tiếp như «clean».
     * Điểm dừng trong thân hàm gồm «(roomNumber == null || roomNumber.isBlank()) → trả về sớm», «(clean.toLowerCase(Locale.ROOT).startsWith(…)) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingEmailService.buildSubject», «BillingEmailService.sendPaymentConfirmationEmail».
     */
    private static String cleanRoomName(String roomNumber) {
        if (roomNumber == null || roomNumber.isBlank()) return "—";
        String clean = roomNumber.trim();
        if (clean.toLowerCase(Locale.ROOT).startsWith("phòng ")) {
            return clean.substring("phòng ".length()).trim();
        }
        return clean;
    }

    /*
     * Thao tác chính đi qua «roomNumber.isBlank», «roomNumber.trim», «clean.toLowerCase».
     * Đầu vào gồm «roomNumber» (String).
     * Trả về «String» với các giá trị trực tiếp như «clean».
     * Điểm dừng trong thân hàm gồm «(roomNumber == null || roomNumber.isBlank()) → trả về sớm», «(clean.toLowerCase(Locale.ROOT).startsWith(…)) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingEmailService.buildSubject», «BillingEmailService.buildPaymentConfirmationHtml», «BillingEmailService.buildHtml».
     */
    private static String formatRoomDisplay(String roomNumber) {
        if (roomNumber == null || roomNumber.isBlank()) return "Phòng";
        String clean = roomNumber.trim();
        if (clean.toLowerCase(Locale.ROOT).startsWith("phòng ")) return clean;
        return "Phòng " + clean;
    }

    /*
     * Xử lý «safeStr» trong phạm vi hóa đơn và công nợ · email · dịch vụ.
     * Đầu vào gồm «s» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «BillingEmailService.isSimulatedPaymentAccount», «BillingEmailService.buildSubject», «BillingEmailService.paymentConfirmationSubjectFor».
     */
    private static String safeStr(String s) {
        return s == null ? "" : s;
    }

    /*
     * Thao tác chính đi qua «s.replace».
     * Đầu vào gồm «s» (String).
     * Trả về «String».
     * Điểm dừng trong thân hàm gồm «(s == null) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingEmailService.buildPaymentConfirmationHtml», «BillingEmailService.buildHtml», «BillingEmailService.renderEmailShell».
     */
    private static String esc(String s) {
        if (s == null) return "";
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;");
    }

    /*
     * Thao tác chính đi qua «NumberFormat.getInstance», «Locale.forLanguageTag».
     * Đầu vào gồm «amount» · số tiền (BigDecimal).
     * Trả về «String».
     * Điểm dừng trong thân hàm gồm «(amount == null) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingEmailService.buildPaymentConfirmationHtml», «BillingEmailService.buildHtml», «BillingEmailService.buildPlainText».
     */
    private static String formatVnd(BigDecimal amount) {
        if (amount == null) return "0 đ";
        return NumberFormat.getInstance(Locale.forLanguageTag("vi-VN")).format(amount) + " đ";
    }

    /*
     * Thao tác chính đi qua «value.stripTrailingZeros».
     * Đầu vào gồm «value» (BigDecimal).
     * Trả về «String».
     * Điểm dừng trong thân hàm gồm «(value == null) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingEmailService.buildServiceDetail», «BillingEmailService.buildElectricityDetail», «BillingEmailService.buildWaterDetail».
     */
    private static String fmtNum(BigDecimal value) {
        if (value == null) return "—";
        return value.stripTrailingZeros().toPlainString();
    }
}
