package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.RoomBillingRequest;
import org.hlrcs.entity.*;
import org.hlrcs.entity.InvoicePaymentSetting.AllowedPaymentMethods;
import org.hlrcs.exception.AppException;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.exception.ResourceNotFoundException;
import org.hlrcs.payment.vietqr.VietQrGenerator;
import org.hlrcs.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.*;

/**
 * Coordinates invoice payment previews, immutable snapshot payment details,
 * dynamic VietQR (for MANUAL_ACCOUNT) or original uploaded QR image (for UPLOADED_QR),
 * and tenant payment confirmation requests.
 */
@Service
@RequiredArgsConstructor
public class InvoicePaymentService {

    public static final String AMOUNT_CHECK_WARNING =
            "Mã QR đã tải trước đó không thể tự cập nhật nếu công nợ thay đổi. Vui lòng kiểm tra số tiền còn phải thu trước khi xác nhận chuyển khoản.";

    private final AuthService auth;
    private final RoomBillRepository bills;
    private final PropertyRepository properties;
    private final RoomTenancyRepository tenancies;
    private final RoomBillPaymentRepository payments;
    private final RoomBillPaymentProofRepository proofs;
    private final InvoicePaymentSnapshotRepository snapshots;
    private final PaymentAccountResolver accountResolver;
    private final InvoicePaymentSettingsService invoiceSettings;
    private final PaymentQrAssetService qrAssetService;
    private final VietQrGenerator vietQrGenerator;
    private final InvoiceTransferContentService transferContentService;
    private final TenantBillingService tenantBillingService;
    private final PaymentAuditService audit;

    public record DraftPaymentPreviewRequest(
            Integer propertyId,
            Integer roomId,
            String roomNumber,
            String invoiceType,
            String month,
            LocalDate periodStart,
            LocalDate periodEnd,
            BigDecimal amount,
            boolean hasRent,
            boolean hasServices
    ) {}

    public record DraftPaymentPreviewResponse(
            boolean bankConfigured,
            boolean dynamicQr,
            String setupMethod,
            String resolutionStatus,
            String resolutionMessage,
            String bankBin,
            String bankCode,
            String bankName,
            String bankShortName,
            String bankLogoUrl,
            String accountNumber,
            String accountHolder,
            String amount,
            String transferContent,
            String billingPeriodLabel,
            String qrPayload,
            String qrPngDataUrl,
            String qrImageUrl,
            String warningMessage,
            PaymentDisplayConfig displayConfig
    ) {}

    public record PaymentDisplayConfig(
            boolean showQr,
            boolean showBankInformation,
            boolean showTransferContent,
            String paymentInstruction,
            String paymentNote,
            AllowedPaymentMethods allowedPaymentMethods
    ) {}

    public record InvoicePaymentDetails(
            Long invoiceId,
            String billCode,
            Integer propertyId,
            String propertyName,
            String roomNumber,
            String tenantName,
            String month,
            String kind,
            LocalDate dueDate,
            Instant issuedAt,
            String status,
            boolean overdue,
            String totalAmount,
            String paidAmount,
            String remainingAmount,
            boolean qrActive,
            boolean bankConfigured,
            boolean snapshotLocked,
            String setupMethod,
            String qrImageId,
            String qrImageUrl,
            String resolutionStatus,
            String resolutionMessage,
            String bankBin,
            String bankCode,
            String bankName,
            String bankShortName,
            String bankLogoUrl,
            String accountNumber,
            String accountHolder,
            String paymentCode,
            String transferContent,
            String qrPayload,
            String qrPngDataUrl,
            String warningMessage,
            PaymentDisplayConfig displayConfig,
            List<RoomBillingService.Payment> paymentHistory,
            List<TenantBillingService.PaymentProofView> paymentConfirmations
    ) {}

    public record QrBinaryResponse(
            byte[] pngBytes,
            String contentType,
            String setupMethod,
            String qrImageUrl,
            String svg,
            String qrPayload,
            String qrPngDataUrl,
            String bankBin,
            String bankName,
            String accountNumber,
            String accountHolder,
            String amount,
            String transferContent
    ) {}

    @Transactional(readOnly = true)
    public DraftPaymentPreviewResponse previewDraftPayment(DraftPaymentPreviewRequest req) {
        if (req == null || req.propertyId() == null) {
            throw new BadRequestException("Thiếu mã nhà trọ để xem trước thanh toán.");
        }
        Integer landlordId = auth.getCurrentUser().getUserId();
        Property property = properties.findById(req.propertyId())
                .filter(p -> p.getOwner().getUserId().equals(landlordId))
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nhà trọ thuộc quyền quản lý của bạn."));

        InvoicePaymentSetting setting = invoiceSettings.resolveEntityForLandlord(landlordId);
        var displayConfig = new PaymentDisplayConfig(
                setting.effectiveShowQr(),
                setting.effectiveShowBankInformation(),
                setting.effectiveShowTransferContent(),
                setting.getPaymentInstruction(),
                setting.getPaymentNote(),
                setting.getAllowedPaymentMethods()
        );

        RoomBill.InvoiceType invType = "UTILITIES".equalsIgnoreCase(req.invoiceType())
                ? RoomBill.InvoiceType.UTILITIES
                : RoomBill.InvoiceType.RENT_AND_SERVICE;
        YearMonth ym = (req.month() != null && !req.month().isBlank())
                ? YearMonth.parse(req.month().trim())
                : YearMonth.from(RoomTenancyService.today());
        BigDecimal amt = req.amount() != null && req.amount().signum() > 0
                ? req.amount().setScale(0)
                : BigDecimal.ZERO;

        var transfer = transferContentService.generateForDraftPreview(
                landlordId,
                property.getPropertyId(),
                property.getName(),
                req.roomId(),
                req.roomNumber(),
                invType,
                ym,
                req.periodStart(),
                req.periodEnd(),
                req.hasRent(),
                req.hasServices()
        );

        var resolved = accountResolver.resolveForProperty(property.getPropertyId(), landlordId);
        if (!resolved.isValid() || !setting.allowsBankTransfer()) {
            return new DraftPaymentPreviewResponse(
                    resolved.isValid(),
                    false,
                    resolved.isValid() ? resolved.effectiveSetupMethod().name() : null,
                    resolved.status().name(),
                    resolved.message(),
                    null, null, null, null, null, null, null,
                    amt.toPlainString(),
                    transfer.vietQrTransferContent(),
                    transfer.billingPeriodLabel(),
                    null, null, null,
                    null,
                    displayConfig
            );
        }

        ResolvedQrOutput qrOut = renderQrForRecipient(
                resolved.effectiveSetupMethod(),
                resolved.bankBin(),
                resolved.bankCode(),
                resolved.bankName(),
                resolved.bankShortName(),
                resolved.bankLogoUrl(),
                resolved.accountNumber(),
                resolved.accountHolder(),
                resolved.qrImageId(),
                landlordId,
                amt,
                transfer.vietQrTransferContent(),
                320,
                setting.effectiveShowQr() && amt.signum() > 0
        );

        return new DraftPaymentPreviewResponse(
                true,
                qrOut.dynamicQr(),
                resolved.effectiveSetupMethod().name(),
                resolved.status().name(),
                resolved.message(),
                qrOut.effectiveBankBin(),
                qrOut.effectiveBankCode(),
                qrOut.effectiveBankName(),
                qrOut.effectiveBankShortName(),
                resolved.bankLogoUrl(),
                qrOut.effectiveAccountNumber(),
                qrOut.effectiveAccountHolder(),
                amt.toPlainString(),
                transfer.vietQrTransferContent(),
                transfer.billingPeriodLabel(),
                qrOut.qrPayload(),
                qrOut.qrPngDataUrl(),
                resolved.qrImageUrl(),
                qrOut.warningMessage(),
                displayConfig
        );
    }

    @Transactional(readOnly = true)
    public InvoicePaymentDetails getHostPaymentPreview(Long invoiceId) {
        Integer landlordId = auth.getCurrentUser().getUserId();
        RoomBill bill = bills.findByIdAndOwnerId(invoiceId, landlordId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hóa đơn thuộc quyền quản lý của bạn."));
        return buildPaymentDetails(bill, true);
    }

    @Transactional(readOnly = true)
    public InvoicePaymentDetails getPaymentDetails(Long invoiceId) {
        User current = auth.getCurrentUser();
        RoomBill bill = requireAuthorizedBill(invoiceId, current);
        boolean isOwner = bill.getOwnerId().equals(current.getUserId());
        return buildPaymentDetails(bill, isOwner);
    }

    @Transactional(readOnly = true)
    public QrBinaryResponse getInvoicePaymentQr(Long invoiceId, int size) {
        User current = auth.getCurrentUser();
        RoomBill bill = requireAuthorizedBill(invoiceId, current);
        boolean isOwner = bill.getOwnerId().equals(current.getUserId());

        if (bill.isCancelled()) {
            throw new AppException("Hóa đơn đã hủy — không còn mã thanh toán đang hoạt động.", HttpStatus.CONFLICT);
        }
        BigDecimal remaining = remainingAmount(bill);
        if (bill.getIssuedAt() != null && remaining.signum() <= 0) {
            throw new AppException("Hóa đơn đã thanh toán đủ — không còn mã thanh toán đang hoạt động.", HttpStatus.CONFLICT);
        }

        InvoicePaymentSetting display = invoiceSettings.resolveEntityForLandlord(bill.getOwnerId());
        if (!display.allowsBankTransfer()) {
            throw new AppException("Chủ trọ hiện chỉ áp dụng phương thức tiền mặt cho hóa đơn.", HttpStatus.CONFLICT);
        }

        if (bill.getIssuedAt() != null) {
            InvoicePaymentSnapshot snap = snapshots.findByInvoiceId(bill.getId()).orElse(null);
            if (snap != null) {
                String transferText = resolveTransferContent(bill, snap);
                ResolvedQrOutput qrOut = renderQrForRecipient(
                        snap.effectiveSetupMethod(),
                        snap.getBankBin(), snap.getBankCode(), snap.getBankName(), snap.getBankShortName(), snap.getBankLogoUrl(),
                        snap.getAccountNumber(), snap.getAccountHolder(),
                        snap.getQrImageId(), snap.getLandlordId(),
                        remaining, transferText, size, true
                );
                if (qrOut.dynamicQr() && qrOut.qrResult() != null) {
                    return toQrBinary(qrOut.qrResult(), snap.effectiveSetupMethod().name(), snap.getQrImageUrl());
                }
                return buildUploadedQrBinary(snap.getQrImageId(), snap.getQrImageUrl(),
                        qrOut.effectiveBankBin(), qrOut.effectiveBankName(),
                        qrOut.effectiveAccountNumber(), qrOut.effectiveAccountHolder(),
                        remaining, transferText);
            }
        } else if (!isOwner) {
            throw new ResourceNotFoundException("Hóa đơn chưa được phát hành.");
        }

        var resolved = accountResolver.resolveForProperty(bill.getPropertyId(), bill.getOwnerId());
        if (!resolved.isValid()) {
            throw new BadRequestException(resolved.message());
        }
        String transferText = resolveTransferContent(bill, null);
        ResolvedQrOutput qrOut = renderQrForRecipient(
                resolved.effectiveSetupMethod(),
                resolved.bankBin(), resolved.bankCode(), resolved.bankName(), resolved.bankShortName(), resolved.bankLogoUrl(),
                resolved.accountNumber(), resolved.accountHolder(),
                resolved.qrImageId(), bill.getOwnerId(),
                remaining, transferText, size, true
        );
        if (qrOut.dynamicQr() && qrOut.qrResult() != null) {
            return toQrBinary(qrOut.qrResult(), resolved.effectiveSetupMethod().name(), resolved.qrImageUrl());
        }
        return buildUploadedQrBinary(resolved.qrImageId(), resolved.qrImageUrl(),
                qrOut.effectiveBankBin(), qrOut.effectiveBankName(),
                qrOut.effectiveAccountNumber(), qrOut.effectiveAccountHolder(),
                remaining, transferText);
    }

    /**
     * Tenant "Tôi đã thanh toán" submission with idempotency & anti-spam protection.
     * Creates a PENDING Payment Submission only — NEVER auto-updates paidAmount or marks PAID!
     */
    @Transactional
    public TenantBillingService.TenantBillDetail submitTenantPaymentConfirmation(
            Long invoiceId, RoomBillingRequest.ProofSubmit request) {
        User current = auth.getCurrentUser();
        RoomBill bill = requireTenantBill(invoiceId, current);
        if (bill.isCancelled()) {
            throw new AppException("Hóa đơn đã hủy — không thể gửi yêu cầu xác nhận thanh toán.", HttpStatus.CONFLICT);
        }

        String idempotencyKey = request.idempotencyKey() == null || request.idempotencyKey().isBlank()
                ? null : request.idempotencyKey().trim();
        if (idempotencyKey != null && proofs.findByBillIdAndIdempotencyKey(bill.getId(), idempotencyKey).isPresent()) {
            return tenantBillingService.submitPaymentProof(invoiceId, request);
        }

        List<RoomBillPaymentProof> existingProofs = proofs.findByBillIdOrderByCreatedAtDescIdDesc(bill.getId());
        long pendingCount = existingProofs.stream()
                .filter(p -> p.getStatus() == RoomBillPaymentProof.Status.PENDING)
                .count();
        if (pendingCount >= 5) {
            throw new AppException("Bạn đang có quá nhiều yêu cầu xác nhận chờ duyệt cho hóa đơn này. Vui lòng đợi chủ trọ kiểm tra.", HttpStatus.TOO_MANY_REQUESTS);
        }

        Instant now = Instant.now();
        boolean duplicateRecent = existingProofs.stream()
                .filter(p -> p.getStatus() == RoomBillPaymentProof.Status.PENDING)
                .anyMatch(p -> p.getAmount().compareTo(request.amount()) == 0
                        && Duration.between(p.getCreatedAt(), now).getSeconds() < 60);
        if (duplicateRecent) {
            throw new AppException("Yêu cầu xác nhận thanh toán với số tiền này vừa được gửi. Vui lòng đợi chủ trọ kiểm tra.", HttpStatus.CONFLICT);
        }

        var detail = tenantBillingService.submitPaymentProof(invoiceId, request);
        audit.record(bill.getOwnerId(), current.getUserId(), "PAYMENT_SUBMISSION_CREATED", "INVOICE",
                String.valueOf(bill.getId()),
                String.format("Người thuê gửi yêu cầu xác nhận thanh toán %s VND cho hóa đơn #%d (chờ chủ trọ xác nhận)",
                        request.amount().toPlainString(), bill.getId()));
        return detail;
    }

    @Transactional(readOnly = true)
    public PropertyBillingConfigService.PaymentQrView buildUnifiedPaymentQrView(RoomBill bill) {
        BigDecimal remaining = remainingAmount(bill);
        boolean isIssued = bill.getIssuedAt() != null;
        boolean cancelled = bill.isCancelled();
        boolean paid = isIssued && !cancelled && remaining.signum() == 0;
        InvoicePaymentSetting display = invoiceSettings.resolveEntityForLandlord(bill.getOwnerId());

        if (!display.allowsBankTransfer() || cancelled) {
            return new PropertyBillingConfigService.PaymentQrView(
                    false, paid, null, null, null, null, null, null,
                    remaining.toPlainString(), bill.getPaymentCode(),
                    PropertyBillingConfig.ReconciliationMode.MANUAL,
                    PropertyBillingConfig.ReconciliationStatus.NOT_CONFIGURED,
                    null, null, null
            );
        }

        if (isIssued) {
            InvoicePaymentSnapshot snap = snapshots.findByInvoiceId(bill.getId()).orElse(null);
            if (snap != null) {
                String transferText = resolveTransferContent(bill, snap);
                String bankDisplay = snap.getBankShortName() != null ? snap.getBankShortName()
                        : (snap.getBankName() != null ? snap.getBankName()
                        : (snap.effectiveSetupMethod() == BankAccount.SetupMethod.UPLOADED_QR ? "Ảnh mã QR chủ trọ" : snap.getBankCode()));
                if (paid) {
                    return new PropertyBillingConfigService.PaymentQrView(
                            true, true, null, null,
                            snap.getBankCode(), bankDisplay, snap.getAccountNumber(), snap.getAccountHolder(),
                            "0", transferText,
                            PropertyBillingConfig.ReconciliationMode.MANUAL,
                            PropertyBillingConfig.ReconciliationStatus.DISCONNECTED,
                            snap.effectiveSetupMethod().name(), snap.getQrImageUrl(), null
                    );
                }
                ResolvedQrOutput qrOut = renderQrForRecipient(
                        snap.effectiveSetupMethod(),
                        snap.getBankBin(), snap.getBankCode(), snap.getBankName(), snap.getBankShortName(), snap.getBankLogoUrl(),
                        snap.getAccountNumber(), snap.getAccountHolder(),
                        snap.getQrImageId(), snap.getLandlordId(),
                        remaining, transferText, 320, display.effectiveShowQr()
                );
                String effectiveBankDisplay = qrOut.effectiveBankShortName() != null ? qrOut.effectiveBankShortName() : bankDisplay;
                return new PropertyBillingConfigService.PaymentQrView(
                        true, false,
                        qrOut.qrPngDataUrl(),
                        qrOut.qrPayload(),
                        qrOut.effectiveBankCode(), effectiveBankDisplay,
                        qrOut.effectiveAccountNumber(), qrOut.effectiveAccountHolder(),
                        remaining.toPlainString(), transferText,
                        PropertyBillingConfig.ReconciliationMode.MANUAL,
                        PropertyBillingConfig.ReconciliationStatus.DISCONNECTED,
                        qrOut.dynamicQr() ? BankAccount.SetupMethod.MANUAL_ACCOUNT.name() : BankAccount.SetupMethod.UPLOADED_QR.name(),
                        qrOut.dynamicQr() ? null : snap.getQrImageUrl(),
                        qrOut.warningMessage()
                );
            }
        }

        var resolved = accountResolver.resolveForProperty(bill.getPropertyId(), bill.getOwnerId());
        String transferText = resolveTransferContent(bill, null);
        if (!resolved.isValid()) {
            return new PropertyBillingConfigService.PaymentQrView(
                    false, paid, null, null, null, null, null, null,
                    remaining.toPlainString(), transferText,
                    PropertyBillingConfig.ReconciliationMode.MANUAL,
                    PropertyBillingConfig.ReconciliationStatus.NOT_CONFIGURED,
                    null, null, null
            );
        }
        String bankDisplay = resolved.bankShortName() != null ? resolved.bankShortName()
                : (resolved.bankName() != null ? resolved.bankName()
                : (resolved.isUploadedQr() ? "Ảnh mã QR chủ trọ" : resolved.bankCode()));
        if (paid) {
            return new PropertyBillingConfigService.PaymentQrView(
                    true, true, null, null,
                    resolved.bankCode(), bankDisplay, resolved.accountNumber(), resolved.accountHolder(),
                    "0", transferText,
                    PropertyBillingConfig.ReconciliationMode.MANUAL,
                    PropertyBillingConfig.ReconciliationStatus.DISCONNECTED,
                    resolved.effectiveSetupMethod().name(), resolved.qrImageUrl(), null
            );
        }
        ResolvedQrOutput qrOut = renderQrForRecipient(
                resolved.effectiveSetupMethod(),
                resolved.bankBin(), resolved.bankCode(), resolved.bankName(), resolved.bankShortName(), resolved.bankLogoUrl(),
                resolved.accountNumber(), resolved.accountHolder(),
                resolved.qrImageId(), bill.getOwnerId(),
                remaining, transferText, 320, display.effectiveShowQr()
        );
        String effectiveBankDisplay = qrOut.effectiveBankShortName() != null ? qrOut.effectiveBankShortName() : bankDisplay;
        return new PropertyBillingConfigService.PaymentQrView(
                true, false,
                qrOut.qrPngDataUrl(),
                qrOut.qrPayload(),
                qrOut.effectiveBankCode(), effectiveBankDisplay,
                qrOut.effectiveAccountNumber(), qrOut.effectiveAccountHolder(),
                remaining.toPlainString(), transferText,
                PropertyBillingConfig.ReconciliationMode.MANUAL,
                PropertyBillingConfig.ReconciliationStatus.DISCONNECTED,
                qrOut.dynamicQr() ? BankAccount.SetupMethod.MANUAL_ACCOUNT.name() : BankAccount.SetupMethod.UPLOADED_QR.name(),
                qrOut.dynamicQr() ? null : resolved.qrImageUrl(),
                qrOut.warningMessage()
        );
    }

    private InvoicePaymentDetails buildPaymentDetails(RoomBill bill, boolean isOwner) {
        Property property = properties.findById(bill.getPropertyId()).orElse(null);
        BigDecimal remaining = remainingAmount(bill);
        boolean isIssued = bill.getIssuedAt() != null;
        boolean cancelled = bill.isCancelled();
        String status = cancelled ? "CANCELLED"
                : !isIssued ? "DRAFT"
                : remaining.signum() == 0 ? "PAID"
                : bill.getPaidAmount().signum() == 0 ? "UNPAID" : "PARTIAL";
        boolean overdue = isIssued && !cancelled && remaining.signum() > 0 && bill.getDueDate().isBefore(RoomTenancyService.today());

        InvoicePaymentSetting setting = invoiceSettings.resolveEntityForLandlord(bill.getOwnerId());
        var displayConfig = new PaymentDisplayConfig(
                setting.effectiveShowQr(),
                setting.effectiveShowBankInformation(),
                setting.effectiveShowTransferContent(),
                setting.getPaymentInstruction(),
                setting.getPaymentNote(),
                setting.getAllowedPaymentMethods()
        );

        List<RoomBillingService.Payment> history = payments.findByBillIdOrderByPaidOnDescIdDesc(bill.getId()).stream()
                .map(RoomBillingService.Payment::from)
                .toList();
        List<TenantBillingService.PaymentProofView> confirmations = proofs.findByBillIdOrderByCreatedAtDescIdDesc(bill.getId()).stream()
                .map(TenantBillingService.PaymentProofView::from)
                .toList();

        InvoicePaymentSnapshot snapshot = isIssued ? snapshots.findByInvoiceId(bill.getId()).orElse(null) : null;

        boolean bankConfigured;
        boolean snapshotLocked = snapshot != null;
        String setupMethod = null;
        String qrImageId = null;
        String qrImageUrl = null;
        String resolutionStatus;
        String resolutionMessage;
        String bankBin = null, bankCode = null, bankName = null, bankShortName = null, bankLogoUrl = null;
        String accountNumber = null, accountHolder = null, paymentCode = bill.getPaymentCode();

        if (snapshot != null) {
            bankConfigured = true;
            setupMethod = snapshot.effectiveSetupMethod().name();
            qrImageId = snapshot.getQrImageId();
            qrImageUrl = snapshot.getQrImageUrl();
            resolutionStatus = "SNAPSHOT_LOCKED";
            resolutionMessage = "Thông tin nhận tiền đã được chốt cố định tại thời điểm phát hành hóa đơn.";
            bankBin = snapshot.getBankBin();
            bankCode = snapshot.getBankCode();
            bankName = snapshot.getBankName();
            bankShortName = snapshot.getBankShortName();
            bankLogoUrl = snapshot.getBankLogoUrl();
            accountNumber = snapshot.getAccountNumber();
            accountHolder = snapshot.getAccountHolder();
            paymentCode = snapshot.getPaymentCode();
        } else {
            var resolved = accountResolver.resolveForProperty(bill.getPropertyId(), bill.getOwnerId());
            bankConfigured = resolved.isValid();
            resolutionStatus = resolved.status().name();
            resolutionMessage = resolved.message();
            if (resolved.isValid()) {
                setupMethod = resolved.effectiveSetupMethod().name();
                qrImageId = resolved.qrImageId();
                qrImageUrl = resolved.qrImageUrl();
                bankBin = resolved.bankBin();
                bankCode = resolved.bankCode();
                bankName = resolved.bankName();
                bankShortName = resolved.bankShortName();
                bankLogoUrl = resolved.bankLogoUrl();
                accountNumber = resolved.accountNumber();
                accountHolder = resolved.accountHolder();
                if (paymentCode == null || paymentCode.isBlank()) {
                    paymentCode = isOwner ? "NHPREVIEW" : null;
                }
            }
        }

        String transferText = resolveTransferContent(bill, snapshot);
        boolean qrActive = bankConfigured && !cancelled && setting.effectiveShowQr() && setting.allowsBankTransfer() && remaining.signum() > 0;
        String qrPayload = null;
        String qrPngDataUrl = null;
        String warningMessage = null;
        if (qrActive) {
            BankAccount.SetupMethod methodEnum = BankAccount.SetupMethod.UPLOADED_QR.name().equals(setupMethod)
                    ? BankAccount.SetupMethod.UPLOADED_QR
                    : BankAccount.SetupMethod.MANUAL_ACCOUNT;
            ResolvedQrOutput qrOut = renderQrForRecipient(
                    methodEnum,
                    bankBin, bankCode, bankName, bankShortName, bankLogoUrl,
                    accountNumber, accountHolder,
                    qrImageId, snapshot != null ? snapshot.getLandlordId() : bill.getOwnerId(),
                    remaining, transferText, 320, true
            );
            qrPayload = qrOut.qrPayload();
            qrPngDataUrl = qrOut.qrPngDataUrl();
            warningMessage = qrOut.warningMessage();
            bankBin = qrOut.effectiveBankBin();
            bankCode = qrOut.effectiveBankCode();
            bankName = qrOut.effectiveBankName();
            bankShortName = qrOut.effectiveBankShortName();
            accountNumber = qrOut.effectiveAccountNumber();
            accountHolder = qrOut.effectiveAccountHolder();
        }

        return new InvoicePaymentDetails(
                bill.getId(),
                BillingNotificationService.billCode(bill.getId()),
                bill.getPropertyId(),
                property != null ? property.getName() : "Nhà trọ",
                bill.getRoomNumber(),
                bill.getTenantName(),
                YearMonth.from(bill.getBillingMonth()).toString(),
                bill.getKind().name(),
                bill.getDueDate(),
                bill.getIssuedAt(),
                status,
                overdue,
                bill.getTotalAmount().toPlainString(),
                bill.getPaidAmount().toPlainString(),
                remaining.toPlainString(),
                qrActive,
                bankConfigured,
                snapshotLocked,
                setupMethod,
                qrImageId,
                qrImageUrl,
                resolutionStatus,
                resolutionMessage,
                displayConfig.showBankInformation() ? bankBin : null,
                displayConfig.showBankInformation() ? bankCode : null,
                displayConfig.showBankInformation() ? bankName : null,
                displayConfig.showBankInformation() ? bankShortName : null,
                displayConfig.showBankInformation() ? bankLogoUrl : null,
                displayConfig.showBankInformation() ? accountNumber : null,
                displayConfig.showBankInformation() ? accountHolder : null,
                paymentCode,
                displayConfig.showTransferContent() ? transferText : null,
                qrPayload,
                qrPngDataUrl,
                warningMessage,
                displayConfig,
                history,
                confirmations
        );
    }

    public String resolveTransferContent(RoomBill bill, InvoicePaymentSnapshot snapshot) {
        if (snapshot != null && snapshot.getTransferContent() != null && !snapshot.getTransferContent().isBlank()) {
            return snapshot.getTransferContent();
        }
        String generated = transferContentService.generateForBill(bill).vietQrTransferContent();
        if (generated != null && !generated.isBlank()) {
            return generated;
        }
        String fallbackCode = snapshot != null ? snapshot.getPaymentCode() : bill.getPaymentCode();
        return fallbackCode != null ? fallbackCode : "";
    }

    public record ResolvedQrOutput(
            boolean dynamicQr,
            VietQrGenerator.Result qrResult,
            String qrPayload,
            String qrPngDataUrl,
            byte[] qrPngBytes,
            String qrContentType,
            String effectiveBankBin,
            String effectiveBankCode,
            String effectiveBankName,
            String effectiveBankShortName,
            String effectiveAccountNumber,
            String effectiveAccountHolder,
            String warningMessage
    ) {}

    /**
     * Generates a dynamic VietQR whenever valid NAPAS recipient coordinates exist:
     * - For MANUAL_ACCOUNT: uses saved BIN + accountNumber.
     * - For UPLOADED_QR: decodes uploaded QR with ZXing; if valid VietQR (BIN + accountNumber),
     *   strips any original fixed amount/memo and generates a fresh dynamic VietQR for the invoice!
     *   If uploaded QR is NOT a valid VietQR (e.g. non-transfer test QR or non-VietQR image),
     *   returns the original static QR image with an explicit manual-entry warning.
     */
    public ResolvedQrOutput renderQrForRecipient(
            BankAccount.SetupMethod setupMethod,
            String bankBin,
            String bankCode,
            String bankName,
            String bankShortName,
            String bankLogoUrl,
            String accountNumber,
            String accountHolder,
            String qrImageId,
            Integer landlordId,
            BigDecimal amount,
            String transferContent,
            int imageSize,
            boolean renderImage) {

        String effBin = bankBin;
        String effCode = bankCode;
        String effName = bankName;
        String effShort = bankShortName;
        String effAcc = accountNumber;
        String effHolder = accountHolder;

        if (setupMethod == BankAccount.SetupMethod.UPLOADED_QR) {
            var decodedOpt = qrAssetService.getRecipient(qrImageId, landlordId);
            if (decodedOpt.isPresent()) {
                var decoded = decodedOpt.get();
                effBin = decoded.bankBin();
                effAcc = decoded.accountNumber();
                if (effCode == null || effCode.isBlank()) effCode = decoded.bankCode();
                if (effName == null || effName.isBlank()) effName = decoded.bankName();
                if (effShort == null || effShort.isBlank()) effShort = decoded.bankShortName();
                if (effHolder == null || effHolder.isBlank()) effHolder = decoded.accountHolder();
                // Valid VietQR decoded from uploaded image -> rebuild dynamic VietQR with invoice amount & transfer content!
                if (renderImage && amount != null && amount.signum() > 0) {
                    var qr = vietQrGenerator.generate(new VietQrGenerator.Request(
                            effBin, effCode, effName, effShort, bankLogoUrl,
                            effAcc, effHolder, amount, transferContent
                    ), imageSize);
                    return new ResolvedQrOutput(
                            true, qr, qr.qrPayload(), qr.qrPngDataUrl(), qr.qrPngBytes(), "image/png",
                            effBin, effCode, effName, effShort, effAcc, effHolder,
                            AMOUNT_CHECK_WARNING
                    );
                }
                return new ResolvedQrOutput(
                        true, null, null, null, null, "image/png",
                        effBin, effCode, effName, effShort, effAcc, effHolder,
                        AMOUNT_CHECK_WARNING
                );
            }
            // Non-VietQR uploaded image (including non-transfer test QR) -> keep static image safely with clear warning
            byte[] rawBytes = null;
            String rawMime = "image/png";
            String dataUrl = null;
            if (renderImage) {
                var rawOpt = qrAssetService.loadRawAsset(qrImageId);
                if (rawOpt.isPresent()) {
                    rawBytes = rawOpt.get().bytes();
                    rawMime = rawOpt.get().contentType();
                    dataUrl = "data:" + rawMime + ";base64," + Base64.getEncoder().encodeToString(rawBytes);
                }
            }
            return new ResolvedQrOutput(
                    false, null, null, dataUrl, rawBytes, rawMime,
                    effBin, effCode, effName, effShort, effAcc, effHolder,
                    PaymentQrAssetService.UPLOADED_QR_FIXED_AMOUNT_WARNING
            );
        }

        // MANUAL_ACCOUNT -> generate dynamic VietQR
        if (renderImage && effBin != null && effBin.matches("\\d{6}")
                && effAcc != null && !effAcc.isBlank()
                && amount != null && amount.signum() > 0) {
            var qr = vietQrGenerator.generate(new VietQrGenerator.Request(
                    effBin, effCode, effName, effShort, bankLogoUrl,
                    effAcc, effHolder, amount, transferContent
            ), imageSize);
            return new ResolvedQrOutput(
                    true, qr, qr.qrPayload(), qr.qrPngDataUrl(), qr.qrPngBytes(), "image/png",
                    effBin, effCode, effName, effShort, effAcc, effHolder,
                    AMOUNT_CHECK_WARNING
            );
        }
        return new ResolvedQrOutput(
                false, null, null, null, null, "image/png",
                effBin, effCode, effName, effShort, effAcc, effHolder,
                AMOUNT_CHECK_WARNING
        );
    }

    private QrBinaryResponse buildUploadedQrBinary(String qrImageId, String qrImageUrl,
                                                   String bankBin, String bankName,
                                                   String accountNumber, String accountHolder,
                                                   BigDecimal remaining, String paymentCode) {
        var raw = qrAssetService.loadRawAsset(qrImageId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy ảnh mã QR nhận tiền đã lưu cho hóa đơn này."));
        String dataUrl = "data:" + raw.contentType() + ";base64," + Base64.getEncoder().encodeToString(raw.bytes());
        return new QrBinaryResponse(
                raw.bytes(),
                raw.contentType(),
                BankAccount.SetupMethod.UPLOADED_QR.name(),
                qrImageUrl,
                null,
                null,
                dataUrl,
                bankBin,
                bankName,
                accountNumber,
                accountHolder,
                remaining.toPlainString(),
                paymentCode
        );
    }

    private RoomBill requireAuthorizedBill(Long invoiceId, User current) {
        RoomBill bill = bills.findById(invoiceId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hóa đơn."));
        if (bill.getOwnerId().equals(current.getUserId())) {
            return bill;
        }
        return verifyTenantAccess(bill, current);
    }

    private RoomBill requireTenantBill(Long invoiceId, User current) {
        RoomBill bill = bills.findById(invoiceId)
                .filter(b -> b.getIssuedAt() != null)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hóa đơn."));
        return verifyTenantAccess(bill, current);
    }

    private RoomBill verifyTenantAccess(RoomBill bill, User user) {
        if (bill.getIssuedAt() == null) {
            throw new ResourceNotFoundException("Không tìm thấy hóa đơn thuộc tài khoản của bạn.");
        }
        if (user.getUserId().equals(bill.getTenantUserId())) {
            return bill;
        }
        if (bill.getTenantUserId() != null) {
            throw new ResourceNotFoundException("Không tìm thấy hóa đơn thuộc tài khoản của bạn.");
        }
        var phones = BillingNotificationService.phoneVariants(user.getPhoneNumber());
        if (!phones.isEmpty()) {
            var tenancy = tenancies.findWithOccupantsById(bill.getTenancyId()).orElse(null);
            if (tenancy != null && tenancy.getOccupants().stream()
                    .anyMatch(o -> o.isPrimaryTenant()
                            && o.getPhone() != null
                            && !Collections.disjoint(phones, BillingNotificationService.phoneVariants(o.getPhone())))) {
                return bill;
            }
        }
        throw new ResourceNotFoundException("Không tìm thấy hóa đơn thuộc tài khoản của bạn.");
    }

    private static BigDecimal remainingAmount(RoomBill bill) {
        BigDecimal open = bill.getTotalAmount().subtract(bill.getPaidAmount());
        return open.signum() < 0 ? BigDecimal.ZERO : open;
    }

    private static QrBinaryResponse toQrBinary(VietQrGenerator.Result qr, String setupMethod, String qrImageUrl) {
        return new QrBinaryResponse(
                qr.qrPngBytes(),
                "image/png",
                setupMethod != null ? setupMethod : BankAccount.SetupMethod.MANUAL_ACCOUNT.name(),
                qrImageUrl,
                qr.qrSvg(),
                qr.qrPayload(),
                qr.qrPngDataUrl(),
                qr.bankBin(),
                qr.bankName(),
                qr.accountNumber(),
                qr.accountHolder(),
                qr.amount().toPlainString(),
                qr.transferContent()
        );
    }
}
