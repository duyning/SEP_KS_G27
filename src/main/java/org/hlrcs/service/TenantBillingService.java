/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho người thuê · hóa đơn và công nợ · dịch vụ.
 * Phụ thuộc nội bộ gồm «RoomBillingRequest.java», «Service.java», «AppException.java», «BadRequestException.java», «ResourceNotFoundException.java», «RoomBillItemRepository.java», «RoomBillPaymentProofRepository.java».
 * Được tham chiếu từ «InvoicePaymentController.java», «TenantBillingController.java», «InvoicePaymentService.java», «TenantBillingRedesignE2ETests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «TenantBillingService», «HostContact», «PaymentDisplayInfo», «PaymentProofView», «from», «TenantBillSummary», «TenantBalanceSummary».
 * TenantBillingService.java · F01866 · docs/modules/M02.md. Bảng liên quan gồm properties, room_bill_payment_proofs, users, room_bills.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.RoomBillingRequest;
import org.hlrcs.entity.*;
import org.hlrcs.exception.AppException;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.exception.ResourceNotFoundException;
import org.hlrcs.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

/* Cung cấp «TenantBillingService» trong phạm vi người thuê · hóa đơn và công nợ · dịch vụ. */
@Service
@RequiredArgsConstructor
public class TenantBillingService {
    private static final Pattern PROOF_IMAGE_PATTERN = Pattern.compile("^data:(image/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$");
    private static final long MAX_PROOF_IMAGE_BYTES = 5_242_880L;

    private final AuthService auth;
    private final PropertyRepository properties;
    private final UserRepository users;
    private final RoomTenancyRepository tenancies;
    private final RoomBillRepository bills;
    private final RoomBillItemRepository billItems;
    private final RoomBillPaymentRepository payments;
    private final RoomBillPaymentProofRepository proofs;
    private final RoomUtilityReadingRepository readings;
    private final BillingNotificationService notificationService;
    private final PropertyBillingConfigService billingConfigService;
    private final InvoicePaymentSettingsService invoicePaymentSettings;
    private final ObjectMapper json;

    @Transactional(readOnly = true)
    public boolean hasActiveTenantContract() {
        var user = auth.getCurrentUser();
        return tenancies.hasActiveTenantContract(user.getUserId(),
                BillingNotificationService.phoneVariants(user.getPhoneNumber()), RoomTenancyService.today());
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý chủ trọ. */
    public record HostContact(String name, String phone, String email, String contactInfo) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý thanh toán. */
    public record PaymentDisplayInfo(boolean showQr, boolean showBankInformation, boolean showTransferContent,
                                     String paymentInstruction, String paymentNote, String allowedPaymentMethods,
                                     String warningMessage) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý thanh toán. */
    public record PaymentProofView(Long id, String amount, LocalDate paidOn, Instant reportedPaymentAt,
                                   String note, String proofImageData,
                                   String status, String submissionStatus,
                                   String confirmedAmount, Long paymentTransactionId,
                                   String reviewNote, Instant reviewedAt, Instant createdAt) {
        /*
         * Khởi tạo «PaymentProofView» và nhận cấu hình hoặc phụ thuộc qua tham số.
         * Đầu vào gồm «id» · định danh (Long), «amount» · số tiền (String), «paidOn» (LocalDate), «note» (String), «proofImageData» (String), «status» · trạng thái (String), «reviewNote» (String), «reviewedAt» (Instant), «createdAt» · thời điểm tạo (Instant).
         * Thao tác chính đi qua «this».
         */
        public PaymentProofView(Long id, String amount, LocalDate paidOn, String note, String proofImageData,
                                String status, String reviewNote, Instant reviewedAt, Instant createdAt) {
            this(id, amount, paidOn, null, note, proofImageData, status,
                    "APPROVED".equals(status) ? "CONFIRMED" : status,
                    null, null, reviewNote, reviewedAt, createdAt);
        }

        /*
         * Thao tác chính đi qua «p.getId», «p.getAmount», «p.getPaidOn», «p.getReportedPaymentAt», «p.getNote».
         * Đầu vào gồm «p» (RoomBillPaymentProof).
         * Trả về «PaymentProofView».
         */
        public static PaymentProofView from(RoomBillPaymentProof p) {
            return new PaymentProofView(
                    p.getId(),
                    p.getAmount().toPlainString(),
                    p.getPaidOn(),
                    p.getReportedPaymentAt(),
                    p.getNote(),
                    p.getProofImageData(),
                    p.getStatus().name(),
                    p.submissionStatusLabel(),
                    p.getConfirmedAmount() != null ? p.getConfirmedAmount().toPlainString() : null,
                    p.getPaymentTransactionId(),
                    p.getReviewNote(),
                    p.getReviewedAt(),
                    p.getCreatedAt()
            );
        }
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý người thuê · hóa đơn. */
    public record TenantBillSummary(Long id, String billCode, Integer propertyId, String propertyName,
                                    Integer roomId, String roomNumber, String month, String kind,
                                    RoomBill.InvoiceType invoiceType,
                                    LocalDate dueDate, Instant issuedAt, String status, boolean overdue,
                                    String totalAmount, String paidAmount, String outstanding,
                                    Instant viewedAt, int pendingProofCount,
                                    LocalDate rentFrom, LocalDate rentThrough,
                                    Integer billingCycleMonths, LocalDate paidThroughDate,
                                    LocalDate nextBillingDate, boolean prepaid) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý người thuê. */
    public record TenantBalanceSummary(
            String totalOutstanding,
            String rentServiceOutstanding,
            String utilitiesOutstanding,
            int unpaidBillCount,
            int overdueBillCount,
            int paidBillCount,
            int pendingConfirmationCount,
            int totalBillCount
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý người thuê · thanh toán. */
    public record TenantPaymentTransactionView(
            Long id,
            Long billId,
            String billCode,
            String propertyName,
            String roomNumber,
            String month,
            RoomBill.InvoiceType invoiceType,
            String amount,
            LocalDate paidOn,
            String method,
            String note,
            String confirmedByName,
            String status,
            Instant recordedAt
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý người thuê · thanh toán. */
    public record TenantPaymentSubmissionHistoryItem(
            Long id,
            Long billId,
            String billCode,
            String propertyName,
            String roomNumber,
            String month,
            RoomBill.InvoiceType invoiceType,
            String reportedAmount,
            String confirmedAmount,
            LocalDate paidOn,
            Instant reportedPaymentAt,
            String note,
            String status,
            String reviewNote,
            Instant reviewedAt,
            Instant createdAt,
            boolean hasProofImage
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý người thuê · thanh toán. */
    public record TenantPaymentHistoryView(
            List<TenantPaymentTransactionView> confirmedPayments,
            List<TenantPaymentSubmissionHistoryItem> paymentSubmissions
    ) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý người thuê · hóa đơn. */
    public record TenantBillDetail(TenantBillSummary summary,
                                   LocalDate rentFrom, LocalDate rentThrough, String rentAmount,
                                   boolean includesElectricity, boolean includesWater,
                                   String electricityAmount, String waterAmount,
                                   RoomBillingService.UtilitySnapshot utilitySnapshot,
                                   List<RoomBillingRequest.Charge> charges,
                                   List<RoomBillingService.BillItemView> items,
                                   List<RoomBillingService.Payment> payments,
                                   List<PaymentProofView> paymentProofs,
                                   HostContact hostContact,
                                   PropertyBillingConfigService.PaymentQrView paymentQr,
                                   PaymentDisplayInfo paymentDisplay) {}

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «findAccessibleBills», «myBills.isEmpty», «properties.findAllById», «myBills.stream».
     * Trả về «List<TenantBillSummary>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(myBills.isEmpty()) → trả về sớm».
     * Điểm gọi trong mã gồm «TenantBillingController.list», «TenantBillingRedesignE2ETests.tenantSummaryBalancesSeparatedTypesAndExcludesCancelledAndOtherTenants».
     * H09079 · properties, room_bill_payment_proofs.
     */
    @Transactional(readOnly = true)
    public List<TenantBillSummary> listMyBills() {
        User current = auth.getCurrentUser();
        var myBills = findAccessibleBills(current);
        if (myBills.isEmpty()) return List.of();
        var propMap = properties.findAllById(myBills.stream().map(RoomBill::getPropertyId).distinct().toList())
                .stream().collect(Collectors.toMap(Property::getPropertyId, p -> p));
        var pendingProofMap = proofs.findByBillIdInAndStatus(
                        myBills.stream().map(RoomBill::getId).toList(), RoomBillPaymentProof.Status.PENDING)
                .stream().collect(Collectors.groupingBy(RoomBillPaymentProof::getBillId, Collectors.counting()));
        LocalDate today = RoomTenancyService.today();
        return myBills.stream()
                .map(b -> toSummary(b, propMap.get(b.getPropertyId()), today, pendingProofMap.getOrDefault(b.getId(), 0L).intValue()))
                .toList();
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «findAccessibleBills», «myBills.isEmpty», «RoomTenancyService.today», «b.isCancelled».
     * Trả về «TenantBalanceSummary».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(myBills.isEmpty()) → trả về sớm», «(b.isCancelled() || b.getIssuedAt() == null) → bỏ qua lượt này».
     * Điểm gọi trong mã gồm «TenantBillingController.summary», «TenantBillingRedesignE2ETests.tenantSummaryBalancesSeparatedTypesAndExcludesCancelledAndOtherTenants», «TenantBillingRedesignE2ETests.partialPaymentUpdatesDynamicQrDuplicatePendingBlockedAndFullPaymentMarksMultiMonthPrepaid».
     * H09080 · room_bill_payment_proofs.
     */
    @Transactional(readOnly = true)
    public TenantBalanceSummary getMyBalanceSummary() {
        User current = auth.getCurrentUser();
        var myBills = findAccessibleBills(current);
        if (myBills.isEmpty()) {
            return new TenantBalanceSummary("0", "0", "0", 0, 0, 0, 0, 0);
        }
        LocalDate today = RoomTenancyService.today();
        BigDecimal totalOutstanding = BigDecimal.ZERO;
        BigDecimal rentServiceOutstanding = BigDecimal.ZERO;
        BigDecimal utilitiesOutstanding = BigDecimal.ZERO;
        int unpaidCount = 0;
        int overdueCount = 0;
        int paidCount = 0;

        List<Long> activeBillIds = new ArrayList<>();
        for (RoomBill b : myBills) {
            if (b.isCancelled() || b.getIssuedAt() == null) continue;
            activeBillIds.add(b.getId());
            BigDecimal open = b.getTotalAmount().subtract(b.getPaidAmount()).max(BigDecimal.ZERO);
            if (open.signum() == 0) {
                paidCount++;
            } else {
                unpaidCount++;
                totalOutstanding = totalOutstanding.add(open);
                if (b.effectiveInvoiceType() == RoomBill.InvoiceType.UTILITIES) {
                    utilitiesOutstanding = utilitiesOutstanding.add(open);
                } else {
                    rentServiceOutstanding = rentServiceOutstanding.add(open);
                }
                if (b.getDueDate() != null && b.getDueDate().isBefore(today)) {
                    overdueCount++;
                }
            }
        }
        int pendingSubmissions = activeBillIds.isEmpty() ? 0
                : proofs.findByBillIdInAndStatus(activeBillIds, RoomBillPaymentProof.Status.PENDING).size();

        return new TenantBalanceSummary(
                totalOutstanding.toPlainString(),
                rentServiceOutstanding.toPlainString(),
                utilitiesOutstanding.toPlainString(),
                unpaidCount,
                overdueCount,
                paidCount,
                pendingSubmissions,
                myBills.size()
        );
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «findAccessibleBills», «myBills.isEmpty», «myBills.stream», «Collectors.toMap».
     * Trả về «TenantPaymentHistoryView».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(myBills.isEmpty()) → trả về sớm».
     * Điểm gọi trong mã gồm «TenantBillingController.paymentHistory», «TenantBillingRedesignE2ETests.partialPaymentUpdatesDynamicQrDuplicatePendingBlockedAndFullPaymentMarksMultiMonthPrepaid».
     * H09081 · properties, users, room_bill_payment_proofs.
     */
    @Transactional(readOnly = true)
    public TenantPaymentHistoryView getMyPaymentHistory() {
        User current = auth.getCurrentUser();
        var myBills = findAccessibleBills(current);
        if (myBills.isEmpty()) {
            return new TenantPaymentHistoryView(List.of(), List.of());
        }
        var billMap = myBills.stream().collect(Collectors.toMap(RoomBill::getId, b -> b));
        var propMap = properties.findAllById(myBills.stream().map(RoomBill::getPropertyId).distinct().toList())
                .stream().collect(Collectors.toMap(Property::getPropertyId, p -> p));
        var ownerMap = users.findAllById(myBills.stream().map(RoomBill::getOwnerId).distinct().toList())
                .stream().collect(Collectors.toMap(User::getUserId, u -> u));
        var billIds = new ArrayList<>(billMap.keySet());

        var confirmedList = payments.findByBillIdInOrderByPaidOnDescIdDesc(billIds).stream()
                .map(p -> {
                    RoomBill b = billMap.get(p.getBillId());
                    Property prop = b != null ? propMap.get(b.getPropertyId()) : null;
                    User owner = b != null ? ownerMap.get(b.getOwnerId()) : null;
                    return new TenantPaymentTransactionView(
                            p.getId(),
                            p.getBillId(),
                            BillingNotificationService.billCode(p.getBillId()),
                            prop != null ? prop.getName() : "Nhà trọ",
                            b != null ? b.getRoomNumber() : "—",
                            b != null ? YearMonth.from(b.getBillingMonth()).toString() : "",
                            b != null ? b.effectiveInvoiceType() : RoomBill.InvoiceType.RENT_AND_SERVICE,
                            p.getAmount().toPlainString(),
                            p.getPaidOn(),
                            p.getMethod().name(),
                            p.getNote(),
                            owner != null ? owner.getFullName() : "Chủ trọ",
                            "CONFIRMED",
                            p.getRecordedAt()
                    );
                })
                .toList();

        var submissionList = proofs.findByBillIdInOrderByCreatedAtDescIdDesc(billIds).stream()
                .map(pr -> {
                    RoomBill b = billMap.get(pr.getBillId());
                    Property prop = b != null ? propMap.get(b.getPropertyId()) : null;
                    return new TenantPaymentSubmissionHistoryItem(
                            pr.getId(),
                            pr.getBillId(),
                            BillingNotificationService.billCode(pr.getBillId()),
                            prop != null ? prop.getName() : "Nhà trọ",
                            b != null ? b.getRoomNumber() : "—",
                            b != null ? YearMonth.from(b.getBillingMonth()).toString() : "",
                            b != null ? b.effectiveInvoiceType() : RoomBill.InvoiceType.RENT_AND_SERVICE,
                            pr.getAmount().toPlainString(),
                            pr.getConfirmedAmount() != null ? pr.getConfirmedAmount().toPlainString() : null,
                            pr.getPaidOn(),
                            pr.getReportedPaymentAt(),
                            pr.getNote(),
                            pr.submissionStatusLabel(),
                            pr.getReviewNote(),
                            pr.getReviewedAt(),
                            pr.getCreatedAt(),
                            pr.getProofImageData() != null && !pr.getProofImageData().isBlank()
                    );
                })
                .toList();

        return new TenantPaymentHistoryView(confirmedList, submissionList);
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «requireAccessibleBill», «bill.getViewedAt», «bill.setViewedAt», «Instant.now».
     * Đầu vào gồm «billId» (Long).
     * Trả về «TenantBillDetail».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «InvoicePaymentController.tenantInvoiceDetail», «TenantBillingController.detail», «TenantBillingRedesignE2ETests.tenantSummaryBalancesSeparatedTypesAndExcludesCancelledAndOtherTenants».
     * H09082 · room_bills.
     */
    @Transactional
    public TenantBillDetail getMyBillDetail(Long billId) {
        User current = auth.getCurrentUser();
        RoomBill bill = requireAccessibleBill(billId, current);
        if (bill.getViewedAt() == null) {
            bill.setViewedAt(Instant.now());
            bills.saveAndFlush(bill);
        }
        return buildDetail(bill);
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «requireAccessibleBill», «bill.isCancelled», «request.idempotencyKey», «proofs.findByBillIdAndIdempotencyKey».
     * Đầu vào gồm «billId» (Long), «request» · yêu cầu (RoomBillingRequest.ProofSubmit).
     * Trả về «TenantBillDetail».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «AppException», «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(bill.isCancelled()) → dừng bằng ngoại lệ», «(existing != null) → trả về sớm», «(outstanding.signum() <= 0) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «TenantBillingController.submitProof», «InvoicePaymentService.submitTenantPaymentConfirmation», «TenantBillingRedesignE2ETests.tenantSummaryBalancesSeparatedTypesAndExcludesCancelledAndOtherTenants».
     * H09083 · room_bill_payment_proofs.
     */
    @Transactional
    public TenantBillDetail submitPaymentProof(Long billId, RoomBillingRequest.ProofSubmit request) {
        User current = auth.getCurrentUser();
        RoomBill bill = requireAccessibleBill(billId, current);
        /* Ràng buộc về dấu hủy của bản ghi. Nếu nhánh này chạy, ngoại lệ ngăn bước proof.setBillId phía dưới. */
        if (bill.isCancelled()) {
            throw new AppException("Hóa đơn đã hủy — không thể gửi yêu cầu xác nhận thanh toán.", HttpStatus.CONFLICT);
        }

        String idempotencyKey = request.idempotencyKey() == null || request.idempotencyKey().isBlank()
                ? null : request.idempotencyKey().trim();
        if (idempotencyKey != null) {
            var existing = proofs.findByBillIdAndIdempotencyKey(bill.getId(), idempotencyKey).orElse(null);
            if (existing != null) {
                return buildDetail(bill);
            }
        }

        BigDecimal outstanding = bill.getTotalAmount().subtract(bill.getPaidAmount());
        if (outstanding.signum() <= 0) {
            throw new AppException("Hóa đơn này đã được thanh toán đủ.", HttpStatus.CONFLICT);
        }
        if (request.amount() == null || request.amount().signum() <= 0) {
            throw new BadRequestException("Số tiền thanh toán phải lớn hơn 0.");
        }
        if (request.paidOn().isAfter(RoomTenancyService.today())) {
            throw new BadRequestException("Ngày chuyển khoản không thể ở tương lai.");
        }
        if (request.reportedPaymentAt() != null && request.reportedPaymentAt().isAfter(Instant.now().plusSeconds(300))) {
            throw new BadRequestException("Thời điểm thanh toán không thể ở tương lai.");
        }
        if (request.amount().compareTo(outstanding) > 0) {
            throw new BadRequestException("Số tiền gửi xác nhận vượt quá số tiền còn phải thanh toán.");
        }
        // Prevent duplicate PENDING submissions for the same payment amount while waiting for landlord review
        var existingPending = proofs.findByBillIdOrderByCreatedAtDescIdDesc(bill.getId()).stream()
                .filter(p -> p.getStatus() == RoomBillPaymentProof.Status.PENDING)
                .toList();
        boolean sameAmountPending = existingPending.stream()
                .anyMatch(p -> p.getAmount().compareTo(request.amount()) == 0);
        if (sameAmountPending) {
            throw new AppException("Bạn đã gửi yêu cầu xác nhận cho khoản tiền này và đang chờ chủ trọ kiểm tra. Vui lòng không gửi trùng.", HttpStatus.CONFLICT);
        }
        String imageData = validateProofImageData(request.proofImageData());

        var proof = new RoomBillPaymentProof();
        proof.setBillId(bill.getId());
        proof.setTenantUserId(current.getUserId());
        proof.setAmount(request.amount());
        proof.setPaidOn(request.paidOn());
        proof.setReportedPaymentAt(request.reportedPaymentAt() != null ? request.reportedPaymentAt() : Instant.now());
        proof.setNote(request.note() == null || request.note().isBlank() ? null : request.note().trim());
        proof.setProofImageData(imageData);
        proof.setIdempotencyKey(idempotencyKey);
        proof.setStatus(RoomBillPaymentProof.Status.PENDING);
        proof.setCreatedAt(Instant.now());
        proofs.saveAndFlush(proof);

        // Notify landlord for manual verification — NEVER auto-updates paidAmount or marks PAID!
        notificationService.notifyProofSubmitted(bill, proof);
        return buildDetail(bill);
    }

    /*
     * Thao tác chính đi qua «raw.isBlank», «raw.trim», «PROOF_IMAGE_PATTERN.matcher», «matcher.matches», «matcher.group».
     * Đầu vào gồm «raw» (String).
     * Trả về «String» với các giá trị trực tiếp như «null», «trimmed».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(raw == null || raw.isBlank()) → trả về sớm», «(!matcher.matches()) → dừng bằng ngoại lệ», «(decoded.length == 0 || decoded.length > MAX_PROOF_IMAGE_BYTES) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «TenantBillingService.submitPaymentProof».
     */
    private String validateProofImageData(String raw) {
        if (raw == null || raw.isBlank()) return null;
        String trimmed = raw.trim();
        Matcher matcher = PROOF_IMAGE_PATTERN.matcher(trimmed);
        if (!matcher.matches()) {
            throw new BadRequestException("Ảnh minh chứng phải ở định dạng JPG, PNG hoặc WebP hợp lệ.");
        }
        String declaredMime = matcher.group(1).toLowerCase(Locale.ROOT);
        String b64 = matcher.group(2);
        byte[] decoded;
        try {
            decoded = Base64.getDecoder().decode(b64);
        } catch (IllegalArgumentException ex) {
            throw new BadRequestException("Dữ liệu ảnh minh chứng không hợp lệ.");
        }
        if (decoded.length == 0 || decoded.length > MAX_PROOF_IMAGE_BYTES) {
            throw new BadRequestException("Ảnh minh chứng vượt quá dung lượng cho phép (tối đa 5 MB).");
        }
        String detected = PaymentQrAssetService.detectImageSignature(decoded);
        if (detected == null) {
            throw new BadRequestException("Tệp ảnh minh chứng không đúng định dạng PNG, JPG hoặc WebP.");
        }
        if (!declaredMime.equals(detected) && !("image/jpg".equals(declaredMime) && "image/jpeg".equals(detected))) {
            throw new BadRequestException("Định dạng ảnh minh chứng không khớp với dữ liệu thực tế.");
        }
        return trimmed;
    }

    /*
     * Thao tác chính đi qua «bills.findByTenantUserIdAndIssuedAtIsNotNullOrderByBillingMonthDescIdDesc», «user.getUserId», «resultMap.put», «b.getId», «BillingNotificationService.phoneVariants».
     * Đầu vào gồm «user» (User).
     * Trả về «List<RoomBill>».
     * Điểm gọi trong mã gồm «TenantBillingService.listMyBills», «TenantBillingService.getMyBalanceSummary», «TenantBillingService.getMyPaymentHistory».
     * H09085 · room_bills, room_tenancies.
     */
    private List<RoomBill> findAccessibleBills(User user) {
        var resultMap = new LinkedHashMap<Long, RoomBill>();
        for (var b : bills.findByTenantUserIdAndIssuedAtIsNotNullOrderByBillingMonthDescIdDesc(user.getUserId())) {
            resultMap.put(b.getId(), b);
        }
        var phones = BillingNotificationService.phoneVariants(user.getPhoneNumber());
        if (!phones.isEmpty()) {
            var matchedTenancies = tenancies.findByPrimaryTenantPhoneIn(phones);
            var tenancyIds = matchedTenancies.stream().map(RoomTenancy::getId).toList();
            if (!tenancyIds.isEmpty()) {
                for (var b : bills.findByTenancyIdInAndIssuedAtIsNotNullOrderByBillingMonthDescIdDesc(tenancyIds)) {
                    if (b.getTenantUserId() == null || b.getTenantUserId().equals(user.getUserId())) {
                        resultMap.putIfAbsent(b.getId(), b);
                    }
                }
            }
        }
        return resultMap.values().stream()
                .sorted(Comparator.comparing(RoomBill::getBillingMonth).reversed()
                        .thenComparing(RoomBill::getId, Comparator.reverseOrder()))
                .toList();
    }

    /*
     * Thao tác chính đi qua «bills.findById», «b.getIssuedAt», «user.getUserId», «bill.getTenantUserId», «BillingNotificationService.phoneVariants».
     * Đầu vào gồm «billId» (Long), «user» (User).
     * Trả về «RoomBill» với các giá trị trực tiếp như «bill».
     * Có nhánh phát sinh «ResourceNotFoundException».
     * Điểm dừng trong thân hàm gồm «(user.getUserId().equals(bill.getTenantUserId())) → trả về sớm», «(bill.getTenantUserId() != null) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «TenantBillingService.getMyBillDetail», «TenantBillingService.submitPaymentProof».
     * H09086 · room_bills, room_tenancies.
     */
    private RoomBill requireAccessibleBill(Long billId, User user) {
        RoomBill bill = bills.findById(billId)
                .filter(b -> b.getIssuedAt() != null)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phiếu thu."));
        if (user.getUserId().equals(bill.getTenantUserId())) {
            return bill;
        }
        if (bill.getTenantUserId() != null) {
            throw new ResourceNotFoundException("Không tìm thấy phiếu thu thuộc tài khoản của bạn.");
        }
        var phones = BillingNotificationService.phoneVariants(user.getPhoneNumber());
        if (!phones.isEmpty()) {
            var tenancy = tenancies.findWithOccupantsById(bill.getTenancyId()).orElse(null);
            if (tenancy != null && tenancy.getOccupants().stream()
                    .anyMatch(o -> (o.isPrimaryTenant() && o.getPhone() != null && phones.contains(o.getPhone().trim()))
                            || (o.isPrimaryTenant() && !Collections.disjoint(phones, BillingNotificationService.phoneVariants(o.getPhone()))))) {
                return bill;
            }
        }
        throw new ResourceNotFoundException("Không tìm thấy phiếu thu thuộc tài khoản của bạn.");
    }

    /*
     * Thao tác chính đi qua «properties.findById», «bill.getPropertyId», «users.findById», «bill.getOwnerId», «RoomTenancyService.today».
     * Đầu vào gồm «bill» (RoomBill).
     * Trả về «TenantBillDetail».
     * Điểm gọi trong mã gồm «TenantBillingService.getMyBillDetail», «TenantBillingService.submitPaymentProof».
     * H09087 · properties, users, room_bill_payment_proofs.
     */
    private TenantBillDetail buildDetail(RoomBill bill) {
        var property = properties.findById(bill.getPropertyId()).orElse(null);
        var owner = users.findById(bill.getOwnerId()).orElse(null);
        LocalDate today = RoomTenancyService.today();
        var proofList = proofs.findByBillIdOrderByCreatedAtDescIdDesc(bill.getId()).stream()
                .map(PaymentProofView::from)
                .toList();
        int pendingCount = (int) proofList.stream().filter(p -> "PENDING".equals(p.status())).count();
        var summary = toSummary(bill, property, today, pendingCount);
        var paymentList = payments.findByBillIdOrderByPaidOnDescIdDesc(bill.getId()).stream()
                .map(RoomBillingService.Payment::from)
                .toList();
        var charges = Arrays.asList(json.readValue(bill.getChargesJson(), RoomBillingRequest.Charge[].class));
        var snapshot = resolveSnapshot(bill);
        var hostContact = new HostContact(
                owner != null ? owner.getFullName() : "Chủ trọ",
                owner != null ? owner.getPhoneNumber() : null,
                owner != null ? owner.getEmail() : null,
                property != null ? property.getContactInfo() : null
        );
        var paymentQr = bill.isCancelled() ? null : billingConfigService.buildPaymentQrForBill(bill);
        var displaySetting = invoicePaymentSettings.resolveEntityForLandlord(bill.getOwnerId());
        String warning = null;
        if (!bill.isCancelled() && paymentQr != null && !paymentQr.paid() && paymentQr.bankConfigured()) {
            boolean isDynamicQr = paymentQr.qrPayload() != null && !paymentQr.qrPayload().isBlank();
            warning = isDynamicQr
                    ? null
                    : (paymentQr.warningMessage() != null ? paymentQr.warningMessage() : PaymentQrAssetService.UPLOADED_QR_FIXED_AMOUNT_WARNING);
        }
        var paymentDisplay = new PaymentDisplayInfo(
                displaySetting.effectiveShowQr(),
                displaySetting.effectiveShowBankInformation(),
                displaySetting.effectiveShowTransferContent(),
                displaySetting.getPaymentInstruction(),
                displaySetting.getPaymentNote(),
                displaySetting.getAllowedPaymentMethods().name(),
                warning
        );
        var storedItems = billItems.findByBillIdOrderByIdAsc(bill.getId());
        var itemViews = storedItems.stream()
                .map(i -> new RoomBillingService.BillItemView(
                        i.getId(), i.getItemType().name(), i.getLabel(), i.getBillingMethod(),
                        i.getCycleMonths(), i.getPeriodFrom(), i.getPeriodThrough(),
                        i.getQuantity(), i.getUnitPrice(), i.getAmount().toPlainString(),
                        i.getSourceType(), i.getSourceKey()))
                .toList();
        return new TenantBillDetail(
                summary,
                bill.getRentFrom(), bill.getRentThrough(), bill.getRentAmount().toPlainString(),
                bill.effectiveIncludesElectricity(), bill.effectiveIncludesWater(),
                bill.getElectricityAmount().toPlainString(), bill.getWaterAmount().toPlainString(),
                snapshot, charges, itemViews, paymentList, proofList, hostContact, paymentQr, paymentDisplay);
    }

    /*
     * Thao tác chính đi qua «bill.getUtilitySnapshotJson», «json.readValue», «bill.getUtilityReadingId», «bill.getElectricityReadingId», «bill.getWaterReadingId».
     * Đầu vào gồm «bill» (RoomBill).
     * Trả về «RoomBillingService.UtilitySnapshot» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(readingId == null) → trả về sớm».
     * Điểm gọi trong mã gồm «TenantBillingService.buildDetail».
     * H09088 · room_utility_readings.
     */
    private RoomBillingService.UtilitySnapshot resolveSnapshot(RoomBill bill) {
        if (bill.getUtilitySnapshotJson() != null && !bill.getUtilitySnapshotJson().isBlank()) {
            try {
                return json.readValue(bill.getUtilitySnapshotJson(), RoomBillingService.UtilitySnapshot.class);
            } catch (Exception ignored) {
                // Fall back to stored reading below
            }
        }
        Long readingId = bill.getUtilityReadingId() != null ? bill.getUtilityReadingId()
                : (bill.getElectricityReadingId() != null ? bill.getElectricityReadingId() : bill.getWaterReadingId());
        if (readingId == null) return null;
        return readings.findById(readingId).map(r -> RoomBillingService.snapshotFromReading(r, bill.effectiveIncludesElectricity(), bill.effectiveIncludesWater())).orElse(null);
    }

    /*
     * Thao tác chính đi qua «bill.getTotalAmount», «bill.getPaidAmount», «bill.isCancelled», «outstanding.signum», «bill.getDueDate».
     * Đầu vào gồm «bill» (RoomBill), «property» (Property), «today» (LocalDate), «pendingProofCount» (int).
     * Trả về «TenantBillSummary».
     * Điểm gọi trong mã gồm «TenantBillingService.listMyBills», «TenantBillingService.buildDetail».
     */
    private TenantBillSummary toSummary(RoomBill bill, Property property, LocalDate today, int pendingProofCount) {
        BigDecimal outstanding = bill.getTotalAmount().subtract(bill.getPaidAmount()).max(BigDecimal.ZERO);
        String status = bill.isCancelled() ? "CANCELLED"
                : outstanding.signum() == 0 ? "PAID"
                : bill.getPaidAmount().signum() == 0 ? "UNPAID" : "PARTIAL";
        boolean overdue = !bill.isCancelled() && outstanding.signum() > 0 && bill.getDueDate().isBefore(today);

        Integer cycleMonths = null;
        LocalDate paidThrough = null;
        LocalDate nextBilling = null;
        boolean prepaid = false;
        if (bill.effectiveInvoiceType() != RoomBill.InvoiceType.UTILITIES
                && bill.getRentFrom() != null && bill.getRentThrough() != null) {
            long days = java.time.temporal.ChronoUnit.DAYS.between(bill.getRentFrom(), bill.getRentThrough()) + 1;
            int approxMonths = Math.max(1, (int) Math.round(days / 30.0));
            cycleMonths = approxMonths;
            // NEVER infer paidThroughDate or prepaid from partial payment! Only when fully PAID!
            if ("PAID".equals(status)) {
                paidThrough = bill.getRentThrough();
                nextBilling = bill.getRentThrough().plusDays(1);
                prepaid = approxMonths > 1 && bill.getRentThrough().isAfter(today);
            }
        }

        return new TenantBillSummary(
                bill.getId(), BillingNotificationService.billCode(bill.getId()),
                bill.getPropertyId(), property != null ? property.getName() : "Nhà trọ",
                bill.getRoomId(), bill.getRoomNumber(),
                YearMonth.from(bill.getBillingMonth()).toString(), bill.getKind().name(),
                bill.effectiveInvoiceType(),
                bill.getDueDate(), bill.getIssuedAt(), status, overdue,
                bill.getTotalAmount().toPlainString(), bill.getPaidAmount().toPlainString(), outstanding.toPlainString(),
                bill.getViewedAt(), pendingProofCount,
                bill.getRentFrom(), bill.getRentThrough(),
                cycleMonths, paidThrough, nextBilling, prepaid);
    }
}
