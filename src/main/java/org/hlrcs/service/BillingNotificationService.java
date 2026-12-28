/*
 * Module Thông báo và realtime · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho hóa đơn và công nợ · thông báo · dịch vụ.
 * Phụ thuộc nội bộ gồm «RoomBillingRequest.java», «PropertyBillingConfig.java», «RoomBill.java», «RoomBillNotificationLog.java», «RoomUtilityMeterBaseline.java», «RoomUtilityReading.java», «Service.java».
 * Được tham chiếu từ «RoomBillingController.java», «UtilityModuleController.java», «BillingTestDataService.java», «PropertyBillingConfigService.java», «RoomBillingService.java», «TenantBillingService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «BillingNotificationService», «ChannelOption», «RecipientInfo», «InvoicePreview», «SinglePreview», «BatchPreviewItem», «BatchPreview».
 * BillingNotificationService.java · F01732 · docs/modules/M10.md. Bảng liên quan gồm users, room_tenancies, rental_contracts, room_bill_notification_logs.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.RoomBillingRequest;
import org.hlrcs.entity.*;
import org.hlrcs.entity.PropertyBillingConfig.ReconciliationMode;
import org.hlrcs.entity.PropertyBillingConfig.ReconciliationStatus;
import org.hlrcs.entity.RoomBill.DispatchStatus;
import org.hlrcs.entity.RoomBillNotificationLog.Channel;
import org.hlrcs.entity.RoomBillNotificationLog.DeliveryStatus;
import org.hlrcs.entity.RoomUtilityMeterBaseline.UtilityType;
import org.hlrcs.entity.RoomUtilityReading.ReadingStatus;
import org.hlrcs.entity.enums.UserRole;
import org.hlrcs.exception.AppException;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.exception.ResourceNotFoundException;
import org.hlrcs.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

/* Cung cấp «BillingNotificationService» trong phạm vi hóa đơn và công nợ · thông báo · dịch vụ. */
@Service
@RequiredArgsConstructor
public class BillingNotificationService {
    private static final DateTimeFormatter VN_DATE = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private final AuthService auth;
    private final UserRepository users;
    private final PropertyRepository properties;
    private final RoomRepository rooms;
    private final RoomTenancyRepository tenancies;
    private final RentalContractRepository contracts;
    private final RoomBillRepository bills;
    private final RoomBillItemRepository billItems;
    private final RoomBillNotificationLogRepository logs;
    private final RoomUtilityReadingRepository readings;
    private final PropertyBillingConfigRepository billingConfigs;
    private final SepayConnectionRepository sepayConnections;
    private final BankAccountRepository bankAccounts;
    private final InvoicePaymentSnapshotRepository paymentSnapshots;
    private final PaymentAccountResolver accountResolver;
    private final PaymentCodeGenerator paymentCodeGenerator;
    private final InvoicePaymentSettingsService invoicePaymentSettings;
    private final PaymentQrAssetService qrAssetService;
    private final VietQrService vietQr;
    private final InvoiceTransferContentService transferContentService;
    private final NoticeService notices;
    private final PushNotificationService pushService;
    private final BillingEmailService emailService;
    private final PaymentAuditService paymentAudit;
    private final ObjectMapper json;

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «ChannelOption». */
    public record ChannelOption(String channel, String label, boolean available, boolean defaultSelected, String unavailableReason) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «RecipientInfo». */
    public record RecipientInfo(Integer userId, String name, String phone, String email, boolean hasAccount, boolean hasPushToken) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý hóa đơn. */
    public record InvoicePreview(String status, boolean overdue, LocalDate rentFrom, LocalDate rentThrough,
                                 String rentAmount, boolean includesElectricity, boolean includesWater,
                                 String electricityAmount, String waterAmount,
                                 RoomBillingService.UtilitySnapshot utilitySnapshot,
                                 List<RoomBillingRequest.Charge> charges,
                                 String totalAmount, String paidAmount, String outstanding) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «SinglePreview». */
    public record SinglePreview(Long billId, String billCode, String paymentCode, String propertyName, String roomNumber, String month,
                                String totalAmount, String paidAmount, String outstanding, LocalDate dueDate,
                                DispatchStatus dispatchStatus, int sendCount, Instant lastSentAt, Instant viewedAt,
                                boolean requireQrBeforeSend, RecipientInfo recipient, String previewTitle, String previewBody,
                                List<ChannelOption> channels, InvoicePreview invoicePreview,
                                PropertyBillingConfigService.PaymentQrView paymentQr) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «BatchPreviewItem». */
    public record BatchPreviewItem(Long billId, String billCode, String roomNumber, String tenantName,
                                   String outstanding, DispatchStatus dispatchStatus, int sendCount,
                                   boolean sendable, String reason, boolean alreadySent) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «BatchPreview». */
    public record BatchPreview(int selectedCount, int validRecipientCount, int alreadySentCount, int unsendableCount,
                               boolean bankConfigured, boolean requireQrBeforeSend,
                               ReconciliationStatus reconciliationStatus,
                               List<ChannelOption> channels, List<BatchPreviewItem> items) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «ChannelResult». */
    public record ChannelResult(String channel, DeliveryStatus status, String errorReason, boolean duplicateSkipped) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «SendResult». */
    public record SendResult(Long billId, String billCode, String roomNumber, String tenantName,
                             DispatchStatus dispatchStatus, int sendCount, Instant lastSentAt,
                             boolean success, List<ChannelResult> channelResults, String summary) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «BatchSendResult». */
    public record BatchSendResult(int totalRequested, int sentCount, int failedCount, int skippedCount,
                                  List<SendResult> results) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý điện nước. */
    public record UtilityNotifyItem(Integer roomId, String roomNumber, String tenantName, boolean sent, String reason) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý điện nước. */
    public record UtilityNotifyResult(String utilityType, String month, int totalEligible, int sentCount, int skippedCount,
                                      List<UtilityNotifyItem> items) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý thông báo. */
    public record NotificationLogView(Long id, String channel, String deliveryStatus, String recipientName,
                                      String recipientContact, String errorReason, Instant sentAt) {}

    /*
     * Thao tác chính đi qua «raw.isBlank», «raw.replaceAll», «digits.isBlank», «set.add», «raw.trim».
     * Đầu vào gồm «raw» (String).
     * Trả về «Set<String>» với các giá trị trực tiếp như «set».
     * Điểm dừng trong thân hàm gồm «(raw == null || raw.isBlank()) → trả về sớm», «(digits.isBlank()) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingNotificationService.resolvePrimaryTenantUser».
     */
    public static Set<String> phoneVariants(String raw) {
        if (raw == null || raw.isBlank()) return Set.of();
        String digits = raw.replaceAll("[^0-9+]", "");
        if (digits.isBlank()) return Set.of();
        var set = new LinkedHashSet<String>();
        set.add(raw.trim());
        set.add(digits);
        String onlyDigits = digits.replace("+", "");
        if (onlyDigits.startsWith("84") && onlyDigits.length() >= 10) {
            String local = "0" + onlyDigits.substring(2);
            set.add(local);
            set.add("+84" + onlyDigits.substring(2));
            set.add("84" + onlyDigits.substring(2));
        } else if (onlyDigits.startsWith("0") && onlyDigits.length() >= 9) {
            set.add(onlyDigits);
            set.add("+84" + onlyDigits.substring(1));
            set.add("84" + onlyDigits.substring(1));
        }
        return set;
    }

    /*
     * Thao tác chính đi qua «users.findById», «tenancies.findWithOccupantsById», «resolvePrimaryTenantUser».
     * Đầu vào gồm «tenancyId» · đợt thuê (Long), «storedTenantUserId» (Integer).
     * Trả về «User» với các giá trị trực tiếp như «direct», «null».
     * Điểm dừng trong thân hàm gồm «(direct != null) → trả về sớm», «(tenancyId == null) → trả về sớm», «(tenancy == null) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingNotificationService.recipientInfoForBill», «BillingNotificationService.notifyPaymentConfirmed», «BillingNotificationService.notifyProofRejected».
     * H07646 · users, room_tenancies.
     */
    public User resolveTenantUserForTenancy(Long tenancyId, Integer storedTenantUserId) {
        if (storedTenantUserId != null) {
            var direct = users.findById(storedTenantUserId).orElse(null);
            if (direct != null) return direct;
        }
        if (tenancyId == null) return null;
        var tenancy = tenancies.findWithOccupantsById(tenancyId).orElse(null);
        if (tenancy == null) return null;
        return resolvePrimaryTenantUser(tenancy);
    }

    /*
     * Thao tác chính đi qua «tenancy.getOccupants», «primary.getPhone», «phoneVariants», «users.findByPhoneNumber».
     * Đầu vào gồm «tenancy» (RoomTenancy).
     * Trả về «User» với các giá trị trực tiếp như «null», «found».
     * Điểm dừng trong thân hàm gồm «(tenancy == null || tenancy.getOccupants() == null) → trả về sớm», «(primary == null || primary.getPhone() == null || primary.getPhone().isBlank()) → trả về sớm», «(found != null) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingNotificationService.resolveTenantUserForTenancy», «BillingNotificationService.notifyUtilityReadings», «RoomBillingService.draft».
     * H07647 · users.
     */
    public User resolvePrimaryTenantUser(RoomTenancy tenancy) {
        if (tenancy == null || tenancy.getOccupants() == null) return null;
        var primary = tenancy.getOccupants().stream()
                .filter(RoomOccupant::isPrimaryTenant)
                .findFirst()
                .orElse(null);
        if (primary == null || primary.getPhone() == null || primary.getPhone().isBlank()) return null;
        for (String variant : phoneVariants(primary.getPhone())) {
            var found = users.findByPhoneNumber(variant).orElse(null);
            if (found != null) return found;
        }
        return null;
    }

    /*
     * Thao tác chính đi qua «tenancy.getOccupants», «p.isBlank».
     * Đầu vào gồm «tenancy» (RoomTenancy).
     * Trả về «String» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(tenancy == null || tenancy.getOccupants() == null) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingNotificationService.recipientInfoForBill».
     */
    public String resolvePrimaryTenantPhone(RoomTenancy tenancy) {
        if (tenancy == null || tenancy.getOccupants() == null) return null;
        return tenancy.getOccupants().stream()
                .filter(RoomOccupant::isPrimaryTenant)
                .map(RoomOccupant::getPhone)
                .filter(p -> p != null && !p.isBlank())
                .findFirst()
                .orElse(null);
    }

    /*
     * Thao tác chính đi qua «tenantEmailFromDetails», «contract.getDetailsJson».
     * Đầu vào gồm «contract» (RentalContract).
     * Trả về «String».
     * Điểm gọi trong mã gồm «BillingNotificationService.resolveRecipientEmail», «RoomBillingService.ledger», «RoomBillingService.view».
     */
    String contractTenantEmail(RentalContract contract) {
        return contract == null ? null : tenantEmailFromDetails(contract.getDetailsJson());
    }

    /*
     * Thao tác chính đi qua «bill.getContractId», «contracts.findDetailsJsonByIdAndOwnerId», «bill.getOwnerId».
     * Đầu vào gồm «bill» (RoomBill).
     * Trả về «String» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(bill.getContractId() == null) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingNotificationService.resolveRecipientEmail», «RoomBillingService.ledger», «RoomBillingService.view».
     * H07650 · rental_contracts.
     */
    String contractTenantEmail(RoomBill bill) {
        if (bill.getContractId() == null) return null;
        return contracts.findDetailsJsonByIdAndOwnerId(bill.getContractId(), bill.getOwnerId())
                .map(this::tenantEmailFromDetails)
                .orElse(null);
    }

    /*
     * Thao tác chính đi qua «detailsJson.isBlank», «json.readTree», «BillingEmailService.isValidEmail», «email.trim».
     * Đầu vào gồm «detailsJson» (String).
     * Trả về «String» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(detailsJson == null || detailsJson.isBlank()) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingNotificationService.contractTenantEmail».
     */
    private String tenantEmailFromDetails(String detailsJson) {
        if (detailsJson == null || detailsJson.isBlank()) return null;
        try {
            String email = json.readTree(detailsJson).path("tenantEmail").asText(null);
            return BillingEmailService.isValidEmail(email) ? email.trim() : null;
        } catch (JacksonException ex) {
            return null;
        }
    }

    /*
     * Thao tác chính đi qua «BillingEmailService.isValidEmail», «tenancy.getBillingEmail», «user.getRole», «user.getEmail».
     * Đầu vào gồm «tenancy» (RoomTenancy), «user» (User).
     * Trả về «String».
     * Điểm dừng trong thân hàm gồm «(tenancy != null && BillingEmailService.isValidEmail(tenancy.getBillingEmail())) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingNotificationService.resolveRecipientEmail», «RoomBillingService.ledger».
     */
    String resolveTenantEmailFallback(RoomTenancy tenancy, User user) {
        if (tenancy != null && BillingEmailService.isValidEmail(tenancy.getBillingEmail())) {
            return tenancy.getBillingEmail().trim();
        }
        return user != null && user.getRole() == UserRole.USER && BillingEmailService.isValidEmail(user.getEmail())
                ? user.getEmail().trim() : null;
    }

    /*
     * Thao tác chính đi qua «contractTenantEmail», «resolveTenantEmailFallback».
     * Đầu vào gồm «bill» (RoomBill), «tenancy» (RoomTenancy), «user» (User).
     * Trả về «String».
     * Điểm gọi trong mã gồm «BillingNotificationService.recipientInfoForBill», «BillingNotificationService.notifyPaymentConfirmed», «BillingNotificationService.dispatchBillInternal».
     */
    private String resolveRecipientEmail(RoomBill bill, RoomTenancy tenancy, User user) {
        String email = contractTenantEmail(bill);
        return email != null ? email : resolveTenantEmailFallback(tenancy, user);
    }

    /*
     * Thao tác chính đi qua «tenancies.findWithOccupantsById», «bill.getTenancyId», «resolvePrimaryTenantPhone», «resolveTenantUserForTenancy», «bill.getTenantUserId».
     * Đầu vào gồm «bill» (RoomBill).
     * Trả về «RecipientInfo».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(user == null) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingNotificationService.previewSingle», «BillingNotificationService.previewBatch», «RoomBillingService.detail».
     * H07654 · room_tenancies.
     */
    @Transactional(readOnly = true)
    public RecipientInfo recipientInfoForBill(RoomBill bill) {
        var tenancy = tenancies.findWithOccupantsById(bill.getTenancyId()).orElse(null);
        String phone = resolvePrimaryTenantPhone(tenancy);
        User user = resolveTenantUserForTenancy(bill.getTenancyId(), bill.getTenantUserId());
        String resolvedEmail = resolveRecipientEmail(bill, tenancy, user);
        if (user == null) {
            return new RecipientInfo(null, bill.getTenantName(), phone, resolvedEmail, false, false);
        }
        boolean hasPush = !pushService.activeTokens(user.getUserId()).isEmpty();
        return new RecipientInfo(
                user.getUserId(),
                bill.getTenantName(),
                phone != null ? phone : user.getPhoneNumber(),
                resolvedEmail,
                true,
                hasPush
        );
    }

    /*
     * Thao tác chính đi qua «logs.findByBillIdOrderBySentAtDescIdDesc», «l.getDeliveryStatus», «l.getRecipientUserId», «requiresAccount», «l.getChannel».
     * Đầu vào gồm «billId» (Long).
     * Trả về «List<NotificationLogView>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «RoomBillingService.detail».
     * H07655 · room_bill_notification_logs.
     */
    @Transactional(readOnly = true)
    public List<NotificationLogView> logsForBill(Long billId) {
        return logs.findByBillIdOrderBySentAtDescIdDesc(billId).stream()
                .map(l -> {
                    boolean unavailable = l.getDeliveryStatus() == DeliveryStatus.FAILED
                            && l.getRecipientUserId() == null && requiresAccount(l.getChannel());
                    return new NotificationLogView(
                            l.getId(), l.getChannel().name(), unavailable ? "SKIPPED" : l.getDeliveryStatus().name(),
                            l.getRecipientName(), l.getRecipientContact(), l.getErrorReason(), l.getSentAt());
                })
                .toList();
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «bills.findByIdAndOwnerId», «properties.findById», «bill.getPropertyId», «billingConfigs.findByPropertyId».
     * Đầu vào gồm «billId» (Long).
     * Trả về «SinglePreview».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «RoomBillingController.dispatchPreview».
     * H07656 · room_bills, properties, property_billing_configs.
     */
    @Transactional
    public SinglePreview previewSingle(Long billId) {
        Integer ownerId = auth.getCurrentUser().getUserId();
        RoomBill bill = bills.findByIdAndOwnerId(billId, ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phiếu thu của bạn."));
        var property = properties.findById(bill.getPropertyId()).orElse(null);
        var cfg = billingConfigs.findByPropertyId(bill.getPropertyId()).orElse(null);
        String propertyName = property != null ? property.getName() : "Nhà trọ";
        RecipientInfo recipient = recipientInfoForBill(bill);
        String monthLabel = formatMonth(bill.getBillingMonth());
        String code = billCode(bill.getId());
        BigDecimal outstanding = bill.getTotalAmount().subtract(bill.getPaidAmount()).max(BigDecimal.ZERO);
        LocalDate today = RoomTenancyService.today();
        boolean overdue = bill.getIssuedAt() != null && outstanding.signum() > 0 && bill.getDueDate().isBefore(today);
        String payStatus = bill.getIssuedAt() == null ? "DRAFT"
                : outstanding.signum() == 0 ? "PAID"
                : bill.getPaidAmount().signum() == 0 ? "UNPAID" : "PARTIAL";

        String paymentCode = ensureCode(bill, cfg);
        PropertyBillingConfigService.PaymentQrView paymentQr = buildQrView(bill, cfg, outstanding, paymentCode);

        String title = outstanding.signum() == 0
                ? "Xác nhận đã thanh toán phiếu thu tháng " + monthLabel
                : "Phiếu thu tiền phòng tháng " + monthLabel;
        String body = buildInAppBody(propertyName, bill.getRoomNumber(), code, monthLabel, bill.getTotalAmount(), outstanding, bill.getDueDate(), overdue);

        var charges = Arrays.asList(json.readValue(bill.getChargesJson(), RoomBillingRequest.Charge[].class));
        var snap = parseSnapshot(bill);
        var invoicePreview = new InvoicePreview(
                payStatus, overdue, bill.getRentFrom(), bill.getRentThrough(), bill.getRentAmount().toPlainString(),
                bill.effectiveIncludesElectricity(), bill.effectiveIncludesWater(),
                bill.getElectricityAmount().toPlainString(), bill.getWaterAmount().toPlainString(),
                snap, charges, bill.getTotalAmount().toPlainString(), bill.getPaidAmount().toPlainString(), outstanding.toPlainString());

        return new SinglePreview(
                bill.getId(), code, paymentCode, propertyName, bill.getRoomNumber(),
                YearMonth.from(bill.getBillingMonth()).toString(),
                bill.getTotalAmount().toPlainString(), bill.getPaidAmount().toPlainString(), outstanding.toPlainString(),
                bill.getDueDate(), bill.effectiveDispatchStatus(), bill.effectiveSendCount(), bill.getLastSentAt(), bill.getViewedAt(),
                cfg != null && cfg.isRequireQrBeforeSend(), recipient, title, body,
                buildChannelOptions(recipient), invoicePreview, paymentQr);
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «billIds.stream», «bills.findByOwnerIdAndIdIn», «Collectors.toMap», «found.values».
     * Đầu vào gồm «billIds» (List<Long>).
     * Trả về «BatchPreview».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «RoomBillingController.batchDispatchPreview».
     * H07657 · room_bills, property_billing_configs.
     */
    @Transactional(readOnly = true)
    public BatchPreview previewBatch(List<Long> billIds) {
        Integer ownerId = auth.getCurrentUser().getUserId();
        var distinctIds = billIds.stream().distinct().toList();
        var found = bills.findByOwnerIdAndIdIn(ownerId, distinctIds).stream()
                .collect(Collectors.toMap(RoomBill::getId, b -> b));
        var items = new ArrayList<BatchPreviewItem>();
        int validRecipients = 0;
        int alreadySent = 0;
        int unsendable = 0;
        boolean anyInApp = false;
        boolean anyPush = false;
        boolean anyEmail = false;
        boolean anyEmailOnly = false;
        Integer firstPropertyId = found.values().stream().map(RoomBill::getPropertyId).findFirst().orElse(null);
        var cfg = firstPropertyId != null ? billingConfigs.findByPropertyId(firstPropertyId).orElse(null) : null;
        boolean bankConfigured = firstPropertyId != null && accountResolver.resolveForProperty(firstPropertyId, ownerId).isValid();
        boolean requireQr = cfg != null && cfg.isRequireQrBeforeSend();
        ReconciliationStatus reconStatus = cfg != null ? cfg.getReconciliationStatus()
                : (bankConfigured ? ReconciliationStatus.DISCONNECTED : ReconciliationStatus.NOT_CONFIGURED);

        for (Long id : distinctIds) {
            RoomBill bill = found.get(id);
            if (bill == null) {
                unsendable++;
                items.add(new BatchPreviewItem(id, billCode(id), "—", "—", "0",
                        DispatchStatus.NOT_SENT, 0, false, "Không tìm thấy phiếu thu.", false));
                continue;
            }
            if (bill.getIssuedAt() == null) {
                unsendable++;
                items.add(new BatchPreviewItem(bill.getId(), billCode(bill.getId()), bill.getRoomNumber(),
                        bill.getTenantName(), bill.getTotalAmount().subtract(bill.getPaidAmount()).max(BigDecimal.ZERO).toPlainString(),
                        bill.effectiveDispatchStatus(), bill.effectiveSendCount(), false,
                        "Phiếu đang ở trạng thái bản nháp, cần phát hành trước khi gửi.", false));
                continue;
            }
            RecipientInfo rec = recipientInfoForBill(bill);
            boolean sentBefore = bill.effectiveSendCount() > 0 || bill.effectiveDispatchStatus() == DispatchStatus.SENT;
            if (sentBefore) alreadySent++;
            boolean hasEmail = emailService.isConfigured() && BillingEmailService.isValidEmail(rec.email());
            boolean sendable = rec.hasAccount() || hasEmail;
            if (rec.hasAccount()) anyInApp = true;
            if (rec.hasPushToken()) anyPush = true;
            if (hasEmail) anyEmail = true;
            if (hasEmail && !rec.hasAccount()) anyEmailOnly = true;
            if (sendable) {
                validRecipients++;
            } else {
                unsendable++;
            }
            items.add(new BatchPreviewItem(
                    bill.getId(), billCode(bill.getId()), bill.getRoomNumber(), bill.getTenantName(),
                    bill.getTotalAmount().subtract(bill.getPaidAmount()).max(BigDecimal.ZERO).toPlainString(),
                    bill.effectiveDispatchStatus(), bill.effectiveSendCount(),
                    sendable,
                    sendable ? null : !BillingEmailService.isValidEmail(rec.email())
                            ? "Người thuê chưa có email nhận hóa đơn hợp lệ hoặc tài khoản NestHub liên kết."
                            : "Dịch vụ Email SMTP chưa được cấu hình trên máy chủ.",
                    sentBefore
            ));
        }
        var channels = List.of(
                new ChannelOption("IN_APP", "Thông báo trong NestHub", anyInApp, anyInApp,
                        anyInApp ? null : "Không có người thuê nào trong danh sách đã liên kết tài khoản NestHub."),
                new ChannelOption("PUSH", "Mobile Push Notification", pushService.isEnabled() && anyPush, false,
                        !pushService.isEnabled() ? "Dịch vụ Push Notification đang tắt."
                                : anyPush ? null : "Chưa có người thuê nào đăng ký thiết bị nhận thông báo trên app."),
                new ChannelOption("EMAIL", "Email", anyEmail, anyEmailOnly,
                        !emailService.isConfigured() ? "Email SMTP chưa được cấu hình trên máy chủ."
                                : anyEmail ? null : "Người thuê chưa có địa chỉ email hợp lệ.")
        );
        return new BatchPreview(distinctIds.size(), validRecipients, alreadySent, unsendable,
                bankConfigured, requireQr, reconStatus, channels, items);
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «bills.findByIdAndOwnerId», «dispatchBillInternal», «parseChannels», «normalizeRequestKey».
     * Đầu vào gồm «billId» (Long), «rawChannels» (List<String>), «requestKey» (String).
     * Trả về «SendResult».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «RoomBillingController.issueAndSend», «RoomBillingController.send».
     * H07658 · room_bills.
     */
    @Transactional
    public SendResult sendSingle(Long billId, List<String> rawChannels, String requestKey) {
        Integer ownerId = auth.getCurrentUser().getUserId();
        RoomBill bill = bills.findByIdAndOwnerId(billId, ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hóa đơn của bạn."));
        return dispatchBillInternal(bill, ownerId, parseChannels(rawChannels), normalizeRequestKey(requestKey), false);
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «bills.findByIdAndOwnerId», «bill.isCancelled», «bill.getIssuedAt», «bill.getTotalAmount».
     * Đầu vào gồm «billId» (Long), «reminder» (boolean), «requestKey» (String).
     * Trả về «SendResult».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(bill.isCancelled()) → dừng bằng ngoại lệ», «(bill.getIssuedAt() == null) → dừng bằng ngoại lệ», «(reminder && outstanding.signum() <= 0) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RoomBillingController.sendEmail», «RoomBillingController.remindEmail».
     * H07659 · room_bills.
     */
    @Transactional
    public SendResult sendInvoiceEmail(Long billId, boolean reminder, String requestKey) {
        Integer ownerId = auth.getCurrentUser().getUserId();
        RoomBill bill = bills.findByIdAndOwnerId(billId, ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hóa đơn của bạn."));
        if (bill.isCancelled()) {
            throw new AppException("Hóa đơn đã hủy — không thể gửi email.", HttpStatus.CONFLICT);
        }
        if (bill.getIssuedAt() == null) {
            throw new AppException("Chỉ có thể gửi email sau khi hóa đơn đã phát hành.", HttpStatus.CONFLICT);
        }
        BigDecimal outstanding = bill.getTotalAmount().subtract(bill.getPaidAmount()).max(BigDecimal.ZERO);
        if (reminder && outstanding.signum() <= 0) {
            throw new AppException("Hóa đơn đã thanh toán đủ — không cần gửi email nhắc thanh toán.", HttpStatus.CONFLICT);
        }
        return dispatchBillInternal(bill, ownerId, List.of(Channel.EMAIL), normalizeRequestKey(requestKey), reminder);
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «parseChannels», «normalizeRequestKey», «billIds.stream», «bills.findByOwnerIdAndIdIn».
     * Đầu vào gồm «billIds» (List<Long>), «rawChannels» (List<String>), «requestKey» (String).
     * Trả về «BatchSendResult».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «RoomBillingController.bulkCreateAndSend», «RoomBillingController.sendBatch».
     * H07660 · room_bills.
     */
    @Transactional
    public BatchSendResult sendBatch(List<Long> billIds, List<String> rawChannels, String requestKey) {
        Integer ownerId = auth.getCurrentUser().getUserId();
        var channels = parseChannels(rawChannels);
        String baseKey = normalizeRequestKey(requestKey);
        var distinctIds = billIds.stream().distinct().toList();
        var found = bills.findByOwnerIdAndIdIn(ownerId, distinctIds).stream()
                .collect(Collectors.toMap(RoomBill::getId, b -> b));
        var results = new ArrayList<SendResult>();
        int sent = 0, failed = 0, skipped = 0;

        for (Long id : distinctIds) {
            RoomBill bill = found.get(id);
            if (bill == null) {
                skipped++;
                results.add(new SendResult(id, billCode(id), "—", "—", DispatchStatus.NOT_SENT, 0, null,
                        false, List.of(), "Không tìm thấy hóa đơn."));
                continue;
            }
            if (bill.isCancelled()) {
                skipped++;
                results.add(new SendResult(bill.getId(), billCode(bill.getId()), bill.getRoomNumber(), bill.getTenantName(),
                        bill.effectiveDispatchStatus(), bill.effectiveSendCount(), bill.getLastSentAt(),
                        false, List.of(), "Bỏ qua: Hóa đơn đã bị hủy."));
                continue;
            }
            if (bill.getIssuedAt() == null) {
                skipped++;
                results.add(new SendResult(bill.getId(), billCode(bill.getId()), bill.getRoomNumber(), bill.getTenantName(),
                        bill.effectiveDispatchStatus(), bill.effectiveSendCount(), bill.getLastSentAt(),
                        false, List.of(), "Bỏ qua: Hóa đơn chưa được phát hành."));
                continue;
            }
            var res = dispatchBillInternal(bill, ownerId, channels, baseKey, false);
            results.add(res);
            if (res.success()) sent++;
            else failed++;
        }
        return new BatchSendResult(distinctIds.size(), sent, failed, skipped, results);
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «properties.findById», «p.getOwner», «YearMonth.parse», «ym.atDay».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «monthValue» (String), «utilityType» (UtilityType), «tenancyKeys» (List<String>).
     * Trả về «UtilityNotifyResult».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm dừng trong thân hàm gồm «(roomMap.isEmpty()) → trả về sớm», «(!filterKeys.isEmpty() && !filterKeys.contains(key)) → bỏ qua lượt này», «(!isFinal) → bỏ qua lượt này».
     * Điểm gọi trong mã gồm «UtilityModuleController.notifyReadings».
     * H07661 · properties, rooms, room_utility_readings.
     */
    @Transactional
    public UtilityNotifyResult notifyUtilityReadings(Integer propertyId, String monthValue, UtilityType utilityType, List<String> tenancyKeys) {
        Integer ownerId = auth.getCurrentUser().getUserId();
        var property = properties.findById(propertyId)
                .filter(p -> p.getOwner().getUserId().equals(ownerId))
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nhà trọ của bạn."));
        YearMonth ym = YearMonth.parse(monthValue);
        LocalDate monthDate = ym.atDay(1);
        var propRooms = rooms.findByProperty_PropertyIdAndProperty_Owner_UserIdOrderByRoomNumberAsc(propertyId, ownerId);
        var roomMap = propRooms.stream().collect(Collectors.toMap(Room::getRoomId, r -> r));
        if (roomMap.isEmpty()) {
            return new UtilityNotifyResult(utilityType.name(), monthValue, 0, 0, 0, List.of());
        }
        var monthReadings = readings.findByOwnerIdAndRoomIdInAndBillingMonthBetween(
                ownerId, new ArrayList<>(roomMap.keySet()), monthDate, monthDate);
        Set<String> filterKeys = tenancyKeys == null || tenancyKeys.isEmpty() ? Set.of() : new HashSet<>(tenancyKeys);
        var tenancyIds = monthReadings.stream().map(RoomUtilityReading::getTenancyId).distinct().toList();
        var tenancyMap = tenancies.findWithOccupantsByIdIn(tenancyIds).stream()
                .collect(Collectors.toMap(RoomTenancy::getId, t -> t));

        var items = new ArrayList<UtilityNotifyItem>();
        int sentCount = 0;
        int skippedCount = 0;
        String monthLabel = formatMonth(monthDate);

        for (var reading : monthReadings) {
            String key = "t-" + reading.getTenancyId();
            if (!filterKeys.isEmpty() && !filterKeys.contains(key)) continue;
            boolean isFinal = utilityType == UtilityType.ELECTRICITY
                    ? reading.effectiveElectricityStatus() == ReadingStatus.FINALIZED
                    : reading.effectiveWaterStatus() == ReadingStatus.FINALIZED;
            if (!isFinal) continue;

            var room = roomMap.get(reading.getRoomId());
            var tenancy = tenancyMap.get(reading.getTenancyId());
            String roomNum = room != null ? room.getRoomNumber() : String.valueOf(reading.getRoomId());
            String tenantName = tenancy != null
                    ? tenancy.getOccupants().stream().filter(RoomOccupant::isPrimaryTenant).map(RoomOccupant::getName).findFirst().orElse("Người thuê")
                    : "Người thuê";
            User recipient = resolvePrimaryTenantUser(tenancy);
            if (recipient == null) {
                skippedCount++;
                items.add(new UtilityNotifyItem(reading.getRoomId(), roomNum, tenantName, false,
                        "Người thuê chưa có tài khoản NestHub liên kết với SĐT đợt thuê."));
                continue;
            }
            String title = (utilityType == UtilityType.ELECTRICITY ? "Thông báo chỉ số điện" : "Thông báo chỉ số nước")
                    + " tháng " + monthLabel + " — Phòng " + roomNum;
            String content = buildUtilityNoticeBody(property.getName(), roomNum, monthLabel, utilityType, reading);
            notices.send(recipient, "BILLING", "UTILITY_READING", title, content,
                    "Lưu ý: Đây là thông báo chỉ số đã chốt để đối chiếu, không phải phiếu yêu cầu thanh toán chính thức và không phát sinh thêm công nợ.",
                    "/my-bills", reading.getId().intValue(), null, null);
            sentCount++;
            items.add(new UtilityNotifyItem(reading.getRoomId(), roomNum, tenantName, true, null));
        }
        return new UtilityNotifyResult(utilityType.name(), monthValue, items.size(), sentCount, skippedCount, items);
    }

    /*
     * Thao tác chính đi qua «resolveTenantUserForTenancy», «bill.getTenancyId», «bill.getTenantUserId», «properties.findById», «bill.getPropertyId».
     * Đầu vào gồm «bill» (RoomBill), «payment» (RoomBillPayment).
     * Thực thi trong transaction do Spring quản lý.
     * Điểm dừng trong thân hàm gồm «(recipient == null) → trả về sớm».
     * Điểm gọi trong mã gồm «PropertyBillingConfigService.applyTransactionToBill», «RoomBillingService.recordPaymentInternal».
     * H07662 · properties, room_tenancies.
     */
    @Transactional
    public void notifyPaymentConfirmed(RoomBill bill, RoomBillPayment payment) {
        User recipient = resolveTenantUserForTenancy(bill.getTenancyId(), bill.getTenantUserId());
        if (recipient == null) return;
        var property = properties.findById(bill.getPropertyId()).orElse(null);
        String propertyName = property != null ? property.getName() : "Nhà trọ";
        String monthLabel = formatMonth(bill.getBillingMonth());
        BigDecimal outstanding = bill.getTotalAmount().subtract(bill.getPaidAmount()).max(BigDecimal.ZERO);
        boolean fullyPaid = outstanding.signum() == 0;
        String title = fullyPaid
                ? "Hóa đơn " + billCode(bill.getId()) + " đã thanh toán đủ (Tháng " + monthLabel + ")"
                : "Xác nhận thanh toán một phần hóa đơn " + billCode(bill.getId()) + " (Tháng " + monthLabel + ")";
        String content = fullyPaid
                ? String.format("Chủ trọ %s đã xác nhận nhận %s cho Phòng %s (%s). Hóa đơn đã được thanh toán đủ (%s).",
                        propertyName, formatVnd(payment.getAmount()), bill.getRoomNumber(), billCode(bill.getId()),
                        formatVnd(bill.getPaidAmount()))
                : String.format("Chủ trọ %s đã xác nhận nhận %s cho Phòng %s (%s). Đã thu: %s · Còn phải thu: %s.",
                        propertyName, formatVnd(payment.getAmount()), bill.getRoomNumber(), billCode(bill.getId()),
                        formatVnd(bill.getPaidAmount()), formatVnd(outstanding));
        if(payment.effectivePaymentSource()==RoomBillPayment.Source.SEPAY_TRANSFER)
            content=String.format("SePay đã đối soát %s cho Phòng %s (%s). Đã thu: %s · Còn phải thu: %s.",
                formatVnd(payment.getAmount()),bill.getRoomNumber(),billCode(bill.getId()),formatVnd(bill.getPaidAmount()),formatVnd(outstanding));
        notices.send(recipient, "BILLING", "PAYMENT_CONFIRMED", title, content, null,
                "/my-bills?billId=" + bill.getId(), bill.getId().intValue(), null, null);
        if (pushService.isEnabled() && !pushService.activeTokens(recipient.getUserId()).isEmpty()) {
            pushService.sendToUser(
                    recipient.getUserId(),
                    fullyPaid ? "Hóa đơn đã thanh toán đủ" : "Đã xác nhận thanh toán một phần",
                    fullyPaid
                            ? "Chủ trọ đã xác nhận đủ thanh toán cho Phòng " + bill.getRoomNumber() + ". Mở NestHub để xem biên nhận."
                            : "Chủ trọ đã xác nhận nhận " + formatVnd(payment.getAmount()) + " cho Phòng " + bill.getRoomNumber() + ". Còn lại " + formatVnd(outstanding) + ".",
                    Map.of("type", "PAYMENT_CONFIRMED", "billId", bill.getId()));
        }
        if (emailService.isPaymentConfirmationEmailEnabled() && emailService.isConfigured()) {
            var tenancy = bill.getTenancyId() != null ? tenancies.findWithOccupantsById(bill.getTenancyId()).orElse(null) : null;
            String toEmail = resolveRecipientEmail(bill, tenancy, recipient);
            if (BillingEmailService.isValidEmail(toEmail) && emailService.isRecipientAllowed(toEmail)) {
                String methodLabel = payment.getMethod() == RoomBillPayment.Method.CASH ? "Tiền mặt"
                        : payment.getMethod() == RoomBillPayment.Method.TRANSFER ? "Chuyển khoản" : "Khác";
                emailService.sendPaymentConfirmationEmail(new BillingEmailService.PaymentConfirmationEmailPayload(
                        toEmail,
                        bill.getTenantName(),
                        propertyName,
                        bill.getRoomNumber(),
                        billCode(bill.getId()),
                        monthLabel,
                        bill.effectiveInvoiceType(),
                        payment.getPaidOn(),
                        methodLabel,
                        payment.getAmount(),
                        bill.getTotalAmount(),
                        bill.getPaidAmount(),
                        outstanding,
                        bill.getId()
                ));
            }
        }
    }

    /*
     * Thao tác chính đi qua «users.findById», «bill.getOwnerId», «formatMonth», «bill.getBillingMonth», «bill.getRoomNumber».
     * Đầu vào gồm «bill» (RoomBill), «proof» (RoomBillPaymentProof).
     * Thực thi trong transaction do Spring quản lý.
     * Điểm dừng trong thân hàm gồm «(owner == null) → trả về sớm».
     * Điểm gọi trong mã gồm «TenantBillingService.submitPaymentProof».
     * H07663 · users.
     */
    @Transactional
    public void notifyProofSubmitted(RoomBill bill, RoomBillPaymentProof proof) {
        User owner = users.findById(bill.getOwnerId()).orElse(null);
        if (owner == null) return;
        String monthLabel = formatMonth(bill.getBillingMonth());
        String title = "Người thuê gửi minh chứng chuyển khoản — Phòng " + bill.getRoomNumber();
        String content = String.format(
                "%s vừa gửi minh chứng chuyển khoản %s cho phiếu %s (kỳ %s). Vui lòng kiểm tra tài khoản ngân hàng và xác nhận thu tiền.",
                bill.getTenantName(), formatVnd(proof.getAmount()), billCode(bill.getId()), monthLabel);
        notices.send(owner, "BILLING", "PAYMENT_PROOF_SUBMITTED", title, content, proof.getNote(),
                "/host/billing?propertyId=" + bill.getPropertyId() + "&month=" + YearMonth.from(bill.getBillingMonth()) + "&billId=" + bill.getId(),
                bill.getId().intValue(), null, null);
    }

    /*
     * Thao tác chính đi qua «resolveTenantUserForTenancy», «bill.getTenancyId», «bill.getTenantUserId», «billCode», «bill.getId».
     * Đầu vào gồm «bill» (RoomBill), «proof» (RoomBillPaymentProof).
     * Thực thi trong transaction do Spring quản lý.
     * Điểm dừng trong thân hàm gồm «(recipient == null) → trả về sớm».
     * Điểm gọi trong mã gồm «RoomBillingService.rejectProofInternal».
     */
    @Transactional
    public void notifyProofRejected(RoomBill bill, RoomBillPaymentProof proof) {
        User recipient = resolveTenantUserForTenancy(bill.getTenancyId(), bill.getTenantUserId());
        if (recipient == null) return;
        String title = "Minh chứng thanh toán chưa được xác nhận — " + billCode(bill.getId());
        String content = "Chủ trọ chưa thể xác nhận minh chứng chuyển khoản " + formatVnd(proof.getAmount())
                + " cho Phòng " + bill.getRoomNumber()
                + (proof.getReviewNote() != null && !proof.getReviewNote().isBlank() ? ". Lý do: " + proof.getReviewNote() : ".");
        notices.send(recipient, "BILLING", "PAYMENT_PROOF_REJECTED", title, content, null,
                "/my-bills?billId=" + bill.getId(), bill.getId().intValue(), null, null);
    }

    /*
     * Thao tác chính đi qua «bill.isCancelled», «bill.getIssuedAt», «properties.findById», «bill.getPropertyId», «property.getName».
     * Đầu vào gồm «bill» (RoomBill), «ownerId» · chủ sở hữu (Integer), «channels» (List<Channel>), «requestKey» (String), «reminder» (boolean).
     * Trả về «SendResult».
     * Có nhánh phát sinh «AppException», «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(bill.isCancelled()) → dừng bằng ngoại lệ», «(bill.getIssuedAt() == null) → dừng bằng ngoại lệ», «(cfg != null && cfg.isRequireQrBeforeSend() && !hasValidBank && outstanding.signum() > 0) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «BillingNotificationService.sendSingle», «BillingNotificationService.sendInvoiceEmail», «BillingNotificationService.sendBatch».
     * H07665 · properties, room_tenancies, property_billing_configs.
     */
    private SendResult dispatchBillInternal(RoomBill bill, Integer ownerId, List<Channel> channels, String requestKey, boolean reminder) {
        /* Ràng buộc về dấu hủy của bản ghi. Nếu nhánh này chạy, ngoại lệ ngăn bước bill.setTenantUserId phía dưới. */
        if (bill.isCancelled()) {
            throw new AppException("Hóa đơn đã hủy — không thể gửi thông báo.", HttpStatus.CONFLICT);
        }
        /* Ràng buộc về thời điểm phát hành. Nếu nhánh này chạy, ngoại lệ ngăn bước bill.setTenantUserId phía dưới. */
        if (bill.getIssuedAt() == null) {
            throw new AppException("Chỉ có thể gửi hóa đơn sau khi đã phát hành chính thức.", HttpStatus.CONFLICT);
        }
        var property = properties.findById(bill.getPropertyId()).orElse(null);
        String propertyName = property != null ? property.getName() : "Nhà trọ";
        var tenancy = tenancies.findWithOccupantsById(bill.getTenancyId()).orElse(null);
        User recipientUser = resolveTenantUserForTenancy(bill.getTenancyId(), bill.getTenantUserId());
        if (recipientUser != null && bill.getTenantUserId() == null) {
            bill.setTenantUserId(recipientUser.getUserId());
        }
        String recipientEmail = resolveRecipientEmail(bill, tenancy, recipientUser);
        String monthLabel = formatMonth(bill.getBillingMonth());
        String code = billCode(bill.getId());
        BigDecimal outstanding = bill.getTotalAmount().subtract(bill.getPaidAmount()).max(BigDecimal.ZERO);
        LocalDate today = RoomTenancyService.today();
        boolean overdue = outstanding.signum() > 0 && bill.getDueDate().isBefore(today);
        var cfg = billingConfigs.findByPropertyId(bill.getPropertyId()).orElse(null);
        String paymentCode = ensureCode(bill, cfg);
        boolean hasValidBank = paymentSnapshots.findByInvoiceId(bill.getId()).isPresent()
                || accountResolver.resolveForProperty(bill.getPropertyId(), ownerId).isValid();
        if (cfg != null && cfg.isRequireQrBeforeSend() && !hasValidBank && outstanding.signum() > 0) {
            throw new BadRequestException("Nhà trọ đang bật yêu cầu kèm mã QR thanh toán. Vui lòng thiết lập tài khoản nhận tiền trước khi gửi hóa đơn.");
        }
        String title = outstanding.signum() == 0
                ? "Xác nhận đã thanh toán hóa đơn tháng " + monthLabel
                : reminder
                ? "Nhắc thanh toán hóa đơn tháng " + monthLabel
                : "Hóa đơn tiền phòng tháng " + monthLabel;
        String body = buildInAppBody(propertyName, bill.getRoomNumber(), code, monthLabel, bill.getTotalAmount(), outstanding, bill.getDueDate(), overdue);

        var channelResults = new ArrayList<ChannelResult>();
        boolean anySucceeded = false;
        boolean anyNewAttempt = false;
        Instant now = Instant.now();

        for (Channel channel : channels) {
            if (recipientUser == null && requiresAccount(channel)) continue;
            var existingLog = logs.findByBillIdAndChannelAndRequestKey(bill.getId(), channel, requestKey).orElse(null);
            if (existingLog != null) {
                boolean ok = existingLog.getDeliveryStatus() == DeliveryStatus.SENT
                        || existingLog.getDeliveryStatus() == DeliveryStatus.DELIVERED;
                if (ok) anySucceeded = true;
                channelResults.add(new ChannelResult(channel.name(), existingLog.getDeliveryStatus(), existingLog.getErrorReason(), true));
                continue;
            }

            anyNewAttempt = true;
            var log = new RoomBillNotificationLog();
            log.setBillId(bill.getId());
            log.setOwnerId(ownerId);
            log.setRecipientUserId(recipientUser != null ? recipientUser.getUserId() : null);
            log.setRecipientName(bill.getTenantName());
            log.setChannel(channel);
            log.setRequestKey(requestKey);
            log.setSentAt(now);

            switch (channel) {
                case IN_APP -> {
                    log.setRecipientContact(recipientUser.getEmail());
                    try {
                        notices.send(
                                recipientUser,
                                "BILLING",
                                "INVOICE_ISSUED",
                                title,
                                body,
                                "Mã phiếu " + code + " · Hạn thanh toán " + (bill.getDueDate() != null ? bill.getDueDate().format(VN_DATE) : "—"),
                                "/my-bills?billId=" + bill.getId(),
                                bill.getId().intValue(),
                                null,
                                null
                        );
                        log.setDeliveryStatus(DeliveryStatus.SENT);
                        anySucceeded = true;
                    } catch (Exception ex) {
                        log.setDeliveryStatus(DeliveryStatus.FAILED);
                        log.setErrorReason("Lỗi tạo thông báo trong hệ thống: " + ex.getMessage());
                    }
                }
                case PUSH -> {
                    log.setRecipientContact("user#" + recipientUser.getUserId());
                    // Lock-screen safe body (no detailed financial amounts exposed on lock screen)
                    var pushRes = pushService.sendToUser(
                            recipientUser.getUserId(),
                            title,
                            "Chủ trọ đã gửi phiếu thu phòng " + formatRoomCode(bill.getRoomNumber()) + ". Mở NestHub để xem chi tiết.",
                            Map.of("type", "INVOICE_ISSUED", "billId", bill.getId(), "roomNumber", bill.getRoomNumber())
                    );
                    if (pushRes.success()) {
                        log.setDeliveryStatus(DeliveryStatus.DELIVERED);
                        anySucceeded = true;
                    } else {
                        log.setDeliveryStatus(DeliveryStatus.FAILED);
                        log.setErrorReason(pushRes.errorReason());
                    }
                }
                case EMAIL -> {
                    log.setRecipientContact(recipientEmail);
                    bill.setEmailRecipient(recipientEmail);
                    boolean wasResend = bill.effectiveEmailSendCount() > 0;
                    var qrView = buildQrView(bill, cfg, outstanding, paymentCode);
                    byte[] rawQrBytes = null;
                    String rawQrMime = null;
                    String qrRenderError = null;
                    if (outstanding.signum() > 0 && qrView.bankConfigured()) {
                        if (qrView.qrPayload() != null && !qrView.qrPayload().isBlank()) {
                            try {
                                // High-resolution 512x512 PNG for crisp scannability in Gmail / Outlook / mobile email clients
                                rawQrBytes = vietQr.renderQrPngBytes(qrView.qrPayload(), 512);
                                rawQrMime = "image/png";
                                if (!BillingEmailService.isValidImageBytes(rawQrBytes, rawQrMime)) {
                                    qrRenderError = "Ảnh PNG mã VietQR sinh ra không hợp lệ (dữ liệu rỗng hoặc sai định dạng).";
                                    rawQrBytes = null;
                                }
                            } catch (Exception ex) {
                                qrRenderError = "Không thể tạo ảnh mã VietQR: " + ex.getMessage();
                            }
                        } else if (BankAccount.SetupMethod.UPLOADED_QR.name().equals(qrView.setupMethod())) {
                            var snap = paymentSnapshots.findByInvoiceId(bill.getId()).orElse(null);
                            String assetId = snap != null ? snap.getQrImageId()
                                    : accountResolver.resolveForProperty(bill.getPropertyId(), ownerId).qrImageId();
                            var assetOpt = qrAssetService.loadRawAsset(assetId);
                            if (assetOpt.isPresent() && BillingEmailService.isValidImageBytes(assetOpt.get().bytes(), assetOpt.get().contentType())) {
                                rawQrBytes = assetOpt.get().bytes();
                                rawQrMime = assetOpt.get().contentType();
                            } else {
                                qrRenderError = "Không tìm thấy hoặc không đọc được ảnh mã QR đã tải lên.";
                            }
                        }
                    }

                    BillingEmailService.EmailResult emailRes;
                    if (qrRenderError != null) {
                        emailRes = new BillingEmailService.EmailResult(false, qrRenderError);
                    } else {
                        var chargesList = Arrays.asList(json.readValue(bill.getChargesJson(), RoomBillingRequest.Charge[].class));
                        var storedItems = billItems.findByBillIdOrderByIdAsc(bill.getId());
                        var serviceLines = storedItems.stream()
                                .filter(it -> it.getItemType() == RoomBillItem.ItemType.CONTRACT_SERVICE)
                                .map(it -> new BillingEmailService.ServiceLineItem(
                                        it.getLabel(),
                                        it.getBillingMethod(),
                                        it.getCycleMonths(),
                                        it.getPeriodFrom(),
                                        it.getPeriodThrough(),
                                        it.getQuantity(),
                                        it.getUnitPrice(),
                                        it.getAmount()
                                ))
                                .toList();
                        Integer cycleMonths = storedItems.stream()
                                .filter(it -> it.getItemType() == RoomBillItem.ItemType.RENT && it.getCycleMonths() != null)
                                .map(RoomBillItem::getCycleMonths)
                                .findFirst()
                                .orElse(null);
                        var utilSnap = parseSnapshot(bill);
                        var emailPayload = new BillingEmailService.InvoiceEmailPayload(
                                recipientEmail,
                                bill.getTenantName(),
                                propertyName,
                                bill.getRoomNumber(),
                                code,
                                monthLabel,
                                bill.effectiveInvoiceType(),
                                bill.getIssuedAt(),
                                bill.getDueDate(),
                                overdue,
                                reminder,
                                bill.getRentFrom(),
                                bill.getRentThrough(),
                                bill.getRentAmount(),
                                bill.effectiveIncludesElectricity(),
                                bill.getElectricityAmount(),
                                bill.effectiveIncludesWater(),
                                bill.getWaterAmount(),
                                utilSnap,
                                chargesList,
                                bill.getTotalAmount(),
                                bill.getPaidAmount(),
                                outstanding,
                                bill.getId(),
                                qrView,
                                rawQrBytes,
                                rawQrMime,
                                serviceLines,
                                cycleMonths
                        );
                        emailRes = emailService.sendInvoiceEmail(emailPayload, recipientUser != null);
                    }
                    if (emailRes.success()) {
                        log.setDeliveryStatus(DeliveryStatus.SENT);
                        bill.setEmailStatus(RoomBill.EmailStatus.SENT);
                        bill.setEmailSentAt(now);
                        bill.setEmailSendCount(bill.effectiveEmailSendCount() + 1);
                        bill.setEmailLastError(null);
                        anySucceeded = true;
                        paymentAudit.record(ownerId, ownerId,
                                reminder ? "INVOICE_EMAIL_REMINDER_SENT" : (wasResend ? "INVOICE_EMAIL_RESENT" : "INVOICE_EMAIL_SENT"),
                                "INVOICE", String.valueOf(bill.getId()),
                                String.format("Đã gửi email hóa đơn %s tới %s", code, recipientEmail));
                    } else {
                        log.setDeliveryStatus(DeliveryStatus.FAILED);
                        log.setErrorReason(emailRes.errorReason());
                        bill.setEmailStatus(RoomBill.EmailStatus.FAILED);
                        bill.setEmailLastError(emailRes.errorReason());
                        paymentAudit.record(ownerId, ownerId, "INVOICE_EMAIL_FAILED",
                                "INVOICE", String.valueOf(bill.getId()),
                                String.format("Gửi email hóa đơn %s thất bại: %s", code, emailRes.errorReason()));
                    }
                }
                case SMS -> {
                    log.setDeliveryStatus(DeliveryStatus.FAILED);
                    log.setErrorReason("Kênh SMS gửi phiếu thu chưa được tích hợp.");
                }
            }
            logs.save(log);
            channelResults.add(new ChannelResult(channel.name(), log.getDeliveryStatus(), log.getErrorReason(), false));
        }

        if (anyNewAttempt) {
            if (anySucceeded) {
                bill.setDispatchStatus(DispatchStatus.SENT);
                bill.setLastSentAt(now);
                bill.setSendCount(bill.effectiveSendCount() + 1);
            } else if (bill.effectiveDispatchStatus() != DispatchStatus.SENT) {
                bill.setDispatchStatus(DispatchStatus.FAILED);
            }
            bills.saveAndFlush(bill);
        }

        String summary = anySucceeded
                ? "Đã gửi thông báo phiếu thu " + code + " thành công."
                : channelResults.isEmpty() ? "Người thuê chưa liên kết tài khoản NestHub. Hãy gửi hóa đơn qua email."
                : channelResults.stream().map(ChannelResult::errorReason).filter(Objects::nonNull).findFirst()
                        .orElse("Chưa gửi được phiếu thu qua các kênh đã chọn.");
        return new SendResult(
                bill.getId(), code, bill.getRoomNumber(), bill.getTenantName(),
                bill.effectiveDispatchStatus(), bill.effectiveSendCount(), bill.getLastSentAt(),
                anySucceeded, channelResults, summary);
    }

    /*
     * Kiểm tra điều kiện «requiresAccount» trong phạm vi tài khoản.
     * Đầu vào gồm «channel» (Channel).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «BillingNotificationService.logsForBill», «BillingNotificationService.dispatchBillInternal».
     */
    private static boolean requiresAccount(Channel channel) {
        return channel == Channel.IN_APP || channel == Channel.PUSH;
    }

    /*
     * Thao tác chính đi qua «recipient.hasAccount», «pushService.isEnabled», «recipient.hasPushToken», «emailService.isConfigured», «BillingEmailService.isValidEmail».
     * Đầu vào gồm «recipient» (RecipientInfo).
     * Trả về «List<ChannelOption>».
     * Điểm gọi trong mã gồm «BillingNotificationService.previewSingle».
     */
    private List<ChannelOption> buildChannelOptions(RecipientInfo recipient) {
        boolean inAppOk = recipient.hasAccount();
        boolean pushOk = pushService.isEnabled() && recipient.hasAccount() && recipient.hasPushToken();
        boolean emailOk = emailService.isConfigured() && BillingEmailService.isValidEmail(recipient.email());
        return List.of(
                new ChannelOption("EMAIL", "Email hóa đơn", emailOk, emailOk,
                        !emailService.isConfigured() ? "Dịch vụ Email SMTP chưa được cấu hình trên máy chủ."
                                : !BillingEmailService.isValidEmail(recipient.email())
                                ? "Người thuê chưa có địa chỉ email hợp lệ." : null),
                new ChannelOption("IN_APP", "Thông báo trong NestHub", inAppOk, inAppOk,
                        inAppOk ? null : "Người thuê chưa có tài khoản NestHub khớp với SĐT trên hồ sơ đợt thuê."),
                new ChannelOption("PUSH", "Mobile Push Notification", pushOk, false,
                        !pushService.isEnabled() ? "Push Notification đang tắt trên máy chủ."
                                : !recipient.hasAccount() ? "Người thuê chưa có tài khoản NestHub."
                                : !recipient.hasPushToken() ? "Người thuê chưa cấp quyền nhận thông báo trên app di động." : null)
        );
    }

    /*
     * Thao tác chính đi qua «result.add», «Channel.valueOf», «raw.trim», «result.isEmpty».
     * Đầu vào gồm «rawChannels» (List<String>).
     * Trả về «List<Channel>».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(result.isEmpty()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «BillingNotificationService.sendSingle», «BillingNotificationService.sendBatch».
     */
    private List<Channel> parseChannels(List<String> rawChannels) {
        var result = new LinkedHashSet<Channel>();
        for (String raw : rawChannels) {
            try {
                result.add(Channel.valueOf(raw.trim().toUpperCase(Locale.ROOT)));
            } catch (Exception ex) {
                throw new BadRequestException("Kênh gửi không hợp lệ: " + raw);
            }
        }
        if (result.isEmpty()) throw new BadRequestException("Chọn ít nhất một kênh gửi thông báo.");
        return new ArrayList<>(result);
    }

    /*
     * Thao tác chính đi qua «requestKey.trim», «key.isBlank», «key.length».
     * Đầu vào gồm «requestKey» (String).
     * Trả về «String» với các giá trị trực tiếp như «key».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(key.isBlank() || key.length() > 64) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «BillingNotificationService.sendSingle», «BillingNotificationService.sendInvoiceEmail», «BillingNotificationService.sendBatch».
     */
    private String normalizeRequestKey(String requestKey) {
        String key = requestKey == null ? "" : requestKey.trim();
        if (key.isBlank() || key.length() > 64) {
            throw new BadRequestException("Thiếu mã chống gửi trùng (requestKey) hợp lệ.");
        }
        return key;
    }

    /*
     * Thao tác chính đi qua «roomNumber.isBlank», «roomNumber.trim», «clean.toUpperCase», «clean.toLowerCase».
     * Đầu vào gồm «roomNumber» (String).
     * Trả về «String» với các giá trị trực tiếp như «clean».
     * Điểm dừng trong thân hàm gồm «(roomNumber == null || roomNumber.isBlank()) → trả về sớm», «(clean.toUpperCase(Locale.ROOT).startsWith(…)) → trả về sớm», «(clean.toLowerCase(Locale.ROOT).startsWith(…)) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingNotificationService.dispatchBillInternal», «BillingNotificationService.buildInAppBody».
     */
    public static String formatRoomCode(String roomNumber) {
        if (roomNumber == null || roomNumber.isBlank()) return "P.—";
        String clean = roomNumber.trim();
        if (clean.toUpperCase(Locale.ROOT).startsWith("P.")) return clean;
        if (clean.toLowerCase(Locale.ROOT).startsWith("phòng ")) return clean;
        return "P." + clean;
    }

    /*
     * Thao tác chính đi qua «bill.getPaymentCode», «cfg.effectiveTransferPrefix», «paymentCodeGenerator.generateUniqueCode», «bill.setPaymentCode», «bills.save».
     * Đầu vào gồm «bill» (RoomBill), «cfg» (PropertyBillingConfig).
     * Trả về «String» với các giá trị trực tiếp như «code».
     * Điểm dừng trong thân hàm gồm «(bill.getPaymentCode() != null && !bill.getPaymentCode().isBlank()) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingNotificationService.previewSingle», «BillingNotificationService.dispatchBillInternal».
     * H07671 · room_bills.
     */
    private String ensureCode(RoomBill bill, PropertyBillingConfig cfg) {
        if (bill.getPaymentCode() != null && !bill.getPaymentCode().isBlank()) return bill.getPaymentCode();
        String prefix = cfg != null ? cfg.effectiveTransferPrefix() : "NH";
        String code = paymentCodeGenerator.generateUniqueCode(prefix);
        bill.setPaymentCode(code);
        bills.save(bill);
        return code;
    }

    /*
     * Thao tác chính đi qua «bill.getIssuedAt», «outstanding.signum», «cfg.getReconciliationMode», «cfg.getReconciliationStatus», «invoicePaymentSettings.resolveEntityForLandlord».
     * Đầu vào gồm «bill» (RoomBill), «cfg» (PropertyBillingConfig), «outstanding» (BigDecimal), «paymentCode» (String).
     * Trả về «PropertyBillingConfigService.PaymentQrView».
     * Điểm dừng trong thân hàm gồm «(!display.allowsBankTransfer()) → trả về sớm», «(paid) → trả về sớm», «(!resolved.isValid()) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingNotificationService.previewSingle», «BillingNotificationService.dispatchBillInternal».
     * H07672 · invoice_payment_snapshots, sepay_connections, bank_accounts.
     */
    private PropertyBillingConfigService.PaymentQrView buildQrView(RoomBill bill, PropertyBillingConfig cfg,
                                                                   BigDecimal outstanding, String paymentCode) {
        boolean paid = bill.getIssuedAt() != null && outstanding.signum() == 0;
        ReconciliationMode mode = cfg != null && cfg.getReconciliationMode() != null
                ? cfg.getReconciliationMode() : ReconciliationMode.MANUAL;
        ReconciliationStatus status = cfg != null && cfg.getReconciliationStatus() != null
                ? cfg.getReconciliationStatus() : ReconciliationStatus.DISCONNECTED;
        var display = invoicePaymentSettings.resolveEntityForLandlord(bill.getOwnerId());
        if (!display.allowsBankTransfer()) {
            return new PropertyBillingConfigService.PaymentQrView(false, paid, null, null, null, null, null, null,
                    outstanding.toPlainString(), paymentCode,
                    cfg != null ? cfg.getReconciliationMode() : ReconciliationMode.MANUAL,
                    cfg != null ? cfg.getReconciliationStatus() : ReconciliationStatus.NOT_CONFIGURED);
        }

        // Prefer immutable snapshot on issued bills
        if (bill.getIssuedAt() != null && bill.getId() != null) {
            var snapOpt = paymentSnapshots.findByInvoiceId(bill.getId());
            if (snapOpt.isPresent()) {
                var snap = snapOpt.get();
                var shared=sepayConnections.findById(bill.getOwnerId()).orElse(null);
                var linkedBanks=bankAccounts.findByLandlordIdAndSepayAccountIdIsNotNull(bill.getOwnerId());
                if(SepayLinkService.matchesAny(shared,linkedBanks,snap.getBankBin(),snap.getBankCode(),snap.getAccountNumber())) {
                    mode=ReconciliationMode.WEBHOOK;
                    status=shared.getSyncError()!=null?ReconciliationStatus.ERROR:
                        shared.getLastSyncedAt()!=null||shared.getLastWebhookAt()!=null?ReconciliationStatus.CONNECTED:ReconciliationStatus.DISCONNECTED;
                }
                String bankDisplay = snap.getBankShortName() != null ? snap.getBankShortName()
                        : (snap.getBankName() != null ? snap.getBankName()
                        : (snap.effectiveSetupMethod() == BankAccount.SetupMethod.UPLOADED_QR ? "Ảnh mã QR chủ trọ" : snap.getBankCode()));
                String transferText = transferContentService.paymentMemo(bill, snap, mode == ReconciliationMode.WEBHOOK);
                if (paid) {
                    return new PropertyBillingConfigService.PaymentQrView(true, true, null, null,
                            snap.getBankCode(), bankDisplay, snap.getAccountNumber(), snap.getAccountHolder(),
                            "0", transferText, mode, status,
                            snap.effectiveSetupMethod().name(), snap.getQrImageUrl(), null);
                }
                if (snap.effectiveSetupMethod() == BankAccount.SetupMethod.UPLOADED_QR) {
                    var decodedOpt = qrAssetService.getRecipient(snap.getQrImageId(), snap.getLandlordId());
                    if (decodedOpt.isPresent()) {
                        var decoded = decodedOpt.get();
                        String effBank = decoded.bankShortName() != null ? decoded.bankShortName() : bankDisplay;
                        String effCode = snap.getBankCode() != null ? snap.getBankCode() : decoded.bankCode();
                        String effHolder = snap.getAccountHolder() != null ? snap.getAccountHolder() : decoded.accountHolder();
                        String payload = display.effectiveShowQr()
                                ? vietQr.buildVietQrPayload(decoded.bankBin(), decoded.accountNumber(), outstanding, transferText)
                                : null;
                        String qrDataUrl = payload != null ? vietQr.renderQrPngDataUrl(payload, 320) : null;
                        return new PropertyBillingConfigService.PaymentQrView(true, false, qrDataUrl, payload,
                                effCode, effBank, decoded.accountNumber(), effHolder,
                                outstanding.toPlainString(), transferText, mode, status,
                                BankAccount.SetupMethod.MANUAL_ACCOUNT.name(), null,
                                InvoicePaymentService.AMOUNT_CHECK_WARNING);
                    }
                    String qrDataUrl = display.effectiveShowQr() ? qrAssetService.toDataUrl(snap.getQrImageId()) : null;
                    return new PropertyBillingConfigService.PaymentQrView(true, false, qrDataUrl, null,
                            snap.getBankCode(), bankDisplay, snap.getAccountNumber(), snap.getAccountHolder(),
                            outstanding.toPlainString(), transferText, mode, status,
                            BankAccount.SetupMethod.UPLOADED_QR.name(), snap.getQrImageUrl(),
                            PaymentQrAssetService.UPLOADED_QR_FIXED_AMOUNT_WARNING);
                }
                String payload = display.effectiveShowQr() && snap.getBankBin() != null && snap.getAccountNumber() != null
                        ? vietQr.buildVietQrPayload(snap.getBankBin(), snap.getAccountNumber(), outstanding, transferText)
                        : null;
                String qrDataUrl = payload != null ? vietQr.renderQrPngDataUrl(payload, 320) : null;
                return new PropertyBillingConfigService.PaymentQrView(true, false, qrDataUrl, payload,
                        snap.getBankCode(), bankDisplay, snap.getAccountNumber(), snap.getAccountHolder(),
                        outstanding.toPlainString(), transferText, mode, status,
                        BankAccount.SetupMethod.MANUAL_ACCOUNT.name(), null,
                        InvoicePaymentService.AMOUNT_CHECK_WARNING);
            }
        }

        var resolved = accountResolver.resolveForProperty(bill.getPropertyId(), bill.getOwnerId());
        String fallbackTransferText = transferContentService.paymentMemo(bill, null, mode == ReconciliationMode.WEBHOOK);
        if (!resolved.isValid()) {
            return new PropertyBillingConfigService.PaymentQrView(false, paid, null, null, null, null, null, null,
                    outstanding.toPlainString(), fallbackTransferText,
                    ReconciliationMode.MANUAL,
                    ReconciliationStatus.NOT_CONFIGURED,
                    null, null, null);
        }
        String bankDisplay = resolved.bankShortName() != null ? resolved.bankShortName()
                : (resolved.bankName() != null ? resolved.bankName()
                : (resolved.isUploadedQr() ? "Ảnh mã QR chủ trọ" : resolved.bankCode()));
        if (paid) {
            return new PropertyBillingConfigService.PaymentQrView(true, true, null, null,
                    resolved.bankCode(), bankDisplay, resolved.accountNumber(), resolved.accountHolder(),
                    "0", fallbackTransferText, mode, status,
                    resolved.effectiveSetupMethod().name(), resolved.qrImageUrl(), null);
        }
        if (resolved.isUploadedQr()) {
            var decodedOpt = qrAssetService.getRecipient(resolved.qrImageId(), bill.getOwnerId());
            if (decodedOpt.isPresent()) {
                var decoded = decodedOpt.get();
                String effBank = decoded.bankShortName() != null ? decoded.bankShortName() : bankDisplay;
                String effCode = resolved.bankCode() != null ? resolved.bankCode() : decoded.bankCode();
                String effHolder = resolved.accountHolder() != null ? resolved.accountHolder() : decoded.accountHolder();
                String payload = display.effectiveShowQr()
                        ? vietQr.buildVietQrPayload(decoded.bankBin(), decoded.accountNumber(), outstanding, fallbackTransferText)
                        : null;
                String qrDataUrl = payload != null ? vietQr.renderQrPngDataUrl(payload, 320) : null;
                return new PropertyBillingConfigService.PaymentQrView(true, false, qrDataUrl, payload,
                        effCode, effBank, decoded.accountNumber(), effHolder,
                        outstanding.toPlainString(), fallbackTransferText, mode, status,
                        BankAccount.SetupMethod.MANUAL_ACCOUNT.name(), null,
                        InvoicePaymentService.AMOUNT_CHECK_WARNING);
            }
            String qrDataUrl = display.effectiveShowQr() ? qrAssetService.toDataUrl(resolved.qrImageId()) : null;
            return new PropertyBillingConfigService.PaymentQrView(true, false, qrDataUrl, null,
                    resolved.bankCode(), bankDisplay, resolved.accountNumber(), resolved.accountHolder(),
                    outstanding.toPlainString(), fallbackTransferText, mode, status,
                    BankAccount.SetupMethod.UPLOADED_QR.name(), resolved.qrImageUrl(),
                    PaymentQrAssetService.UPLOADED_QR_FIXED_AMOUNT_WARNING);
        }
        String payload = display.effectiveShowQr() && resolved.bankBin() != null && resolved.accountNumber() != null
                ? vietQr.buildVietQrPayload(resolved.bankBin(), resolved.accountNumber(), outstanding, fallbackTransferText)
                : null;
        String qrDataUrl = payload != null ? vietQr.renderQrPngDataUrl(payload, 320) : null;
        return new PropertyBillingConfigService.PaymentQrView(true, false, qrDataUrl, payload,
                resolved.bankCode(), bankDisplay, resolved.accountNumber(), resolved.accountHolder(),
                outstanding.toPlainString(), fallbackTransferText, mode, status,
                BankAccount.SetupMethod.MANUAL_ACCOUNT.name(), null,
                InvoicePaymentService.AMOUNT_CHECK_WARNING);
    }

    /*
     * Thao tác chính đi qua «bill.getUtilitySnapshotJson», «json.readValue», «bill.getUtilityReadingId», «bill.getElectricityReadingId», «bill.getWaterReadingId».
     * Đầu vào gồm «bill» (RoomBill).
     * Trả về «RoomBillingService.UtilitySnapshot» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(readingId == null) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingNotificationService.previewSingle», «BillingNotificationService.dispatchBillInternal».
     * H07673 · room_utility_readings.
     */
    private RoomBillingService.UtilitySnapshot parseSnapshot(RoomBill bill) {
        if (bill.getUtilitySnapshotJson() != null && !bill.getUtilitySnapshotJson().isBlank()) {
            try {
                return json.readValue(bill.getUtilitySnapshotJson(), RoomBillingService.UtilitySnapshot.class);
            } catch (Exception ignored) {
                // fallback
            }
        }
        Long readingId = bill.getUtilityReadingId() != null ? bill.getUtilityReadingId()
                : (bill.getElectricityReadingId() != null ? bill.getElectricityReadingId() : bill.getWaterReadingId());
        if (readingId == null) return null;
        return readings.findById(readingId)
                .map(r -> RoomBillingService.snapshotFromReading(r, bill.effectiveIncludesElectricity(), bill.effectiveIncludesWater()))
                .orElse(null);
    }

    /*
     * Thao tác chính đi qua «formatRoomCode», «outstanding.signum», «formatVnd», «dueDate.format».
     * Đầu vào gồm «propertyName» (String), «roomNumber» (String), «billCode» (String), «monthLabel» (String), «total» (BigDecimal), «outstanding» (BigDecimal), «dueDate» (LocalDate), «overdue» (boolean).
     * Trả về «String».
     * Điểm dừng trong thân hàm gồm «(outstanding.signum() == 0) → trả về sớm», «(overdue) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingNotificationService.previewSingle», «BillingNotificationService.dispatchBillInternal».
     */
    private String buildInAppBody(String propertyName, String roomNumber, String billCode, String monthLabel,
                                  BigDecimal total, BigDecimal outstanding, LocalDate dueDate, boolean overdue) {
        String roomLabel = formatRoomCode(roomNumber);
        if (outstanding.signum() == 0) {
            return String.format(
                    "%s xác nhận phiếu thu %s của phòng %s kỳ tháng %s đã được thanh toán đủ (%s). Cảm ơn bạn!",
                    propertyName, billCode, roomLabel, monthLabel, formatVnd(total));
        }
        if (overdue) {
            return String.format(
                    "%s nhắc thanh toán phiếu thu %s của phòng %s kỳ tháng %s đã quá hạn (%s). Bạn còn phải thanh toán %s. Vui lòng mở hóa đơn để xem chi tiết và thanh toán sớm nhất.",
                    propertyName, billCode, roomLabel, monthLabel,
                    dueDate != null ? dueDate.format(VN_DATE) : "—", formatVnd(outstanding));
        }
        return String.format(
                "%s đã gửi phiếu thu %s của phòng %s kỳ tháng %s. Bạn còn phải thanh toán %s (hạn %s). Vui lòng mở hóa đơn để xem chi tiết và thanh toán.",
                propertyName, billCode, roomLabel, monthLabel, formatVnd(outstanding),
                dueDate != null ? dueDate.format(VN_DATE) : "—");
    }

    /*
     * Thao tác chính đi qua «r.effectiveElectricityConsumption», «fmtNum», «r.getElectricityStart», «r.getElectricityEnd», «formatVnd».
     * Đầu vào gồm «propertyName» (String), «roomNumber» (String), «monthLabel» (String), «utilityType» (UtilityType), «r» (RoomUtilityReading).
     * Trả về «String».
     * Điểm dừng trong thân hàm gồm «(r.getWaterMode() == RoomUtilityReading.WaterMode.PER_PERSON) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingNotificationService.notifyUtilityReadings».
     */
    private String buildUtilityNoticeBody(String propertyName, String roomNumber, String monthLabel,
                                          UtilityType utilityType, RoomUtilityReading r) {
        if (utilityType == UtilityType.ELECTRICITY) {
            BigDecimal usage = r.effectiveElectricityConsumption();
            return String.format(
                    "[%s · Phòng P.%s · Kỳ %s]\nChỉ số điện đầu: %s kWh · Chỉ số cuối: %s kWh\nTiêu thụ: %s kWh · Đơn giá: %s/kWh\nThành tiền điện đã chốt: %s",
                    propertyName, roomNumber, monthLabel,
                    fmtNum(r.getElectricityStart()), fmtNum(r.getElectricityEnd()),
                    fmtNum(usage), formatVnd(r.getElectricityRate()), formatVnd(r.getElectricityAmount()));
        }
        if (r.getWaterMode() == RoomUtilityReading.WaterMode.METER) {
            BigDecimal usage = r.effectiveWaterConsumption();
            return String.format(
                    "[%s · Phòng P.%s · Kỳ %s]\nChỉ số nước đầu: %s m³ · Chỉ số cuối: %s m³\nTiêu thụ: %s m³ · Đơn giá: %s/m³\nThành tiền nước đã chốt: %s",
                    propertyName, roomNumber, monthLabel,
                    fmtNum(r.getWaterStart()), fmtNum(r.getWaterEnd()),
                    fmtNum(usage), formatVnd(r.getWaterRate()), formatVnd(r.getWaterAmount()));
        }
        if (r.getWaterMode() == RoomUtilityReading.WaterMode.PER_PERSON) {
            return String.format(
                    "[%s · Phòng P.%s · Kỳ %s]\nCách tính nước: Theo đầu người (%d người)\nĐơn giá: %s/người\nThành tiền nước đã chốt: %s",
                    propertyName, roomNumber, monthLabel,
                    r.getOccupantCount() != null ? r.getOccupantCount() : 0,
                    formatVnd(r.getWaterRate()), formatVnd(r.getWaterAmount()));
        }
        return String.format(
                "[%s · Phòng P.%s · Kỳ %s]\nCách tính nước: Thu cố định theo phòng\nĐơn giá: %s/tháng\nThành tiền nước đã chốt: %s",
                propertyName, roomNumber, monthLabel,
                formatVnd(r.getWaterRate()), formatVnd(r.getWaterAmount()));
    }

    /*
     * Xử lý «billCode» trong phạm vi hóa đơn.
     * Đầu vào gồm «id» · định danh (Long).
     * Trả về «String».
     * Điểm gọi trong mã gồm «BillingNotificationService.previewSingle», «BillingNotificationService.previewBatch», «BillingNotificationService.sendBatch».
     */
    public static String billCode(Long id) {
        return id == null ? "#—" : String.format("#%03d", id);
    }

    /*
     * Thao tác chính đi qua «billingMonth.getMonthValue», «billingMonth.getYear».
     * Đầu vào gồm «billingMonth» (LocalDate).
     * Trả về «String».
     * Điểm dừng trong thân hàm gồm «(billingMonth == null) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingNotificationService.previewSingle», «BillingNotificationService.notifyUtilityReadings», «BillingNotificationService.notifyPaymentConfirmed».
     */
    public static String formatMonth(LocalDate billingMonth) {
        if (billingMonth == null) return "";
        return String.format("%02d/%d", billingMonth.getMonthValue(), billingMonth.getYear());
    }

    /*
     * Thao tác chính đi qua «NumberFormat.getInstance», «Locale.forLanguageTag».
     * Đầu vào gồm «amount» · số tiền (BigDecimal).
     * Trả về «String».
     * Điểm dừng trong thân hàm gồm «(amount == null) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingNotificationService.notifyPaymentConfirmed», «BillingNotificationService.notifyProofSubmitted», «BillingNotificationService.notifyProofRejected».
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
     * Điểm gọi trong mã gồm «BillingNotificationService.buildUtilityNoticeBody».
     */
    private static String fmtNum(BigDecimal value) {
        if (value == null) return "—";
        return value.stripTrailingZeros().toPlainString();
    }
}
