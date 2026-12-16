package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.*;
import org.hlrcs.entity.BankReconciliationTransaction.Status;
import org.hlrcs.entity.PropertyBillingConfig.ReconciliationMode;
import org.hlrcs.entity.PropertyBillingConfig.ReconciliationStatus;
import org.hlrcs.exception.AppException;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.exception.ResourceNotFoundException;
import org.hlrcs.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.LocalDate;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class PropertyBillingConfigService {
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final Pattern PAYMENT_CODE_TOKEN = Pattern.compile("(?i)\\b([A-Z0-9]{6,20})\\b");

    private final AuthService auth;
    private final UserRepository users;
    private final SepayConnectionRepository sepayConnections;
    private final BankAccountRepository bankAccounts;
    private final DepositTransactionLogRepository sepayTransactions;
    private final PaymentAuditService audit;
    private final NoticeService notices;
    private final jakarta.persistence.EntityManager entityManager;
    private final PropertyRepository properties;
    private final PropertyBillingConfigRepository configs;
    private final BankReconciliationTransactionRepository transactions;
    private final RoomBillRepository bills;
    private final RoomBillPaymentRepository payments;
    private final VietQrService vietQr;
    private final BillingNotificationService notificationService;
    private final PaymentCodeGenerator paymentCodeGenerator;
    private final InvoicePaymentSnapshotRepository snapshots;
    private final PaymentAccountResolver accountResolver;
    private final PaymentQrAssetService qrAssetService;
    private final InvoiceTransferContentService transferContentService;
    private final ApplicationEventPublisher events;

    @Value("${app.backend-public-url:}")
    private String backendPublicUrl;

    public record ConfigSummary(boolean bankConfigured, String bankCode, String bankBin, String bankName,
                                String accountNumber, String accountHolder, String transferPrefix,
                                boolean requireQrBeforeSend, ReconciliationMode reconciliationMode,
                                String reconciliationProvider, ReconciliationStatus reconciliationStatus,
                                boolean hasWebhookSecret, String webhookSecretHint, String webhookUrl,
                                Instant lastWebhookAt, String lastWebhookError, long unmatchedCount) {}

    public record PaymentQrView(boolean bankConfigured, boolean paid, String qrDataUrl, String qrPayload,
                                String bankCode, String bankName, String accountNumber, String accountHolder,
                                String amount, String transferContent,
                                ReconciliationMode reconciliationMode, ReconciliationStatus reconciliationStatus,
                                String setupMethod, String qrImageUrl, String warningMessage) {
        public PaymentQrView(boolean bankConfigured, boolean paid, String qrDataUrl, String qrPayload,
                             String bankCode, String bankName, String accountNumber, String accountHolder,
                             String amount, String transferContent,
                             ReconciliationMode reconciliationMode, ReconciliationStatus reconciliationStatus) {
            this(bankConfigured, paid, qrDataUrl, qrPayload, bankCode, bankName, accountNumber, accountHolder,
                    amount, transferContent, reconciliationMode, reconciliationStatus, "MANUAL_ACCOUNT", null, null);
        }
    }

    public record SettingsView(Integer propertyId, String propertyName, ConfigSummary config,
                               String sampleQrDataUrl, List<VietQrService.BankOption> banks,
                               List<TransactionView> recentTransactions) {}

    public record SaveRequest(Integer propertyId, String bankCode, String accountNumber, String accountHolder,
                              String transferPrefix, Boolean requireQrBeforeSend,
                              ReconciliationMode reconciliationMode, String reconciliationProvider,
                              String webhookSecret, Boolean generateNewSecret) {}

    public record SaveResponse(SettingsView settings, String generatedWebhookSecret) {}

    public record TransactionView(Long id, Long billId, String externalTxId, String provider, String accountNumber,
                                  String amount, String appliedAmount, String overpaymentAmount,
                                  String transferContent, String matchedPaymentCode, String status,
                                  LocalDate transactionDate, Instant receivedAt) {}

    public record WebhookPayload(String externalTxId, String provider, String accountNumber,
                                 BigDecimal amount, String transferContent, LocalDate transactionDate) {}

    public record WebhookResult(boolean duplicate, String status, Long transactionId, Long billId,
                                String appliedAmount, String overpaymentAmount, String message) {}

    public String ensurePaymentCode(RoomBill bill, PropertyBillingConfig config) {
        if (bill.getPaymentCode() != null && !bill.getPaymentCode().isBlank()) {
            return bill.getPaymentCode();
        }
        String prefix = config != null ? config.effectiveTransferPrefix() : "NH";
        String code = paymentCodeGenerator.generateUniqueCode(prefix);
        bill.setPaymentCode(code);
        return code;
    }

    /**
     * Generates distinct ASCII VietQR-safe transfer content per invoice type while preserving
     * the unique paymentCode token.
     */
    public static String formatTransferContent(RoomBill bill, String paymentCode) {
        if (paymentCode == null || paymentCode.isBlank()) return "";
        if (bill == null) return paymentCode;
        return switch (bill.effectiveInvoiceType()) {
            case RENT_AND_SERVICE -> "PHONG " + paymentCode;
            case UTILITIES -> "DIEN NUOC " + paymentCode;
            case LEGACY_COMBINED -> paymentCode;
        };
    }

    @Transactional(readOnly = true)
    public ConfigSummary summaryForProperty(Integer propertyId, Integer ownerId) {
        var cfg = configs.findByPropertyIdAndOwnerId(propertyId, ownerId).orElse(null);
        long unmatched = transactions.countByPropertyIdAndOwnerIdAndStatus(propertyId, ownerId, Status.UNMATCHED);
        var resolved = accountResolver.resolveForProperty(propertyId, ownerId);
        if (resolved.isValid() && (cfg == null || !cfg.isBankConfigured())) {
            String base = backendPublicUrl == null || backendPublicUrl.isBlank() ? "" : backendPublicUrl.trim().replaceFirst("/+$", "");
            String webhookUrl = base + "/api/webhooks/bank-reconciliation/" + propertyId;
            return sepaySummary(ownerId, resolved, new ConfigSummary(
                    true,
                    resolved.bankCode(),
                    resolved.bankBin(),
                    resolved.bankShortName() != null ? resolved.bankShortName() : resolved.bankName(),
                    resolved.maskedAccountNumber(),
                    resolved.accountHolder(),
                    cfg != null ? cfg.effectiveTransferPrefix() : "NH",
                    cfg != null && cfg.isRequireQrBeforeSend(),
                    ReconciliationMode.MANUAL,
                    null,
                    ReconciliationStatus.DISCONNECTED,
                    false,
                    null,
                    webhookUrl,
                    null,
                    null,
                    unmatched
            ));
        }
        return sepaySummary(ownerId, resolved, toSummary(propertyId, cfg, unmatched));
    }

    private ConfigSummary sepaySummary(Integer owner, PaymentAccountResolver.ResolvedAccount resolved, ConfigSummary base) {
        var c=sepayConnections.findById(owner).orElse(null);
        var linkedBanks=bankAccounts.findByLandlordIdAndSepayAccountIdIsNotNull(owner);
        if(!resolved.isValid() || !SepayLinkService.matchesAny(c,linkedBanks,resolved.bankBin(),resolved.bankCode(),resolved.accountNumber()))return base;
        ReconciliationStatus state=c.getSyncError()!=null?ReconciliationStatus.ERROR:
            c.getLastSyncedAt()!=null || c.getLastWebhookAt()!=null?ReconciliationStatus.CONNECTED:ReconciliationStatus.DISCONNECTED;
        return new ConfigSummary(true,resolved.bankCode(),resolved.bankBin(),resolved.bankName(),resolved.maskedAccountNumber(),
            resolved.accountHolder(),base.transferPrefix(),base.requireQrBeforeSend(),ReconciliationMode.WEBHOOK,"SEPAY_PERSONAL",state,
            c.getWebhookKeyCipher()!=null,null,null,c.getLastWebhookAt(),c.getSyncError(),base.unmatchedCount());
    }

    @Transactional(readOnly = true)
    public SettingsView getSettings(Integer propertyId) {
        Integer ownerId = auth.getCurrentUser().getUserId();
        var property = ownedProperty(propertyId, ownerId);
        var cfg = configs.findByPropertyIdAndOwnerId(propertyId, ownerId).orElse(null);
        long unmatched = transactions.countByPropertyIdAndOwnerIdAndStatus(propertyId, ownerId, Status.UNMATCHED);
        var summary = summaryForProperty(propertyId, ownerId);
        String sampleQr = null;
        if (cfg != null && cfg.isBankConfigured()) {
            String payload = vietQr.buildVietQrPayload(cfg.getBankBin(), cfg.getAccountNumber(),
                    BigDecimal.valueOf(2500000), cfg.effectiveTransferPrefix() + "0001");
            sampleQr = vietQr.renderQrPngDataUrl(payload, 220);
        }
        var txList = transactions.findTop50ByPropertyIdAndOwnerIdOrderByReceivedAtDescIdDesc(propertyId, ownerId)
                .stream().map(this::toTxView).toList();
        return new SettingsView(propertyId, property.getName(), summary, sampleQr, VietQrService.SUPPORTED_BANKS, txList);
    }

    @Transactional
    public SaveResponse saveSettings(SaveRequest req) {
        if (req == null || req.propertyId() == null) {
            throw new BadRequestException("Thiếu mã nhà trọ.");
        }
        Integer ownerId = auth.getCurrentUser().getUserId();
        ownedProperty(req.propertyId(), ownerId);

        var cfg = configs.findByPropertyIdAndOwnerId(req.propertyId(), ownerId).orElseGet(() -> {
            var created = new PropertyBillingConfig();
            created.setPropertyId(req.propertyId());
            created.setOwnerId(ownerId);
            return created;
        });

        String bankCode = req.bankCode() == null ? "" : req.bankCode().trim();
        String accountNumber = req.accountNumber() == null ? "" : req.accountNumber().replaceAll("\\s+", "");
        String accountHolder = req.accountHolder() == null ? "" : req.accountHolder().trim();

        if (!bankCode.isBlank() || !accountNumber.isBlank() || !accountHolder.isBlank()) {
            var bank = vietQr.findBank(bankCode)
                    .orElseThrow(() -> new BadRequestException("Chọn ngân hàng thụ hưởng VietQR hợp lệ."));
            if (!accountNumber.matches("[A-Za-z0-9]{4,32}")) {
                throw new BadRequestException("Số tài khoản ngân hàng không hợp lệ (4–32 ký tự chữ hoặc số).");
            }
            if (accountHolder.length() < 2 || accountHolder.length() > 150) {
                throw new BadRequestException("Nhập tên chủ tài khoản hợp lệ.");
            }
            cfg.setBankCode(bank.code());
            cfg.setBankBin(bank.bin());
            cfg.setBankName(bank.name());
            cfg.setAccountNumber(accountNumber);
            cfg.setAccountHolder(accountHolder.toUpperCase(Locale.ROOT));
        } else {
            cfg.setBankCode(null);
            cfg.setBankBin(null);
            cfg.setBankName(null);
            cfg.setAccountNumber(null);
            cfg.setAccountHolder(null);
        }

        String prefix = req.transferPrefix() == null || req.transferPrefix().isBlank()
                ? "NH" : req.transferPrefix().trim().toUpperCase(Locale.ROOT).replaceAll("[^A-Z0-9]", "");
        if (prefix.length() < 2 || prefix.length() > 8) {
            throw new BadRequestException("Tiền tố mã thanh toán gồm 2–8 ký tự chữ hoặc số (ví dụ: NH).");
        }
        cfg.setTransferPrefix(prefix);
        cfg.setRequireQrBeforeSend(Boolean.TRUE.equals(req.requireQrBeforeSend()));

        ReconciliationMode mode = req.reconciliationMode() != null ? req.reconciliationMode() : ReconciliationMode.MANUAL;
        cfg.setReconciliationMode(mode);
        cfg.setReconciliationProvider(req.reconciliationProvider() == null || req.reconciliationProvider().isBlank()
                ? null : req.reconciliationProvider().trim().toUpperCase(Locale.ROOT));

        String generatedSecret = null;
        if (Boolean.TRUE.equals(req.generateNewSecret())) {
            generatedSecret = generateSecret();
            cfg.setWebhookSecretHash(sha256Hex(generatedSecret));
            cfg.setWebhookSecretHint(maskSecret(generatedSecret));
            cfg.setLastWebhookError(null);
        } else if (req.webhookSecret() != null && !req.webhookSecret().isBlank()) {
            String raw = req.webhookSecret().trim();
            if (raw.length() < 16) {
                throw new BadRequestException("Webhook Secret tối thiểu 16 ký tự để bảo mật.");
            }
            cfg.setWebhookSecretHash(sha256Hex(raw));
            cfg.setWebhookSecretHint(maskSecret(raw));
            cfg.setLastWebhookError(null);
        }

        // Honest reconciliation status — NEVER claim CONNECTED unless webhook actually succeeded!
        if (!cfg.isBankConfigured()) {
            cfg.setReconciliationStatus(ReconciliationStatus.NOT_CONFIGURED);
        } else if (mode == ReconciliationMode.MANUAL) {
            cfg.setReconciliationStatus(ReconciliationStatus.DISCONNECTED);
        } else if (cfg.getWebhookSecretHash() == null || cfg.getWebhookSecretHash().isBlank()
                || cfg.getReconciliationProvider() == null) {
            cfg.setReconciliationStatus(ReconciliationStatus.DISCONNECTED);
        } else if (cfg.getLastWebhookAt() != null && cfg.getLastWebhookError() == null) {
            cfg.setReconciliationStatus(ReconciliationStatus.CONNECTED);
        } else {
            cfg.setReconciliationStatus(ReconciliationStatus.DISCONNECTED);
        }

        cfg.setUpdatedAt(Instant.now());
        configs.saveAndFlush(cfg);
        return new SaveResponse(getSettings(req.propertyId()), generatedSecret);
    }

    @Transactional
    public PaymentQrView buildPaymentQrForBill(RoomBill bill) {
        var cfg = configs.findByPropertyId(bill.getPropertyId()).orElse(null);
        BigDecimal outstanding = bill.getTotalAmount().subtract(bill.getPaidAmount());
        if (outstanding.signum() < 0) outstanding = BigDecimal.ZERO;
        boolean paid = bill.getIssuedAt() != null && outstanding.signum() == 0;
        String paymentCode = ensurePaymentCode(bill, cfg);
        if (bill.getPaymentCode() != null && bill.getId() != null) {
            bills.save(bill);
        }

        // 1. Prefer immutable invoice payment snapshot for issued bills
        if (bill.getIssuedAt() != null && bill.getId() != null) {
            var snapOpt = snapshots.findByInvoiceId(bill.getId());
            if (snapOpt.isPresent()) {
                var snap = snapOpt.get();
                String displayBank = snap.getBankShortName() != null ? snap.getBankShortName()
                        : (snap.getBankName() != null ? snap.getBankName()
                        : (snap.effectiveSetupMethod() == BankAccount.SetupMethod.UPLOADED_QR ? "Ảnh mã QR chủ trọ" : snap.getBankCode()));
                ReconciliationMode mode = cfg != null && cfg.getReconciliationMode() != null
                        ? cfg.getReconciliationMode() : ReconciliationMode.MANUAL;
                ReconciliationStatus status = cfg != null && cfg.getReconciliationStatus() != null
                        ? cfg.getReconciliationStatus() : ReconciliationStatus.DISCONNECTED;
                var shared=sepayConnections.findById(bill.getOwnerId()).orElse(null);
                var linkedBanks=bankAccounts.findByLandlordIdAndSepayAccountIdIsNotNull(bill.getOwnerId());
                if(SepayLinkService.matchesAny(shared,linkedBanks,snap.getBankBin(),snap.getBankCode(),snap.getAccountNumber())) {
                    mode=ReconciliationMode.WEBHOOK;
                    status=shared.getSyncError()!=null?ReconciliationStatus.ERROR:
                        shared.getLastSyncedAt()!=null||shared.getLastWebhookAt()!=null?ReconciliationStatus.CONNECTED:ReconciliationStatus.DISCONNECTED;
                }
                String transferText = transferContentService.paymentMemo(bill, snap, mode == ReconciliationMode.WEBHOOK);
                if (paid) {
                    return new PaymentQrView(true, true, null, null,
                            snap.getBankCode(), displayBank, snap.getAccountNumber(), snap.getAccountHolder(),
                            "0", transferText, mode, status,
                            snap.effectiveSetupMethod().name(), snap.getQrImageUrl(), null);
                }
                if (snap.effectiveSetupMethod() == BankAccount.SetupMethod.UPLOADED_QR) {
                    var decodedOpt = qrAssetService.getRecipient(snap.getQrImageId(), snap.getLandlordId());
                    if (decodedOpt.isPresent()) {
                        var decoded = decodedOpt.get();
                        String effBank = decoded.bankShortName() != null ? decoded.bankShortName() : displayBank;
                        String effCode = snap.getBankCode() != null ? snap.getBankCode() : decoded.bankCode();
                        String effHolder = snap.getAccountHolder() != null ? snap.getAccountHolder() : decoded.accountHolder();
                        String payload = vietQr.buildVietQrPayload(decoded.bankBin(), decoded.accountNumber(), outstanding, transferText);
                        String qrDataUrl = vietQr.renderQrPngDataUrl(payload, 320);
                        return new PaymentQrView(true, false, qrDataUrl, payload,
                                effCode, effBank, decoded.accountNumber(), effHolder,
                                outstanding.toPlainString(), transferText, mode, status,
                                BankAccount.SetupMethod.MANUAL_ACCOUNT.name(), null,
                                InvoicePaymentService.AMOUNT_CHECK_WARNING);
                    }
                    String uploadedDataUrl = qrAssetService.toDataUrl(snap.getQrImageId());
                    return new PaymentQrView(true, false, uploadedDataUrl, null,
                            snap.getBankCode(), displayBank, snap.getAccountNumber(), snap.getAccountHolder(),
                            outstanding.toPlainString(), transferText, mode, status,
                            BankAccount.SetupMethod.UPLOADED_QR.name(), snap.getQrImageUrl(),
                            PaymentQrAssetService.UPLOADED_QR_FIXED_AMOUNT_WARNING);
                }
                if (snap.getBankBin() != null && snap.getAccountNumber() != null) {
                    String payload = vietQr.buildVietQrPayload(snap.getBankBin(), snap.getAccountNumber(), outstanding, transferText);
                    String qrDataUrl = vietQr.renderQrPngDataUrl(payload, 320);
                    return new PaymentQrView(true, false, qrDataUrl, payload,
                            snap.getBankCode(), displayBank, snap.getAccountNumber(), snap.getAccountHolder(),
                            outstanding.toPlainString(), transferText, mode, status,
                            BankAccount.SetupMethod.MANUAL_ACCOUNT.name(), null,
                            InvoicePaymentService.AMOUNT_CHECK_WARNING);
                }
                return new PaymentQrView(true, false, null, null,
                        snap.getBankCode(), displayBank, snap.getAccountNumber(), snap.getAccountHolder(),
                        outstanding.toPlainString(), transferText, mode, status,
                        snap.effectiveSetupMethod().name(), snap.getQrImageUrl(), null);
            }
        }

        // 2. Resolve via multi-tenant PaymentAccountResolver (property custom -> landlord default -> legacy config)
        var resolved = accountResolver.resolveForProperty(bill.getPropertyId(), bill.getOwnerId());
        String fallbackTransferText = transferContentService.paymentMemo(
                bill, null, cfg != null && cfg.getReconciliationMode() == ReconciliationMode.WEBHOOK);
        if (!resolved.isValid()) {
            return new PaymentQrView(false, paid, null, null, null, null, null, null,
                    outstanding.toPlainString(), fallbackTransferText,
                    ReconciliationMode.MANUAL,
                    ReconciliationStatus.NOT_CONFIGURED,
                    null, null, null);
        }
        String displayBank = resolved.bankShortName() != null ? resolved.bankShortName()
                : (resolved.bankName() != null ? resolved.bankName()
                : (resolved.isUploadedQr() ? "Ảnh mã QR chủ trọ" : resolved.bankCode()));
        ReconciliationMode mode = cfg != null && cfg.getReconciliationMode() != null
                ? cfg.getReconciliationMode() : ReconciliationMode.MANUAL;
        ReconciliationStatus status = cfg != null && cfg.getReconciliationStatus() != null
                ? cfg.getReconciliationStatus() : ReconciliationStatus.DISCONNECTED;
        String resolvedMethod = resolved.effectiveSetupMethod().name();
        if (paid) {
            return new PaymentQrView(true, true, null, null,
                    resolved.bankCode(), displayBank, resolved.accountNumber(), resolved.accountHolder(),
                    "0", fallbackTransferText, mode, status, resolvedMethod, resolved.qrImageUrl(), null);
        }
        if (resolved.isUploadedQr()) {
            var decodedOpt = qrAssetService.getRecipient(resolved.qrImageId(), bill.getOwnerId());
            if (decodedOpt.isPresent()) {
                var decoded = decodedOpt.get();
                String effBank = decoded.bankShortName() != null ? decoded.bankShortName() : displayBank;
                String effCode = resolved.bankCode() != null ? resolved.bankCode() : decoded.bankCode();
                String effHolder = resolved.accountHolder() != null ? resolved.accountHolder() : decoded.accountHolder();
                String payload = vietQr.buildVietQrPayload(decoded.bankBin(), decoded.accountNumber(), outstanding, fallbackTransferText);
                String qrDataUrl = vietQr.renderQrPngDataUrl(payload, 320);
                return new PaymentQrView(true, false, qrDataUrl, payload,
                        effCode, effBank, decoded.accountNumber(), effHolder,
                        outstanding.toPlainString(), fallbackTransferText, mode, status,
                        BankAccount.SetupMethod.MANUAL_ACCOUNT.name(), null,
                        InvoicePaymentService.AMOUNT_CHECK_WARNING);
            }
            String uploadedDataUrl = qrAssetService.toDataUrl(resolved.qrImageId());
            return new PaymentQrView(true, false, uploadedDataUrl, null,
                    resolved.bankCode(), displayBank, resolved.accountNumber(), resolved.accountHolder(),
                    outstanding.toPlainString(), fallbackTransferText, mode, status,
                    BankAccount.SetupMethod.UPLOADED_QR.name(), resolved.qrImageUrl(),
                    PaymentQrAssetService.UPLOADED_QR_FIXED_AMOUNT_WARNING);
        }
        if (resolved.bankBin() != null && resolved.accountNumber() != null) {
            String payload = vietQr.buildVietQrPayload(resolved.bankBin(), resolved.accountNumber(), outstanding, fallbackTransferText);
            String qrDataUrl = vietQr.renderQrPngDataUrl(payload, 320);
            return new PaymentQrView(true, false, qrDataUrl, payload,
                    resolved.bankCode(), displayBank, resolved.accountNumber(), resolved.accountHolder(),
                    outstanding.toPlainString(), fallbackTransferText, mode, status,
                    BankAccount.SetupMethod.MANUAL_ACCOUNT.name(), null,
                    InvoicePaymentService.AMOUNT_CHECK_WARNING);
        }
        return new PaymentQrView(true, false, null, null,
                resolved.bankCode(), displayBank, resolved.accountNumber(), resolved.accountHolder(),
                outstanding.toPlainString(), fallbackTransferText, mode, status,
                resolvedMethod, resolved.qrImageUrl(), null);
    }

    /**
     * Full 10-step bank reconciliation webhook processor.
     * Authenticated strictly via X-Webhook-Secret verified against stored SHA-256 hash.
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public WebhookResult processWebhook(Integer propertyId, String secretHeader, WebhookPayload payload) {
        var cfg = configs.findByPropertyId(propertyId)
                .orElseThrow(() -> new ResourceNotFoundException("Chưa có cấu hình đối soát cho nhà trọ này."));

        if (cfg.getReconciliationMode() != ReconciliationMode.WEBHOOK || cfg.getWebhookSecretHash() == null) {
            cfg.setReconciliationStatus(ReconciliationStatus.ERROR);
            cfg.setLastWebhookError("Webhook chưa được kích hoạt hoặc chưa có Webhook Secret.");
            cfg.setUpdatedAt(Instant.now());
            configs.saveAndFlush(cfg);
            throw new AppException("Đối soát tự động chưa được cấu hình cho nhà trọ này.", HttpStatus.FORBIDDEN);
        }

        if (secretHeader == null || secretHeader.isBlank()
                || !MessageDigest.isEqual(
                        sha256Hex(secretHeader.trim()).getBytes(StandardCharsets.UTF_8),
                        cfg.getWebhookSecretHash().getBytes(StandardCharsets.UTF_8))) {
            cfg.setReconciliationStatus(ReconciliationStatus.ERROR);
            cfg.setLastWebhookError("Xác thực Webhook Secret không hợp lệ.");
            cfg.setUpdatedAt(Instant.now());
            configs.saveAndFlush(cfg);
            throw new AppException("Xác thực Webhook thất bại.", HttpStatus.UNAUTHORIZED);
        }

        if (payload == null || payload.externalTxId() == null || payload.externalTxId().isBlank()
                || payload.amount() == null || payload.amount().signum() <= 0) {
            throw new BadRequestException("Dữ liệu giao dịch webhook không hợp lệ.");
        }

        String externalTxId = payload.externalTxId().trim();
        var existingTx = transactions.findByPropertyIdAndExternalTxId(propertyId, externalTxId).orElse(null);
        if (existingTx != null) {
            return new WebhookResult(true, existingTx.getStatus().name(), existingTx.getId(), existingTx.getBillId(),
                    existingTx.getAppliedAmount().toPlainString(), existingTx.getOverpaymentAmount().toPlainString(),
                    "Giao dịch đã được xử lý trước đó (chống trùng webhook).");
        }

        if (cfg.getAccountNumber() != null && payload.accountNumber() != null && !payload.accountNumber().isBlank()) {
            String expectedAcc = cfg.getAccountNumber().replaceAll("\\s+", "");
            String receivedAcc = payload.accountNumber().replaceAll("\\s+", "");
            if (!expectedAcc.equalsIgnoreCase(receivedAcc)) {
                throw new BadRequestException("Tài khoản nhận trong giao dịch không khớp cấu hình nhà trọ.");
            }
        }

        Instant now = Instant.now();
        LocalDate txDate = payload.transactionDate() != null ? payload.transactionDate() : RoomTenancyService.today();
        String memo = payload.transferContent() == null ? "" : payload.transferContent().trim();

        RoomBill matchedBill = findMatchingBill(propertyId, memo);
        var tx = new BankReconciliationTransaction();
        tx.setPropertyId(propertyId);
        tx.setOwnerId(cfg.getOwnerId());
        tx.setExternalTxId(externalTxId);
        tx.setProvider(payload.provider() != null ? payload.provider().trim() : cfg.getReconciliationProvider());
        tx.setAccountNumber(payload.accountNumber() != null ? payload.accountNumber().trim() : cfg.getAccountNumber());
        tx.setAmount(payload.amount());
        tx.setTransferContent(memo.length() > 500 ? memo.substring(0, 500) : memo);
        tx.setTransactionDate(txDate);
        tx.setReceivedAt(now);

        cfg.setReconciliationStatus(ReconciliationStatus.CONNECTED);
        cfg.setLastWebhookAt(now);
        cfg.setLastWebhookError(null);
        cfg.setUpdatedAt(now);
        configs.saveAndFlush(cfg);

        if (matchedBill == null || matchedBill.getIssuedAt() == null) {
            tx.setStatus(Status.UNMATCHED);
            tx.setAppliedAmount(BigDecimal.ZERO);
            tx.setOverpaymentAmount(BigDecimal.ZERO);
            tx = transactions.saveAndFlush(tx);
            events.publishEvent(new ViewingUpdates.Changed(cfg.getOwnerId(),"payment.transaction.updated",tx.getId()));
            return new WebhookResult(false, Status.UNMATCHED.name(), tx.getId(), null, "0", "0",
                    "Không tìm thấy mã thanh toán khớp — đã đưa vào danh sách giao dịch chưa đối soát.");
        }

        return applyTransactionToBill(tx, matchedBill, cfg.getOwnerId());
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public WebhookResult assignUnmatchedTransaction(Long txId, Long billId) {
        Integer ownerId = auth.getCurrentUser().getUserId();
        var tx = transactions.findByIdAndOwnerId(txId, ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy giao dịch cần đối soát."));
        if (tx.getStatus() != Status.UNMATCHED) {
            throw new AppException("Giao dịch này đã được đối soát trước đó.", HttpStatus.CONFLICT);
        }
        if("SEPAY_PERSONAL".equals(tx.getProvider()) && sepayTransactions.findById(tx.getExternalTxId())
                .map(log->"INVOICE_IDENTITY_MISSING".equals(log.getOutcome())).orElse(false))
            throw new BadRequestException("Giao dịch thiếu mã tham chiếu ngân hàng ổn định. Hãy kiểm tra giao dịch SePay trước khi ghi nhận thủ công để tránh thu trùng.");
        var bill = bills.findByIdAndOwnerId(billId, ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phiếu thu."));
        if (bill.getIssuedAt() == null) {
            throw new BadRequestException("Chỉ có thể gắn giao dịch vào phiếu đã phát hành.");
        }
        if (!Objects.equals(bill.getPropertyId(), tx.getPropertyId())) {
            throw new BadRequestException("Phiếu thu không thuộc cùng nhà trọ với giao dịch.");
        }
        return applyTransactionToBill(tx, bill, ownerId);
    }

    /** Called only after the existing SePay webhook/API authentication and owner/connection locks. */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public boolean processSepayTransfer(int owner, String reference, String account, BigDecimal amount, String memo, LocalDate paidOn, boolean stableReference) {
        var found=new LinkedHashMap<Long,RoomBill>();
        var matcher=PAYMENT_CODE_TOKEN.matcher(Objects.toString(memo, ""));
        while(matcher.find()) bills.findByOwnerIdAndPaymentCodeIgnoreCase(owner,matcher.group(1))
            .ifPresent(bill->found.put(bill.getId(),bill));
        if(found.isEmpty())return false;
        if(sepayTransactions.existsById(reference))return true;
        var bill=found.values().iterator().next();
        var log=new DepositTransactionLog();log.setReference(reference);log.setOwnerId(owner);log.setAmount(amount);
        log.setAccountNumber(account);log.setOrderCode(bill.getPaymentCode());log.setReceivedAt(Instant.now());
        log.setOutcome("INVOICE_REVIEW");sepayTransactions.saveAndFlush(log);
        boolean ambiguous=found.size()!=1 || Pattern.compile("(?i)(?<![A-Z0-9])COC[A-F0-9]{20}(?![A-Z0-9])").matcher(memo).find();
        var snap=snapshots.findByInvoiceId(bill.getId()).orElse(null);
        var connection=sepayConnections.findById(owner).orElse(null);
        var linkedBanks=bankAccounts.findByLandlordIdAndSepayAccountIdIsNotNull(owner);
        var tx=new BankReconciliationTransaction();tx.setPropertyId(bill.getPropertyId());tx.setOwnerId(owner);
        tx.setExternalTxId(reference);tx.setProvider("SEPAY_PERSONAL");tx.setAccountNumber(account);tx.setAmount(amount);
        tx.setTransferContent(memo.length()>500?memo.substring(0,500):memo);tx.setReceivedAt(Instant.now());
        tx.setTransactionDate(paidOn!=null?paidOn:RoomTenancyService.today());tx.setStatus(Status.UNMATCHED);
        boolean accountMatches=snap!=null && account.equals(snap.getAccountNumber()) &&
            SepayLinkService.matchesAny(connection,linkedBanks,snap.getBankBin(),snap.getBankCode(),account);
        boolean dateMatches=paidOn!=null && !paidOn.isAfter(RoomTenancyService.today()) && bill.getIssuedAt()!=null &&
            !paidOn.isBefore(bill.getIssuedAt().atZone(java.time.ZoneId.of("Asia/Ho_Chi_Minh")).toLocalDate());
        if(ambiguous || !accountMatches || !stableReference || !dateMatches || bill.getIssuedAt()==null || bill.isCancelled()) {
            log.setOutcome(ambiguous?"INVOICE_AMBIGUOUS":!stableReference?"INVOICE_IDENTITY_MISSING":!accountMatches?"INVOICE_ACCOUNT_MISMATCH":!dateMatches?"INVOICE_DATE_REVIEW":"INVOICE_NOT_PAYABLE");
            transactions.saveAndFlush(tx);
            audit.record(owner,null,"SEPAY_REQUIRES_REVIEW","INVOICE",String.valueOf(bill.getId()),log.getOutcome()+" · "+reference);
            notices.send(users.findById(owner).orElseThrow(),"BILLING","PAYMENT_REVIEW","Giao dịch SePay cần kiểm tra",
                "Nhận giao dịch "+amount.toPlainString()+" đ có mã hóa đơn "+bill.getPaymentCode()+" nhưng chưa tự ghi nhận. Lý do: "+log.getOutcome()+". Kiểm tra giao dịch và lịch sử thanh toán trước khi xử lý.",
                null,"/host/billing?propertyId="+bill.getPropertyId()+"&billId="+bill.getId(),bill.getId().intValue(),null,null);
            events.publishEvent(new ViewingUpdates.Changed(owner,"invoice.updated",bill.getId()));return true;
        }
        var outcome=applyTransactionToBill(tx,bill,owner);
        log.setOutcome("INVOICE_"+outcome.status());
        audit.record(owner,null,"SEPAY_RECONCILED","INVOICE",String.valueOf(bill.getId()),"SePay "+reference+" · "+outcome.appliedAmount()+" VND");
        notices.send(users.findById(owner).orElseThrow(),"BILLING","PAYMENT_CONFIRMED","SePay đã đối soát hóa đơn "+bill.getPaymentCode(),
            "Đã ghi nhận "+outcome.appliedAmount()+" đ. Tiền chuyển thừa cần xử lý: "+outcome.overpaymentAmount()+" đ.",
            null,"/host/billing?propertyId="+bill.getPropertyId()+"&billId="+bill.getId(),bill.getId().intValue(),null,null);
        return true;
    }

    private WebhookResult applyTransactionToBill(BankReconciliationTransaction tx, RoomBill bill, Integer ownerId) {
        users.findForRegistrationUpdate(ownerId).orElseThrow();
        bill=bills.lockForReconciliation(bill.getId(),ownerId).orElseThrow();
        entityManager.refresh(bill,jakarta.persistence.LockModeType.PESSIMISTIC_WRITE);
        if(bill.isCancelled() || bill.getIssuedAt()==null)throw new BadRequestException("Hóa đơn không còn đủ điều kiện ghi nhận thanh toán.");
        BigDecimal outstanding = bill.getTotalAmount().subtract(bill.getPaidAmount()).max(BigDecimal.ZERO);
        BigDecimal incoming = tx.getAmount();
        BigDecimal applied = incoming.min(outstanding);
        BigDecimal overpayment = incoming.subtract(applied).max(BigDecimal.ZERO);

        tx.setBillId(bill.getId());
        tx.setMatchedPaymentCode(bill.getPaymentCode());
        tx.setAppliedAmount(applied);
        tx.setOverpaymentAmount(overpayment);
        tx.setStatus(overpayment.signum() > 0 ? Status.OVERPAID : Status.MATCHED);
        tx = transactions.saveAndFlush(tx);

        if (applied.signum() > 0) {
            String reqKey = UUID.nameUUIDFromBytes(("webhook-" + tx.getPropertyId() + "-" + tx.getExternalTxId())
                    .getBytes(StandardCharsets.UTF_8)).toString();
            if (payments.findByBillIdAndRequestKey(bill.getId(), reqKey).isEmpty()) {
                var payment = new RoomBillPayment();
                payment.setBillId(bill.getId());
                payment.setRequestKey(reqKey);
                payment.setAmount(applied);
                payment.setPaidOn(tx.getTransactionDate());
                payment.setMethod(RoomBillPayment.Method.TRANSFER);
                payment.setPaymentSource("SEPAY_PERSONAL".equals(tx.getProvider())?RoomBillPayment.Source.SEPAY_TRANSFER:RoomBillPayment.Source.MANUAL_HOST);
                payment.setConfirmedAt(Instant.now());
                String note = "Đối soát tự động (" + (tx.getProvider() != null ? tx.getProvider() : "Bank")
                        + " #" + tx.getExternalTxId() + ")"
                        + (overpayment.signum() > 0 ? " · Tiền thừa cần xử lý: " + overpayment.toPlainString() + " đ" : "");
                payment.setNote(note.length() > 400 ? note.substring(0, 400) : note);
                payment.setRecordedAt(Instant.now());
                payments.save(payment);

                bill.setPaidAmount(bill.getPaidAmount().add(applied));
                if (overpayment.signum() > 0) {
                    bill.setOverpaidAmount(bill.effectiveOverpaidAmount().add(overpayment));
                }
                bills.saveAndFlush(bill);
                notificationService.notifyPaymentConfirmed(bill, payment);
            }
        } else if (overpayment.signum() > 0) {
            bill.setOverpaidAmount(bill.effectiveOverpaidAmount().add(overpayment));
            bills.saveAndFlush(bill);
        }

        // Broadcast SSE refresh to both host and tenant without full-page reload
        events.publishEvent(new ViewingUpdates.Changed(ownerId,"invoice.updated",bill.getId()));
        if (bill.getTenantUserId() != null) {
            events.publishEvent(new ViewingUpdates.Changed(bill.getTenantUserId(),"invoice.updated",bill.getId()));
        }

        return new WebhookResult(false, tx.getStatus().name(), tx.getId(), bill.getId(),
                applied.toPlainString(), overpayment.toPlainString(),
                overpayment.signum() > 0
                        ? "Đã đối soát đủ hóa đơn và ghi nhận khoản chuyển thừa cần xử lý."
                        : "Đã đối soát giao dịch và cập nhật công nợ hóa đơn.");
    }

    private RoomBill findMatchingBill(Integer propertyId, String transferContent) {
        if (transferContent == null || transferContent.isBlank()) return null;
        String clean = VietQrService.sanitizeTransferContent(transferContent).toUpperCase(Locale.ROOT);
        Matcher matcher = PAYMENT_CODE_TOKEN.matcher(clean);
        while (matcher.find()) {
            String candidate = matcher.group(1);
            var found = bills.findByPropertyIdAndPaymentCodeIgnoreCase(propertyId, candidate);
            if (found.isPresent()) return found.get();
        }
        return null;
    }

    private Property ownedProperty(Integer propertyId, Integer ownerId) {
        return properties.findById(propertyId)
                .filter(p -> p.getOwner().getUserId().equals(ownerId))
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nhà trọ của bạn."));
    }

    private ConfigSummary toSummary(Integer propertyId, PropertyBillingConfig cfg, long unmatchedCount) {
        String base = backendPublicUrl == null || backendPublicUrl.isBlank() ? "" : backendPublicUrl.trim().replaceFirst("/+$", "");
        String webhookUrl = base + "/api/webhooks/bank-reconciliation/" + propertyId;
        if (cfg == null) {
            return new ConfigSummary(false, null, null, null, null, null, "NH", false,
                    ReconciliationMode.MANUAL, null, ReconciliationStatus.NOT_CONFIGURED,
                    false, null, webhookUrl, null, null, unmatchedCount);
        }
        return new ConfigSummary(
                cfg.isBankConfigured(), cfg.getBankCode(), cfg.getBankBin(), cfg.getBankName(),
                cfg.getAccountNumber(), cfg.getAccountHolder(), cfg.effectiveTransferPrefix(),
                cfg.isRequireQrBeforeSend(), cfg.getReconciliationMode(), cfg.getReconciliationProvider(),
                cfg.getReconciliationStatus(),
                cfg.getWebhookSecretHash() != null && !cfg.getWebhookSecretHash().isBlank(),
                cfg.getWebhookSecretHint(), webhookUrl, cfg.getLastWebhookAt(), cfg.getLastWebhookError(),
                unmatchedCount);
    }

    private TransactionView toTxView(BankReconciliationTransaction tx) {
        return new TransactionView(
                tx.getId(), tx.getBillId(), tx.getExternalTxId(), tx.getProvider(), tx.getAccountNumber(),
                tx.getAmount().toPlainString(), tx.getAppliedAmount().toPlainString(), tx.getOverpaymentAmount().toPlainString(),
                tx.getTransferContent(), tx.getMatchedPaymentCode(), tx.getStatus().name(),
                tx.getTransactionDate(), tx.getReceivedAt());
    }

    private static String generateSecret() {
        byte[] bytes = new byte[24];
        RANDOM.nextBytes(bytes);
        return "nh_whsec_" + Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private static String maskSecret(String raw) {
        if (raw == null || raw.length() <= 8) return "••••••••";
        return raw.substring(0, 6) + "••••" + raw.substring(raw.length() - 4);
    }

    static String sha256Hex(String value) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] digest = md.digest(value.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder();
            for (byte b : digest) sb.append(String.format("%02x", b));
            return sb.toString();
        } catch (Exception ex) {
            throw new IllegalStateException(ex);
        }
    }
}
