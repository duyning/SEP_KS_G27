/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho phòng · hóa đơn và công nợ · dịch vụ.
 * Phụ thuộc nội bộ gồm «RentalContractRequest.java», «RoomBillingRequest.java», «Property.java», «PropertyUtilityConfig.java», «RoomBill.java», «RoomBillItem.java», «RoomBillPayment.java».
 * Được tham chiếu từ «HostPaymentSubmissionController.java», «RoomBillingController.java», «BillingTestDataService.java», «TenantBillingRedesignE2ETests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomBillingService», «billChanged», «Schedule», «ProposedRent», «UtilitySnapshot», «UtilityCharge», «ContractServiceObligation».
 * RoomBillingService.java · F01835 · docs/modules/M02.md. Bảng liên quan gồm room_tenancies, room_bill_items, property_billing_configs, properties.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.RentalContractRequest;
import org.hlrcs.dto.request.RoomBillingRequest;
import org.hlrcs.entity.Property;
import org.hlrcs.entity.PropertyUtilityConfig;
import org.hlrcs.entity.RoomBill;
import org.hlrcs.entity.RoomBill.DispatchStatus;
import org.hlrcs.entity.RoomBill.InvoiceType;
import org.hlrcs.entity.RoomBill.Kind;
import org.hlrcs.entity.RoomBillItem;
import org.hlrcs.entity.RoomBillItem.ItemType;
import org.hlrcs.entity.RoomBillPayment;
import org.hlrcs.entity.RoomBillPaymentProof;
import org.hlrcs.entity.RoomTenancy;
import org.hlrcs.entity.RoomUtilityReading;
import org.hlrcs.entity.RoomUtilityReading.ReadingStatus;
import org.hlrcs.exception.AppException;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.exception.ResourceNotFoundException;
import org.hlrcs.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.*;
import java.time.format.DateTimeParseException;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.function.Function;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/* Cung cấp «RoomBillingService» trong phạm vi phòng · hóa đơn và công nợ · dịch vụ. */
@Service
@RequiredArgsConstructor
public class RoomBillingService {
    @org.springframework.beans.factory.annotation.Autowired private RealtimeOutbox realtime;
    /*
     * Thao tác chính đi qua «audience.add», «bill.getOwnerId», «bill.getIssuedAt», «bill.getTenantUserId», «realtime.record».
     * Đầu vào gồm «bill» (RoomBill), «type» · loại (String).
     * Điểm dừng trong thân hàm gồm «(realtime == null) → trả về sớm».
     * Điểm gọi trong mã gồm «RoomBillingService.draft», «RoomBillingService.issue», «RoomBillingService.cancelBill».
     */
    private void billChanged(RoomBill bill,String type){if(realtime==null)return;var audience=new java.util.HashSet<String>();audience.add("user:"+bill.getOwnerId());if(bill.getIssuedAt()!=null&&bill.getTenantUserId()!=null)audience.add("user:"+bill.getTenantUserId());realtime.record(type,bill.getId(),audience);}

    private static final Pattern CYCLE = Pattern.compile(
            "(?:mỗi\\s+)?([1-9]|1[0-9]|2[0-4])(?:\\s*tháng(?:\\s*(?:/\\s*lần|một lần|1 lần|lần))?\\.?)?");
    private final AuthService auth;
    private final UserRepository users;
    private final PropertyRepository properties;
    private final RoomTenancyRepository tenancies;
    private final RentalContractRepository contracts;
    private final RoomBillRepository bills;
    private final RoomBillItemRepository billItems;
    private final RoomBillPaymentRepository payments;
    private final RoomBillPaymentProofRepository proofs;
    private final RoomUtilityReadingRepository utilityReadings;
    private final RoomUtilityService utilities;
    private final RoomTenancyService tenancyService;
    private final BillingNotificationService notificationService;
    private final PropertyBillingConfigService billingConfigService;
    private final PropertyBillingConfigRepository billingConfigs;
    private final PropertyUtilityConfigRepository propertyUtilityConfigs;
    private final PaymentAccountResolver paymentAccountResolver;
    private final InvoicePaymentSettingsService invoicePaymentSettings;
    private final InvoicePaymentSnapshotService snapshotService;
    private final PaymentAuditService paymentAudit;
    private final ObjectMapper json;

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Schedule». */
    public record Schedule(int cycleMonths, int dueDay, LocalDate firstDueDate, boolean fromContract) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «ProposedRent». */
    public record ProposedRent(LocalDate from, LocalDate through, String amount) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý điện nước. */
    public record UtilitySnapshot(boolean includesElectricity, BigDecimal electricityStart, BigDecimal electricityEnd,
                                  BigDecimal electricityConsumption, BigDecimal electricityRate, String electricityAmount,
                                  LocalDate electricityReadOn,
                                  boolean includesWater, String waterMode, BigDecimal waterStart, BigDecimal waterEnd,
                                  BigDecimal waterConsumption, BigDecimal waterRate, Integer occupantCount,
                                  String waterAmount, LocalDate waterReadOn) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý điện nước. */
    public record UtilityCharge(LocalDate readOn, String electricityAmount, String waterAmount,
                                BigDecimal electricityStart, BigDecimal electricityEnd, BigDecimal electricityRate,
                                String waterMode, BigDecimal waterStart, BigDecimal waterEnd, BigDecimal waterRate,
                                Integer occupantCount, boolean electricityFinalized, boolean waterFinalized,
                                LocalDate electricityReadOn, LocalDate waterReadOn) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý hợp đồng · dịch vụ. */
    public record ContractServiceObligation(String code, String name, String billingMethod, int cycleMonths,
                                            LocalDate periodFrom, LocalDate periodThrough,
                                            BigDecimal quantity, BigDecimal unitPrice, String amount,
                                            String sourceKey, boolean alreadyBilled) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý hóa đơn. */
    public record BillItemView(Long id, String itemType, String label, String billingMethod, Integer cycleMonths,
                               LocalDate periodFrom, LocalDate periodThrough,
                               BigDecimal quantity, BigDecimal unitPrice, String amount,
                               String sourceType, String sourceKey) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý hóa đơn. */
    public record CoveringBillSummary(Long id, String month, String status, boolean overdue,
                                      LocalDate dueDate, LocalDate rentFrom, LocalDate rentThrough,
                                      String totalAmount, String paidAmount, String outstanding,
                                      int pendingProofCount, InvoiceType invoiceType) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý tổng quan. */
    public record DashboardStats(String issuedInMonthTotal, int issuedInMonthCount, int draftInMonthCount,
                                 String collectedInMonthTotal, int collectedInMonthCount,
                                 String debtInMonthTotal, int debtInMonthCount, int overdueInMonthCount,
                                 String carryoverDebtTotal, int carryoverDebtCount,
                                 String totalOutstandingDebt,
                                 String unbilledDueTotal, int unbilledDueRoomCount,
                                 int missingConfigRoomCount, int prepaidRoomCount,
                                 String recognizedMonthlyAccrualTotal) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Candidate». */
    public record Candidate(Integer roomId, String roomNumber, String tenantName, String floor, String tenancyKey,
                            LocalDate startDate, boolean ended, String issue, Schedule schedule, boolean scheduleLocked,
                            ProposedRent rent, LocalDate dueDate, LocalDate utilityDueDate, UtilityCharge utilities,
                            List<RoomBillingRequest.Charge> suggestedCharges,
                            List<ContractServiceObligation> contractServices,
                            Long mainBillId, boolean mainIssued, Long utilityBillId, boolean utilityIssued,
                            boolean utilitiesAlreadyBilled, Long legacyCombinedBillId,
                            String electricityStatus, String waterStatus, String serviceFeeTotal,
                            String estimatedTotal, String rentServiceEstimatedTotal, String utilityEstimatedTotal,
                            String electricityDraftAmount, String waterDraftAmount,
                            Long tenancyId, String tenantEmail, String tenantPhone,
                            String preparationStatus, List<String> missingReasons,
                            String rentServicePreparationStatus, List<String> rentServiceMissingReasons,
                            String utilityPreparationStatus, List<String> utilityMissingReasons,
                            String rentCycleLabel, String waterModeLabel,
                            Integer billingCycleMonths, LocalDate billingPeriodStart, LocalDate billingPeriodEnd,
                            LocalDate paidThroughDate, LocalDate nextBillingDate,
                            String monthlyBillingStatus, boolean rentPrepaid, boolean canCreateServiceOnlyBill,
                            CoveringBillSummary coveringBill) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Ledger». */
    public record Ledger(String month, LocalDate today, PropertyBillingConfigService.ConfigSummary billingConfig,
                         List<Candidate> candidates, List<Bill> bills, List<Bill> earlierDebt,
                         DashboardStats rentServiceStats, DashboardStats utilityStats) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý hóa đơn. */
    public record Bill(Long id, Long revision, Integer propertyId, String propertyName, Integer roomId, String tenancyKey,
                       Long contractId, String paymentCode, String roomNumber, String tenantName, String month,
                       Kind kind, InvoiceType invoiceType, LocalDate dueDate,
                       Instant issuedAt, String status, boolean overdue, LocalDate rentFrom, LocalDate rentThrough,
                       String rentAmount, boolean includesUtilities, boolean includesElectricity, boolean includesWater,
                       String electricityAmount, String waterAmount, UtilitySnapshot utilitySnapshot,
                       List<RoomBillingRequest.Charge> charges, List<BillItemView> items,
                       String totalAmount, String paidAmount, String outstanding,
                       String overpaidAmount, DispatchStatus dispatchStatus, Instant lastSentAt, Instant viewedAt, int sendCount, int pendingProofCount,
                       RoomBill.EmailStatus emailStatus, String emailRecipient, Instant emailSentAt, int emailSendCount,
                       String emailLastError, Instant cancelledAt, String contractTenantEmail) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý thanh toán. */
    public record Payment(Long id, LocalDate paidOn, String amount, RoomBillPayment.Method method, String note,
                          Long paymentSubmissionId, String paymentSource, Integer confirmedBy, Instant confirmedAt) {
        /*
         * Khởi tạo «Payment» và nhận cấu hình hoặc phụ thuộc qua tham số.
         * Đầu vào gồm «id» · định danh (Long), «paidOn» (LocalDate), «amount» · số tiền (String), «method» (RoomBillPayment.Method), «note» (String).
         * Thao tác chính đi qua «this», «RoomBillPayment.Source.MANUAL_HOST.name».
         */
        public Payment(Long id, LocalDate paidOn, String amount, RoomBillPayment.Method method, String note) {
            this(id, paidOn, amount, method, note, null, RoomBillPayment.Source.MANUAL_HOST.name(), null, null);
        }

        /*
         * Thao tác chính đi qua «p.getId», «p.getPaidOn», «p.getAmount», «p.getMethod», «p.getNote».
         * Đầu vào gồm «p» (RoomBillPayment).
         * Trả về «Payment».
         */
        public static Payment from(RoomBillPayment p) {
            return new Payment(
                    p.getId(),
                    p.getPaidOn(),
                    p.getAmount().toPlainString(),
                    p.getMethod(),
                    p.getNote(),
                    p.getPaymentSubmissionId(),
                    p.effectivePaymentSource().name(),
                    p.getConfirmedBy(),
                    p.getConfirmedAt()
            );
        }
    }
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «SubmissionItem». */
    public record SubmissionItem(Long id, Long billId, String billCode, InvoiceType invoiceType, Integer propertyId, String propertyName,
                                 Integer roomId, String roomNumber, String tenantName, String month, LocalDate dueDate,
                                 String invoiceStatus, boolean overdue,
                                 String totalAmount, String paidAmount, String outstanding,
                                 String reportedAmount, String confirmedAmount,
                                 LocalDate paidOn, Instant reportedPaymentAt,
                                 String note, String proofImageData, boolean hasProofImage,
                                 String status, String submissionStatus,
                                 String reviewNote, Integer reviewedBy, Instant reviewedAt,
                                 Long paymentTransactionId, Instant createdAt) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «SubmissionListResponse». */
    public record SubmissionListResponse(List<SubmissionItem> items, long pendingCount, long confirmedCount, long rejectedCount) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Detail». */
    public record Detail(Bill bill, List<Payment> payments,
                         List<BillingNotificationService.NotificationLogView> notificationLogs,
                         List<TenantBillingService.PaymentProofView> paymentProofs,
                         BillingNotificationService.RecipientInfo recipient,
                         PropertyBillingConfigService.PaymentQrView paymentQr) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «BulkCreateItem». */
    public record BulkCreateItem(String tenancyKey, Integer roomId, String roomNumber, String tenantName,
                                 String outcome, Long billId, String message) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «BulkCreateResult». */
    public record BulkCreateResult(int requestedCount, int createdCount, int issuedCount, int skippedCount,
                                   int failedCount, List<BulkCreateItem> items) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Rent». */
    private record Rent(LocalDate from, LocalDate through, BigDecimal amount) {}

    /*
     * Thao tác chính đi qua «reading.getElectricityStart», «reading.getElectricityEnd», «reading.effectiveElectricityConsumption», «reading.getElectricityRate», «reading.getElectricityAmount».
     * Đầu vào gồm «reading» (RoomUtilityReading), «takeElec» (boolean), «takeWater» (boolean).
     * Trả về «UtilitySnapshot» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(reading == null || (!takeElec && !takeWater)) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingTestDataService.createIssuedUtilityBill», «RoomBillingService.draft», «RoomBillingService.issue».
     */
    public static UtilitySnapshot snapshotFromReading(RoomUtilityReading reading, boolean takeElec, boolean takeWater) {
        if (reading == null || (!takeElec && !takeWater)) return null;
        return new UtilitySnapshot(
                takeElec,
                takeElec ? reading.getElectricityStart() : null,
                takeElec ? reading.getElectricityEnd() : null,
                takeElec ? reading.effectiveElectricityConsumption() : null,
                takeElec ? reading.getElectricityRate() : null,
                takeElec && reading.getElectricityAmount() != null ? reading.getElectricityAmount().toPlainString() : "0",
                takeElec ? reading.effectiveElectricityReadOn() : null,
                takeWater,
                takeWater && reading.getWaterMode() != null ? reading.getWaterMode().name() : null,
                takeWater ? reading.getWaterStart() : null,
                takeWater ? reading.getWaterEnd() : null,
                takeWater ? reading.effectiveWaterConsumption() : null,
                takeWater ? reading.getWaterRate() : null,
                takeWater ? reading.getOccupantCount() : null,
                takeWater && reading.getWaterAmount() != null ? reading.getWaterAmount().toPlainString() : "0",
                takeWater ? reading.effectiveWaterReadOn() : null
        );
    }

    /*
     * Thao tác chính đi qua «ledger», «month», «auth.getCurrentUser».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «value» (String).
     * Trả về «Ledger».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «RoomBillingController.list».
     */
    @Transactional(readOnly = true)
    public Ledger list(Integer propertyId, String value) {
        return ledger(propertyId, month(value), auth.getCurrentUser().getUserId());
    }

    /*
     * Thao tác chính đi qua «detail», «owned», «auth.getCurrentUser».
     * Đầu vào gồm «id» · định danh (Long).
     * Trả về «Detail».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «RoomBillingController.detail», «RoomBillingService.detail», «RoomBillingService.approveProofInternal».
     */
    @Transactional(readOnly = true)
    public Detail detail(Long id) {
        return detail(owned(id, auth.getCurrentUser().getUserId()));
    }

    /*
     * Thao tác chính đi qua «lockOwner», «request.period», «month», «period.month», «source».
     * Đầu vào gồm «request» · yêu cầu (RoomBillingRequest.Schedule).
     * Trả về «Ledger».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «RoomBillingController.schedule», «RoomBillingService.setSchedule», «RoomBillingService.issue».
     * H08688 · room_tenancies.
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Ledger setSchedule(RoomBillingRequest.Schedule request) {
        var owner = lockOwner();
        var period = request.period();
        var month = month(period.month());
        var source = source(period, month, owner);
        var tenancy = materialize(source);
        validDate(request.firstDueDate());
        LocalDate latestIssuedThrough = bills.findLatestIssuedRentThrough(tenancy.getId());
        setSchedule(tenancy, new Schedule(request.cycleMonths(), request.dueDay(), request.firstDueDate(), false));
        if (latestIssuedThrough != null) {
            // Apply new billing cycle strictly from the day after the latest already-issued rent period
            // so historical invoices and prepaid periods are NEVER mutated or invalidated.
            tenancy.setRentCycleEffectiveFrom(latestIssuedThrough.plusDays(1));
        } else {
            tenancy.setRentCycleEffectiveFrom(null);
        }
        tenancies.saveAndFlush(tenancy);
        paymentAudit.record(owner, owner, "RENT_CYCLE_UPDATED", "TENANCY", String.valueOf(tenancy.getId()),
                String.format("Cập nhật chu kỳ thu tiền phòng #%d thành mỗi %d tháng (ngày thu %d%s)",
                        tenancy.getId(), request.cycleMonths(), request.dueDay(),
                        latestIssuedThrough != null ? ", áp dụng từ " + latestIssuedThrough.plusDays(1) : ""));
        return ledger(period.propertyId(), month, owner);
    }

    /*
     * Thao tác chính đi qua «lockOwner», «request.period», «month», «period.month», «source».
     * Đầu vào gồm «request» · yêu cầu (RoomBillingRequest.Draft).
     * Trả về «Bill».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(request.invoiceType() == InvoiceType.LEGACY_COMBINED) → dừng bằng ngoại lệ», «(bill != null && bill.isCancelled()) → dừng bằng ngoại lệ», «(bill != null && bill.getIssuedAt() != null) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RoomBillingController.draft», «RoomBillingService.bulkCreate».
     * H08689 · room_bill_items.
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Bill draft(RoomBillingRequest.Draft request) {
        var owner = lockOwner();
        var period = request.period();
        var month = month(period.month());
        var source = source(period, month, owner);
        var tenancy = materialize(source);
        validDate(request.dueDate());

        // Strict invoice type resolution & validation:
        // RENT_AND_SERVICE -> ONLY RENT & CONTRACT_SERVICE (no electricity/water)
        // UTILITIES -> ONLY ELECTRICITY & WATER (no rent/services, independent of rent schedule)
        // LEGACY_COMBINED -> NEVER allowed for newly created invoices
        if (request.invoiceType() == InvoiceType.LEGACY_COMBINED) {
            throw new BadRequestException("Không được tạo mới hóa đơn gộp (LEGACY_COMBINED). Vui lòng lập riêng hóa đơn Tiền phòng & dịch vụ và Tiền điện & nước.");
        }
        InvoiceType invoiceType = request.invoiceType() != null
                ? request.invoiceType()
                : (request.kind() == Kind.UTILITIES ? InvoiceType.UTILITIES : InvoiceType.RENT_AND_SERVICE);
        Kind effectiveKind = invoiceType == InvoiceType.UTILITIES ? Kind.UTILITIES : Kind.MAIN;

        var terms = terms(source);
        var plan = schedule(tenancy, terms, source.lease().startDate());
        var rent = invoiceType == InvoiceType.RENT_AND_SERVICE ? rent(source, tenancy, plan, month) : null;

        var bill = bills.findByTenancyIdAndBillingMonthAndKind(tenancy.getId(), month.atDay(1), effectiveKind).orElse(null);
        /* Ràng buộc về dấu hủy của bản ghi. Nếu nhánh này chạy, ngoại lệ ngăn bước bill.setOwnerId phía dưới. */
        if (bill != null && bill.isCancelled()) {
            throw conflict("Hóa đơn kỳ này đã bị hủy trước đó.");
        }
        if (bill != null && bill.getIssuedAt() != null) throw conflict("Hóa đơn đã phát hành.");
        /* Ràng buộc về phiên bản dữ liệu. Nếu nhánh này chạy, ngoại lệ ngăn bước bill.setOwnerId phía dưới. */
        if (!Objects.equals(bill == null ? null : bill.getRevision(), request.revision())) {
            throw conflict("Bản nháp vừa được thay đổi. Tải lại dữ liệu để kiểm tra.");
        }

        // Cross-check other active bill (including any pre-existing LEGACY_COMBINED) to prevent double-billing utilities or rent
        var otherBill = bills.findActiveByTenancyIdAndBillingMonthAndKind(
                tenancy.getId(), month.atDay(1), effectiveKind == Kind.UTILITIES ? Kind.MAIN : Kind.UTILITIES).orElse(null);
        boolean elecBilledElsewhere = otherBill != null && otherBill.effectiveIncludesElectricity();
        boolean waterBilledElsewhere = otherBill != null && otherBill.effectiveIncludesWater();
        boolean readingIdUsedElsewhere = otherBill != null && otherBill.getUtilityReadingId() != null;

        if (invoiceType == InvoiceType.RENT_AND_SERVICE) {
            if (request.includeUtilities()) {
                throw new BadRequestException("Hóa đơn Tiền phòng & dịch vụ không được chứa tiền điện hoặc tiền nước.");
            }
            if (request.rentAmount().signum() > 0 && rent == null) {
                throw new BadRequestException("Kỳ này chưa đến lượt thu tiền phòng theo chu kỳ hợp đồng.");
            }
            if (request.rentAmount().signum() > 0 && rent != null) {
                String rentSourceKey = rentSourceKey(tenancy.getId(), rent.from(), rent.through());
                if (billItems.existsActiveBySourceKey(rentSourceKey, bill != null ? bill.getId() : null)
                        || bills.existsByTenancyIdAndIssuedAtIsNotNullAndRentAmountGreaterThanAndRentFromLessThanEqualAndRentThroughGreaterThanEqual(
                        tenancy.getId(), BigDecimal.ZERO, rent.through(), rent.from())) {
                    throw conflict("Khoảng tiền phòng này đã được lập trên một hóa đơn khác — không thể tính trùng.");
                }
            }
        } else {
            // InvoiceType.UTILITIES — completely independent from rent cycle and rent bill!
            if (request.rentAmount().signum() > 0 || !request.charges().isEmpty()) {
                throw new BadRequestException("Hóa đơn Tiền điện & nước chỉ được chứa tiền điện và tiền nước, không gồm tiền phòng hoặc dịch vụ hợp đồng.");
            }
            if (!request.includeUtilities()) {
                throw new BadRequestException("Hóa đơn Tiền điện & nước phải bao gồm ít nhất tiền điện hoặc tiền nước đã chốt.");
            }
        }

        var reading = invoiceType == InvoiceType.UTILITIES ? source.finalReading() : null;
        boolean elecFinalized = reading != null && reading.effectiveElectricityStatus() == ReadingStatus.FINALIZED;
        boolean waterFinalized = reading != null && reading.effectiveWaterStatus() == ReadingStatus.FINALIZED;
        boolean elecKeyUsed = reading != null && billItems.existsActiveBySourceKey(elecSourceKey(reading.getId()), bill != null ? bill.getId() : null);
        boolean waterKeyUsed = reading != null && billItems.existsActiveBySourceKey(waterSourceKey(reading.getId()), bill != null ? bill.getId() : null);

        boolean takeElec = invoiceType == InvoiceType.UTILITIES && elecFinalized && !elecBilledElsewhere && !elecKeyUsed;
        boolean takeWater = invoiceType == InvoiceType.UTILITIES && waterFinalized && !waterBilledElsewhere && !waterKeyUsed;
        if (invoiceType == InvoiceType.UTILITIES && !takeElec && !takeWater) {
            throw new BadRequestException("Điện nước của kỳ này chưa được chốt hoặc đã được lập trên hóa đơn khác.");
        }

        if (bill == null) {
            bill = new RoomBill();
            bill.setOwnerId(owner);
            bill.setPropertyId(period.propertyId());
            bill.setRoomId(period.roomId());
            bill.setTenancyId(tenancy.getId());
            bill.setContractId(source.contract() != null ? source.contract().getId() : tenancy.getContractId());
            var matchedTenant = notificationService.resolvePrimaryTenantUser(tenancy);
            bill.setTenantUserId(matchedTenant != null ? matchedTenant.getUserId() : null);
            bill.setRoomNumber(source.room().getRoomNumber());
            bill.setTenantName(tenantName(source));
            bill.setBillingMonth(month.atDay(1));
            bill.setKind(effectiveKind);
            bill.setInvoiceType(invoiceType);
            bill.setDispatchStatus(DispatchStatus.NOT_SENT);
            bill.setSendCount(0);
        } else {
            bill.setInvoiceType(invoiceType);
            if (bill.getContractId() == null) {
                bill.setContractId(source.contract() != null ? source.contract().getId() : tenancy.getContractId());
            }
            if (bill.getTenantUserId() == null) {
                var matchedTenant = notificationService.resolvePrimaryTenantUser(tenancy);
                if (matchedTenant != null) bill.setTenantUserId(matchedTenant.getUserId());
            }
        }
        bill.setDueDate(request.dueDate());
        bill.setRentFrom(rent == null || request.rentAmount().signum() == 0 ? null : rent.from());
        bill.setRentThrough(rent == null || request.rentAmount().signum() == 0 ? null : rent.through());
        bill.setRentAmount(invoiceType == InvoiceType.RENT_AND_SERVICE ? request.rentAmount() : BigDecimal.ZERO);
        bill.setIncludesElectricity(takeElec);
        bill.setIncludesWater(takeWater);
        bill.setElectricityReadingId(takeElec ? reading.getId() : null);
        bill.setWaterReadingId(takeWater ? reading.getId() : null);
        bill.setUtilityReadingId((takeElec || takeWater) && !readingIdUsedElsewhere ? reading.getId() : null);
        bill.setUtilityRevision((takeElec || takeWater) ? reading.getRevision() : null);
        bill.setElectricityAmount(takeElec ? reading.getElectricityAmount() : BigDecimal.ZERO);
        bill.setWaterAmount(takeWater ? reading.getWaterAmount() : BigDecimal.ZERO);
        var snap = snapshotFromReading(reading, takeElec, takeWater);
        bill.setUtilitySnapshotJson(snap != null ? json.writeValueAsString(snap) : null);

        var charges = invoiceType == InvoiceType.RENT_AND_SERVICE
                ? request.charges().stream().map(charge -> new RoomBillingRequest.Charge(charge.label().trim(), charge.amount())).toList()
                : List.<RoomBillingRequest.Charge>of();
        bill.setChargesJson(json.writeValueAsString(charges));
        var extras = charges.stream().map(RoomBillingRequest.Charge::amount).reduce(BigDecimal.ZERO, BigDecimal::add);
        bill.setTotalAmount(bill.getRentAmount().add(bill.getElectricityAmount()).add(bill.getWaterAmount()).add(extras));
        if (bill.getTotalAmount().signum() <= 0) {
            throw new BadRequestException("Hóa đơn cần có ít nhất một khoản phải thu lớn hơn 0.");
        }

        // Resolve contract service obligations to attach accurate source keys & metadata to CONTRACT_SERVICE items
        var obligations = invoiceType == InvoiceType.RENT_AND_SERVICE
                ? resolveContractServiceObligations(source, terms, tenancy, month, Set.of(), null, null)
                : List.<ContractServiceObligation>of();
        Map<String, ContractServiceObligation> obligationByName = obligations.stream()
                .collect(Collectors.toMap(o -> o.name().trim().toLowerCase(Locale.ROOT), Function.identity(), (a, b) -> a));

        // Verify no duplicate active contract service obligation before saving
        if (invoiceType == InvoiceType.RENT_AND_SERVICE) {
            for (var charge : charges) {
                var matched = obligationByName.get(charge.label().trim().toLowerCase(Locale.ROOT));
                String svcKey = matched != null
                        ? matched.sourceKey()
                        : serviceSourceKey(tenancy.getId(), charge.label(), month.atDay(1), month.atEndOfMonth());
                if (billItems.existsActiveBySourceKey(svcKey, bill.getId())) {
                    throw conflict("Khoản dịch vụ \"" + charge.label() + "\" đã được lập trên hóa đơn khác trong kỳ này.");
                }
            }
        }

        RoomBill saved = bills.saveAndFlush(bill);
        billChanged(saved,"invoice.updated");
        syncBillItems(saved, tenancy, plan, rent, charges, obligationByName, reading, takeElec, takeWater, month);
        return view(saved, RoomTenancyService.today());
    }

    /*
     * Thao tác chính đi qua «billItems.deleteByBillId», «bill.getId», «bill.effectiveInvoiceType», «bill.getRentAmount», «item.setBillId».
     * Đầu vào gồm «bill» (RoomBill), «tenancy» (RoomTenancy), «plan» (Schedule), «rent» (Rent), «charges» (List<RoomBillingRequest.Charge>), «obligationByName» (Map<String, ContractServiceObligation>), «reading» (RoomUtilityReading), «takeElec» (boolean), «takeWater» (boolean), «month» · kỳ tháng (YearMonth).
     * Điểm gọi trong mã gồm «RoomBillingService.draft».
     * H08690 · room_bill_items.
     */
    private void syncBillItems(RoomBill bill, RoomTenancy tenancy, Schedule plan, Rent rent,
                               List<RoomBillingRequest.Charge> charges,
                               Map<String, ContractServiceObligation> obligationByName,
                               RoomUtilityReading reading, boolean takeElec, boolean takeWater,
                               YearMonth month) {
        billItems.deleteByBillId(bill.getId());
        var rows = new ArrayList<RoomBillItem>();

        if (bill.effectiveInvoiceType() == InvoiceType.RENT_AND_SERVICE) {
            if (bill.getRentAmount() != null && bill.getRentAmount().signum() > 0 && rent != null) {
                var item = new RoomBillItem();
                item.setBillId(bill.getId());
                item.setItemType(ItemType.RENT);
                item.setLabel("Tiền phòng");
                item.setBillingMethod("CYCLE");
                item.setCycleMonths(plan != null ? plan.cycleMonths() : 1);
                item.setPeriodFrom(rent.from());
                item.setPeriodThrough(rent.through());
                BigDecimal monthlyPrice = currency(tenancy.getMonthlyRent());
                BigDecimal qty = (monthlyPrice.signum() > 0)
                        ? bill.getRentAmount().divide(monthlyPrice, 2, RoundingMode.HALF_UP)
                        : BigDecimal.ONE;
                item.setQuantity(qty);
                item.setUnitPrice(monthlyPrice.signum() > 0 ? monthlyPrice : bill.getRentAmount());
                item.setAmount(bill.getRentAmount());
                item.setSourceType("CONTRACT_RENT");
                item.setSourceKey(rentSourceKey(tenancy.getId(), rent.from(), rent.through()));
                rows.add(item);
            }
            for (var charge : charges) {
                var matched = obligationByName.get(charge.label().trim().toLowerCase(Locale.ROOT));
                var item = new RoomBillItem();
                item.setBillId(bill.getId());
                item.setItemType(ItemType.CONTRACT_SERVICE);
                item.setLabel(charge.label());
                item.setBillingMethod(matched != null ? matched.billingMethod() : "FIXED");
                item.setCycleMonths(matched != null ? matched.cycleMonths() : 1);
                item.setPeriodFrom(matched != null ? matched.periodFrom() : month.atDay(1));
                item.setPeriodThrough(matched != null ? matched.periodThrough() : month.atEndOfMonth());
                item.setQuantity(matched != null ? matched.quantity() : BigDecimal.ONE);
                item.setUnitPrice(matched != null ? matched.unitPrice() : charge.amount());
                item.setAmount(charge.amount());
                item.setSourceType("CONTRACT_SERVICE");
                item.setSourceKey(matched != null
                        ? matched.sourceKey()
                        : serviceSourceKey(tenancy.getId(), charge.label(), month.atDay(1), month.atEndOfMonth()));
                rows.add(item);
            }
        } else if (bill.effectiveInvoiceType() == InvoiceType.UTILITIES && reading != null) {
            if (takeElec && reading.getElectricityAmount() != null) {
                var item = new RoomBillItem();
                item.setBillId(bill.getId());
                item.setItemType(ItemType.ELECTRICITY);
                item.setLabel("Tiền điện");
                item.setBillingMethod("METER");
                item.setCycleMonths(1);
                item.setPeriodFrom(reading.getPeriodStart());
                item.setPeriodThrough(reading.effectiveElectricityReadOn());
                item.setQuantity(reading.effectiveElectricityConsumption());
                item.setUnitPrice(reading.getElectricityRate());
                item.setAmount(reading.getElectricityAmount());
                item.setSourceType("ELECTRICITY_READING");
                item.setSourceKey(elecSourceKey(reading.getId()));
                rows.add(item);
            }
            if (takeWater && reading.getWaterAmount() != null) {
                var item = new RoomBillItem();
                item.setBillId(bill.getId());
                item.setItemType(ItemType.WATER);
                item.setLabel("Tiền nước");
                item.setBillingMethod(reading.getWaterMode() != null ? reading.getWaterMode().name() : "METER");
                item.setCycleMonths(1);
                item.setPeriodFrom(reading.getPeriodStart());
                item.setPeriodThrough(reading.effectiveWaterReadOn());
                BigDecimal wQty = reading.getWaterMode() == RoomUtilityReading.WaterMode.METER
                        ? reading.effectiveWaterConsumption()
                        : (reading.getWaterMode() == RoomUtilityReading.WaterMode.PER_PERSON && reading.getOccupantCount() != null
                        ? BigDecimal.valueOf(reading.getOccupantCount()) : BigDecimal.ONE);
                item.setQuantity(wQty);
                item.setUnitPrice(reading.getWaterRate());
                item.setAmount(reading.getWaterAmount());
                item.setSourceType("WATER_READING");
                item.setSourceKey(waterSourceKey(reading.getId()));
                rows.add(item);
            }
        }
        if (!rows.isEmpty()) {
            billItems.saveAll(rows);
            billItems.flush();
        }
    }

    /*
     * Trả lại hóa đơn nếu đã phát hành. Từ chối bản bị hủy, mẫu gộp cũ hoặc revision đã thay đổi. Đọc lại dữ liệu đợt thuê và chu kỳ trước khi tính khoản phải thu. Thao tác chính đi qua «lockOwner», «owned», «bill.getIssuedAt», «view», «RoomTenancyService.today».
     * Đầu vào gồm «id» · định danh (Long), «request» · yêu cầu (RoomBillingRequest.Issue).
     * Trả về «Bill».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(bill.getIssuedAt() != null) → trả về sớm», «(bill.isCancelled()) → dừng bằng ngoại lệ», «(bill.effectiveInvoiceType() == InvoiceType.LEGACY_COMBINED) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RoomBillingController.issue», «RoomBillingController.issueAndSend», «RoomBillingService.bulkCreate».
     * H08691 · property_billing_configs.
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Bill issue(Long id, RoomBillingRequest.Issue request) {
        var owner = lockOwner();
        var bill = owned(id, owner);
        if (bill.getIssuedAt() != null) return view(bill, RoomTenancyService.today());
        if (bill.isCancelled()) throw conflict("Hóa đơn đã bị hủy — không thể phát hành.");
        if (bill.effectiveInvoiceType() == InvoiceType.LEGACY_COMBINED) {
            throw new BadRequestException("Hóa đơn nháp gộp cũ không thể phát hành trực tiếp. Vui lòng hủy bản nháp và lập riêng hóa đơn Tiền phòng & dịch vụ và Tiền điện & nước.");
        }
        if (!bill.getRevision().equals(request.revision())) throw conflict("Bản nháp đã thay đổi. Vui lòng kiểm tra lại.");
        var month = YearMonth.from(bill.getBillingMonth());
        var key = "t-" + bill.getTenancyId();
        var source = source(new RoomBillingRequest.Period(bill.getPropertyId(), bill.getRoomId(), key, month.toString()), month, owner);
        var tenancy = materialize(source);
        var plan = schedule(tenancy, terms(source), source.lease().startDate());
        if (bill.effectiveInvoiceType() == InvoiceType.RENT_AND_SERVICE
                && bill.getRentAmount().signum() > 0 && plan == null
                && source.lease().monthlyRent() != null && source.lease().monthlyRent().signum() > 0) {
            throw new BadRequestException("Thiết lập chu kỳ tiền phòng cho đợt thuê trước khi phát hành hóa đơn tiền phòng.");
        }
        if (bill.getRentAmount().signum() > 0) {
            var rent = rent(source, tenancy, plan, month);
            if (rent == null || !rent.from().equals(bill.getRentFrom()) || !rent.through().equals(bill.getRentThrough())) {
                throw conflict("Kỳ tiền phòng đã thay đổi. Hãy kiểm tra và lưu lại bản nháp.");
            }
            if (bills.existsByTenancyIdAndIssuedAtIsNotNullAndRentAmountGreaterThanAndRentFromLessThanEqualAndRentThroughGreaterThanEqual(
                    tenancy.getId(), BigDecimal.ZERO, rent.through(), rent.from())) {
                throw conflict("Khoảng tiền phòng này đã được ghi trên một phiếu phát hành.");
            }
            setSchedule(tenancy, plan);
        }
        if (bill.effectiveIncludesElectricity() || bill.effectiveIncludesWater()) {
            var reading = source.finalReading();
            Long expectedReadingId = bill.getUtilityReadingId() != null ? bill.getUtilityReadingId()
                    : (bill.getElectricityReadingId() != null ? bill.getElectricityReadingId() : bill.getWaterReadingId());
            if (reading == null || !Objects.equals(reading.getId(), expectedReadingId)) {
                throw conflict("Chỉ số điện nước đã thay đổi. Hãy kiểm tra và lưu lại bản nháp để cập nhật số tiền.");
            }
            if (bill.effectiveIncludesElectricity() &&
                    (reading.effectiveElectricityStatus() != ReadingStatus.FINALIZED
                            || reading.getElectricityAmount().compareTo(bill.getElectricityAmount()) != 0)) {
                throw conflict("Tiền điện đã thay đổi. Hãy kiểm tra và lưu lại bản nháp để cập nhật số tiền.");
            }
            if (bill.effectiveIncludesWater() &&
                    (reading.effectiveWaterStatus() != ReadingStatus.FINALIZED
                            || reading.getWaterAmount().compareTo(bill.getWaterAmount()) != 0)) {
                throw conflict("Tiền nước đã thay đổi. Hãy kiểm tra và lưu lại bản nháp để cập nhật số tiền.");
            }
            var snap = snapshotFromReading(reading, bill.effectiveIncludesElectricity(), bill.effectiveIncludesWater());
            if (snap != null) bill.setUtilitySnapshotJson(json.writeValueAsString(snap));
        }
        if (bill.getTenantUserId() == null) {
            var matchedTenant = notificationService.resolvePrimaryTenantUser(tenancy);
            if (matchedTenant != null) bill.setTenantUserId(matchedTenant.getUserId());
        }
        if (bill.getContractId() == null) {
            bill.setContractId(source.contract() != null ? source.contract().getId() : tenancy.getContractId());
        }
        var cfg = billingConfigs.findByPropertyId(bill.getPropertyId()).orElse(null);
        var resolvedAccount = paymentAccountResolver.resolveForProperty(bill.getPropertyId(), owner);
        var invPaySetting = invoicePaymentSettings.resolveEntityForLandlord(owner);

        if (resolvedAccount.status() == PaymentAccountResolver.ResolutionStatus.INVALID_CUSTOM_INACTIVE) {
            throw new BadRequestException(resolvedAccount.message());
        }
        if (!resolvedAccount.isValid() && invPaySetting.getAllowedPaymentMethods() == org.hlrcs.entity.InvoicePaymentSetting.AllowedPaymentMethods.BANK_TRANSFER) {
            throw new BadRequestException("Nhà trọ chưa có tài khoản ngân hàng nhận tiền hợp lệ để phát hành hóa đơn chuyển khoản.");
        }

        bill.setIssuedAt(Instant.now());
        billChanged(bill,"invoice.issued");
        if (bill.getDispatchStatus() == null) bill.setDispatchStatus(DispatchStatus.NOT_SENT);
        if (bill.getEmailStatus() == null) bill.setEmailStatus(RoomBill.EmailStatus.NOT_SENT);
        String paymentCode = billingConfigService.ensurePaymentCode(bill, cfg);
        bills.flush();
        if (resolvedAccount.isValid()) {
            snapshotService.createSnapshotIfAbsent(bill, resolvedAccount, paymentCode);
        }
        paymentAudit.record(owner, owner, "INVOICE_ISSUED", "INVOICE", String.valueOf(bill.getId()),
                String.format("Phát hành hóa đơn #%d cho Phòng %s kỳ %s (%s VND)",
                        bill.getId(), bill.getRoomNumber(), YearMonth.from(bill.getBillingMonth()), bill.getTotalAmount().toPlainString()));
        return view(bill, RoomTenancyService.today());
    }

    /*
     * Thao tác chính đi qua «lockOwner», «owned», «bill.isCancelled», «conflict», «bill.getPaidAmount».
     * Đầu vào gồm «id» · định danh (Long), «reason» · lý do (String).
     * Trả về «Bill».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm dừng trong thân hàm gồm «(bill.isCancelled()) → dừng bằng ngoại lệ», «(bill.getPaidAmount() != null && bill.getPaidAmount().signum() > 0) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RoomBillingController.cancel».
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Bill cancelBill(Long id, String reason) {
        var owner = lockOwner();
        var bill = owned(id, owner);
        /* Ràng buộc về dấu hủy của bản ghi. Nếu nhánh này chạy, ngoại lệ ngăn bước bill.setCancelledAt phía dưới. */
        if (bill.isCancelled()) {
            throw conflict("Hóa đơn này đã bị hủy trước đó.");
        }
        if (bill.getPaidAmount() != null && bill.getPaidAmount().signum() > 0) {
            throw conflict("Không thể hủy hóa đơn đã ghi nhận thanh toán.");
        }
        bill.setCancelledAt(Instant.now());
        bills.saveAndFlush(bill);
        billChanged(bill,"invoice.updated");
        String cleanReason = reason != null && !reason.isBlank() ? reason.trim() : "Chủ trọ hủy hóa đơn";
        paymentAudit.record(owner, owner, "INVOICE_CANCELLED", "INVOICE", String.valueOf(bill.getId()),
                String.format("Hủy hóa đơn #%d (Phòng %s): %s", bill.getId(), bill.getRoomNumber(), cleanReason));
        return view(bill, RoomTenancyService.today());
    }

    /*
     * Thao tác chính đi qua «lockOwner», «tenancies.findById», «owner.equals», «t.getOwnerId», «BillingEmailService.isValidEmail».
     * Đầu vào gồm «tenancyId» · đợt thuê (Long), «rawEmail» (String).
     * Trả về «Map<String, Object>».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(!BillingEmailService.isValidEmail(rawEmail)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RoomBillingController.updateTenancyBillingEmail».
     * H08693 · room_tenancies.
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Map<String, Object> updateTenancyBillingEmail(Long tenancyId, String rawEmail) {
        var owner = lockOwner();
        var tenancy = tenancies.findById(tenancyId)
                .filter(t -> owner.equals(t.getOwnerId()))
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hồ sơ đợt thuê thuộc quyền quản lý của bạn."));
        if (!BillingEmailService.isValidEmail(rawEmail)) {
            throw new BadRequestException("Địa chỉ email không hợp lệ.");
        }
        String cleanEmail = rawEmail.trim();
        tenancy.setBillingEmail(cleanEmail);
        tenancies.saveAndFlush(tenancy);
        paymentAudit.record(owner, owner, "TENANCY_BILLING_EMAIL_UPDATED", "TENANCY", String.valueOf(tenancy.getId()),
                "Cập nhật email nhận hóa đơn cho đợt thuê #" + tenancy.getId());
        return Map.of("tenancyId", tenancy.getId(), "email", cleanEmail);
    }

    /*
     * Thao tác chính đi qua «lockOwner», «month», «request.month», «request.invoiceType», «request.includeUtilities».
     * Đầu vào gồm «request» · yêu cầu (RoomBillingRequest.BulkCreate).
     * Trả về «BulkCreateResult».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(request.invoiceType() == InvoiceType.LEGACY_COMBINED) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RoomBillingController.bulkCreate», «RoomBillingController.bulkCreateAndSend».
     * H08694 · room_bill_items.
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public BulkCreateResult bulkCreate(RoomBillingRequest.BulkCreate request) {
        var owner = lockOwner();
        var month = month(request.month());
        if (request.invoiceType() == InvoiceType.LEGACY_COMBINED) {
            throw new BadRequestException("Không được tạo mới hóa đơn gộp (LEGACY_COMBINED). Vui lòng chọn Tiền phòng & dịch vụ hoặc Tiền điện & nước.");
        }
        InvoiceType targetType = request.invoiceType() != null
                ? request.invoiceType()
                : (request.includeUtilities() && Boolean.TRUE.equals(request.requireCompleteUtilities())
                        ? InvoiceType.UTILITIES : InvoiceType.RENT_AND_SERVICE);

        var periods = utilities.billingPeriods(request.propertyId(), month, owner).stream()
                .collect(Collectors.toMap(p -> p.lease().key(), Function.identity(), (a, b) -> a));
        var items = new ArrayList<BulkCreateItem>();
        int created = 0, issued = 0, skipped = 0, failed = 0;

        var propUtilCfg = propertyUtilityConfigs
                .findFirstByPropertyIdAndOwnerIdAndEffectiveFromLessThanEqualOrderByEffectiveFromDescIdDesc(
                        request.propertyId(), owner, month.atDay(1))
                .orElse(null);

        for (String key : request.tenancyKeys().stream().distinct().toList()) {
            var source = periods.get(key);
            if (source == null) {
                failed++;
                items.add(new BulkCreateItem(key, null, "—", "—", "FAILED", null, "Không tìm thấy đợt thuê trong kỳ này."));
                continue;
            }
            String roomNum = source.room().getRoomNumber();
            String tenant = tenantName(source);
            if (source.issue() != null) {
                skipped++;
                items.add(new BulkCreateItem(key, source.room().getRoomId(), roomNum, tenant, "SKIPPED", null, source.issue()));
                continue;
            }
            var tenancy = materialize(source);
            var terms = terms(source);
            var plan = schedule(tenancy, terms, source.lease().startDate());

            if (targetType == InvoiceType.RENT_AND_SERVICE) {
                var existingMain = bills.findActiveByTenancyIdAndBillingMonthAndKind(tenancy.getId(), month.atDay(1), Kind.MAIN).orElse(null);
                if (existingMain != null) {
                    skipped++;
                    items.add(new BulkCreateItem(key, source.room().getRoomId(), roomNum, tenant, "SKIPPED", existingMain.getId(),
                            existingMain.getIssuedAt() != null
                                    ? "Đã có hóa đơn tiền phòng & dịch vụ phát hành trong kỳ này."
                                    : "Đã có hóa đơn tiền phòng & dịch vụ nháp trong kỳ này."));
                    continue;
                }
                if (plan == null && source.lease().monthlyRent() != null && source.lease().monthlyRent().signum() > 0) {
                    skipped++;
                    items.add(new BulkCreateItem(key, source.room().getRoomId(), roomNum, tenant, "SKIPPED", null,
                            "Chưa thiết lập chu kỳ thu tiền phòng."));
                    continue;
                }
                var rent = rent(source, tenancy, plan, month);
                boolean rentAlreadyBilled = rent != null && (
                        billItems.existsActiveBySourceKey(rentSourceKey(tenancy.getId(), rent.from(), rent.through()), null)
                                || bills.existsByTenancyIdAndIssuedAtIsNotNullAndRentAmountGreaterThanAndRentFromLessThanEqualAndRentThroughGreaterThanEqual(
                                tenancy.getId(), BigDecimal.ZERO, rent.through(), rent.from()));
                BigDecimal rentAmount = (rent != null && !rentAlreadyBilled) ? rent.amount() : BigDecimal.ZERO;

                var obligations = resolveContractServiceObligations(source, terms, tenancy, month, Set.of(), null, null);
                var dueServices = new ArrayList<RoomBillingRequest.Charge>();
                for (var svc : obligations) {
                    if (!svc.alreadyBilled() && !billItems.existsActiveBySourceKey(svc.sourceKey(), null)) {
                        dueServices.add(new RoomBillingRequest.Charge(svc.name(), new BigDecimal(svc.amount())));
                    }
                }
                BigDecimal serviceSum = dueServices.stream().map(RoomBillingRequest.Charge::amount)
                        .reduce(BigDecimal.ZERO, BigDecimal::add);
                if (rentAmount.add(serviceSum).signum() <= 0) {
                    skipped++;
                    var covering = bills.findActiveRentBillsOverlapping(List.of(tenancy.getId()), month.atDay(1), month.atEndOfMonth())
                            .stream().findFirst().orElse(null);
                    String skipMsg = covering != null
                            ? (outstanding(covering).signum() == 0
                                    ? "Phòng đã đóng trước tiền phòng đến " + covering.getRentThrough() + " và không có dịch vụ phát sinh."
                                    : "Kỳ tiền phòng này đã nằm trong hóa đơn gốc #" + covering.getId() + " (" + covering.getRentFrom() + " – " + covering.getRentThrough() + ").")
                            : "Chưa đến kỳ thu tiền phòng và không có khoản dịch vụ đến hạn.";
                    items.add(new BulkCreateItem(key, source.room().getRoomId(), roomNum, tenant, "SKIPPED",
                            covering != null ? covering.getId() : null, skipMsg));
                    continue;
                }
                try {
                    var periodReq = new RoomBillingRequest.Period(request.propertyId(), source.room().getRoomId(), key, request.month());
                    LocalDate dueDate = defaultDue(month, plan, effectiveAnchor(source.lease().startDate(), tenancy, month), rentAmount.signum() > 0);
                    var draftReq = new RoomBillingRequest.Draft(periodReq, Kind.MAIN, null, dueDate, rentAmount, false, dueServices, InvoiceType.RENT_AND_SERVICE);
                    var saved = draft(draftReq);
                    if (request.issueImmediately()) {
                        var issuedBill = issue(saved.id(), new RoomBillingRequest.Issue(saved.revision()));
                        issued++;
                        items.add(new BulkCreateItem(key, source.room().getRoomId(), roomNum, tenant, "ISSUED", issuedBill.id(),
                                "Đã phát hành hóa đơn tiền phòng & dịch vụ."));
                    } else {
                        created++;
                        items.add(new BulkCreateItem(key, source.room().getRoomId(), roomNum, tenant, "CREATED", saved.id(),
                                "Đã lưu nháp hóa đơn tiền phòng & dịch vụ."));
                    }
                } catch (Exception ex) {
                    failed++;
                    items.add(new BulkCreateItem(key, source.room().getRoomId(), roomNum, tenant, "FAILED", null, ex.getMessage()));
                }
            } else {
                // InvoiceType.UTILITIES — completely independent of rent cycle & rent invoice!
                var existingUtil = bills.findActiveByTenancyIdAndBillingMonthAndKind(tenancy.getId(), month.atDay(1), Kind.UTILITIES).orElse(null);
                if (existingUtil != null) {
                    skipped++;
                    items.add(new BulkCreateItem(key, source.room().getRoomId(), roomNum, tenant, "SKIPPED", existingUtil.getId(),
                            existingUtil.getIssuedAt() != null
                                    ? "Đã có hóa đơn điện nước phát hành trong kỳ này."
                                    : "Đã có hóa đơn điện nước nháp trong kỳ này."));
                    continue;
                }
                var existingMain = bills.findActiveByTenancyIdAndBillingMonthAndKind(tenancy.getId(), month.atDay(1), Kind.MAIN).orElse(null);
                var reading = source.finalReading();
                boolean elecBilledElsewhere = (existingMain != null && existingMain.effectiveIncludesElectricity())
                        || (reading != null && billItems.existsActiveBySourceKey(elecSourceKey(reading.getId()), null));
                boolean waterBilledElsewhere = (existingMain != null && existingMain.effectiveIncludesWater())
                        || (reading != null && billItems.existsActiveBySourceKey(waterSourceKey(reading.getId()), null));

                boolean elecFinal = reading != null && reading.effectiveElectricityStatus() == ReadingStatus.FINALIZED;
                boolean waterFinal = reading != null && reading.effectiveWaterStatus() == ReadingStatus.FINALIZED;
                boolean elecNotApplicable = isUtilityNotApplicable(effectiveElectricityRate(source, terms, propUtilCfg), elecFinal, elecBilledElsewhere);
                boolean waterNotApplicable = isUtilityNotApplicable(effectiveWaterRate(source, terms, propUtilCfg), waterFinal, waterBilledElsewhere);

                boolean requireComplete = !Boolean.FALSE.equals(request.requireCompleteUtilities());
                if (requireComplete) {
                    if (!elecFinal && !elecNotApplicable && !elecBilledElsewhere) {
                        skipped++;
                        items.add(new BulkCreateItem(key, source.room().getRoomId(), roomNum, tenant, "SKIPPED", null,
                                "Thiếu chỉ số điện đã chốt cho kỳ này."));
                        continue;
                    }
                    if (!waterFinal && !waterNotApplicable && !waterBilledElsewhere) {
                        skipped++;
                        items.add(new BulkCreateItem(key, source.room().getRoomId(), roomNum, tenant, "SKIPPED", null,
                                "Thiếu dữ liệu nước đã chốt cho kỳ này."));
                        continue;
                    }
                }
                boolean takeElec = elecFinal && !elecBilledElsewhere;
                boolean takeWater = waterFinal && !waterBilledElsewhere;
                BigDecimal utilTotal = (takeElec ? reading.getElectricityAmount() : BigDecimal.ZERO)
                        .add(takeWater ? reading.getWaterAmount() : BigDecimal.ZERO);
                if ((!takeElec && !takeWater) || utilTotal.signum() <= 0) {
                    skipped++;
                    items.add(new BulkCreateItem(key, source.room().getRoomId(), roomNum, tenant, "SKIPPED", null,
                            "Không có khoản tiền điện hoặc nước chưa lập hóa đơn trong kỳ này."));
                    continue;
                }
                try {
                    var periodReq = new RoomBillingRequest.Period(request.propertyId(), source.room().getRoomId(), key, request.month());
                    LocalDate dueDate = defaultDue(month, plan, source.lease().startDate(), false);
                    var draftReq = new RoomBillingRequest.Draft(periodReq, Kind.UTILITIES, null, dueDate, BigDecimal.ZERO, true, List.of(), InvoiceType.UTILITIES);
                    var saved = draft(draftReq);
                    if (request.issueImmediately()) {
                        var issuedBill = issue(saved.id(), new RoomBillingRequest.Issue(saved.revision()));
                        issued++;
                        items.add(new BulkCreateItem(key, source.room().getRoomId(), roomNum, tenant, "ISSUED", issuedBill.id(),
                                "Đã phát hành hóa đơn điện nước."));
                    } else {
                        created++;
                        items.add(new BulkCreateItem(key, source.room().getRoomId(), roomNum, tenant, "CREATED", saved.id(),
                                "Đã lưu nháp hóa đơn điện nước."));
                    }
                } catch (Exception ex) {
                    failed++;
                    items.add(new BulkCreateItem(key, source.room().getRoomId(), roomNum, tenant, "FAILED", null, ex.getMessage()));
                }
            }
        }
        return new BulkCreateResult(request.tenancyKeys().size(), created, issued, skipped, failed, items);
    }

    /*
     * Thao tác chính đi qua «owned», «auth.getCurrentUser», «payments.findByBillIdOrderByPaidOnDescIdDesc», «bill.getId».
     * Đầu vào gồm «billId» (Long).
     * Trả về «List<Payment>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «HostPaymentSubmissionController.listInvoicePayments».
     */
    @Transactional(readOnly = true)
    public List<Payment> listPaymentsForBill(Long billId) {
        var bill = owned(billId, auth.getCurrentUser().getUserId());
        return payments.findByBillIdOrderByPaidOnDescIdDesc(bill.getId()).stream()
                .map(Payment::from)
                .toList();
    }

    /*
     * Thao tác chính đi qua «listSubmissions».
     * Đầu vào gồm «statusFilter» (String), «propertyId» · nhà trọ (Integer).
     * Trả về «SubmissionListResponse».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «HostPaymentSubmissionController.listSubmissions», «RoomBillingService.listSubmissions».
     */
    @Transactional(readOnly = true)
    public SubmissionListResponse listSubmissions(String statusFilter, Integer propertyId) {
        return listSubmissions(statusFilter, propertyId, null);
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «properties.findById», «p.getOwner», «parseSubmissionStatusFilter», «parseInvoiceTypeFilter».
     * Đầu vào gồm «statusFilter» (String), «propertyId» · nhà trọ (Integer), «invoiceTypeFilter» (String).
     * Trả về «SubmissionListResponse».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(filtered.isEmpty()) → trả về sớm».
     * Điểm gọi trong mã gồm «HostPaymentSubmissionController.listSubmissions», «RoomBillingService.listSubmissions».
     * H08697 · properties, room_bill_payment_proofs.
     */
    @Transactional(readOnly = true)
    public SubmissionListResponse listSubmissions(String statusFilter, Integer propertyId, String invoiceTypeFilter) {
        Integer owner = auth.getCurrentUser().getUserId();
        if (propertyId != null) {
            properties.findById(propertyId)
                    .filter(p -> p.getOwner().getUserId().equals(owner))
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nhà trọ của bạn."));
        }
        RoomBillPaymentProof.Status parsedStatus = parseSubmissionStatusFilter(statusFilter);
        InvoiceType parsedInvoiceType = parseInvoiceTypeFilter(invoiceTypeFilter);
        List<RoomBillPaymentProof> allForCounts = proofs.findForLandlord(owner, propertyId, null);

        Map<Long, RoomBill> allBillMap = allForCounts.isEmpty() ? Map.of()
                : bills.findAllById(allForCounts.stream().map(RoomBillPaymentProof::getBillId).distinct().toList())
                        .stream().collect(Collectors.toMap(RoomBill::getId, Function.identity()));

        List<RoomBillPaymentProof> scopedByType = parsedInvoiceType == null
                ? allForCounts
                : allForCounts.stream()
                        .filter(p -> {
                            RoomBill b = allBillMap.get(p.getBillId());
                            return b != null && b.effectiveInvoiceType() == parsedInvoiceType;
                        })
                        .toList();

        long pendingCount = scopedByType.stream().filter(p -> p.getStatus() == RoomBillPaymentProof.Status.PENDING).count();
        long confirmedCount = scopedByType.stream().filter(p -> p.getStatus() == RoomBillPaymentProof.Status.APPROVED).count();
        long rejectedCount = scopedByType.stream().filter(p -> p.getStatus() == RoomBillPaymentProof.Status.REJECTED).count();

        List<RoomBillPaymentProof> filtered = parsedStatus == null
                ? scopedByType
                : scopedByType.stream().filter(p -> p.getStatus() == parsedStatus).toList();
        if (filtered.isEmpty()) {
            return new SubmissionListResponse(List.of(), pendingCount, confirmedCount, rejectedCount);
        }
        var propIds = filtered.stream()
                .map(p -> allBillMap.get(p.getBillId()))
                .filter(Objects::nonNull)
                .map(RoomBill::getPropertyId).distinct().toList();
        var propMap = properties.findAllById(propIds).stream().collect(Collectors.toMap(Property::getPropertyId, Property::getName));
        LocalDate today = RoomTenancyService.today();

        List<SubmissionItem> items = filtered.stream()
                .map(p -> toSubmissionItem(p, allBillMap.get(p.getBillId()), propMap, today))
                .filter(Objects::nonNull)
                .toList();
        return new SubmissionListResponse(items, pendingCount, confirmedCount, rejectedCount);
    }

    /*
     * Thao tác chính đi qua «raw.isBlank», «raw.trim», «InvoiceType.valueOf».
     * Đầu vào gồm «raw» (String).
     * Trả về «InvoiceType» với các giá trị trực tiếp như «null».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(raw == null || raw.isBlank() || ….equalsIgnoreCase(raw.trim())) → trả về sớm».
     * Điểm gọi trong mã gồm «RoomBillingService.listSubmissions».
     */
    private InvoiceType parseInvoiceTypeFilter(String raw) {
        if (raw == null || raw.isBlank() || "ALL".equalsIgnoreCase(raw.trim())) return null;
        try {
            return InvoiceType.valueOf(raw.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw new BadRequestException("Loại hóa đơn lọc không hợp lệ: " + raw);
        }
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «proofs.findById», «owned», «proof.getBillId», «properties.findById».
     * Đầu vào gồm «submissionId» (Long).
     * Trả về «SubmissionItem».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «HostPaymentSubmissionController.getSubmission».
     * H08699 · room_bill_payment_proofs, properties.
     */
    @Transactional(readOnly = true)
    public SubmissionItem getSubmissionDetail(Long submissionId) {
        Integer owner = auth.getCurrentUser().getUserId();
        var proof = proofs.findById(submissionId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy yêu cầu xác nhận thanh toán."));
        var bill = owned(proof.getBillId(), owner);
        String propName = properties.findById(bill.getPropertyId()).map(Property::getName).orElse("Nhà trọ");
        return toSubmissionItem(proof, bill, Map.of(bill.getPropertyId(), propName), RoomTenancyService.today());
    }

    /*
     * Thao tác chính đi qua «lockOwner», «proofs.findById», «owned», «proof.getBillId», «approveProofInternal».
     * Đầu vào gồm «submissionId» (Long), «review» (RoomBillingRequest.ProofReview).
     * Trả về «Detail».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «HostPaymentSubmissionController.confirmSubmission».
     * H08700 · room_bill_payment_proofs.
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Detail confirmSubmission(Long submissionId, RoomBillingRequest.ProofReview review) {
        var owner = lockOwner();
        var proof = proofs.findById(submissionId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy yêu cầu xác nhận thanh toán."));
        var bill = owned(proof.getBillId(), owner);
        return approveProofInternal(owner, bill, proof, review);
    }

    /*
     * Thao tác chính đi qua «lockOwner», «proofs.findById», «owned», «proof.getBillId», «rejectProofInternal».
     * Đầu vào gồm «submissionId» (Long), «review» (RoomBillingRequest.ProofReview).
     * Trả về «Detail».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «HostPaymentSubmissionController.rejectSubmission».
     * H08701 · room_bill_payment_proofs.
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Detail rejectSubmission(Long submissionId, RoomBillingRequest.ProofReview review) {
        var owner = lockOwner();
        var proof = proofs.findById(submissionId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy yêu cầu xác nhận thanh toán."));
        var bill = owned(proof.getBillId(), owner);
        return rejectProofInternal(owner, bill, proof, review, true);
    }

    /*
     * Thao tác chính đi qua «lockOwner», «owned», «proofs.findByIdAndBillId», «bill.getId», «approveProofInternal».
     * Đầu vào gồm «billId» (Long), «proofId» (Long), «review» (RoomBillingRequest.ProofReview).
     * Trả về «Detail».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «RoomBillingController.approveProof», «TenantBillingRedesignE2ETests.partialPaymentUpdatesDynamicQrDuplicatePendingBlockedAndFullPaymentMarksMultiMonthPrepaid».
     * H08702 · room_bill_payment_proofs.
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Detail approveProof(Long billId, Long proofId, RoomBillingRequest.ProofReview review) {
        var owner = lockOwner();
        var bill = owned(billId, owner);
        var proof = proofs.findByIdAndBillId(proofId, bill.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy yêu cầu xác nhận thanh toán."));
        return approveProofInternal(owner, bill, proof, review);
    }

    /*
     * Thao tác chính đi qua «lockOwner», «owned», «proofs.findByIdAndBillId», «bill.getId», «rejectProofInternal».
     * Đầu vào gồm «billId» (Long), «proofId» (Long), «review» (RoomBillingRequest.ProofReview).
     * Trả về «Detail».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «RoomBillingController.rejectProof».
     * H08703 · room_bill_payment_proofs.
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Detail rejectProof(Long billId, Long proofId, RoomBillingRequest.ProofReview review) {
        var owner = lockOwner();
        var bill = owned(billId, owner);
        var proof = proofs.findByIdAndBillId(proofId, bill.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy yêu cầu xác nhận thanh toán."));
        return rejectProofInternal(owner, bill, proof, review, false);
    }

    /*
     * Thao tác chính đi qua «bill.isCancelled», «conflict», «proof.getStatus», «review.confirmedAmount», «proof.getAmount».
     * Đầu vào gồm «owner» (Integer), «bill» (RoomBill), «proof» (RoomBillPaymentProof), «review» (RoomBillingRequest.ProofReview).
     * Trả về «Detail».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(bill.isCancelled()) → dừng bằng ngoại lệ», «(proof.getStatus() != RoomBillPaymentProof.Status.PENDING) → dừng bằng ngoại lệ», «(confirmedAmount == null || confirmedAmount.signum() <= 0) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RoomBillingService.confirmSubmission», «RoomBillingService.approveProof».
     * H08704 · room_bill_payment_proofs.
     */
    private Detail approveProofInternal(Integer owner, RoomBill bill, RoomBillPaymentProof proof, RoomBillingRequest.ProofReview review) {
        /* Ràng buộc về dấu hủy của bản ghi. Nếu nhánh này chạy, ngoại lệ ngăn bước proof.setStatus phía dưới. */
        if (bill.isCancelled()) {
            throw conflict("Hóa đơn đã hủy — không thể xác nhận thanh toán.");
        }
        /* Ràng buộc về trạng thái hiện tại. Nếu nhánh này chạy, ngoại lệ ngăn bước proof.setStatus phía dưới. */
        if (proof.getStatus() != RoomBillPaymentProof.Status.PENDING) {
            throw conflict("Yêu cầu xác nhận thanh toán này đã được xử lý trước đó.");
        }
        BigDecimal confirmedAmount = review != null && review.confirmedAmount() != null
                ? review.confirmedAmount() : proof.getAmount();
        if (confirmedAmount == null || confirmedAmount.signum() <= 0) {
            throw new BadRequestException("Số tiền xác nhận phải lớn hơn 0.");
        }
        LocalDate receivedOn = review != null && review.receivedOn() != null
                ? review.receivedOn() : proof.getPaidOn();
        RoomBillPayment.Method method = review != null && review.method() != null
                ? review.method() : RoomBillPayment.Method.TRANSFER;

        String reqKey = review != null && review.requestKey() != null && !review.requestKey().isBlank()
                ? review.requestKey()
                : UUID.nameUUIDFromBytes(("proof-" + proof.getId()).getBytes(java.nio.charset.StandardCharsets.UTF_8)).toString();
        String reviewNote = review != null && review.reviewNote() != null && !review.reviewNote().isBlank()
                ? review.reviewNote().trim() : null;
        String paymentNote = reviewNote != null
                ? reviewNote
                : (proof.getNote() != null ? "Xác nhận thanh toán: " + proof.getNote() : "Xác nhận thanh toán từ yêu cầu của người thuê");

        var paymentReq = new RoomBillingRequest.Payment(reqKey, confirmedAmount, receivedOn, method, paymentNote);
        RoomBillPayment savedPayment = recordPaymentInternal(owner, bill, paymentReq,
                RoomBillPayment.Source.TENANT_SUBMISSION, proof.getId());

        Instant now = Instant.now();
        proof.setStatus(RoomBillPaymentProof.Status.APPROVED);
        proof.setConfirmedAmount(confirmedAmount);
        proof.setReviewedBy(owner);
        proof.setReviewNote(reviewNote);
        proof.setReviewedAt(now);
        proof.setPaymentTransactionId(savedPayment.getId());
        proofs.saveAndFlush(proof);
        billChanged(bill,"invoice.updated");

        paymentAudit.record(owner, owner, "PAYMENT_SUBMISSION_CONFIRMED", "PAYMENT_SUBMISSION",
                String.valueOf(proof.getId()),
                String.format("Xác nhận yêu cầu #%d cho hóa đơn #%d: báo %s VND, thực nhận %s VND; còn thiếu %s VND",
                        proof.getId(), bill.getId(), proof.getAmount().toPlainString(),
                        confirmedAmount.toPlainString(), outstanding(bill).toPlainString()));
        return detail(owned(bill.getId(), owner));
    }

    /*
     * Thao tác chính đi qua «bill.isCancelled», «conflict», «proof.getStatus», «review.reviewNote», «reason.isBlank».
     * Đầu vào gồm «owner» (Integer), «bill» (RoomBill), «proof» (RoomBillPaymentProof), «review» (RoomBillingRequest.ProofReview), «requireReason» (boolean).
     * Trả về «Detail».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(bill.isCancelled()) → dừng bằng ngoại lệ», «(proof.getStatus() != RoomBillPaymentProof.Status.PENDING) → dừng bằng ngoại lệ», «(requireReason && reason.isBlank()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RoomBillingService.rejectSubmission», «RoomBillingService.rejectProof».
     * H08705 · room_bill_payment_proofs.
     */
    private Detail rejectProofInternal(Integer owner, RoomBill bill, RoomBillPaymentProof proof,
                                       RoomBillingRequest.ProofReview review, boolean requireReason) {
        /* Ràng buộc về dấu hủy của bản ghi. Nếu nhánh này chạy, ngoại lệ ngăn bước proof.setStatus phía dưới. */
        if (bill.isCancelled()) {
            throw conflict("Hóa đơn đã hủy — không thể xử lý yêu cầu thanh toán.");
        }
        /* Ràng buộc về trạng thái hiện tại. Nếu nhánh này chạy, ngoại lệ ngăn bước proof.setStatus phía dưới. */
        if (proof.getStatus() != RoomBillPaymentProof.Status.PENDING) {
            throw conflict("Yêu cầu xác nhận thanh toán này đã được xử lý trước đó.");
        }
        String reason = review != null && review.reviewNote() != null ? review.reviewNote().trim() : "";
        if (requireReason && reason.isBlank()) {
            throw new BadRequestException("Vui lòng nhập lý do từ chối yêu cầu xác nhận thanh toán.");
        }
        proof.setStatus(RoomBillPaymentProof.Status.REJECTED);
        proof.setReviewedBy(owner);
        proof.setReviewNote(reason.isBlank() ? "Chủ trọ chưa nhận được giao dịch tương ứng." : reason);
        proof.setReviewedAt(Instant.now());
        proofs.saveAndFlush(proof);
        billChanged(bill,"invoice.updated");

        paymentAudit.record(owner, owner, "PAYMENT_SUBMISSION_REJECTED", "PAYMENT_SUBMISSION",
                String.valueOf(proof.getId()),
                String.format("Từ chối yêu cầu #%d (%s VND) cho hóa đơn #%d. Lý do: %s",
                        proof.getId(), proof.getAmount().toPlainString(), bill.getId(), proof.getReviewNote()));
        notificationService.notifyProofRejected(bill, proof);
        return detail(bill);
    }

    /*
     * Thao tác chính đi qua «lockOwner», «owned», «recordPaymentInternal», «detail».
     * Đầu vào gồm «id» · định danh (Long), «request» · yêu cầu (RoomBillingRequest.Payment).
     * Trả về «Detail».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «HostPaymentSubmissionController.recordManualPayment», «RoomBillingController.payment», «TenantBillingRedesignE2ETests.partialPaymentUpdatesDynamicQrDuplicatePendingBlockedAndFullPaymentMarksMultiMonthPrepaid».
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Detail pay(Long id, RoomBillingRequest.Payment request) {
        var owner = lockOwner();
        var bill = owned(id, owner);
        recordPaymentInternal(owner, bill, request, RoomBillPayment.Source.MANUAL_HOST, null);
        return detail(bill);
    }

    /*
     * Không thu cho phiếu hủy hoặc chưa phát hành. Cùng requestKey chỉ được dùng lại khi thông tin khớp. Khoản thu mới phải dương, không vượt dư nợ và không thuộc ngày tương lai. Thao tác chính đi qua «bill.isCancelled», «conflict», «bill.getIssuedAt», «request.note», «payments.findByBillIdAndRequestKey».
     * Đầu vào gồm «owner» (Integer), «bill» (RoomBill), «request» · yêu cầu (RoomBillingRequest.Payment), «source» (RoomBillPayment.Source), «submissionId» (Long).
     * Trả về «RoomBillPayment» với các giá trị trực tiếp như «existing», «payment».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(bill.isCancelled()) → dừng bằng ngoại lệ», «(bill.getIssuedAt() == null) → dừng bằng ngoại lệ», «(request.amount() == null || request.amount().signum() <= 0) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RoomBillingService.approveProofInternal», «RoomBillingService.pay».
     */
    private RoomBillPayment recordPaymentInternal(Integer owner, RoomBill bill, RoomBillingRequest.Payment request,
                                                  RoomBillPayment.Source source, Long submissionId) {
        /* Ràng buộc về dấu hủy của bản ghi. Nếu nhánh này chạy, ngoại lệ ngăn bước payment.setBillId phía dưới. */
        if (bill.isCancelled()) {
            throw conflict("Hóa đơn đã hủy — không thể ghi nhận thanh toán.");
        }
        /* Ràng buộc về thời điểm phát hành. Nếu nhánh này chạy, ngoại lệ ngăn bước payment.setBillId phía dưới. */
        if (bill.getIssuedAt() == null) {
            throw conflict("Phát hành phiếu trước khi ghi nhận thanh toán.");
        }
        var note = request.note() == null || request.note().isBlank() ? null : request.note().trim();
        var existing = payments.findByBillIdAndRequestKey(bill.getId(), request.requestKey()).orElse(null);
        /* Một khóa yêu cầu có thể được gửi lại sau lỗi mạng. Chỉ trả bản cũ nếu dữ liệu tương thích, nếu khác thì báo xung đột. */
        if (existing != null) {
            if (existing.getAmount().compareTo(request.amount()) != 0 || !existing.getPaidOn().equals(request.paidOn()) ||
                    existing.getMethod() != request.method() || !Objects.equals(existing.getNote(), note)) {
                throw conflict("Lần ghi nhận này đã được lưu với thông tin khác. Kiểm tra lịch sử thanh toán.");
            }
            return existing;
        }
        if (request.amount() == null || request.amount().signum() <= 0) {
            throw new BadRequestException("Số tiền ghi nhận phải lớn hơn 0.");
        }
        validDate(request.paidOn());
        if (request.paidOn().isAfter(RoomTenancyService.today())) {
            throw new BadRequestException("Ngày thu tiền không thể ở tương lai.");
        }
        BigDecimal open = outstanding(bill);
        if (open.signum() <= 0) {
            throw conflict("Hóa đơn này đã được thanh toán đủ.");
        }
        /* Luồng thu trực tiếp không nhận quá dư nợ. Đây là điểm khác với luồng đối soát ngân hàng có trường tiền thừa. */
        if (request.amount().compareTo(open) > 0) {
            throw new BadRequestException("Số tiền thu vượt quá số tiền còn phải thu của phiếu (" + open.toPlainString() + " đ).");
        }
        Instant now = Instant.now();
        var payment = new RoomBillPayment();
        payment.setBillId(bill.getId());
        payment.setPaymentSubmissionId(submissionId);
        payment.setRequestKey(request.requestKey());
        payment.setAmount(request.amount());
        payment.setPaidOn(request.paidOn());
        payment.setMethod(request.method());
        payment.setPaymentSource(source);
        payment.setConfirmedBy(owner);
        payment.setConfirmedAt(now);
        payment.setNote(note);
        payment.setRecordedAt(now);
        /* Ghi khoản thu trước khi tăng số đã trả. Sự kiện tiếp theo phụ thuộc dư nợ sau lần thu này. */
        payment = payments.saveAndFlush(payment);

        bill.setPaidAmount(bill.getPaidAmount().add(request.amount()));
        billChanged(bill,outstanding(bill).signum()==0?"invoice.paid":"invoice.payment.recorded");
        bills.flush();

        paymentAudit.record(bill.getOwnerId(), owner, "PAYMENT_RECORDED", "INVOICE",
                String.valueOf(bill.getId()),
                String.format("Ghi nhận thanh toán %s VND (%s, %s) cho hóa đơn #%d; còn thiếu %s VND",
                        request.amount().toPlainString(), request.method(), source, bill.getId(), outstanding(bill).toPlainString()));
        notificationService.notifyPaymentConfirmed(bill, payment);
        return payment;
    }

    /*
     * Thao tác chính đi qua «raw.isBlank», «raw.trim».
     * Đầu vào gồm «raw» (String).
     * Trả về «RoomBillPaymentProof.Status» với các giá trị trực tiếp như «null».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(raw == null || raw.isBlank() || ….equalsIgnoreCase(raw.trim())) → trả về sớm».
     * Điểm gọi trong mã gồm «RoomBillingService.listSubmissions».
     */
    private RoomBillPaymentProof.Status parseSubmissionStatusFilter(String raw) {
        if (raw == null || raw.isBlank() || "ALL".equalsIgnoreCase(raw.trim())) return null;
        String upper = raw.trim().toUpperCase(Locale.ROOT);
        return switch (upper) {
            case "PENDING" -> RoomBillPaymentProof.Status.PENDING;
            case "CONFIRMED", "APPROVED" -> RoomBillPaymentProof.Status.APPROVED;
            case "REJECTED" -> RoomBillPaymentProof.Status.REJECTED;
            default -> throw new BadRequestException("Trạng thái lọc không hợp lệ: " + raw);
        };
    }

    /*
     * Thao tác chính đi qua «outstanding», «bill.isCancelled», «bill.getIssuedAt», «open.signum», «bill.getPaidAmount».
     * Đầu vào gồm «p» (RoomBillPaymentProof), «bill» (RoomBill), «propMap» (Map<Integer, String>), «today» (LocalDate).
     * Trả về «SubmissionItem» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(bill == null) → trả về sớm».
     * Điểm gọi trong mã gồm «RoomBillingService.listSubmissions», «RoomBillingService.getSubmissionDetail».
     */
    private SubmissionItem toSubmissionItem(RoomBillPaymentProof p, RoomBill bill,
                                            Map<Integer, String> propMap, LocalDate today) {
        if (bill == null) return null;
        BigDecimal open = outstanding(bill).max(BigDecimal.ZERO);
        String invStatus = bill.isCancelled() ? "CANCELLED"
                : bill.getIssuedAt() == null ? "DRAFT"
                : open.signum() == 0 ? "PAID"
                : bill.getPaidAmount().signum() == 0 ? "UNPAID" : "PARTIAL";
        boolean overdue = !bill.isCancelled() && bill.getIssuedAt() != null
                && open.signum() > 0 && bill.getDueDate().isBefore(today);
        return new SubmissionItem(
                p.getId(),
                bill.getId(),
                BillingNotificationService.billCode(bill.getId()),
                bill.effectiveInvoiceType(),
                bill.getPropertyId(),
                propMap.getOrDefault(bill.getPropertyId(), "Nhà trọ"),
                bill.getRoomId(),
                bill.getRoomNumber(),
                bill.getTenantName(),
                YearMonth.from(bill.getBillingMonth()).toString(),
                bill.getDueDate(),
                invStatus,
                overdue,
                amount(bill.getTotalAmount()),
                amount(bill.getPaidAmount()),
                amount(open),
                amount(p.getAmount()),
                p.getConfirmedAmount() != null ? amount(p.getConfirmedAmount()) : null,
                p.getPaidOn(),
                p.getReportedPaymentAt(),
                p.getNote(),
                p.getProofImageData(),
                p.getProofImageData() != null && !p.getProofImageData().isBlank(),
                p.getStatus().name(),
                p.submissionStatusLabel(),
                p.getReviewNote(),
                p.getReviewedBy(),
                p.getReviewedAt(),
                p.getPaymentTransactionId(),
                p.getCreatedAt()
        );
    }

    /*
     * Thao tác chính đi qua «utilities.billingPeriods», «tenancies.findAllById», «periods.stream», «Collectors.toMap», «Function.identity».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «month» · kỳ tháng (YearMonth), «owner» (Integer).
     * Trả về «Ledger».
     * Điểm dừng trong thân hàm gồm «(main != null && rb.getId().equals(main.getId())) → bỏ qua lượt này», «(rb.getRentFrom() == null || rb.getRentThrough() == null) → bỏ qua lượt này», «(!owner.equals(contract.getOwnerId())) → bỏ qua lượt này».
     * Điểm gọi trong mã gồm «RoomBillingService.list», «RoomBillingService.setSchedule».
     * H08710 · room_tenancies, room_bill_items, room_bill_payment_proofs.
     */
    private Ledger ledger(Integer propertyId, YearMonth month, Integer owner) {
        var periods = utilities.billingPeriods(propertyId, month, owner);
        var byTenancy = tenancies.findAllById(periods.stream().map(RoomUtilityService.BillingPeriod::tenancyId)
                .filter(Objects::nonNull).distinct().toList()).stream().collect(Collectors.toMap(RoomTenancy::getId, Function.identity()));
        var manualSchedules = paymentAudit.rentScheduleOverrides(owner, byTenancy.keySet());
        var stored = bills.findByOwnerIdAndPropertyIdAndBillingMonthOrderByRoomNumberAscIdDesc(owner, propertyId, month.atDay(1));
        var activeByPeriod = stored.stream()
                .filter(b -> !b.isCancelled())
                .collect(Collectors.groupingBy(RoomBill::getTenancyId, Collectors.toMap(RoomBill::getKind, Function.identity(), (a, b) -> a)));
        var earlier = bills.findEarlierDebt(owner, propertyId, month.atDay(1));
        var locked = byTenancy.isEmpty() ? Set.<Long>of() : new HashSet<>(bills.findLockedScheduleIds(byTenancy.keySet()));
        var propUtilCfg = propertyUtilityConfigs
                .findFirstByPropertyIdAndOwnerIdAndEffectiveFromLessThanEqualOrderByEffectiveFromDescIdDesc(
                        propertyId, owner, month.atDay(1))
                .orElse(null);

        var allIssuedRentBills = byTenancy.isEmpty() ? List.<RoomBill>of()
                : bills.findAllActiveIssuedRentBillsByTenancyIds(byTenancy.keySet());
        var issuedRentByTenancy = allIssuedRentBills.stream()
                .collect(Collectors.groupingBy(RoomBill::getTenancyId));

        // Pre-fetch active source keys & pending proof counts across current, earlier, and covering rent bills in O(1) queries
        var allBillIdsSet = new LinkedHashSet<Long>();
        stored.forEach(b -> allBillIdsSet.add(b.getId()));
        earlier.forEach(b -> allBillIdsSet.add(b.getId()));
        allIssuedRentBills.forEach(b -> allBillIdsSet.add(b.getId()));
        var allBillIds = new ArrayList<>(allBillIdsSet);

        var itemsByBillId = allBillIds.isEmpty() ? Map.<Long, List<RoomBillItem>>of()
                : billItems.findByBillIdInOrderByIdAsc(allBillIds).stream()
                        .collect(Collectors.groupingBy(RoomBillItem::getBillId));
        var activeSourceKeys = new HashSet<String>();
        stored.stream().filter(b -> !b.isCancelled()).forEach(b -> {
            for (var it : itemsByBillId.getOrDefault(b.getId(), List.of())) {
                if (it.getSourceKey() != null) activeSourceKeys.add(it.getSourceKey());
            }
        });
        for (var rb : allIssuedRentBills) {
            for (var it : itemsByBillId.getOrDefault(rb.getId(), List.of())) {
                if (it.getSourceKey() != null) activeSourceKeys.add(it.getSourceKey());
            }
        }
        var pendingProofCounts = allBillIds.isEmpty() ? Map.<Long, Long>of()
                : proofs.findByBillIdInAndStatus(allBillIds, RoomBillPaymentProof.Status.PENDING).stream()
                        .collect(Collectors.groupingBy(RoomBillPaymentProof::getBillId, Collectors.counting()));

        var today = RoomTenancyService.today();
        var candidates = periods.stream().map(period -> {
            var tenancy = byTenancy.get(period.tenancyId());
            var terms = terms(period);
            var lease = period.lease();
            var plan = schedule(tenancy, terms, lease.startDate(), manualSchedules.contains(String.valueOf(period.tenancyId())));
            var tenancyRentBills = period.tenancyId() == null ? List.<RoomBill>of()
                    : issuedRentByTenancy.getOrDefault(period.tenancyId(), List.of());

            // Strict paidThroughDate: ONLY advance from officially PAID rent bills (NEVER infer from partial payments!)
            LocalDate paidThroughDate = tenancyRentBills.stream()
                    .filter(rb -> outstanding(rb).signum() == 0 && rb.getRentThrough() != null)
                    .map(RoomBill::getRentThrough)
                    .max(LocalDate::compareTo)
                    .orElse(null);

            var rawRent = rent(period, tenancy, plan, month);
            var matches = period.tenancyId() == null ? Map.<Kind, RoomBill>of() : activeByPeriod.getOrDefault(period.tenancyId(), Map.of());
            var main = matches.get(Kind.MAIN);
            var utilBill = matches.get(Kind.UTILITIES);
            var legacyCombined = main != null && main.effectiveInvoiceType() == InvoiceType.LEGACY_COMBINED ? main : null;

            // Find earlier issued rent bill covering this managed month (handles multi-month cycles & mid-month starts accurately)
            RoomBill coveringRentBill = null;
            for (var rb : tenancyRentBills) {
                if (main != null && rb.getId().equals(main.getId())) continue;
                if (rb.getRentFrom() == null || rb.getRentThrough() == null) continue;
                if (rawRent != null) {
                    if (!rb.getRentFrom().isAfter(rawRent.through()) && !rb.getRentThrough().isBefore(rawRent.from())) {
                        coveringRentBill = rb;
                        break;
                    }
                } else {
                    if (!rb.getRentFrom().isAfter(month.atEndOfMonth()) && !rb.getRentThrough().isBefore(month.atDay(1))) {
                        coveringRentBill = rb;
                        break;
                    }
                }
            }

            boolean rentCoveredEarlier = rawRent != null && (
                    coveringRentBill != null
                            || (period.tenancyId() != null && activeSourceKeys.contains(rentSourceKey(period.tenancyId(), rawRent.from(), rawRent.through()))));
            var rent = rentCoveredEarlier ? null : rawRent;

            var reading = period.finalReading();
            boolean elecFinal = reading != null && reading.effectiveElectricityStatus() == ReadingStatus.FINALIZED;
            boolean waterFinal = reading != null && reading.effectiveWaterStatus() == ReadingStatus.FINALIZED;
            boolean elecBilled = (main != null && main.effectiveIncludesElectricity())
                    || (utilBill != null && utilBill.effectiveIncludesElectricity())
                    || (reading != null && activeSourceKeys.contains(elecSourceKey(reading.getId())));
            boolean waterBilled = (main != null && main.effectiveIncludesWater())
                    || (utilBill != null && utilBill.effectiveIncludesWater())
                    || (reading != null && activeSourceKeys.contains(waterSourceKey(reading.getId())));
            boolean hasUnbilledUtility = (elecFinal && !elecBilled) || (waterFinal && !waterBilled);
            var utility = (elecFinal || waterFinal) ? new UtilityCharge(
                    elecFinal ? reading.effectiveElectricityReadOn() : reading.effectiveWaterReadOn(),
                    elecFinal ? amount(reading.getElectricityAmount()) : "0",
                    waterFinal ? amount(reading.getWaterAmount()) : "0",
                    elecFinal ? reading.getElectricityStart() : null,
                    elecFinal ? reading.getElectricityEnd() : null,
                    elecFinal ? reading.getElectricityRate() : null,
                    waterFinal && reading.getWaterMode() != null ? reading.getWaterMode().name() : null,
                    waterFinal ? reading.getWaterStart() : null,
                    waterFinal ? reading.getWaterEnd() : null,
                    waterFinal ? reading.getWaterRate() : null,
                    waterFinal ? reading.getOccupantCount() : null,
                    elecFinal,
                    waterFinal,
                    elecFinal ? reading.effectiveElectricityReadOn() : null,
                    waterFinal ? reading.effectiveWaterReadOn() : null) : null;

            var contractServices = resolveContractServiceObligations(period, terms, tenancy, month, activeSourceKeys, main, legacyCombined);
            var unbilledServiceCharges = contractServices.stream()
                    .filter(s -> !s.alreadyBilled())
                    .map(s -> new RoomBillingRequest.Charge(s.name(), new BigDecimal(s.amount())))
                    .toList();
            BigDecimal serviceSum = unbilledServiceCharges.stream().map(RoomBillingRequest.Charge::amount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            BigDecimal rentAmt = rent != null ? rent.amount() : BigDecimal.ZERO;
            BigDecimal rentServiceEstimated = rentAmt.add(serviceSum);

            BigDecimal elecAmt = (elecFinal && !elecBilled) ? reading.getElectricityAmount() : BigDecimal.ZERO;
            BigDecimal waterAmt = (waterFinal && !waterBilled) ? reading.getWaterAmount() : BigDecimal.ZERO;
            BigDecimal utilityEstimated = elecAmt.add(waterAmt);
            BigDecimal estimated = rentServiceEstimated.add(utilityEstimated);

            boolean futureLease = period.issue() != null && period.issue().contains("chưa bắt đầu");
            boolean elecNotApplicable = isUtilityNotApplicable(effectiveElectricityRate(period, terms, propUtilCfg), elecFinal, elecBilled);
            boolean waterNotApplicable = isUtilityNotApplicable(effectiveWaterRate(period, terms, propUtilCfg), waterFinal, waterBilled);

            String elecStatus = futureLease ? "FUTURE_LEASE"
                    : elecBilled ? "BILLED"
                    : elecFinal ? "FINALIZED"
                    : elecNotApplicable ? "NOT_APPLICABLE"
                    : reading == null ? "UNRECORDED"
                    : reading.effectiveElectricityStatus() == ReadingStatus.SAVED ? "SAVED" : "UNRECORDED";
            String waterStatus = futureLease ? "FUTURE_LEASE"
                    : waterBilled ? "BILLED"
                    : waterFinal ? "FINALIZED"
                    : waterNotApplicable ? "NOT_APPLICABLE"
                    : reading == null ? "UNRECORDED"
                    : reading.effectiveWaterStatus() == ReadingStatus.SAVED ? "SAVED" : "UNRECORDED";

            String elecDraftAmt = (!elecFinal && reading != null && reading.effectiveElectricityStatus() == ReadingStatus.SAVED
                    && reading.getElectricityAmount() != null) ? amount(reading.getElectricityAmount()) : null;
            String waterDraftAmt = (!waterFinal && reading != null && reading.effectiveWaterStatus() == ReadingStatus.SAVED
                    && reading.getWaterAmount() != null) ? amount(reading.getWaterAmount()) : null;

            String tenantPhone = lease.occupants().stream()
                    .filter(RoomTenancyService.Occupant::primaryTenant)
                    .map(RoomTenancyService.Occupant::phone)
                    .filter(p -> p != null && !p.isBlank())
                    .findFirst().orElse(null);
            String tenantEmail = notificationService.contractTenantEmail(period.contract());
            if (tenantEmail == null) {
                tenantEmail = notificationService.resolveTenantEmailFallback(tenancy, notificationService.resolvePrimaryTenantUser(tenancy));
            }

            // Cycle metadata (billingPeriodStart, billingPeriodEnd, nextBillingDate)
            LocalDate lastLeaseDate = lastLeaseDate(lease);
            var activeWindow = cycleWindow(lease, tenancy, plan, month);
            LocalDate billingPeriodStart = main != null && main.getRentFrom() != null ? main.getRentFrom()
                    : coveringRentBill != null ? coveringRentBill.getRentFrom()
                    : rent != null ? rent.from()
                    : activeWindow != null ? activeWindow.from() : null;
            LocalDate billingPeriodEnd = main != null && main.getRentThrough() != null ? main.getRentThrough()
                    : coveringRentBill != null ? coveringRentBill.getRentThrough()
                    : rent != null ? rent.through()
                    : activeWindow != null ? activeWindow.through() : null;

            LocalDate nextBillingDate = null;
            if (billingPeriodEnd != null) {
                LocalDate candidateNext = billingPeriodEnd.plusDays(1);
                if (lastLeaseDate == null || !candidateNext.isAfter(lastLeaseDate)) {
                    nextBillingDate = candidateNext;
                }
            } else if (futureLease && lease.startDate() != null) {
                nextBillingDate = lease.startDate();
            }

            // Covering bill summary for multi-month periods
            CoveringBillSummary coveringSummary = null;
            boolean rentPrepaid = false;
            if (coveringRentBill != null) {
                BigDecimal covOpen = outstanding(coveringRentBill).max(BigDecimal.ZERO);
                String covStatus = covOpen.signum() == 0 ? "PAID"
                        : coveringRentBill.getPaidAmount().signum() == 0 ? "UNPAID" : "PARTIAL";
                boolean covOverdue = covOpen.signum() > 0 && coveringRentBill.getDueDate().isBefore(today);
                int covPending = pendingProofCounts.getOrDefault(coveringRentBill.getId(), 0L).intValue();
                coveringSummary = new CoveringBillSummary(
                        coveringRentBill.getId(),
                        YearMonth.from(coveringRentBill.getBillingMonth()).toString(),
                        covStatus,
                        covOverdue,
                        coveringRentBill.getDueDate(),
                        coveringRentBill.getRentFrom(),
                        coveringRentBill.getRentThrough(),
                        amount(coveringRentBill.getTotalAmount()),
                        amount(coveringRentBill.getPaidAmount()),
                        amount(covOpen),
                        covPending,
                        coveringRentBill.effectiveInvoiceType()
                );
                rentPrepaid = covOpen.signum() == 0;
            }

            // 1. Independent RENT_AND_SERVICE preparation status (NEVER blocked by electricity/water!)
            var rentServiceMissing = new ArrayList<String>();
            if (period.issue() != null && !futureLease) {
                rentServiceMissing.add(period.issue());
            }
            if (main == null && coveringRentBill == null && !futureLease && plan == null
                    && lease.monthlyRent() != null && lease.monthlyRent().signum() > 0) {
                rentServiceMissing.add("Chưa thiết lập chu kỳ thu tiền phòng");
            }
            boolean canCreateServiceOnlyBill = main == null && coveringRentBill != null
                    && rentAmt.signum() == 0 && serviceSum.signum() > 0 && rentServiceMissing.isEmpty();

            String rentServicePrepStatus = main != null ? "ALREADY_BILLED"
                    : futureLease ? "NOT_DUE"
                    : !rentServiceMissing.isEmpty() ? "MISSING_DATA"
                    : rentServiceEstimated.signum() > 0 ? "READY"
                    : rentPrepaid ? "PREPAID"
                    : "NOT_DUE";

            // Derive authoritative monthly display status for the managed month (Section 4)
            String monthlyBillingStatus;
            if (main != null) {
                BigDecimal open = outstanding(main).max(BigDecimal.ZERO);
                int pend = pendingProofCounts.getOrDefault(main.getId(), 0L).intValue();
                boolean ov = main.getIssuedAt() != null && open.signum() > 0 && main.getDueDate().isBefore(today);
                if (main.getIssuedAt() == null) monthlyBillingStatus = "DRAFT";
                else if (open.signum() == 0) monthlyBillingStatus = "PAID";
                else if (pend > 0) monthlyBillingStatus = "PENDING_CONFIRMATION";
                else if (ov) monthlyBillingStatus = "OVERDUE";
                else if (main.getPaidAmount().signum() > 0) monthlyBillingStatus = "PARTIALLY_PAID";
                else monthlyBillingStatus = "UNPAID";
            } else if (coveringSummary != null) {
                if ("PAID".equals(coveringSummary.status())) {
                    monthlyBillingStatus = canCreateServiceOnlyBill ? "READY_TO_BILL" : "PREPAID";
                } else if (coveringSummary.pendingProofCount() > 0) {
                    monthlyBillingStatus = "PENDING_CONFIRMATION";
                } else if (coveringSummary.overdue()) {
                    monthlyBillingStatus = "OVERDUE";
                } else if ("PARTIAL".equals(coveringSummary.status())) {
                    monthlyBillingStatus = "PARTIALLY_PAID";
                } else {
                    monthlyBillingStatus = "UNPAID";
                }
            } else if (futureLease) {
                monthlyBillingStatus = "NOT_DUE";
            } else if (!rentServiceMissing.isEmpty()) {
                monthlyBillingStatus = "MISSING_CONFIGURATION";
            } else if (rentServiceEstimated.signum() > 0) {
                monthlyBillingStatus = "READY_TO_BILL";
            } else {
                monthlyBillingStatus = "NOT_DUE";
            }

            // 2. Independent UTILITIES preparation status (NEVER blocked by rent schedule OR prepaid rent!)
            var utilityMissing = new ArrayList<String>();
            if (period.issue() != null && !futureLease) {
                utilityMissing.add(period.issue());
            }
            boolean utilAlreadyCovered = utilBill != null || (elecBilled && waterBilled)
                    || (elecBilled && waterNotApplicable) || (waterBilled && elecNotApplicable);
            if (!utilAlreadyCovered && !futureLease) {
                if ("UNRECORDED".equals(elecStatus)) {
                    utilityMissing.add(UtilityModuleService.resolveElectricityTerms(terms, propUtilCfg) == null
                            ? "Hợp đồng chưa có đơn giá điện" : "Thiếu chỉ số điện");
                } else if ("SAVED".equals(elecStatus)) {
                    utilityMissing.add("Chưa chốt chỉ số điện");
                }
                if ("UNRECORDED".equals(waterStatus)) {
                    var waterTerms = UtilityModuleService.resolveWaterTerms(terms, propUtilCfg);
                    utilityMissing.add(waterTerms == null ? "Hợp đồng chưa có điều khoản nước" :
                            waterTerms.method() == PropertyUtilityConfig.WaterCalculationMethod.METER_BASED
                                    ? "Thiếu chỉ số nước" : "Chưa chốt dữ liệu nước");
                } else if ("SAVED".equals(waterStatus)) {
                    utilityMissing.add("Chưa chốt dữ liệu nước");
                }
            }
            String utilityPrepStatus = utilAlreadyCovered ? "ALREADY_BILLED"
                    : futureLease ? "NOT_DUE"
                    : !utilityMissing.isEmpty() ? "MISSING_DATA"
                    : utilityEstimated.signum() <= 0 ? "NOT_DUE"
                    : "READY";

            // Combined legacy fields retained for backward API compatibility
            var combinedMissing = new ArrayList<String>(rentServiceMissing);
            for (String r : utilityMissing) {
                if (!combinedMissing.contains(r)) combinedMissing.add(r);
            }
            String combinedPrep = main != null ? "ALREADY_BILLED"
                    : futureLease ? "NOT_DUE"
                    : !combinedMissing.isEmpty() ? "MISSING_DATA"
                    : estimated.signum() <= 0 ? "NOT_DUE"
                    : "READY";

            String waterModeLabel = resolveWaterModeLabel(reading, terms, propUtilCfg, waterNotApplicable);
            String rentCycleLabel = describeRentCycle(plan);
            LocalDate anchorForDue = effectiveAnchor(lease.startDate(), tenancy, month);

            return new Candidate(period.room().getRoomId(), period.room().getRoomNumber(), tenantName(period), period.room().getFloor(),
                    lease.key(), lease.startDate(), lease.closedDate() != null, period.issue(), plan,
                    period.tenancyId() != null && locked.contains(period.tenancyId()),
                    rent == null ? null : new ProposedRent(rent.from(), rent.through(), amount(rent.amount())),
                    defaultDue(month, plan, anchorForDue, rent != null), defaultDue(month, plan, anchorForDue, false),
                    utility, unbilledServiceCharges, contractServices,
                    main == null ? null : main.getId(), main != null && main.getIssuedAt() != null,
                    utilBill == null ? null : utilBill.getId(), utilBill != null && utilBill.getIssuedAt() != null,
                    (elecFinal || waterFinal) && !hasUnbilledUtility,
                    legacyCombined == null ? null : legacyCombined.getId(),
                    elecStatus, waterStatus, amount(serviceSum),
                    amount(estimated), amount(rentServiceEstimated), amount(utilityEstimated),
                    elecDraftAmt, waterDraftAmt,
                    period.tenancyId(), tenantEmail, tenantPhone,
                    combinedPrep, combinedMissing,
                    rentServicePrepStatus, rentServiceMissing,
                    utilityPrepStatus, utilityMissing,
                    rentCycleLabel, waterModeLabel,
                    plan != null ? plan.cycleMonths() : null,
                    billingPeriodStart, billingPeriodEnd,
                    paidThroughDate, nextBillingDate,
                    monthlyBillingStatus, rentPrepaid, canCreateServiceOnlyBill,
                    coveringSummary);
        }).toList();

        String propName = properties.findById(propertyId).map(Property::getName).orElse("Nhà trọ");
        var cfgSummary = billingConfigService.summaryForProperty(propertyId, owner);
        var contractIds = Stream.concat(stored.stream(), earlier.stream())
                .map(RoomBill::getContractId).filter(Objects::nonNull).distinct().toList();
        Map<Long, String> contractEmails = new HashMap<>();
        if (!contractIds.isEmpty()) {
            for (var contract : contracts.findAllById(contractIds)) {
                if (!owner.equals(contract.getOwnerId())) continue;
                String email = notificationService.contractTenantEmail(contract);
                if (email != null) contractEmails.put(contract.getId(), email);
            }
        }
        var billViews = stored.stream().map(bill -> view(bill, today, propName,
                pendingProofCounts.getOrDefault(bill.getId(), 0L).intValue(),
                itemsByBillId.get(bill.getId()), contractEmails.get(bill.getContractId()))).toList();
        var earlierViews = earlier.stream().map(bill -> view(bill, today, propName,
                pendingProofCounts.getOrDefault(bill.getId(), 0L).intValue(),
                itemsByBillId.get(bill.getId()), contractEmails.get(bill.getContractId()))).toList();

        // Accurate monthly Dashboard Statistics — ZERO double-counting across multi-month cycles!
        var paymentsInMonth = payments.findPaymentsWithBillInRange(owner, propertyId, month.atDay(1), month.atEndOfMonth());
        DashboardStats rentServiceStats = computeDashboardStats(
                false, month, stored, earlier, allIssuedRentBills, candidates, paymentsInMonth, today);
        DashboardStats utilityStats = computeDashboardStats(
                true, month, stored, earlier, List.of(), candidates, paymentsInMonth, today);

        return new Ledger(month.toString(), today, cfgSummary, candidates, billViews, earlierViews,
                rentServiceStats, utilityStats);
    }

    /*
     * Thao tác chính đi qua «b.isCancelled», «b.effectiveInvoiceType», «b.getIssuedAt», «issuedTotal.add», «b.getTotalAmount».
     * Đầu vào gồm «utilitiesScope» (boolean), «month» · kỳ tháng (YearMonth), «storedInMonth» (List<RoomBill>), «earlierDebtBills» (List<RoomBill>), «allIssuedRentBills» (List<RoomBill>), «candidates» (List<Candidate>), «paymentsInMonth» (List<Object[]>), «today» (LocalDate).
     * Trả về «DashboardStats».
     * Điểm dừng trong thân hàm gồm «(b.isCancelled()) → bỏ qua lượt này», «(isUtil != utilitiesScope) → bỏ qua lượt này», «(rb.getRentFrom() == null || rb.getRentThrough() == null || rb.getRentAmount() == null) → bỏ qua lượt này».
     * Điểm gọi trong mã gồm «RoomBillingService.ledger».
     */
    private DashboardStats computeDashboardStats(boolean utilitiesScope, YearMonth month,
                                                 List<RoomBill> storedInMonth, List<RoomBill> earlierDebtBills,
                                                 List<RoomBill> allIssuedRentBills,
                                                 List<Candidate> candidates,
                                                 List<Object[]> paymentsInMonth,
                                                 LocalDate today) {
        BigDecimal issuedTotal = BigDecimal.ZERO;
        int issuedCount = 0;
        int draftCount = 0;
        BigDecimal debtInMonth = BigDecimal.ZERO;
        int debtInMonthCount = 0;
        int overdueInMonthCount = 0;

        for (RoomBill b : storedInMonth) {
            if (b.isCancelled()) continue;
            boolean isUtil = b.effectiveInvoiceType() == InvoiceType.UTILITIES;
            if (isUtil != utilitiesScope) continue;
            if (b.getIssuedAt() == null) {
                draftCount++;
                continue;
            }
            issuedCount++;
            issuedTotal = issuedTotal.add(b.getTotalAmount());
            BigDecimal open = outstanding(b).max(BigDecimal.ZERO);
            if (open.signum() > 0) {
                debtInMonth = debtInMonth.add(open);
                debtInMonthCount++;
                if (b.getDueDate().isBefore(today)) overdueInMonthCount++;
            }
        }

        // Actual cash collected during the selected calendar month (paidOn in [monthStart, monthEnd])
        BigDecimal collectedInMonth = BigDecimal.ZERO;
        int collectedCount = 0;
        for (Object[] row : paymentsInMonth) {
            RoomBillPayment p = (RoomBillPayment) row[0];
            RoomBill b = (RoomBill) row[1];
            boolean isUtil = b.effectiveInvoiceType() == InvoiceType.UTILITIES;
            if (isUtil != utilitiesScope) continue;
            collectedInMonth = collectedInMonth.add(p.getAmount());
            collectedCount++;
        }

        // Carryover debt from earlier months (distinct from newly issued debt in this month)
        BigDecimal carryoverDebt = BigDecimal.ZERO;
        int carryoverCount = 0;
        for (RoomBill b : earlierDebtBills) {
            boolean isUtil = b.effectiveInvoiceType() == InvoiceType.UTILITIES;
            if (isUtil != utilitiesScope) continue;
            BigDecimal open = outstanding(b).max(BigDecimal.ZERO);
            if (open.signum() > 0) {
                carryoverDebt = carryoverDebt.add(open);
                carryoverCount++;
            }
        }

        // Unbilled due obligations & prepaid room count
        BigDecimal unbilledDueTotal = BigDecimal.ZERO;
        int unbilledDueRooms = 0;
        int missingConfigRooms = 0;
        int prepaidRooms = 0;
        for (Candidate c : candidates) {
            if (utilitiesScope) {
                if ("READY".equals(c.utilityPreparationStatus())) {
                    unbilledDueRooms++;
                    unbilledDueTotal = unbilledDueTotal.add(new BigDecimal(c.utilityEstimatedTotal()));
                } else if ("MISSING_DATA".equals(c.utilityPreparationStatus())) {
                    missingConfigRooms++;
                }
            } else {
                if ("READY".equals(c.rentServicePreparationStatus())) {
                    unbilledDueRooms++;
                    unbilledDueTotal = unbilledDueTotal.add(new BigDecimal(c.rentServiceEstimatedTotal()));
                } else if ("MISSING_DATA".equals(c.rentServicePreparationStatus())) {
                    missingConfigRooms++;
                }
                if (c.rentPrepaid()) {
                    prepaidRooms++;
                }
            }
        }

        // Separate prorated monthly accrual recognition for multi-month rent bills covering this month
        // (NEVER mixed with issuedInMonthTotal or collectedInMonthTotal!)
        BigDecimal accrualTotal = BigDecimal.ZERO;
        if (!utilitiesScope) {
            LocalDate mStart = month.atDay(1);
            LocalDate mEnd = month.atEndOfMonth();
            for (RoomBill rb : allIssuedRentBills) {
                if (rb.getRentFrom() == null || rb.getRentThrough() == null || rb.getRentAmount() == null) continue;
                if (rb.getRentFrom().isAfter(mEnd) || rb.getRentThrough().isBefore(mStart)) continue;
                long totalDays = ChronoUnit.DAYS.between(rb.getRentFrom(), rb.getRentThrough()) + 1;
                if (totalDays <= 0) continue;
                LocalDate ovStart = rb.getRentFrom().isAfter(mStart) ? rb.getRentFrom() : mStart;
                LocalDate ovEnd = rb.getRentThrough().isBefore(mEnd) ? rb.getRentThrough() : mEnd;
                long overlapDays = ChronoUnit.DAYS.between(ovStart, ovEnd) + 1;
                if (overlapDays > 0) {
                    accrualTotal = accrualTotal.add(
                            rb.getRentAmount().multiply(BigDecimal.valueOf(overlapDays))
                                    .divide(BigDecimal.valueOf(totalDays), 0, RoundingMode.HALF_UP));
                }
            }
        }

        return new DashboardStats(
                amount(issuedTotal), issuedCount, draftCount,
                amount(collectedInMonth), collectedCount,
                amount(debtInMonth), debtInMonthCount, overdueInMonthCount,
                amount(carryoverDebt), carryoverCount,
                amount(debtInMonth.add(carryoverDebt)),
                amount(unbilledDueTotal), unbilledDueRooms,
                missingConfigRooms, prepaidRooms,
                amount(accrualTotal)
        );
    }

    /*
     * Thao tác chính đi qua «utilities.billingPeriods», «period.propertyId», «item.room», «period.roomId», «item.lease».
     * Đầu vào gồm «period» (RoomBillingRequest.Period), «month» · kỳ tháng (YearMonth), «owner» (Integer).
     * Trả về «RoomUtilityService.BillingPeriod» với các giá trị trực tiếp như «source».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(source.issue() != null) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RoomBillingService.setSchedule», «RoomBillingService.draft», «RoomBillingService.issue».
     */
    private RoomUtilityService.BillingPeriod source(RoomBillingRequest.Period period, YearMonth month, Integer owner) {
        var source = utilities.billingPeriods(period.propertyId(), month, owner).stream()
                .filter(item -> item.room().getRoomId().equals(period.roomId()) && item.lease().key().equals(period.tenancyKey()))
                .findFirst().orElseThrow(() -> conflict("Đợt thuê đã thay đổi. Vui lòng tải lại danh sách."));
        if (source.issue() != null) throw new BadRequestException(source.issue());
        return source;
    }

    /*
     * Thao tác chính đi qua «source.tenancyId», «tenancyService.importContract», «source.room», «source.contract», «tenancies.findById».
     * Đầu vào gồm «source» (RoomUtilityService.BillingPeriod).
     * Trả về «RoomTenancy».
     * Điểm gọi trong mã gồm «RoomBillingService.setSchedule», «RoomBillingService.draft», «RoomBillingService.issue».
     * H08713 · room_tenancies.
     */
    private RoomTenancy materialize(RoomUtilityService.BillingPeriod source) {
        return source.tenancyId() == null ? tenancyService.importContract(source.room(), source.contract())
                : tenancies.findById(source.tenancyId()).orElseThrow();
    }

    /*
     * Thao tác chính đi qua «source.contract», «json.readValue».
     * Đầu vào gồm «source» (RoomUtilityService.BillingPeriod).
     * Trả về «RentalContractRequest».
     * Điểm gọi trong mã gồm «RoomBillingService.draft», «RoomBillingService.issue», «RoomBillingService.bulkCreate».
     */
    private RentalContractRequest terms(RoomUtilityService.BillingPeriod source) {
        return source.contract() == null ? null : json.readValue(source.contract().getDetailsJson(), RentalContractRequest.class);
    }

    /*
     * Thao tác chính đi qua «source.lease», «ChronoUnit.MONTHS.between», «YearMonth.from», «lease.startDate», «lease.closedDate».
     * Đầu vào gồm «source» (RoomUtilityService.BillingPeriod), «terms» (RentalContractRequest), «tenancy» (RoomTenancy), «month» · kỳ tháng (YearMonth), «activeSourceKeys» (Set<String>), «activeMainBill» (RoomBill), «legacyCombined» (RoomBill).
     * Trả về «List<ContractServiceObligation>» với các giá trị trực tiếp như «result».
     * Điểm dừng trong thân hàm gồm «(offset < 0) → trả về sớm», «(lastDate.isBefore(month.atDay(1))) → trả về sớm», «(unitPrice.signum() <= 0) → bỏ qua lượt này».
     * Điểm gọi trong mã gồm «RoomBillingService.draft», «RoomBillingService.bulkCreate», «RoomBillingService.ledger».
     */
    private List<ContractServiceObligation> resolveContractServiceObligations(
            RoomUtilityService.BillingPeriod source,
            RentalContractRequest terms,
            RoomTenancy tenancy,
            YearMonth month,
            Set<String> activeSourceKeys,
            RoomBill activeMainBill,
            RoomBill legacyCombined) {
        var lease = source.lease();
        long offset = ChronoUnit.MONTHS.between(YearMonth.from(lease.startDate()), month);
        if (offset < 0) return List.of();
        LocalDate lastDate = lease.closedDate() == null || lease.closedDate().isAfter(lease.endDate())
                ? lease.endDate() : lease.closedDate();
        if (lastDate.isBefore(month.atDay(1))) return List.of();

        int occupantCount = Math.max(1, (int) lease.occupants().stream()
                .filter(o -> o.leftOn() == null || !o.leftOn().isBefore(month.atDay(1)))
                .count());
        String tenancyRef = tenancy != null ? String.valueOf(tenancy.getId()) : lease.key();

        // Collect already billed service names from active/legacy main bill if room_bill_items weren't backfilled
        Set<String> billedLabels = new HashSet<>();
        RoomBill checkBill = activeMainBill != null ? activeMainBill : legacyCombined;
        if (checkBill != null && !checkBill.isCancelled() && checkBill.getChargesJson() != null) {
            try {
                for (var c : json.readValue(checkBill.getChargesJson(), RoomBillingRequest.Charge[].class)) {
                    if (c.label() != null) billedLabels.add(c.label().trim().toLowerCase(Locale.ROOT));
                }
            } catch (Exception ignored) {
                // ignore malformed legacy json
            }
        }

        // Dynamic contract service definitions: never hardcoded!
        // Uses terms.contractServices() if defined; otherwise falls back to internetPrice/servicePrice from contract or RoomType.
        var defs = new ArrayList<RentalContractRequest.ContractServiceItem>();
        if (terms != null && terms.contractServices() != null && !terms.contractServices().isEmpty()) {
            defs.addAll(terms.contractServices());
        } else {
            var type = source.room().getRoomType();
            BigDecimal internet = currency(terms == null || terms.internetPrice() == null
                    ? (type != null ? type.getInternetPrice() : null) : terms.internetPrice());
            BigDecimal service = currency(terms == null || terms.servicePrice() == null
                    ? (type != null ? type.getServicePrice() : null) : terms.servicePrice());
            if (internet.signum() > 0) {
                defs.add(new RentalContractRequest.ContractServiceItem("INTERNET", "Internet", internet, "FIXED", 1, null));
            }
            if (service.signum() > 0) {
                defs.add(new RentalContractRequest.ContractServiceItem("SERVICE", "Phí dịch vụ", service, "FIXED", 1, null));
            }
        }

        var result = new ArrayList<ContractServiceObligation>();
        for (var def : defs) {
            BigDecimal unitPrice = currency(def.unitPrice());
            if (unitPrice.signum() <= 0) continue;
            int cycle = def.effectiveCycleMonths();
            if (offset % cycle != 0) continue; // Service not due this month under its independent cycle!

            LocalDate from = lease.startDate().plusMonths(offset);
            if (lastDate.isBefore(from)) continue;
            LocalDate limit = lease.startDate().plusMonths(offset + cycle).minusDays(1);
            LocalDate through = limit.isAfter(lastDate) ? lastDate : limit;
            String method = def.effectiveMethod();
            BigDecimal effectiveMonthlyUnit = "PER_PERSON".equals(method)
                    ? unitPrice.multiply(BigDecimal.valueOf(occupantCount))
                    : unitPrice;
            BigDecimal total = proratedCycleAmount(lease.startDate(), offset, cycle, through, effectiveMonthlyUnit);
            if (total.signum() <= 0) continue;

            BigDecimal qty = unitPrice.signum() > 0
                    ? total.divide(unitPrice, 2, RoundingMode.HALF_UP)
                    : BigDecimal.ONE;

            String code = (def.code() != null && !def.code().isBlank())
                    ? def.code().trim().toUpperCase(Locale.ROOT)
                    : slugServiceKey(def.name());
            String sourceKey = "SVC:" + tenancyRef + ":" + code + ":" + from + ":" + through;
            boolean alreadyBilled = activeSourceKeys.contains(sourceKey)
                    || billedLabels.contains(def.name().trim().toLowerCase(Locale.ROOT));
            result.add(new ContractServiceObligation(
                    code, def.name().trim(), method, cycle, from, through,
                    qty, unitPrice, amount(total), sourceKey, alreadyBilled));
        }
        return result;
    }

    /*
     * Thao tác chính đi qua «name.isBlank», «java.text.Normalizer.normalize», «name.trim», «norm.isBlank», «norm.length».
     * Đầu vào gồm «name» · tên (String).
     * Trả về «String».
     * Điểm dừng trong thân hàm gồm «(name == null || name.isBlank()) → trả về sớm».
     * Điểm gọi trong mã gồm «RoomBillingService.resolveContractServiceObligations», «RoomBillingService.serviceSourceKey».
     */
    private static String slugServiceKey(String name) {
        if (name == null || name.isBlank()) return "SERVICE";
        String norm = java.text.Normalizer.normalize(name.trim(), java.text.Normalizer.Form.NFD)
                .replaceAll("\\p{M}+", "")
                .replace('đ', 'd').replace('Đ', 'D')
                .toUpperCase(Locale.ROOT)
                .replaceAll("[^A-Z0-9]+", "_")
                .replaceAll("^_+|_+$", "");
        return norm.isBlank() ? "SERVICE" : (norm.length() > 36 ? norm.substring(0, 36) : norm);
    }

    /*
     * Xử lý «rentSourceKey» trong phạm vi phòng · hóa đơn và công nợ · dịch vụ.
     * Đầu vào gồm «tenancyId» · đợt thuê (Long), «from» (LocalDate), «through» (LocalDate).
     * Trả về «String».
     * Điểm gọi trong mã gồm «RoomBillingService.draft», «RoomBillingService.syncBillItems», «RoomBillingService.bulkCreate».
     */
    private static String rentSourceKey(Long tenancyId, LocalDate from, LocalDate through) {
        return "RENT:" + tenancyId + ":" + from + ":" + through;
    }

    /*
     * Thao tác chính đi qua «slugServiceKey».
     * Đầu vào gồm «tenancyId» · đợt thuê (Long), «name» · tên (String), «from» (LocalDate), «through» (LocalDate).
     * Trả về «String».
     * Điểm gọi trong mã gồm «RoomBillingService.draft», «RoomBillingService.syncBillItems».
     */
    private static String serviceSourceKey(Long tenancyId, String name, LocalDate from, LocalDate through) {
        return "SVC:" + tenancyId + ":" + slugServiceKey(name) + ":" + from + ":" + through;
    }

    /*
     * Xử lý «elecSourceKey» trong phạm vi phòng · hóa đơn và công nợ · dịch vụ.
     * Đầu vào gồm «readingId» (Long).
     * Trả về «String».
     * Điểm gọi trong mã gồm «RoomBillingService.draft», «RoomBillingService.syncBillItems», «RoomBillingService.bulkCreate».
     */
    private static String elecSourceKey(Long readingId) {
        return "ELEC:" + readingId;
    }

    /*
     * Xử lý «waterSourceKey» trong phạm vi nước.
     * Đầu vào gồm «readingId» (Long).
     * Trả về «String».
     * Điểm gọi trong mã gồm «RoomBillingService.draft», «RoomBillingService.syncBillItems», «RoomBillingService.bulkCreate».
     */
    private static String waterSourceKey(Long readingId) {
        return "WATER:" + readingId;
    }

    /*
     * Thao tác chính đi qua «plan.cycleMonths».
     * Đầu vào gồm «plan» (Schedule).
     * Trả về «String».
     * Điểm dừng trong thân hàm gồm «(plan == null) → trả về sớm», «(plan.cycleMonths() == 1) → trả về sớm».
     * Điểm gọi trong mã gồm «RoomBillingService.ledger».
     */
    private static String describeRentCycle(Schedule plan) {
        if (plan == null) return "Chưa thiết lập";
        if (plan.cycleMonths() == 1) return "Hằng tháng";
        return "Mỗi " + plan.cycleMonths() + " tháng";
    }

    /*
     * Ưu tiên lịch hợp đồng nếu đợt thuê chưa có lịch riêng hợp lệ. Kiểm tra mốc áp dụng và lịch sử thay đổi để giữ thiết lập đã được ghi nhận cho đợt thuê. Thao tác chính đi qua «tenancy.getRentCycleMonths», «tenancy.getRentCycleEffectiveFrom», «paymentAudit.rentScheduleOverrides», «tenancy.getOwnerId», «tenancy.getId».
     * Đầu vào gồm «tenancy» (RoomTenancy), «details» (RentalContractRequest), «start» (LocalDate).
     * Trả về «Schedule».
     * Điểm gọi trong mã gồm «RoomBillingService.draft», «RoomBillingService.issue», «RoomBillingService.bulkCreate».
     */
    private Schedule schedule(RoomTenancy tenancy, RentalContractRequest details, LocalDate start) {
        boolean manuallySet = tenancy != null && tenancy.getRentCycleMonths() != null && (
                tenancy.getRentCycleEffectiveFrom() != null ||
                paymentAudit.rentScheduleOverrides(tenancy.getOwnerId(), List.of(tenancy.getId())).contains(String.valueOf(tenancy.getId())));
        return schedule(tenancy, details, start, manuallySet);
    }

    /*
     * Ưu tiên lịch hợp đồng nếu đợt thuê chưa có lịch riêng hợp lệ. Kiểm tra mốc áp dụng và lịch sử thay đổi để giữ thiết lập đã được ghi nhận cho đợt thuê. Thao tác chính đi qua «contractSchedule», «tenancy.getRentCycleMonths», «tenancy.getRentCycleEffectiveFrom», «tenancy.getRentDueDay», «tenancy.getFirstRentDueDate».
     * Đầu vào gồm «tenancy» (RoomTenancy), «details» (RentalContractRequest), «start» (LocalDate), «manuallySet» (boolean).
     * Trả về «Schedule» với các giá trị trực tiếp như «contractSchedule», «null».
     * Điểm gọi trong mã gồm «RoomBillingService.draft», «RoomBillingService.issue», «RoomBillingService.bulkCreate».
     */
    private Schedule schedule(RoomTenancy tenancy, RentalContractRequest details, LocalDate start, boolean manuallySet) {
        var contractSchedule = contractSchedule(details, start);
        if (contractSchedule != null && (tenancy == null || tenancy.getRentCycleMonths() == null ||
                (!manuallySet && tenancy.getRentCycleEffectiveFrom() == null))) {
            return contractSchedule;
        }
        if (tenancy != null && tenancy.getRentCycleMonths() != null) {
            int day = tenancy.getRentDueDay() != null ? Math.max(1, Math.min(31, tenancy.getRentDueDay())) : 5;
            LocalDate first = tenancy.getFirstRentDueDate();
            if (first == null && start != null) {
                first = due(YearMonth.from(start), day);
                if (first.isBefore(start)) first = start;
            }
            return new Schedule(tenancy.getRentCycleMonths(), day, first, false);
        }
        return null;
    }

    /*
     * Đọc chu kỳ và ngày thu trên hợp đồng. Hạn mặc định không sớm hơn ngày bắt đầu, trừ khi hợp đồng ghi hạn đầu cụ thể. Trả null nếu không thể dựng lịch hợp lệ.
     * Đầu vào gồm «details» (RentalContractRequest), «start» (LocalDate).
     * Trả về «Schedule» với các giá trị trực tiếp như «null».
     * Thao tác chính đi qua «cycle», «details.paymentCycle», «details.paymentDay», «due», «YearMonth.from».
     * Điểm dừng trong thân hàm gồm «(details == null || start == null) → trả về sớm», «(cycle == null || day == null || day < 1 || day > 31) → trả về sớm», «(first.getYear() < 1900 || first.getYear() > 9998) → trả về sớm».
     * Điểm gọi trong mã gồm «RoomBillingService.schedule».
     */
    private Schedule contractSchedule(RentalContractRequest details, LocalDate start) {
        if (details == null || start == null) return null;
        var cycle = cycle(details.paymentCycle());
        var day = details.paymentDay();
        if (cycle == null || day == null || day < 1 || day > 31) return null;
        var first = due(YearMonth.from(start), day);
        if (first.isBefore(start)) first = start;
        if (details.firstPaymentDate() != null && !details.firstPaymentDate().isBlank()) {
            try {
                first = LocalDate.parse(details.firstPaymentDate());
            } catch (DateTimeParseException ignored) {
                return null;
            }
            if (first.getYear() < 1900 || first.getYear() > 9998) return null;
        }
        return new Schedule(cycle, day, first, true);
    }

    /*
     * Thao tác chính đi qua «value.isBlank», «value.strip», «CYCLE.matcher», «matcher.matches», «Integer.valueOf».
     * Đầu vào gồm «value» (String).
     * Trả về «Integer» với các giá trị trực tiếp như «1».
     * Điểm dừng trong thân hàm gồm «(value == null || value.isBlank()) → trả về sớm», «(Set.of(…, …, …, …).contains(text)) → trả về sớm».
     * Điểm gọi trong mã gồm «RoomBillingService.contractSchedule».
     */
    static Integer cycle(String value) {
        if (value == null || value.isBlank()) return 1;
        var text = value.strip().toLowerCase(Locale.ROOT);
        if (Set.of("hàng tháng", "hằng tháng", "mỗi tháng", "theo tháng").contains(text)) return 1;
        var matcher = CYCLE.matcher(text);
        return matcher.matches() ? Integer.valueOf(matcher.group(1)) : null;
    }

    /*
     * Thao tác chính đi qua «bills.existsByTenancyIdAndIssuedAtIsNotNullAndRentAmountGreaterThan».
     * Đầu vào gồm «tenancyId» · đợt thuê (Long).
     * Trả về «boolean».
     */
    private boolean scheduleLocked(Long tenancyId) {
        return tenancyId != null && bills.existsByTenancyIdAndIssuedAtIsNotNullAndRentAmountGreaterThan(tenancyId, BigDecimal.ZERO);
    }

    /*
     * Thao tác chính đi qua «tenancy.setRentCycleMonths», «plan.cycleMonths», «tenancy.setRentDueDay», «plan.dueDay», «tenancy.setFirstRentDueDate».
     * Đầu vào gồm «tenancy» (RoomTenancy), «plan» (Schedule).
     * Điểm gọi trong mã gồm «RoomBillingController.schedule», «RoomBillingService.setSchedule», «RoomBillingService.issue».
     */
    private void setSchedule(RoomTenancy tenancy, Schedule plan) {
        tenancy.setRentCycleMonths(plan.cycleMonths());
        tenancy.setRentDueDay(plan.dueDay());
        tenancy.setFirstRentDueDate(plan.firstDueDate());
    }

    /*
     * Thao tác chính đi qua «lease.closedDate», «lease.endDate».
     * Đầu vào gồm «lease» (RoomTenancyService.Tenancy).
     * Trả về «LocalDate» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(lease == null) → trả về sớm», «(lease.closedDate() == null) → trả về sớm», «(lease.endDate() == null) → trả về sớm».
     * Điểm gọi trong mã gồm «RoomBillingService.ledger», «RoomBillingService.cycleWindow».
     */
    private LocalDate lastLeaseDate(RoomTenancyService.Tenancy lease) {
        if (lease == null) return null;
        if (lease.closedDate() == null) return lease.endDate();
        if (lease.endDate() == null) return lease.closedDate();
        return lease.closedDate().isAfter(lease.endDate()) ? lease.endDate() : lease.closedDate();
    }

    /*
     * Thao tác chính đi qua «tenancy.getRentCycleEffectiveFrom», «month.isBefore», «YearMonth.from».
     * Đầu vào gồm «leaseStart» (LocalDate), «tenancy» (RoomTenancy), «month» · kỳ tháng (YearMonth).
     * Trả về «LocalDate» với các giá trị trực tiếp như «leaseStart».
     * Điểm gọi trong mã gồm «RoomBillingService.bulkCreate», «RoomBillingService.ledger», «RoomBillingService.cycleWindow».
     */
    private LocalDate effectiveAnchor(LocalDate leaseStart, RoomTenancy tenancy, YearMonth month) {
        if (tenancy != null && tenancy.getRentCycleEffectiveFrom() != null
                && !month.isBefore(YearMonth.from(tenancy.getRentCycleEffectiveFrom()))) {
            return tenancy.getRentCycleEffectiveFrom();
        }
        return leaseStart;
    }

    /*
     * Thao tác chính đi qua «lease.startDate», «effectiveAnchor», «ChronoUnit.MONTHS.between», «YearMonth.from», «plan.cycleMonths».
     * Đầu vào gồm «lease» (RoomTenancyService.Tenancy), «tenancy» (RoomTenancy), «plan» (Schedule), «month» · kỳ tháng (YearMonth).
     * Trả về «Rent» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(plan == null || lease == null || lease.startDate() == null) → trả về sớm», «(offset < 0) → trả về sớm», «(last != null && last.isBefore(from)) → trả về sớm».
     * Điểm gọi trong mã gồm «RoomBillingService.ledger», «RoomBillingService.rent».
     */
    private Rent cycleWindow(RoomTenancyService.Tenancy lease, RoomTenancy tenancy, Schedule plan, YearMonth month) {
        if (plan == null || lease == null || lease.startDate() == null) return null;
        LocalDate anchor = effectiveAnchor(lease.startDate(), tenancy, month);
        long offset = ChronoUnit.MONTHS.between(YearMonth.from(anchor), month);
        if (offset < 0) return null;
        int cycle = plan.cycleMonths();
        long cycleIndex = offset / cycle;
        LocalDate from = anchor.plusMonths(cycleIndex * cycle);
        LocalDate last = lastLeaseDate(lease);
        if (last != null && last.isBefore(from)) return null;
        LocalDate nominalEnd = anchor.plusMonths((cycleIndex + 1) * cycle).minusDays(1);
        LocalDate through = (last != null && nominalEnd.isAfter(last)) ? last : nominalEnd;
        BigDecimal price = currency(lease.monthlyRent());
        BigDecimal total = proratedCycleAmount(anchor, cycleIndex * cycle, cycle, through, price);
        return new Rent(from, through, total);
    }

    /*
     * Thao tác chính đi qua «monthlyPrice.signum», «anchor.plusMonths», «segStart.isAfter», «through.isBefore», «total.add».
     * Đầu vào gồm «anchor» (LocalDate), «startSlotOffset» (long), «cycleMonths» (int), «through» (LocalDate), «monthlyPrice» (BigDecimal).
     * Trả về «BigDecimal» với các giá trị trực tiếp như «BigDecimal.ZERO», «total».
     * Điểm dừng trong thân hàm gồm «(monthlyPrice == null || monthlyPrice.signum() <= 0) → trả về sớm», «(segStart.isAfter(through)) → thoát khối».
     * Điểm gọi trong mã gồm «RoomBillingService.resolveContractServiceObligations», «RoomBillingService.cycleWindow».
     */
    private BigDecimal proratedCycleAmount(LocalDate anchor, long startSlotOffset, int cycleMonths,
                                           LocalDate through, BigDecimal monthlyPrice) {
        if (monthlyPrice == null || monthlyPrice.signum() <= 0) return BigDecimal.ZERO;
        BigDecimal total = BigDecimal.ZERO;
        for (int i = 0; i < cycleMonths; i++) {
            LocalDate segStart = anchor.plusMonths(startSlotOffset + i);
            if (segStart.isAfter(through)) break;
            LocalDate segNominalEnd = anchor.plusMonths(startSlotOffset + i + 1).minusDays(1);
            if (!through.isBefore(segNominalEnd)) {
                total = total.add(monthlyPrice);
            } else {
                long totalDays = ChronoUnit.DAYS.between(segStart, segNominalEnd) + 1;
                long actualDays = ChronoUnit.DAYS.between(segStart, through) + 1;
                if (totalDays > 0 && actualDays > 0) {
                    total = total.add(monthlyPrice.multiply(BigDecimal.valueOf(actualDays))
                            .divide(BigDecimal.valueOf(totalDays), 0, RoundingMode.HALF_UP));
                }
            }
        }
        return total;
    }

    /*
     * Thao tác chính đi qua «period.lease», «effectiveAnchor», «lease.startDate», «ChronoUnit.MONTHS.between», «YearMonth.from».
     * Đầu vào gồm «period» (RoomUtilityService.BillingPeriod), «tenancy» (RoomTenancy), «plan» (Schedule), «month» · kỳ tháng (YearMonth).
     * Trả về «Rent» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(plan == null) → trả về sớm», «(offset < 0 || offset % plan.cycleMonths() != 0) → trả về sớm».
     * Điểm gọi trong mã gồm «RoomBillingService.draft», «RoomBillingService.issue», «RoomBillingService.bulkCreate».
     */
    private Rent rent(RoomUtilityService.BillingPeriod period, RoomTenancy tenancy, Schedule plan, YearMonth month) {
        if (plan == null) return null;
        var lease = period.lease();
        LocalDate anchor = effectiveAnchor(lease.startDate(), tenancy, month);
        long offset = ChronoUnit.MONTHS.between(YearMonth.from(anchor), month);
        if (offset < 0 || offset % plan.cycleMonths() != 0) return null;
        return cycleWindow(lease, tenancy, plan, month);
    }

    /*
     * Thao tác chính đi qua «plan.dueDay», «due», «month.plusMonths», «plan.firstDueDate», «YearMonth.from».
     * Đầu vào gồm «month» · kỳ tháng (YearMonth), «plan» (Schedule), «anchor» (LocalDate), «rentDue» (boolean).
     * Trả về «LocalDate».
     * Điểm dừng trong thân hàm gồm «(!rentDue || plan == null) → trả về sớm», «(offset == 0) → trả về sớm».
     * Điểm gọi trong mã gồm «RoomBillingService.bulkCreate», «RoomBillingService.ledger».
     */
    private LocalDate defaultDue(YearMonth month, Schedule plan, LocalDate anchor, boolean rentDue) {
        int dueDay = plan == null ? 5 : Math.max(1, Math.min(31, plan.dueDay()));
        if (!rentDue || plan == null) return due(month.plusMonths(1), dueDay);
        LocalDate first = plan.firstDueDate() != null ? plan.firstDueDate() : due(YearMonth.from(anchor), dueDay);
        var offset = ChronoUnit.MONTHS.between(YearMonth.from(anchor), month);
        if (offset == 0) {
            return first.isBefore(anchor) ? due(month, dueDay) : first;
        }
        LocalDate base = first.isBefore(anchor) ? anchor : first;
        return due(YearMonth.from(base).plusMonths(offset), dueDay);
    }

    /*
     * Thao tác chính đi qua «month.atDay», «month.lengthOfMonth».
     * Đầu vào gồm «month» · kỳ tháng (YearMonth), «day» (int).
     * Trả về «LocalDate».
     * Điểm gọi trong mã gồm «RoomBillingService.schedule», «RoomBillingService.contractSchedule», «RoomBillingService.defaultDue».
     */
    private LocalDate due(YearMonth month, int day) {
        return month.atDay(Math.min(day, month.lengthOfMonth()));
    }

    /*
     * Thao tác chính đi qua «properties.findById», «bill.getPropertyId», «proofs.countByBillIdAndStatus», «bill.getId», «billItems.findByBillIdOrderByIdAsc».
     * Đầu vào gồm «bill» (RoomBill), «today» (LocalDate).
     * Trả về «Bill».
     * Điểm gọi trong mã gồm «RoomBillingService.draft», «RoomBillingService.issue», «RoomBillingService.cancelBill».
     * H08735 · properties, room_bill_payment_proofs, room_bill_items.
     */
    private Bill view(RoomBill bill, LocalDate today) {
        String propName = properties.findById(bill.getPropertyId()).map(Property::getName).orElse("Nhà trọ");
        int pendingCount = (int) proofs.countByBillIdAndStatus(bill.getId(), RoomBillPaymentProof.Status.PENDING);
        var storedItems = billItems.findByBillIdOrderByIdAsc(bill.getId());
        return view(bill, today, propName, pendingCount, storedItems, notificationService.contractTenantEmail(bill));
    }

    /*
     * Thao tác chính đi qua «outstanding», «bill.isCancelled», «bill.getIssuedAt», «open.signum», «bill.getPaidAmount».
     * Đầu vào gồm «bill» (RoomBill), «today» (LocalDate), «propertyName» (String), «pendingProofCount» (int), «storedItems» (List<RoomBillItem>), «contractTenantEmail» (String).
     * Trả về «Bill».
     * Điểm gọi trong mã gồm «RoomBillingService.draft», «RoomBillingService.issue», «RoomBillingService.cancelBill».
     */
    private Bill view(RoomBill bill, LocalDate today, String propertyName, int pendingProofCount,
                      List<RoomBillItem> storedItems, String contractTenantEmail) {
        var open = outstanding(bill).max(BigDecimal.ZERO);
        var status = bill.isCancelled() ? "CANCELLED"
                : bill.getIssuedAt() == null ? "DRAFT"
                : open.signum() == 0 ? "PAID"
                : bill.getPaidAmount().signum() == 0 ? "UNPAID" : "PARTIAL";
        UtilitySnapshot snap = parseSnapshot(bill);
        var chargeList = Arrays.asList(json.readValue(bill.getChargesJson(), RoomBillingRequest.Charge[].class));
        var itemViews = toBillItemViews(bill, storedItems, chargeList, snap);
        return new Bill(bill.getId(), bill.getRevision(), bill.getPropertyId(), propertyName, bill.getRoomId(),
                "t-" + bill.getTenancyId(), bill.getContractId(), bill.getPaymentCode(), bill.getRoomNumber(), bill.getTenantName(),
                YearMonth.from(bill.getBillingMonth()).toString(), bill.getKind(), bill.effectiveInvoiceType(),
                bill.getDueDate(), bill.getIssuedAt(), status,
                !bill.isCancelled() && bill.getIssuedAt() != null && open.signum() > 0 && bill.getDueDate().isBefore(today),
                bill.getRentFrom(), bill.getRentThrough(), amount(bill.getRentAmount()),
                bill.effectiveIncludesElectricity() || bill.effectiveIncludesWater(),
                bill.effectiveIncludesElectricity(), bill.effectiveIncludesWater(),
                amount(bill.getElectricityAmount()), amount(bill.getWaterAmount()), snap,
                chargeList, itemViews,
                amount(bill.getTotalAmount()), amount(bill.getPaidAmount()), amount(open),
                amount(bill.effectiveOverpaidAmount()), bill.effectiveDispatchStatus(), bill.getLastSentAt(), bill.getViewedAt(),
                bill.effectiveSendCount(), pendingProofCount,
                bill.effectiveEmailStatus(), bill.getEmailRecipient(), bill.getEmailSentAt(),
                bill.effectiveEmailSendCount(), bill.getEmailLastError(), bill.getCancelledAt(), contractTenantEmail);
    }

    /*
     * Thao tác chính đi qua «storedItems.isEmpty», «storedItems.stream», «i.getId», «i.getItemType», «i.getLabel».
     * Đầu vào gồm «bill» (RoomBill), «storedItems» (List<RoomBillItem>), «chargeList» (List<RoomBillingRequest.Charge>), «snap» (UtilitySnapshot).
     * Trả về «List<BillItemView>» với các giá trị trực tiếp như «list».
     * Điểm dừng trong thân hàm gồm «(storedItems != null && !storedItems.isEmpty()) → trả về sớm».
     * Điểm gọi trong mã gồm «RoomBillingService.view».
     */
    private List<BillItemView> toBillItemViews(RoomBill bill, List<RoomBillItem> storedItems,
                                               List<RoomBillingRequest.Charge> chargeList,
                                               UtilitySnapshot snap) {
        if (storedItems != null && !storedItems.isEmpty()) {
            return storedItems.stream()
                    .map(i -> new BillItemView(
                            i.getId(), i.getItemType().name(), i.getLabel(), i.getBillingMethod(),
                            i.getCycleMonths(), i.getPeriodFrom(), i.getPeriodThrough(),
                            i.getQuantity(), i.getUnitPrice(), amount(i.getAmount()),
                            i.getSourceType(), i.getSourceKey()))
                    .toList();
        }
        // Synthesize read-only views for historical bills created before room_bill_items existed
        var list = new ArrayList<BillItemView>();
        if (bill.getRentAmount() != null && bill.getRentAmount().signum() > 0) {
            list.add(new BillItemView(null, ItemType.RENT.name(), "Tiền phòng", "CYCLE", null,
                    bill.getRentFrom(), bill.getRentThrough(), BigDecimal.ONE, bill.getRentAmount(),
                    amount(bill.getRentAmount()), "CONTRACT_RENT", null));
        }
        for (var c : chargeList) {
            list.add(new BillItemView(null, ItemType.CONTRACT_SERVICE.name(), c.label(), "FIXED", 1,
                    null, null, BigDecimal.ONE, c.amount(), amount(c.amount()), "CONTRACT_SERVICE", null));
        }
        if (bill.effectiveIncludesElectricity()) {
            list.add(new BillItemView(null, ItemType.ELECTRICITY.name(), "Tiền điện", "METER", 1,
                    null, snap != null ? snap.electricityReadOn() : null,
                    snap != null ? snap.electricityConsumption() : null,
                    snap != null ? snap.electricityRate() : null,
                    amount(bill.getElectricityAmount()), "ELECTRICITY_READING", null));
        }
        if (bill.effectiveIncludesWater()) {
            list.add(new BillItemView(null, ItemType.WATER.name(), "Tiền nước",
                    snap != null ? snap.waterMode() : null, 1,
                    null, snap != null ? snap.waterReadOn() : null,
                    snap != null ? snap.waterConsumption() : null,
                    snap != null ? snap.waterRate() : null,
                    amount(bill.getWaterAmount()), "WATER_READING", null));
        }
        return list;
    }

    /*
     * Thao tác chính đi qua «UtilityModuleService.resolveElectricityTerms», «electricityTerms.unitPrice», «period.room».
     * Đầu vào gồm «period» (RoomUtilityService.BillingPeriod), «terms» (RentalContractRequest), «propCfg» (org.hlrcs.entity.PropertyUtilityConfig).
     * Trả về «BigDecimal».
     * Điểm dừng trong thân hàm gồm «(electricityTerms != null) → trả về sớm».
     * Điểm gọi trong mã gồm «RoomBillingService.bulkCreate», «RoomBillingService.ledger».
     */
    private BigDecimal effectiveElectricityRate(RoomUtilityService.BillingPeriod period, RentalContractRequest terms,
                                                org.hlrcs.entity.PropertyUtilityConfig propCfg) {
        var electricityTerms = UtilityModuleService.resolveElectricityTerms(terms, propCfg);
        if (electricityTerms != null) return electricityTerms.unitPrice();
        return period.room().getRoomType() != null ? period.room().getRoomType().getElectricityPrice() : null;
    }

    /*
     * Thao tác chính đi qua «terms.waterPrice», «propCfg.getWaterUnitPrice», «period.room».
     * Đầu vào gồm «period» (RoomUtilityService.BillingPeriod), «terms» (RentalContractRequest), «propCfg» (org.hlrcs.entity.PropertyUtilityConfig).
     * Trả về «BigDecimal».
     * Điểm dừng trong thân hàm gồm «(terms != null && terms.waterPrice() != null) → trả về sớm», «(propCfg != null && propCfg.getWaterUnitPrice() != null) → trả về sớm».
     * Điểm gọi trong mã gồm «RoomBillingService.bulkCreate», «RoomBillingService.ledger».
     */
    private BigDecimal effectiveWaterRate(RoomUtilityService.BillingPeriod period, RentalContractRequest terms,
                                          org.hlrcs.entity.PropertyUtilityConfig propCfg) {
        if (terms != null && terms.waterPrice() != null) return terms.waterPrice();
        if (propCfg != null && propCfg.getWaterUnitPrice() != null) return propCfg.getWaterUnitPrice();
        return period.room().getRoomType() != null ? period.room().getRoomType().getWaterPrice() : null;
    }

    /*
     * Thao tác chính đi qua «rate.signum».
     * Đầu vào gồm «rate» (BigDecimal), «finalized» (boolean), «billed» (boolean).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «RoomBillingService.bulkCreate», «RoomBillingService.ledger».
     */
    private boolean isUtilityNotApplicable(BigDecimal rate, boolean finalized, boolean billed) {
        return !finalized && !billed && rate != null && rate.signum() == 0;
    }

    /*
     * Thao tác chính đi qua «UtilityModuleService.resolveWaterTerms», «reading.effectiveWaterStatus», «reading.getWaterMode», «waterTerms.method».
     * Đầu vào gồm «reading» (RoomUtilityReading), «terms» (RentalContractRequest), «propCfg» (org.hlrcs.entity.PropertyUtilityConfig), «notApplicable» (boolean).
     * Trả về «String».
     * Điểm dừng trong thân hàm gồm «(notApplicable) → trả về sớm», «(mode == null) → trả về sớm».
     * Điểm gọi trong mã gồm «RoomBillingService.ledger».
     */
    private String resolveWaterModeLabel(RoomUtilityReading reading, RentalContractRequest terms,
                                         org.hlrcs.entity.PropertyUtilityConfig propCfg, boolean notApplicable) {
        if (notApplicable) return "Không áp dụng";
        var waterTerms = UtilityModuleService.resolveWaterTerms(terms, propCfg);
        RoomUtilityReading.WaterMode mode = reading != null && reading.effectiveWaterStatus() == ReadingStatus.FINALIZED
                ? reading.getWaterMode()
                : waterTerms == null ? null : waterTerms.method().toLegacyMode();
        if (mode == null) return "Thiếu điều khoản nước";
        return switch (mode) {
            case METER -> "Theo đồng hồ (m³)";
            case PER_PERSON -> "Theo đầu người";
            case FIXED -> "Cố định theo phòng";
        };
    }

    /*
     * Thao tác chính đi qua «bill.getUtilitySnapshotJson», «json.readValue», «bill.getUtilityReadingId», «bill.getElectricityReadingId», «bill.getWaterReadingId».
     * Đầu vào gồm «bill» (RoomBill).
     * Trả về «UtilitySnapshot» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(readingId == null) → trả về sớm».
     * Điểm gọi trong mã gồm «RoomBillingService.view».
     * H08742 · room_utility_readings.
     */
    private UtilitySnapshot parseSnapshot(RoomBill bill) {
        if (bill.getUtilitySnapshotJson() != null && !bill.getUtilitySnapshotJson().isBlank()) {
            try {
                return json.readValue(bill.getUtilitySnapshotJson(), UtilitySnapshot.class);
            } catch (Exception ignored) {
                // fallback below
            }
        }
        Long readingId = bill.getUtilityReadingId() != null ? bill.getUtilityReadingId()
                : (bill.getElectricityReadingId() != null ? bill.getElectricityReadingId() : bill.getWaterReadingId());
        if (readingId == null) return null;
        return utilityReadings.findById(readingId)
                .map(r -> snapshotFromReading(r, bill.effectiveIncludesElectricity(), bill.effectiveIncludesWater()))
                .orElse(null);
    }

    /*
     * Thao tác chính đi qua «payments.findByBillIdOrderByPaidOnDescIdDesc», «bill.getId», «notificationService.logsForBill», «proofs.findByBillIdOrderByCreatedAtDescIdDesc», «notificationService.recipientInfoForBill».
     * Đầu vào gồm «bill» (RoomBill).
     * Trả về «Detail».
     * Điểm gọi trong mã gồm «RoomBillingController.detail», «RoomBillingService.detail», «RoomBillingService.approveProofInternal».
     * H08743 · room_bill_payment_proofs.
     */
    private Detail detail(RoomBill bill) {
        var history = payments.findByBillIdOrderByPaidOnDescIdDesc(bill.getId()).stream()
                .map(Payment::from).toList();
        var logList = notificationService.logsForBill(bill.getId());
        var proofList = proofs.findByBillIdOrderByCreatedAtDescIdDesc(bill.getId()).stream()
                .map(TenantBillingService.PaymentProofView::from)
                .toList();
        var recipient = notificationService.recipientInfoForBill(bill);
        var paymentQr = bill.getIssuedAt() != null ? billingConfigService.buildPaymentQrForBill(bill) : null;
        return new Detail(view(bill, RoomTenancyService.today()), history, logList, proofList, recipient, paymentQr);
    }

    /*
     * Thao tác chính đi qua «period.lease».
     * Đầu vào gồm «period» (RoomUtilityService.BillingPeriod).
     * Trả về «String».
     * Điểm gọi trong mã gồm «RoomBillingService.draft», «RoomBillingService.bulkCreate», «RoomBillingService.ledger».
     */
    private String tenantName(RoomUtilityService.BillingPeriod period) {
        return period.lease().occupants().stream().filter(RoomTenancyService.Occupant::primaryTenant)
                .map(RoomTenancyService.Occupant::name).findFirst().orElse("Người thuê");
    }

    /*
     * Thao tác chính đi qua «bills.findByIdAndOwnerId».
     * Đầu vào gồm «id» · định danh (Long), «owner» (Integer).
     * Trả về «RoomBill».
     * Điểm gọi trong mã gồm «RoomBillingService.detail», «RoomBillingService.issue», «RoomBillingService.cancelBill».
     */
    private RoomBill owned(Long id, Integer owner) {
        return bills.findByIdAndOwnerId(id, owner).orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phiếu thu của bạn."));
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «users.findForRegistrationUpdate».
     * Trả về «Integer» với các giá trị trực tiếp như «owner».
     * Điểm gọi trong mã gồm «RoomBillingService.setSchedule», «RoomBillingService.draft», «RoomBillingService.issue».
     * H08746 · users.
     */
    private Integer lockOwner() {
        var owner = auth.getCurrentUser().getUserId();
        users.findForRegistrationUpdate(owner).orElseThrow();
        return owner;
    }

    /*
     * Thao tác chính đi qua «YearMonth.parse», «parsed.getYear».
     * Đầu vào gồm «value» (String).
     * Trả về «YearMonth» với các giá trị trực tiếp như «parsed».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(parsed.getYear() >= 1900 && parsed.getYear() <= 9998) → trả về sớm».
     * Điểm gọi trong mã gồm «RoomBillingService.list», «RoomBillingService.setSchedule», «RoomBillingService.draft».
     */
    private YearMonth month(String value) {
        try {
            var parsed = YearMonth.parse(value);
            if (parsed.getYear() >= 1900 && parsed.getYear() <= 9998) return parsed;
        } catch (DateTimeParseException ignored) {
            // Fall through to unified bad request message.
        }
        throw new BadRequestException("Chọn tháng quản lý hợp lệ (định dạng YYYY-MM).");
    }

    /*
     * Thao tác chính đi qua «date.getYear».
     * Đầu vào gồm «date» · ngày (LocalDate).
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(date.getYear() < 1900 || date.getYear() > 9998) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RoomBillingService.setSchedule», «RoomBillingService.draft», «RoomBillingService.recordPaymentInternal».
     */
    private void validDate(LocalDate date) {
        if (date.getYear() < 1900 || date.getYear() > 9998) throw new BadRequestException("Ngày đã nhập nằm ngoài khoảng hỗ trợ.");
    }

    /*
     * Xử lý «conflict» trong phạm vi phòng · hóa đơn và công nợ · dịch vụ.
     * Đầu vào gồm «message» (String).
     * Trả về «AppException».
     * Điểm gọi trong mã gồm «RoomBillingService.draft», «RoomBillingService.issue», «RoomBillingService.cancelBill».
     */
    private AppException conflict(String message) { return new AppException(message, HttpStatus.CONFLICT); }
    /*
     * Thao tác chính đi qua «bill.getTotalAmount», «bill.getPaidAmount».
     * Đầu vào gồm «bill» (RoomBill).
     * Trả về «BigDecimal».
     * Điểm gọi trong mã gồm «RoomBillingService.bulkCreate», «RoomBillingService.approveProofInternal», «RoomBillingService.recordPaymentInternal».
     * Phần còn thu là tổng phiếu trừ số đã ghi nhận, chưa trừ riêng tiền chuyển vượt mức.
     */
    private BigDecimal outstanding(RoomBill bill) { return bill.getTotalAmount().subtract(bill.getPaidAmount()); }
    /*
     * Thao tác chính đi qua «value.setScale».
     * Đầu vào gồm «value» (BigDecimal).
     * Trả về «BigDecimal».
     * Điểm gọi trong mã gồm «RoomBillingService.syncBillItems», «RoomBillingService.resolveContractServiceObligations», «RoomBillingService.cycleWindow».
     */
    private BigDecimal currency(BigDecimal value) { return value == null ? BigDecimal.ZERO : value.setScale(0, RoundingMode.HALF_UP); }
    /*
     * Thao tác chính đi qua «value.toPlainString».
     * Đầu vào gồm «value» (BigDecimal).
     * Trả về «String».
     * Điểm gọi trong mã gồm «RoomBillingService.toSubmissionItem», «RoomBillingService.ledger», «RoomBillingService.computeDashboardStats».
     */
    private String amount(BigDecimal value) { return value.toPlainString(); }
}
