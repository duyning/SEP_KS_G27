/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho ngân hàng · tài khoản · dịch vụ.
 * Phụ thuộc nội bộ gồm «BankAccount.java», «Service.java», «AppException.java», «BadRequestException.java», «ResourceNotFoundException.java», «VietQrGenerator.java», «VietQrPayloadGenerator.java».
 * Được tham chiếu từ «HostBankAccountController.java», «DynamicVietQrAndEmailRedesignTests.java», «TenantBillingRedesignE2ETests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «BankAccountService», «AssignedPropertyBrief», «BankAccountSummary», «BankAccountDetail», «SummaryMetrics», «ListResponse», «CreateRequest».
 * BankAccountService.java · F01729 · docs/modules/M02.md. Bảng liên quan gồm properties, property_payment_settings, banks, invoice_payment_snapshots.
 */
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

/* Cung cấp «BankAccountService» trong phạm vi ngân hàng · tài khoản · dịch vụ. */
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

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý nhà trọ. */
    public record AssignedPropertyBrief(Integer propertyId, String name, String mode) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý ngân hàng · tài khoản. */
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

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý ngân hàng · tài khoản. */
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

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «SummaryMetrics». */
    public record SummaryMetrics(
            int totalAccounts,
            int activeAccounts,
            int propertiesWithAccount,
            int propertiesWithoutAccount,
            int propertiesWithInvalidAccount
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «ListResponse». */
    public record ListResponse(
            SummaryMetrics summary,
            List<BankAccountSummary> accounts
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «CreateRequest». */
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

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «UpdateRequest». */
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

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «DeactivateRequest». */
    public record DeactivateRequest(
            Long replacementBankAccountId,
            Boolean switchAssignedToDefault,
            Boolean forceDeactivate,
            String currentPassword
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «DeactivateResponse». */
    public record DeactivateResponse(
            BankAccountSummary account,
            int reassignedPropertiesCount,
            long affectedUnpaidInvoiceCount,
            String warningMessage
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý mã QR. */
    public record StaticQrPreviewRequest(
            String bankBin,
            String accountNumber,
            String accountHolder,
            String nickname
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý mã QR. */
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

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «accounts.findByLandlordIdOrderByDefaultAccountDescStatusAscCreatedAtDesc», «properties.findByOwner_UserIdOrderByPropertyIdAsc», «propertySettings.findByLandlordId», «Collectors.toMap».
     * Trả về «ListResponse».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «HostBankAccountController.list».
     * H07547 · properties, property_payment_settings, banks.
     */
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

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «requireOwned», «acc.getBankBin», «banks.findByBin», «resolveAssignedPropertiesForAccount».
     * Đầu vào gồm «accountId» (Long).
     * Trả về «BankAccountDetail».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «HostBankAccountController.detail».
     * H07548 · banks, invoice_payment_snapshots.
     */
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

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «lockLandlord», «current.getUserId», «req.setupMethod», «normalizeNickname».
     * Đầu vào gồm «req» (CreateRequest).
     * Trả về «BankAccountDetail».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «BadRequestException», «AppException».
     * Điểm dừng trong thân hàm gồm «(req == null) → dừng bằng ngoại lệ», «(accounts.existsByLandlordIdAndBankBinAndAccountNumber(landlordId, bankBin, cleanAccountNumber)) → dừng bằng ngoại lệ», «(bankBin != null && !bankBin.equals(decodedQr.bankBin())) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «HostBankAccountController.create», «DynamicVietQrAndEmailRedesignTests.uploadedVietQrRebuildsDynamicQrStrippingFixedAmountAndDetectsConflicts», «DynamicVietQrAndEmailRedesignTests.nonVietQrUploadedImageFallsBackToStaticWarningWithoutFabricatingBankData».
     */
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

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «lockLandlord», «current.getUserId», «requireOwned», «acc.isActive».
     * Đầu vào gồm «accountId» (Long), «req» (UpdateRequest).
     * Trả về «BankAccountDetail».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «BadRequestException», «AppException».
     * Điểm dừng trong thân hàm gồm «(req == null) → dừng bằng ngoại lệ», «(!acc.isActive()) → dừng bằng ngoại lệ», «(bankBin != null && !bankBin.equals(decodedQr.bankBin())) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «HostBankAccountController.update».
     * H07550 · invoice_payment_snapshots.
     */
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

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «lockLandlord», «current.getUserId», «requireOwned», «acc.isActive».
     * Đầu vào gồm «accountId» (Long).
     * Trả về «BankAccountSummary».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(!acc.isActive()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «HostBankAccountController.setDefault».
     * H07551 · banks, invoice_payment_snapshots.
     */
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

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «lockLandlord», «current.getUserId», «requireOwned», «acc.isActive».
     * Đầu vào gồm «accountId» (Long), «req» (DeactivateRequest).
     * Trả về «DeactivateResponse».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «BadRequestException», «AppException».
     * Điểm dừng trong thân hàm gồm «(req.replacementBankAccountId().equals(acc.getId())) → dừng bằng ngoại lệ», «(!replacement.isActive()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «HostBankAccountController.deactivate», «HostBankAccountController.softDelete».
     * H07552 · banks, invoice_payment_snapshots, property_payment_settings.
     */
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

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «requireOwned», «acc.getBankBin», «banks.findByBin», «bank.getBankCode».
     * Đầu vào gồm «accountId» (Long).
     * Trả về «StaticQrPreview».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «ResourceNotFoundException».
     * Điểm dừng trong thân hàm gồm «(dataUrl == null) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «HostBankAccountController.qrPreview».
     * H07553 · banks.
     */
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

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «validateSupportedBank», «req.bankBin», «validateAccountNumber», «req.accountNumber».
     * Đầu vào gồm «req» (StaticQrPreviewRequest).
     * Trả về «StaticQrPreview».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(req == null) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «HostBankAccountController.draftQrPreview».
     */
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

    /*
     * Thao tác chính đi qua «accounts.findByIdAndLandlordId».
     * Đầu vào gồm «accountId» (Long), «landlordId» (Integer).
     * Trả về «BankAccount».
     * Điểm gọi trong mã gồm «BankAccountService.getMyAccountDetail», «BankAccountService.updateAccount», «BankAccountService.setDefaultAccount».
     */
    private BankAccount requireOwned(Long accountId, Integer landlordId) {
        return accounts.findByIdAndLandlordId(accountId, landlordId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài khoản nhận tiền thuộc quyền quản lý của bạn."));
    }

    /*
     * Thao tác chính đi qua «users.findForRegistrationUpdate».
     * Đầu vào gồm «landlordId» (Integer).
     * Trả về «Integer» với các giá trị trực tiếp như «landlordId».
     * Điểm gọi trong mã gồm «BankAccountService.createAccount», «BankAccountService.updateAccount», «BankAccountService.setDefaultAccount».
     * H07556 · users.
     */
    private Integer lockLandlord(Integer landlordId) {
        users.findForRegistrationUpdate(landlordId).orElseThrow();
        return landlordId;
    }

    /*
     * Thao tác chính đi qua «bankBinOrCode.isBlank», «bankDirectory.findSupportedBankByBinOrCode».
     * Đầu vào gồm «bankBinOrCode» (String).
     * Trả về «Bank».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(bankBinOrCode == null || bankBinOrCode.isBlank()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «BankAccountService.createAccount», «BankAccountService.updateAccount», «BankAccountService.generateDraftStaticQrPreview».
     */
    private Bank validateSupportedBank(String bankBinOrCode) {
        if (bankBinOrCode == null || bankBinOrCode.isBlank()) {
            throw new BadRequestException("Vui lòng chọn ngân hàng nhận tiền.");
        }
        return bankDirectory.findSupportedBankByBinOrCode(bankBinOrCode)
                .filter(Bank::isActive)
                .orElseThrow(() -> new BadRequestException("Ngân hàng đã chọn không tồn tại trong danh mục hỗ trợ VietQR."));
    }

    /*
     * Thao tác chính đi qua «VietQrPayloadGenerator.normalizeAccountNumber», «clean.isBlank», «clean.matches».
     * Đầu vào gồm «raw» (String).
     * Trả về «String» với các giá trị trực tiếp như «clean».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(clean.isBlank()) → dừng bằng ngoại lệ», «(!clean.matches(…)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «BankAccountService.createAccount», «BankAccountService.updateAccount», «BankAccountService.generateDraftStaticQrPreview».
     */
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

    /*
     * Thao tác chính đi qua «raw.trim», «clean.length», «clean.toUpperCase».
     * Đầu vào gồm «raw» (String).
     * Trả về «String».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(raw == null || raw.trim().isBlank()) → dừng bằng ngoại lệ», «(clean.length() < 2 || clean.length() > 150) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «BankAccountService.createAccount», «BankAccountService.updateAccount», «BankAccountService.generateDraftStaticQrPreview».
     */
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

    /*
     * Thao tác chính đi qua «raw.isBlank», «raw.trim», «clean.length».
     * Đầu vào gồm «raw» (String).
     * Trả về «String» với các giá trị trực tiếp như «null», «clean».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(raw == null || raw.isBlank()) → trả về sớm», «(clean.length() > 100) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «BankAccountService.createAccount», «BankAccountService.updateAccount», «BankAccountService.generateDraftStaticQrPreview».
     */
    private String normalizeNickname(String raw) {
        if (raw == null || raw.isBlank()) return null;
        String clean = raw.trim();
        if (clean.length() > 100) {
            throw new BadRequestException("Tên gợi nhớ tối đa 100 ký tự.");
        }
        return clean;
    }

    /*
     * Thao tác chính đi qua «raw.trim», «clean.length», «clean.substring».
     * Đầu vào gồm «raw» (String), «max» (int).
     * Trả về «String».
     * Điểm gọi trong mã gồm «BankAccountService.createAccount», «BankAccountService.updateAccount».
     */
    private static String trimMax(String raw, int max) {
        String clean = raw.trim().replaceAll("\\s+", " ");
        return clean.length() > max ? clean.substring(0, max) : clean;
    }

    /*
     * Thao tác chính đi qua «Boolean.TRUE.equals», «currentPassword.isBlank», «verifyPasswordIfApplicable».
     * Đầu vào gồm «current» (User), «confirmed» (Boolean), «currentPassword» (String).
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(!Boolean.TRUE.equals(confirmed) && (currentPassword == null || currentPassword.isBlank())) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «BankAccountService.updateAccount».
     */
    private void verifyStepUpForSensitiveChange(User current, Boolean confirmed, String currentPassword) {
        if (!Boolean.TRUE.equals(confirmed) && (currentPassword == null || currentPassword.isBlank())) {
            throw new BadRequestException("Vui lòng xác nhận lại thông tin khi thay đổi tài khoản nhận tiền.");
        }
        if (currentPassword != null && !currentPassword.isBlank()) {
            verifyPasswordIfApplicable(current, currentPassword);
        }
    }

    /*
     * Thao tác chính đi qua «current.getPasswordHash», «hash.startsWith», «passwordEncoder.matches».
     * Đầu vào gồm «current» (User), «rawPassword» (String).
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(hash != null && hash.startsWith(…) && !passwordEncoder.matches(rawPassword, hash)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «BankAccountService.deactivateAccount», «BankAccountService.verifyStepUpForSensitiveChange».
     */
    private void verifyPasswordIfApplicable(User current, String rawPassword) {
        String hash = current.getPasswordHash();
        if (hash != null && hash.startsWith("$2") && !passwordEncoder.matches(rawPassword, hash)) {
            throw new AppException("Mật khẩu xác thực không chính xác.", HttpStatus.FORBIDDEN);
        }
    }

    /*
     * Thao tác chính đi qua «accounts.findByLandlordIdOrderByDefaultAccountDescStatusAscCreatedAtDesc», «excludeId.equals», «item.getId», «item.isDefaultAccount», «item.getDefaultGuard».
     * Đầu vào gồm «landlordId» (Integer), «excludeId» (Long), «now» (Instant).
     * Điểm dừng trong thân hàm gồm «(excludeId != null && excludeId.equals(item.getId())) → bỏ qua lượt này».
     * Điểm gọi trong mã gồm «BankAccountService.createAccount», «BankAccountService.updateAccount», «BankAccountService.setDefaultAccount».
     */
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

    /*
     * Thao tác chính đi qua «propertyIds.isEmpty», «propertyIds.stream», «properties.findByOwner_UserIdOrderByPropertyIdAsc», «Collectors.toMap», «owned.get».
     * Đầu vào gồm «landlordId» (Integer), «propertyIds» (List<Integer>).
     * Trả về «List<Property>» với các giá trị trực tiếp như «matched».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(propertyIds == null || propertyIds.isEmpty()) → trả về sớm», «(p == null) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «BankAccountService.createAccount», «BankAccountService.updateAccount».
     * H07565 · properties.
     */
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

    /*
     * Thao tác chính đi qua «propertySettings.findByPropertyId», «prop.getPropertyId», «created.setPropertyId», «created.setLandlordId», «created.setCreatedAt».
     * Đầu vào gồm «landlordId» (Integer), «accountId» (Long), «targetProperties» (List<Property>), «now» (Instant).
     * Điểm gọi trong mã gồm «BankAccountService.createAccount», «BankAccountService.updateAccount».
     * H07566 · property_payment_settings.
     */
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

    /*
     * Thao tác chính đi qua «properties.findByOwner_UserIdOrderByPropertyIdAsc», «accountResolver.resolveForProperty», «prop.getPropertyId», «resolved.isValid», «accountId.equals».
     * Đầu vào gồm «landlordId» (Integer), «accountId» (Long).
     * Trả về «List<AssignedPropertyBrief>» với các giá trị trực tiếp như «list».
     * Điểm gọi trong mã gồm «BankAccountService.getMyAccountDetail», «BankAccountService.createAccount», «BankAccountService.updateAccount».
     * H07567 · properties.
     */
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

    /*
     * Thao tác chính đi qua «acc.isUploadedQr», «acc.getNickname», «bank.getShortName», «acc.getBankName», «acc.getAccountNumber».
     * Đầu vào gồm «acc» (BankAccount), «bank» (Bank).
     * Trả về «String».
     * Điểm gọi trong mã gồm «BankAccountService.createAccount», «BankAccountService.updateAccount», «BankAccountService.setDefaultAccount».
     */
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

    /*
     * Thao tác chính đi qua «readQrRecipient», «acc.getBankBin», «bank.getBankCode», «acc.getBankCode», «bank.getName».
     * Đầu vào gồm «acc» (BankAccount), «bank» (Bank), «assigned» (List<AssignedPropertyBrief>), «unpaidCount» (long).
     * Trả về «BankAccountSummary».
     * Điểm gọi trong mã gồm «BankAccountService.listMyAccounts», «BankAccountService.setDefaultAccount», «BankAccountService.deactivateAccount».
     */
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

    /*
     * Thao tác chính đi qua «bank.getBankCode», «acc.getBankCode», «bank.getName», «acc.getBankName», «bank.getShortName».
     * Đầu vào gồm «acc» (BankAccount), «bank» (Bank), «assigned» (List<AssignedPropertyBrief>), «unpaidCount» (long), «referenced» (boolean).
     * Trả về «BankAccountDetail».
     * Điểm gọi trong mã gồm «BankAccountService.getMyAccountDetail», «BankAccountService.createAccount», «BankAccountService.updateAccount».
     */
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

    /*
     * Thao tác chính đi qua «acc.isUploadedQr», «sepayConnections.findById», «acc.getLandlordId», «acc.isSepaySupported», «SepayLinkService.matches».
     * Đầu vào gồm «acc» (BankAccount), «resolvedBankCode» (String).
     * Trả về «boolean» với các giá trị trực tiếp như «false», «true».
     * Điểm dừng trong thân hàm gồm «(acc == null || acc.isUploadedQr()) → trả về sớm», «(conn == null) → trả về sớm», «(acc.isSepaySupported()) → trả về sớm».
     * Điểm gọi trong mã gồm «BankAccountService.toSummary», «BankAccountService.toDetail».
     * H07571 · sepay_connections.
     */
    private boolean isSepaySupportedForAccount(BankAccount acc, String resolvedBankCode) {
        if (acc == null || acc.isUploadedQr()) return false;
        var conn = sepayConnections.findById(acc.getLandlordId()).filter(SepayLinkService::linked).orElse(null);
        if (conn == null) return false;
        if (acc.isSepaySupported()) return true;
        return SepayLinkService.matches(conn, acc.getBankBin(), resolvedBankCode, acc.getAccountNumber());
    }

    /*
     * Thao tác chính đi qua «acc.isUploadedQr», «acc.getAccountNumber», «sepayConnections.findById», «SepayLinkService.matches», «acc.getBankBin».
     * Đầu vào gồm «acc» (BankAccount), «landlordId» (Integer), «now» (Instant).
     * Điểm dừng trong thân hàm gồm «(acc == null || acc.isUploadedQr() || acc.getAccountNumber() == null) → trả về sớm».
     * Điểm gọi trong mã gồm «BankAccountService.createAccount», «BankAccountService.updateAccount».
     * H07572 · sepay_connections.
     */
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

    /*
     * Thao tác chính đi qua «acc.getAccountNumber», «depositLogs.countByOwnerIdAndAccountNumberAndStatusIn».
     * Đầu vào gồm «landlordId» (Integer), «acc» (BankAccount).
     * Trả về «long» với các giá trị trực tiếp như «0L».
     * Điểm dừng trong thân hàm gồm «(acc == null || acc.getAccountNumber() == null || acc.getAccountNumber().isBlank()) → trả về sớm».
     * Điểm gọi trong mã gồm «BankAccountService.deactivateAccount», «BankAccountService.toSummary», «BankAccountService.toDetail».
     * H07573 · deposit_logs.
     */
    private long countActiveTransferDeposits(Integer landlordId, BankAccount acc) {
        if (acc == null || acc.getAccountNumber() == null || acc.getAccountNumber().isBlank()) return 0L;
        return depositLogs.countByOwnerIdAndAccountNumberAndStatusIn(
                landlordId, acc.getAccountNumber(), List.of("WAITING_TRANSFER"));
    }

    /*
     * Thao tác chính đi qua «account.isUploadedQr», «qrAssetService.getRecipient», «account.getQrImageId», «account.getLandlordId».
     * Đầu vào gồm «account» (BankAccount).
     * Trả về «PaymentQrAssetService.QrRecipient» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(!account.isUploadedQr()) → trả về sớm».
     * Điểm gọi trong mã gồm «BankAccountService.toSummary», «BankAccountService.toDetail».
     */
    private PaymentQrAssetService.QrRecipient readQrRecipient(BankAccount account) {
        if (!account.isUploadedQr()) return null;
        return qrAssetService.getRecipient(account.getQrImageId(), account.getLandlordId()).orElse(null);
    }
}
