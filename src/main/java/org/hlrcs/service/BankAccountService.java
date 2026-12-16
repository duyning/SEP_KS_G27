package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.*;
import org.hlrcs.entity.BankAccount.SetupMethod;
import org.hlrcs.entity.BankAccount.Status;
import org.hlrcs.exception.AppException;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.exception.ResourceNotFoundException;
import org.hlrcs.payment.vietqr.VietQrGenerator;
import org.hlrcs.payment.vietqr.VietQrPayloadGenerator;
import org.hlrcs.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Multi-tenant landlord payment account management service (Manual Payment Confirmation model).
 * Supports MANUAL_ACCOUNT (bank details entered directly) and UPLOADED_QR (landlord-uploaded QR image).
 * Never calls banking verification APIs and never claims accounts are bank-verified.
 */
@Service
@RequiredArgsConstructor
public class BankAccountService {

    private final AuthService auth;
    private final UserRepository users;
    private final BankRepository banks;
    private final BankDirectoryService bankDirectory;
    private final BankAccountRepository accounts;
    private final PropertyRepository properties;
    private final PropertyPaymentSettingRepository propertySettings;
    private final InvoicePaymentSnapshotRepository snapshots;
    private final DepositLogRepository depositLogs;
    private final SepayConnectionRepository sepayConnections;
    private final PaymentAccountResolver accountResolver;
    private final PaymentQrAssetService qrAssetService;
    private final VietQrGenerator vietQrGenerator;
    private final PaymentAuditService audit;
    private final PasswordEncoder passwordEncoder;

    public record AssignedPropertyBrief(Integer propertyId, String name, String mode) {}

    public record BankAccountSummary(
            Long id,
            SetupMethod setupMethod,
            String bankBin,
            String bankCode,
            String bankName,
            String bankShortName,
            String bankLogoUrl,
            String nickname,
            String accountHolder,
            String maskedAccountNumber,
            String qrImageId,
            String qrImageUrl,
            Status status,
            boolean defaultAccount,
            boolean sepaySupported,
            List<AssignedPropertyBrief> assignedProperties,
            long unpaidInvoiceCount,
            long activeDepositCount,
            Instant createdAt,
            Instant updatedAt
    ) {}

    public record BankAccountDetail(
            Long id,
            SetupMethod setupMethod,
            String bankBin,
            String bankCode,
            String bankName,
            String bankShortName,
            String bankLogoUrl,
            String nickname,
            String accountHolder,
            String accountNumber,
            String maskedAccountNumber,
            String qrImageId,
            String qrImageUrl,
            String qrImageDataUrl,
            PaymentQrAssetService.QrRecipient qrRecipient,
            Status status,
            boolean defaultAccount,
            boolean sepaySupported,
            List<AssignedPropertyBrief> assignedProperties,
            long unpaidInvoiceCount,
            long activeDepositCount,
            boolean referencedByInvoices,
            Instant createdAt,
            Instant updatedAt
    ) {}

    public record SummaryMetrics(
            int totalAccounts,
            int activeAccounts,
            int propertiesWithAccount,
            int propertiesWithoutAccount,
            int propertiesWithInvalidAccount
    ) {}

    public record ListResponse(
            SummaryMetrics summary,
            List<BankAccountSummary> accounts
    ) {}

    public record CreateRequest(
            SetupMethod setupMethod,
            String bankBin,
            String bankName,
            String bankCode,
            String accountNumber,
            String accountHolder,
            String nickname,
            String qrImageId,
            Boolean setAsDefault,
            List<Integer> propertyIds
    ) {}

    public record UpdateRequest(
            SetupMethod setupMethod,
            String bankBin,
            String bankName,
            String bankCode,
            String accountNumber,
            String accountHolder,
            String nickname,
            String qrImageId,
            Boolean setAsDefault,
            List<Integer> propertyIds,
            Boolean confirmAccountChange,
            String currentPassword
    ) {}

    public record DeactivateRequest(
            Long replacementBankAccountId,
            Boolean switchAssignedToDefault,
            Boolean forceDeactivate,
            String currentPassword
    ) {}

    public record DeactivateResponse(
            BankAccountSummary account,
            int reassignedPropertiesCount,
            long affectedUnpaidInvoiceCount,
            String warningMessage
    ) {}

    public record StaticQrPreviewRequest(
            String bankBin,
            String accountNumber,
            String accountHolder,
            String nickname
    ) {}

    public record StaticQrPreview(
            Long accountId,
            SetupMethod setupMethod,
            String bankBin,
            String bankCode,
            String bankName,
            String bankShortName,
            String bankLogoUrl,
            String accountNumber,
            String accountHolder,
            String nickname,
            String qrPayload,
            String qrPngDataUrl,
            String note
    ) {}

    @Transactional(readOnly = true)
    public ListResponse listMyAccounts() {
        Integer landlordId = auth.getCurrentUser().getUserId();
        List<BankAccount> myAccounts = accounts.findByLandlordIdOrderByDefaultAccountDescStatusAscCreatedAtDesc(landlordId);
        List<Property> myProperties = properties.findByOwner_UserIdOrderByPropertyIdAsc(landlordId);
        Map<Integer, PropertyPaymentSetting> settingByProp = propertySettings.findByLandlordId(landlordId).stream()
                .collect(Collectors.toMap(PropertyPaymentSetting::getPropertyId, s -> s));

        Map<Long, List<AssignedPropertyBrief>> assignedMap = new HashMap<>();
        int propsWithAccount = 0;
        int propsWithoutAccount = 0;
        int propsInvalid = 0;

        for (Property prop : myProperties) {
            var resolved = accountResolver.resolveForProperty(prop.getPropertyId(), landlordId);
            if (resolved.isValid()) {
                propsWithAccount++;
                if (resolved.bankAccountId() != null) {
                    String mode = resolved.status() == PaymentAccountResolver.ResolutionStatus.VALID_CUSTOM ? "CUSTOM" : "DEFAULT";
                    assignedMap.computeIfAbsent(resolved.bankAccountId(), k -> new ArrayList<>())
                            .add(new AssignedPropertyBrief(prop.getPropertyId(), prop.getName(), mode));
                }
            } else if (resolved.status() == PaymentAccountResolver.ResolutionStatus.INVALID_CUSTOM_INACTIVE) {
                propsInvalid++;
                propsWithoutAccount++;
                PropertyPaymentSetting s = settingByProp.get(prop.getPropertyId());
                if (s != null && s.getBankAccountId() != null) {
                    assignedMap.computeIfAbsent(s.getBankAccountId(), k -> new ArrayList<>())
                            .add(new AssignedPropertyBrief(prop.getPropertyId(), prop.getName(), "CUSTOM_INACTIVE"));
                }
            } else {
                propsWithoutAccount++;
            }
        }

        List<String> bins = myAccounts.stream()
                .map(BankAccount::getBankBin)
                .filter(b -> b != null && !b.isBlank())
                .distinct()
                .toList();
        Map<String, Bank> bankMap = bins.isEmpty() ? Map.of()
                : banks.findAllById(bins).stream().collect(Collectors.toMap(Bank::getBin, b -> b));

        List<BankAccountSummary> summaries = myAccounts.stream()
                .map(acc -> toSummary(acc, acc.getBankBin() != null ? bankMap.get(acc.getBankBin()) : null,
                        assignedMap.getOrDefault(acc.getId(), List.of()),
                        snapshots.countUnpaidInvoicesByBankAccountId(acc.getId())))
                .toList();

        int activeCount = (int) myAccounts.stream().filter(BankAccount::isActive).count();
        var metrics = new SummaryMetrics(myAccounts.size(), activeCount, propsWithAccount, propsWithoutAccount, propsInvalid);
        return new ListResponse(metrics, summaries);
    }

    @Transactional(readOnly = true)
    public BankAccountDetail getMyAccountDetail(Long accountId) {
        Integer landlordId = auth.getCurrentUser().getUserId();
        BankAccount acc = requireOwned(accountId, landlordId);
        Bank bank = acc.getBankBin() != null ? banks.findByBin(acc.getBankBin()).orElse(null) : null;
        List<AssignedPropertyBrief> assigned = resolveAssignedPropertiesForAccount(landlordId, acc.getId());
        long unpaid = snapshots.countUnpaidInvoicesByBankAccountId(acc.getId());
        boolean referenced = snapshots.existsByBankAccountId(acc.getId());
        return toDetail(acc, bank, assigned, unpaid, referenced);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public BankAccountDetail createAccount(CreateRequest req) {
        if (req == null) throw new BadRequestException("Thiếu thông tin tài khoản nhận tiền.");
        User current = auth.getCurrentUser();
        Integer landlordId = lockLandlord(current.getUserId());

        SetupMethod method = req.setupMethod() != null ? req.setupMethod() : SetupMethod.MANUAL_ACCOUNT;
        Bank bank = null;
        String bankBin = null;
        String bankCode = null;
        String bankName = null;
        String cleanAccountNumber = null;
        String cleanHolder = null;
        String qrImageId = null;
        String qrImageUrl = null;
        String cleanNickname = normalizeNickname(req.nickname());

        if (method == SetupMethod.MANUAL_ACCOUNT) {
            bank = validateSupportedBank(req.bankBin());
            bankBin = bank.getBin();
            bankCode = bank.getBankCode();
            bankName = bank.getName();
            cleanAccountNumber = validateAccountNumber(req.accountNumber());
            cleanHolder = validateAccountHolder(req.accountHolder());

            if (accounts.existsByLandlordIdAndBankBinAndAccountNumber(landlordId, bankBin, cleanAccountNumber)) {
                throw new AppException("Tài khoản ngân hàng này đã tồn tại trong danh sách của bạn.", HttpStatus.CONFLICT);
            }
        } else {
            // UPLOADED_QR: QR image is required; decode VietQR if possible and check conflicts against manual input
            PaymentQrAsset asset = qrAssetService.requireOwnedAsset(req.qrImageId(), landlordId);
            qrImageId = asset.getId();
            qrImageUrl = PaymentQrAssetService.assetUrl(qrImageId);
            var decodedQr = qrAssetService.getRecipient(qrImageId, landlordId).orElse(null);

            if (req.bankBin() != null && !req.bankBin().isBlank()) {
                bank = bankDirectory.findSupportedBankByBinOrCode(req.bankBin()).orElse(null);
                if (bank != null) {
                    bankBin = bank.getBin();
                    bankCode = bank.getBankCode();
                    bankName = bank.getName();
                } else {
                    String rawBin = VietQrPayloadGenerator.normalizeBin(req.bankBin());
                    if (rawBin.matches("\\d{6}")) {
                        bankBin = rawBin;
                    }
                }
            }
            if (bankName == null && req.bankName() != null && !req.bankName().isBlank()) {
                bankName = trimMax(req.bankName(), 200);
            }
            if (bankCode == null && req.bankCode() != null && !req.bankCode().isBlank()) {
                bankCode = trimMax(req.bankCode().toUpperCase(Locale.ROOT), 32);
            }
            if (req.accountNumber() != null && !req.accountNumber().isBlank()) {
                cleanAccountNumber = validateAccountNumber(req.accountNumber());
            }
            if (req.accountHolder() != null && !req.accountHolder().isBlank()) {
                cleanHolder = validateAccountHolder(req.accountHolder());
            }
            if (decodedQr != null) {
                if (bankBin != null && !bankBin.equals(decodedQr.bankBin())) {
                    throw new BadRequestException(String.format(
                            "Ngân hàng bạn chọn (BIN %s) không khớp với mã ngân hàng trích xuất từ ảnh mã QR (%s - BIN %s). Vui lòng kiểm tra và giải quyết xung đột trước khi lưu.",
                            bankBin,
                            decodedQr.bankShortName() != null ? decodedQr.bankShortName() : decodedQr.bankBin(),
                            decodedQr.bankBin()));
                }
                if (cleanAccountNumber != null && !cleanAccountNumber.equalsIgnoreCase(decodedQr.accountNumber())) {
                    throw new BadRequestException(
                            "Số tài khoản bạn nhập không khớp với số tài khoản trích xuất từ ảnh mã QR đã tải lên. Vui lòng kiểm tra và thống nhất thông tin trước khi lưu.");
                }
            }
            if (bankBin != null && cleanAccountNumber != null
                    && accounts.existsByLandlordIdAndBankBinAndAccountNumber(landlordId, bankBin, cleanAccountNumber)) {
                throw new AppException("Tài khoản ngân hàng này đã tồn tại trong danh sách của bạn.", HttpStatus.CONFLICT);
            }
        }

        List<Property> targetProperties = resolveOwnedProperties(landlordId, req.propertyIds());

        boolean makeDefault = req.setAsDefault() != null
                ? req.setAsDefault()
                : accounts.findByLandlordIdAndDefaultAccountTrueAndStatus(landlordId, Status.ACTIVE).isEmpty();

        Instant now = Instant.now();
        if (makeDefault) {
            clearExistingDefaults(landlordId, null, now);
        }

        BankAccount acc = new BankAccount();
        acc.setLandlordId(landlordId);
        acc.setSetupMethod(method);
        acc.setBankBin(bankBin);
        acc.setBankCode(bankCode);
        acc.setBankName(bankName);
        acc.setAccountNumber(cleanAccountNumber);
        acc.setAccountHolder(cleanHolder);
        acc.setNickname(cleanNickname);
        acc.setQrImageId(qrImageId);
        acc.setQrImageUrl(qrImageUrl);
        acc.setStatus(Status.ACTIVE);
        acc.setDefaultAccount(makeDefault);
        acc.syncDefaultGuard();
        attachSepayMatchIfPresent(acc, landlordId, now);
        acc.setCreatedAt(now);
        acc.setUpdatedAt(now);
        acc = accounts.saveAndFlush(acc);

        if (!targetProperties.isEmpty()) {
            assignAccountToProperties(landlordId, acc.getId(), targetProperties, now);
        }

        audit.record(landlordId, landlordId, "PAYMENT_ACCOUNT_CREATED", "PAYMENT_ACCOUNT", String.valueOf(acc.getId()),
                String.format("Thêm thông tin nhận tiền (%s) %s%s, gán %d nhà trọ",
                        method.name(),
                        describeForAudit(acc, bank),
                        makeDefault ? " [Mặc định]" : "",
                        targetProperties.size()));

        return toDetail(acc, bank, resolveAssignedPropertiesForAccount(landlordId, acc.getId()), 0L, false);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public BankAccountDetail updateAccount(Long accountId, UpdateRequest req) {
        if (req == null) throw new BadRequestException("Thiếu thông tin cập nhật tài khoản nhận tiền.");
        User current = auth.getCurrentUser();
        Integer landlordId = lockLandlord(current.getUserId());
        BankAccount acc = requireOwned(accountId, landlordId);
        if (!acc.isActive()) {
            throw new AppException("Không thể chỉnh sửa tài khoản đã ngừng sử dụng.", HttpStatus.CONFLICT);
        }

        SetupMethod method = req.setupMethod() != null ? req.setupMethod() : acc.effectiveSetupMethod();
        Bank bank = null;
        String bankBin = null;
        String bankCode = null;
        String bankName = null;
        String cleanAccountNumber = null;
        String cleanHolder = null;
        String nextQrImageId = null;
        String nextQrImageUrl = null;
        String cleanNickname = normalizeNickname(req.nickname());

        if (method == SetupMethod.MANUAL_ACCOUNT) {
            bank = validateSupportedBank(req.bankBin());
            bankBin = bank.getBin();
            bankCode = bank.getBankCode();
            bankName = bank.getName();
            cleanAccountNumber = validateAccountNumber(req.accountNumber());
            cleanHolder = validateAccountHolder(req.accountHolder());
        } else {
            String candidateQrId = req.qrImageId() != null && !req.qrImageId().isBlank()
                    ? req.qrImageId().trim()
                    : acc.getQrImageId();
            PaymentQrAsset asset = qrAssetService.requireOwnedAsset(candidateQrId, landlordId);
            nextQrImageId = asset.getId();
            nextQrImageUrl = PaymentQrAssetService.assetUrl(nextQrImageId);
            var decodedQr = qrAssetService.getRecipient(nextQrImageId, landlordId).orElse(null);

            if (req.bankBin() != null && !req.bankBin().isBlank()) {
                bank = bankDirectory.findSupportedBankByBinOrCode(req.bankBin()).orElse(null);
                if (bank != null) {
                    bankBin = bank.getBin();
                    bankCode = bank.getBankCode();
                    bankName = bank.getName();
                } else {
                    String rawBin = VietQrPayloadGenerator.normalizeBin(req.bankBin());
                    if (rawBin.matches("\\d{6}")) {
                        bankBin = rawBin;
                    }
                }
            }
            if (bankName == null && req.bankName() != null && !req.bankName().isBlank()) {
                bankName = trimMax(req.bankName(), 200);
            }
            if (bankCode == null && req.bankCode() != null && !req.bankCode().isBlank()) {
                bankCode = trimMax(req.bankCode().toUpperCase(Locale.ROOT), 32);
            }
            if (req.accountNumber() != null && !req.accountNumber().isBlank()) {
                cleanAccountNumber = validateAccountNumber(req.accountNumber());
            }
            if (req.accountHolder() != null && !req.accountHolder().isBlank()) {
                cleanHolder = validateAccountHolder(req.accountHolder());
            }
            if (decodedQr != null) {
                if (bankBin != null && !bankBin.equals(decodedQr.bankBin())) {
                    throw new BadRequestException(String.format(
                            "Ngân hàng bạn chọn (BIN %s) không khớp với mã ngân hàng trích xuất từ ảnh mã QR (%s - BIN %s). Vui lòng kiểm tra và giải quyết xung đột trước khi lưu.",
                            bankBin,
                            decodedQr.bankShortName() != null ? decodedQr.bankShortName() : decodedQr.bankBin(),
                            decodedQr.bankBin()));
                }
                if (cleanAccountNumber != null && !cleanAccountNumber.equalsIgnoreCase(decodedQr.accountNumber())) {
                    throw new BadRequestException(
                            "Số tài khoản bạn nhập không khớp với số tài khoản trích xuất từ ảnh mã QR đã tải lên. Vui lòng kiểm tra và thống nhất thông tin trước khi lưu.");
                }
            }
        }

        boolean recipientChanged = acc.effectiveSetupMethod() != method
                || !Objects.equals(acc.getBankBin(), bankBin)
                || !Objects.equals(acc.getAccountNumber(), cleanAccountNumber)
                || !Objects.equals(acc.getAccountHolder(), cleanHolder)
                || !Objects.equals(acc.getQrImageId(), nextQrImageId);

        if (recipientChanged) {
            verifyStepUpForSensitiveChange(current, req.confirmAccountChange(), req.currentPassword());
        }

        if (bankBin != null && cleanAccountNumber != null
                && accounts.existsByLandlordIdAndBankBinAndAccountNumberAndIdNot(landlordId, bankBin, cleanAccountNumber, acc.getId())) {
            throw new AppException("Số tài khoản này tại ngân hàng đã chọn đã tồn tại.", HttpStatus.CONFLICT);
        }

        String previousQrImageId = acc.getQrImageId();
        Instant now = Instant.now();
        boolean makeDefault = req.setAsDefault() != null ? req.setAsDefault() : acc.isDefaultAccount();
        if (makeDefault && !acc.isDefaultAccount()) {
            clearExistingDefaults(landlordId, acc.getId(), now);
        }

        acc.setSetupMethod(method);
        acc.setBankBin(bankBin);
        acc.setBankCode(bankCode);
        acc.setBankName(bankName);
        acc.setAccountNumber(cleanAccountNumber);
        acc.setAccountHolder(cleanHolder);
        acc.setNickname(cleanNickname);
        acc.setQrImageId(nextQrImageId);
        acc.setQrImageUrl(nextQrImageUrl);
        acc.setDefaultAccount(makeDefault);
        acc.syncDefaultGuard();
        if (recipientChanged) {
            acc.setSepayAccountId(null);
            acc.setSepayCursor(null);
            attachSepayMatchIfPresent(acc, landlordId, now);
        }
        acc.setUpdatedAt(now);
        acc = accounts.saveAndFlush(acc);

        // Preserve old QR image if referenced by any issued invoice snapshot; clean up only if unreferenced
        if (previousQrImageId != null && !previousQrImageId.equals(nextQrImageId)) {
            qrAssetService.deleteIfUnreferenced(previousQrImageId, landlordId, acc.getId());
        }

        if (req.propertyIds() != null) {
            List<Property> targetProperties = resolveOwnedProperties(landlordId, req.propertyIds());
            assignAccountToProperties(landlordId, acc.getId(), targetProperties, now);
        }

        audit.record(landlordId, landlordId, "PAYMENT_ACCOUNT_UPDATED", "PAYMENT_ACCOUNT", String.valueOf(acc.getId()),
                String.format("Cập nhật thông tin nhận tiền (%s) %s%s",
                        method.name(),
                        describeForAudit(acc, bank),
                        recipientChanged ? " [Đã xác nhận đổi thông tin nhận tiền]" : ""));

        return toDetail(acc, bank, resolveAssignedPropertiesForAccount(landlordId, acc.getId()),
                snapshots.countUnpaidInvoicesByBankAccountId(acc.getId()),
                snapshots.existsByBankAccountId(acc.getId()));
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public BankAccountSummary setDefaultAccount(Long accountId) {
        User current = auth.getCurrentUser();
        Integer landlordId = lockLandlord(current.getUserId());
        BankAccount acc = requireOwned(accountId, landlordId);
        if (!acc.isActive()) {
            throw new AppException("Chỉ có thể đặt tài khoản đang hoạt động làm mặc định.", HttpStatus.CONFLICT);
        }

        Instant now = Instant.now();
        clearExistingDefaults(landlordId, acc.getId(), now);
        acc.setDefaultAccount(true);
        acc.syncDefaultGuard();
        acc.setUpdatedAt(now);
        acc = accounts.saveAndFlush(acc);

        Bank bank = acc.getBankBin() != null ? banks.findByBin(acc.getBankBin()).orElse(null) : null;
        audit.record(landlordId, landlordId, "PAYMENT_ACCOUNT_SET_DEFAULT", "PAYMENT_ACCOUNT", String.valueOf(acc.getId()),
                "Đặt tài khoản nhận tiền mặc định: " + describeForAudit(acc, bank));

        return toSummary(acc, bank, resolveAssignedPropertiesForAccount(landlordId, acc.getId()),
                snapshots.countUnpaidInvoicesByBankAccountId(acc.getId()));
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public DeactivateResponse deactivateAccount(Long accountId, DeactivateRequest req) {
        User current = auth.getCurrentUser();
        Integer landlordId = lockLandlord(current.getUserId());
        BankAccount acc = requireOwned(accountId, landlordId);
        if (!acc.isActive()) {
            Bank bank = acc.getBankBin() != null ? banks.findByBin(acc.getBankBin()).orElse(null) : null;
            long unpaid = snapshots.countUnpaidInvoicesByBankAccountId(acc.getId());
            return new DeactivateResponse(
                    toSummary(acc, bank, resolveAssignedPropertiesForAccount(landlordId, acc.getId()), unpaid),
                    0, unpaid, "Tài khoản này đã ngừng sử dụng trước đó.");
        }

        if (req != null && req.currentPassword() != null && !req.currentPassword().isBlank()) {
            verifyPasswordIfApplicable(current, req.currentPassword());
        }

        List<PropertyPaymentSetting> directSettings = propertySettings.findByLandlordIdAndBankAccountId(landlordId, acc.getId())
                .stream().filter(s -> !s.isUseDefaultAccount()).toList();
        long unpaidCount = snapshots.countUnpaidInvoicesByBankAccountId(acc.getId());
        long activeDeposits = countActiveTransferDeposits(landlordId, acc);

        Instant now = Instant.now();
        int reassignedCount = 0;

        if (!directSettings.isEmpty()) {
            if (req != null && req.replacementBankAccountId() != null) {
                if (req.replacementBankAccountId().equals(acc.getId())) {
                    throw new BadRequestException("Tài khoản thay thế phải khác tài khoản đang ngừng sử dụng.");
                }
                BankAccount replacement = requireOwned(req.replacementBankAccountId(), landlordId);
                if (!replacement.isActive()) {
                    throw new BadRequestException("Tài khoản thay thế phải đang ở trạng thái hoạt động.");
                }
                for (PropertyPaymentSetting setting : directSettings) {
                    setting.setBankAccountId(replacement.getId());
                    setting.setUseDefaultAccount(false);
                    setting.setUpdatedAt(now);
                    propertySettings.save(setting);
                    reassignedCount++;
                }
            } else if (req != null && Boolean.TRUE.equals(req.switchAssignedToDefault())) {
                for (PropertyPaymentSetting setting : directSettings) {
                    setting.setBankAccountId(null);
                    setting.setUseDefaultAccount(true);
                    setting.setUpdatedAt(now);
                    propertySettings.save(setting);
                    reassignedCount++;
                }
            } else if (req == null || !Boolean.TRUE.equals(req.forceDeactivate())) {
                StringBuilder extra = new StringBuilder();
                if (unpaidCount > 0) extra.append(" và còn ").append(unpaidCount).append(" hóa đơn chưa thanh toán đủ");
                if (activeDeposits > 0) extra.append(" và ").append(activeDeposits).append(" đơn đặt cọc đang chờ chuyển khoản");
                throw new AppException(
                        String.format("Tài khoản này đang được gán riêng cho %d nhà trọ%s. Vui lòng chọn tài khoản thay thế hoặc xác nhận ngừng sử dụng (nhà trọ sẽ cần cấu hình lại trước khi nhận đặt cọc hoặc phát hành hóa đơn chuyển khoản mới).",
                                directSettings.size(),
                                extra.toString()),
                        HttpStatus.CONFLICT);
            }
        }

        acc.setStatus(Status.INACTIVE);
        acc.setDefaultAccount(false);
        acc.syncDefaultGuard();
        acc.setUpdatedAt(now);
        acc = accounts.saveAndFlush(acc);

        Bank bank = acc.getBankBin() != null ? banks.findByBin(acc.getBankBin()).orElse(null) : null;
        audit.record(landlordId, landlordId, "PAYMENT_ACCOUNT_DEACTIVATED", "PAYMENT_ACCOUNT", String.valueOf(acc.getId()),
                String.format("Ngừng sử dụng tài khoản %s; chuyển %d nhà trọ; còn %d hóa đơn chưa thu đủ; %d đơn cọc chờ chuyển khoản",
                        describeForAudit(acc, bank), reassignedCount, unpaidCount, activeDeposits));

        String warning = null;
        if (unpaidCount > 0 && activeDeposits > 0) {
            warning = String.format("Lưu ý: Có %d hóa đơn đã phát hành còn công nợ và %d đơn đặt cọc đang chờ chuyển khoản vẫn giữ nguyên thông tin nhận tiền đã chốt (snapshot không thay đổi).", unpaidCount, activeDeposits);
        } else if (unpaidCount > 0) {
            warning = String.format("Lưu ý: Có %d hóa đơn đã phát hành trước đó còn công nợ vẫn giữ nguyên thông tin nhận tiền đã chốt (snapshot không thay đổi).", unpaidCount);
        } else if (activeDeposits > 0) {
            warning = String.format("Lưu ý: Có %d đơn đặt cọc đang chờ chuyển khoản vẫn giữ nguyên thông tin nhận tiền đã tạo.", activeDeposits);
        }
        return new DeactivateResponse(
                toSummary(acc, bank, resolveAssignedPropertiesForAccount(landlordId, acc.getId()), unpaidCount),
                reassignedCount,
                unpaidCount,
                warning
        );
    }

    @Transactional(readOnly = true)
    public StaticQrPreview generateStaticQrPreview(Long accountId) {
        Integer landlordId = auth.getCurrentUser().getUserId();
        BankAccount acc = requireOwned(accountId, landlordId);
        Bank bank = acc.getBankBin() != null ? banks.findByBin(acc.getBankBin()).orElse(null) : null;
        String bankCode = bank != null ? bank.getBankCode() : acc.getBankCode();
        String bankName = bank != null ? bank.getName() : acc.getBankName();
        String shortName = bank != null ? bank.getShortName() : (bankName != null ? bankName : bankCode);
        String logoUrl = bank != null ? bank.getLogoUrl() : null;

        if (acc.isUploadedQr()) {
            String dataUrl = qrAssetService.toDataUrl(acc.getQrImageId());
            if (dataUrl == null) {
                throw new ResourceNotFoundException("Không tìm thấy ảnh mã QR đã tải lên cho tài khoản này.");
            }
            return new StaticQrPreview(
                    acc.getId(),
                    SetupMethod.UPLOADED_QR,
                    acc.getBankBin(),
                    bankCode,
                    bankName,
                    shortName,
                    logoUrl,
                    acc.getAccountNumber(),
                    acc.getAccountHolder(),
                    acc.getNickname(),
                    null,
                    dataUrl,
                    PaymentQrAssetService.UPLOADED_QR_FIXED_AMOUNT_WARNING
            );
        }

        // MANUAL_ACCOUNT: Static VietQR without amount (Point of Initiation = 11)
        var qr = vietQrGenerator.generate(new VietQrGenerator.Request(
                acc.getBankBin(), bankCode, bankName, shortName, logoUrl,
                acc.getAccountNumber(), acc.getAccountHolder(), null, null
        ), 280);

        return new StaticQrPreview(
                acc.getId(),
                SetupMethod.MANUAL_ACCOUNT,
                acc.getBankBin(),
                bankCode,
                bankName,
                shortName,
                logoUrl,
                acc.getAccountNumber(),
                acc.getAccountHolder(),
                acc.getNickname(),
                qr.qrPayload(),
                qr.qrPngDataUrl(),
                "Mã VietQR mẫu không kèm số tiền để đối chiếu thông tin người nhận trên ứng dụng ngân hàng."
        );
    }

    @Transactional(readOnly = true)
    public StaticQrPreview generateDraftStaticQrPreview(StaticQrPreviewRequest req) {
        if (req == null) throw new BadRequestException("Thiếu thông tin tài khoản để tạo mã QR xem trước.");
        auth.getCurrentUser();
        Bank bank = validateSupportedBank(req.bankBin());
        String cleanAccountNumber = validateAccountNumber(req.accountNumber());
        String cleanHolder = validateAccountHolder(req.accountHolder());
        String cleanNickname = normalizeNickname(req.nickname());

        var qr = vietQrGenerator.generate(new VietQrGenerator.Request(
                bank.getBin(), bank.getBankCode(), bank.getName(), bank.getShortName(), bank.getLogoUrl(),
                cleanAccountNumber, cleanHolder, null, null
        ), 240);

        return new StaticQrPreview(
                null,
                SetupMethod.MANUAL_ACCOUNT,
                bank.getBin(),
                bank.getBankCode(),
                bank.getName(),
                bank.getShortName(),
                bank.getLogoUrl(),
                cleanAccountNumber,
                cleanHolder,
                cleanNickname,
                qr.qrPayload(),
                qr.qrPngDataUrl(),
                "Mã VietQR mẫu không kèm số tiền (tạo cục bộ theo chuẩn NAPAS 247) để đối chiếu thông tin người nhận."
        );
    }

    private BankAccount requireOwned(Long accountId, Integer landlordId) {
        return accounts.findByIdAndLandlordId(accountId, landlordId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài khoản nhận tiền thuộc quyền quản lý của bạn."));
    }

    private Integer lockLandlord(Integer landlordId) {
        users.findForRegistrationUpdate(landlordId).orElseThrow();
        return landlordId;
    }

    private Bank validateSupportedBank(String bankBinOrCode) {
        if (bankBinOrCode == null || bankBinOrCode.isBlank()) {
            throw new BadRequestException("Vui lòng chọn ngân hàng nhận tiền.");
        }
        return bankDirectory.findSupportedBankByBinOrCode(bankBinOrCode)
                .filter(Bank::isActive)
                .orElseThrow(() -> new BadRequestException("Ngân hàng đã chọn không tồn tại trong danh mục hỗ trợ VietQR."));
    }

    private String validateAccountNumber(String raw) {
        String clean = VietQrPayloadGenerator.normalizeAccountNumber(raw);
        if (clean.isBlank()) {
            throw new BadRequestException("Số tài khoản ngân hàng không được để trống.");
        }
        if (!clean.matches("[A-Za-z0-9]{4,32}")) {
            throw new BadRequestException("Số tài khoản phải gồm 4–32 ký tự chữ hoặc số liền nhau (giữ nguyên số 0 ở đầu).");
        }
        return clean;
    }

    private String validateAccountHolder(String raw) {
        if (raw == null || raw.trim().isBlank()) {
            throw new BadRequestException("Tên chủ tài khoản không được để trống.");
        }
        String clean = raw.trim().replaceAll("\\s+", " ");
        if (clean.length() < 2 || clean.length() > 150) {
            throw new BadRequestException("Tên chủ tài khoản phải từ 2 đến 150 ký tự.");
        }
        return clean.toUpperCase(Locale.ROOT);
    }

    private String normalizeNickname(String raw) {
        if (raw == null || raw.isBlank()) return null;
        String clean = raw.trim();
        if (clean.length() > 100) {
            throw new BadRequestException("Tên gợi nhớ tối đa 100 ký tự.");
        }
        return clean;
    }

    private static String trimMax(String raw, int max) {
        String clean = raw.trim().replaceAll("\\s+", " ");
        return clean.length() > max ? clean.substring(0, max) : clean;
    }

    private void verifyStepUpForSensitiveChange(User current, Boolean confirmed, String currentPassword) {
        if (!Boolean.TRUE.equals(confirmed) && (currentPassword == null || currentPassword.isBlank())) {
            throw new BadRequestException("Vui lòng xác nhận lại thông tin khi thay đổi tài khoản nhận tiền.");
        }
        if (currentPassword != null && !currentPassword.isBlank()) {
            verifyPasswordIfApplicable(current, currentPassword);
        }
    }

    private void verifyPasswordIfApplicable(User current, String rawPassword) {
        String hash = current.getPasswordHash();
        if (hash != null && hash.startsWith("$2") && !passwordEncoder.matches(rawPassword, hash)) {
            throw new AppException("Mật khẩu xác thực không chính xác.", HttpStatus.FORBIDDEN);
        }
    }

    private void clearExistingDefaults(Integer landlordId, Long excludeId, Instant now) {
        List<BankAccount> existing = accounts.findByLandlordIdOrderByDefaultAccountDescStatusAscCreatedAtDesc(landlordId);
        boolean changed = false;
        for (BankAccount item : existing) {
            if (excludeId != null && excludeId.equals(item.getId())) continue;
            if (item.isDefaultAccount() || item.getDefaultGuard() != null) {
                item.setDefaultAccount(false);
                item.setDefaultGuard(null);
                item.setUpdatedAt(now);
                accounts.save(item);
                changed = true;
            }
        }
        if (changed) {
            accounts.flush();
        }
    }

    private List<Property> resolveOwnedProperties(Integer landlordId, List<Integer> propertyIds) {
        if (propertyIds == null || propertyIds.isEmpty()) return List.of();
        List<Integer> distinct = propertyIds.stream().filter(Objects::nonNull).distinct().toList();
        Map<Integer, Property> owned = properties.findByOwner_UserIdOrderByPropertyIdAsc(landlordId).stream()
                .collect(Collectors.toMap(Property::getPropertyId, p -> p));
        List<Property> matched = new ArrayList<>();
        for (Integer pid : distinct) {
            Property p = owned.get(pid);
            if (p == null) {
                throw new AppException("Không thể gán tài khoản cho nhà trọ không thuộc quyền quản lý của bạn.", HttpStatus.FORBIDDEN);
            }
            matched.add(p);
        }
        return matched;
    }

    private void assignAccountToProperties(Integer landlordId, Long accountId, List<Property> targetProperties, Instant now) {
        for (Property prop : targetProperties) {
            PropertyPaymentSetting setting = propertySettings.findByPropertyId(prop.getPropertyId())
                    .orElseGet(() -> {
                        var created = new PropertyPaymentSetting();
                        created.setPropertyId(prop.getPropertyId());
                        created.setLandlordId(landlordId);
                        created.setCreatedAt(now);
                        return created;
                    });
            setting.setLandlordId(landlordId);
            setting.setBankAccountId(accountId);
            setting.setUseDefaultAccount(false);
            setting.setUpdatedAt(now);
            propertySettings.save(setting);
        }
        propertySettings.flush();
    }

    private List<AssignedPropertyBrief> resolveAssignedPropertiesForAccount(Integer landlordId, Long accountId) {
        List<Property> myProperties = properties.findByOwner_UserIdOrderByPropertyIdAsc(landlordId);
        List<AssignedPropertyBrief> list = new ArrayList<>();
        for (Property prop : myProperties) {
            var resolved = accountResolver.resolveForProperty(prop.getPropertyId(), landlordId);
            if (resolved.isValid() && accountId.equals(resolved.bankAccountId())) {
                String mode = resolved.status() == PaymentAccountResolver.ResolutionStatus.VALID_CUSTOM ? "CUSTOM" : "DEFAULT";
                list.add(new AssignedPropertyBrief(prop.getPropertyId(), prop.getName(), mode));
            }
        }
        return list;
    }

    private static String describeForAudit(BankAccount acc, Bank bank) {
        if (acc.isUploadedQr()) {
            String label = acc.getNickname() != null ? acc.getNickname()
                    : (bank != null ? bank.getShortName() : (acc.getBankName() != null ? acc.getBankName() : "Ảnh QR"));
            return acc.getAccountNumber() != null
                    ? label + " (" + BankAccount.maskAccountNumber(acc.getAccountNumber()) + ")"
                    : label + " [Ảnh QR tải lên]";
        }
        String bankLabel = bank != null ? bank.getShortName() : (acc.getBankName() != null ? acc.getBankName() : acc.getBankBin());
        return bankLabel + " (" + BankAccount.maskAccountNumber(acc.getAccountNumber()) + ")";
    }

    private BankAccountSummary toSummary(BankAccount acc, Bank bank,
                                         List<AssignedPropertyBrief> assigned, long unpaidCount) {
        var recipient = readQrRecipient(acc);
        String bankBin = acc.getBankBin();
        String bankCode = bank != null ? bank.getBankCode() : acc.getBankCode();
        String bankName = bank != null ? bank.getName() : acc.getBankName();
        String shortName = bank != null ? bank.getShortName()
                : (acc.getBankName() != null ? acc.getBankName()
                : (acc.isUploadedQr() ? "Ảnh mã QR nhận tiền" : acc.getBankBin()));
        String logoUrl = bank != null ? bank.getLogoUrl() : null;
        String accountHolder = acc.getAccountHolder();
        String accountNumber = acc.getAccountNumber();
        if (recipient != null) {
            bankBin = recipient.bankBin();
            bankCode = recipient.bankCode();
            bankName = recipient.bankName();
            shortName = recipient.bankShortName() != null ? recipient.bankShortName() : bankBin;
            logoUrl = recipient.bankLogoUrl();
            accountNumber = recipient.accountNumber();
            if (accountHolder == null) accountHolder = recipient.accountHolder();
        }
        boolean sepaySupported = isSepaySupportedForAccount(acc, bankCode);
        long activeDeposits = countActiveTransferDeposits(acc.getLandlordId(), acc);
        return new BankAccountSummary(
                acc.getId(),
                acc.effectiveSetupMethod(),
                bankBin,
                bankCode,
                bankName != null ? bankName : (acc.isUploadedQr() ? "Ảnh mã QR tải lên" : acc.getBankBin()),
                shortName,
                logoUrl,
                acc.getNickname(),
                accountHolder,
                BankAccount.maskAccountNumber(accountNumber),
                acc.getQrImageId(),
                acc.getQrImageUrl(),
                acc.getStatus(),
                acc.isDefaultAccount(),
                sepaySupported,
                assigned,
                unpaidCount,
                activeDeposits,
                acc.getCreatedAt(),
                acc.getUpdatedAt()
        );
    }

    private BankAccountDetail toDetail(BankAccount acc, Bank bank,
                                       List<AssignedPropertyBrief> assigned, long unpaidCount, boolean referenced) {
        String bankCode = bank != null ? bank.getBankCode() : acc.getBankCode();
        String bankName = bank != null ? bank.getName() : acc.getBankName();
        String shortName = bank != null ? bank.getShortName()
                : (acc.getBankName() != null ? acc.getBankName()
                : (acc.isUploadedQr() ? "Ảnh mã QR nhận tiền" : acc.getBankBin()));
        boolean sepaySupported = isSepaySupportedForAccount(acc, bankCode);
        long activeDeposits = countActiveTransferDeposits(acc.getLandlordId(), acc);
        return new BankAccountDetail(
                acc.getId(),
                acc.effectiveSetupMethod(),
                acc.getBankBin(),
                bankCode,
                bankName != null ? bankName : (acc.isUploadedQr() ? "Ảnh mã QR tải lên" : acc.getBankBin()),
                shortName,
                bank != null ? bank.getLogoUrl() : null,
                acc.getNickname(),
                acc.getAccountHolder(),
                acc.getAccountNumber(),
                BankAccount.maskAccountNumber(acc.getAccountNumber()),
                acc.getQrImageId(),
                acc.getQrImageUrl(),
                acc.isUploadedQr() ? qrAssetService.toDataUrl(acc.getQrImageId()) : null,
                readQrRecipient(acc),
                acc.getStatus(),
                acc.isDefaultAccount(),
                sepaySupported,
                assigned,
                unpaidCount,
                activeDeposits,
                referenced,
                acc.getCreatedAt(),
                acc.getUpdatedAt()
        );
    }

    private boolean isSepaySupportedForAccount(BankAccount acc, String resolvedBankCode) {
        if (acc == null || acc.isUploadedQr()) return false;
        var conn = sepayConnections.findById(acc.getLandlordId()).filter(SepayLinkService::linked).orElse(null);
        if (conn == null) return false;
        if (acc.isSepaySupported()) return true;
        return SepayLinkService.matches(conn, acc.getBankBin(), resolvedBankCode, acc.getAccountNumber());
    }

    private void attachSepayMatchIfPresent(BankAccount acc, Integer landlordId, Instant now) {
        if (acc == null || acc.isUploadedQr() || acc.getAccountNumber() == null) return;
        var conn = sepayConnections.findById(landlordId).filter(SepayLinkService::linked).orElse(null);
        if (conn != null && SepayLinkService.matches(conn, acc.getBankBin(), acc.getBankCode(), acc.getAccountNumber())) {
            acc.setSepayAccountId(conn.getPersonalAccountId());
            if (acc.getSepayPollFrom() == null) {
                acc.setSepayPollFrom(now.minusSeconds(300));
            }
        }
    }

    private long countActiveTransferDeposits(Integer landlordId, BankAccount acc) {
        if (acc == null || acc.getAccountNumber() == null || acc.getAccountNumber().isBlank()) return 0L;
        return depositLogs.countByOwnerIdAndAccountNumberAndStatusIn(
                landlordId, acc.getAccountNumber(), List.of("WAITING_TRANSFER"));
    }

    private PaymentQrAssetService.QrRecipient readQrRecipient(BankAccount account) {
        if (!account.isUploadedQr()) return null;
        return qrAssetService.getRecipient(account.getQrImageId(), account.getLandlordId()).orElse(null);
    }
}
