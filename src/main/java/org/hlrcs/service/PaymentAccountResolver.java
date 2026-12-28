/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho thanh toán · tài khoản.
 * Phụ thuộc nội bộ gồm «BankAccount.java», «Service.java», «BankAccountRepository.java», «BankRepository.java», «PropertyBillingConfigRepository.java», «PropertyPaymentSettingRepository.java», «VietmapLocationService.java».
 * Được tham chiếu từ «BillingTestDataService.java», «BankAccountService.java», «BillingNotificationService.java», «InvoicePaymentService.java», «PropertyBillingConfigService.java», «PropertyPaymentSettingsService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PaymentAccountResolver», «ResolutionStatus», «ResolvedAccount», «isValid», «isUploadedQr», «effectiveSetupMethod», «resolveForProperty».
 * PaymentAccountResolver.java · F01800 · docs/modules/M02.md. Bảng liên quan gồm property_payment_settings, bank_accounts, property_billing_configs, banks.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.*;
import org.hlrcs.entity.BankAccount.SetupMethod;
import org.hlrcs.entity.BankAccount.Status;
import org.hlrcs.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

/* Cung cấp «PaymentAccountResolver» trong phạm vi thanh toán · tài khoản. */
/**
 * Resolves the effective receiving payment account for a property strictly enforcing multi-tenant & fallback rules:
 * 1. If property uses a custom payment account -> use it ONLY if ACTIVE & owned by same landlord; if INACTIVE, report INVALID_CUSTOM_INACTIVE (NEVER silently fall back!).
 * 2. If property uses default account (or no explicit setting yet) -> use landlord's ACTIVE default BankAccount.
 * 3. Backward compatibility: if no BankAccount exists yet, fall back to legacy PropertyBillingConfig if configured.
 * 4. Otherwise -> MISSING_ACCOUNT.
 */
@Service
@RequiredArgsConstructor
public class PaymentAccountResolver {

    /* Tập giá trị được dùng cho «ResolutionStatus» trong các phép so sánh hoặc chuyển trạng thái. */
    public enum ResolutionStatus {
        /* VALID_CUSTOM — tài khoản riêng hợp lệ. */
        VALID_CUSTOM,
        /* VALID_DEFAULT — dùng mặc định hợp lệ. */
        VALID_DEFAULT,
        /* VALID_LEGACY — cấu hình cũ hợp lệ. */
        VALID_LEGACY,
        /* INVALID_CUSTOM_INACTIVE — tài khoản riêng ngưng dùng. */
        INVALID_CUSTOM_INACTIVE,
        /* MISSING_ACCOUNT — chưa có tài khoản. */
        MISSING_ACCOUNT
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý tài khoản. */
    public record ResolvedAccount(
            ResolutionStatus status,
            Long bankAccountId,
            SetupMethod setupMethod,
            String bankBin,
            String bankCode,
            String bankName,
            String bankShortName,
            String bankLogoUrl,
            String accountNumber,
            String accountHolder,
            String nickname,
            String maskedAccountNumber,
            String qrImageId,
            String qrImageUrl,
            boolean defaultAccount,
            boolean sepaySupported,
            String sepayAccountId,
            String message
    ) {
        /*
         * Kiểm tra điều kiện «isValid» trong phạm vi tài khoản.
         * Trả về «boolean».
         */
        public boolean isValid() {
            return status == ResolutionStatus.VALID_CUSTOM
                    || status == ResolutionStatus.VALID_DEFAULT
                    || status == ResolutionStatus.VALID_LEGACY;
        }

        /*
         * Kiểm tra điều kiện «isUploadedQr» trong phạm vi mã QR.
         * Trả về «boolean».
         */
        public boolean isUploadedQr() {
            return setupMethod == SetupMethod.UPLOADED_QR;
        }

        /*
         * Xử lý «effectiveSetupMethod» trong phạm vi tài khoản.
         * Trả về «SetupMethod».
         */
        public SetupMethod effectiveSetupMethod() {
            return setupMethod != null ? setupMethod : SetupMethod.MANUAL_ACCOUNT;
        }
    }

    private final SepayConnectionRepository sepayConnections;
    private final PropertyPaymentSettingRepository propertySettings;
    private final BankAccountRepository bankAccounts;
    private final BankRepository banks;
    private final PropertyBillingConfigRepository legacyConfigs;

    /*
     * Thao tác chính đi qua «propertySettings.findByPropertyId», «settingOpt.isPresent», «settingOpt.get», «setting.getLandlordId», «missing».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «landlordId» (Integer).
     * Trả về «ResolvedAccount».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(!setting.getLandlordId().equals(landlordId)) → trả về sớm», «(setting.getBankAccountId() == null) → trả về sớm», «(customOpt.isEmpty() || !customOpt.get().isActive()) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingTestDataService.createIssuedRentServiceBill», «BillingTestDataService.createIssuedUtilityBill», «BankAccountService.listMyAccounts».
     * H08266 · property_payment_settings, bank_accounts, property_billing_configs.
     */
    @Transactional(readOnly = true)
    public ResolvedAccount resolveForProperty(Integer propertyId, Integer landlordId) {
        Optional<PropertyPaymentSetting> settingOpt = propertySettings.findByPropertyId(propertyId);
        if (settingOpt.isPresent()) {
            PropertyPaymentSetting setting = settingOpt.get();
            if (!setting.getLandlordId().equals(landlordId)) {
                return missing("Cấu hình nhận tiền không khớp quyền sở hữu nhà trọ.");
            }
            if (!setting.isUseDefaultAccount()) {
                if (setting.getBankAccountId() == null) {
                    return invalidCustom("Nhà trọ đang chọn tài khoản riêng nhưng chưa chỉ định tài khoản hợp lệ.");
                }
                Optional<BankAccount> customOpt = bankAccounts.findByIdAndLandlordId(setting.getBankAccountId(), landlordId);
                if (customOpt.isEmpty() || !customOpt.get().isActive()) {
                    return invalidCustom("Tài khoản riêng gán cho nhà trọ đã ngừng sử dụng. Vui lòng chọn thông tin nhận tiền khác trước khi phát hành hóa đơn chuyển khoản.");
                }
                return fromAccount(ResolutionStatus.VALID_CUSTOM, customOpt.get());
            }
        }

        Optional<BankAccount> defaultOpt = bankAccounts.findByLandlordIdAndDefaultAccountTrueAndStatus(landlordId, Status.ACTIVE);
        if (defaultOpt.isPresent()) {
            return fromAccount(ResolutionStatus.VALID_DEFAULT, defaultOpt.get());
        }

        // Backward-compatibility bridge for properties previously configured via PropertyBillingConfig
        Optional<PropertyBillingConfig> legacyOpt = legacyConfigs.findByPropertyIdAndOwnerId(propertyId, landlordId);
        if (legacyOpt.isPresent() && legacyOpt.get().isBankConfigured()) {
            PropertyBillingConfig legacy = legacyOpt.get();
            Bank bank = banks.findByBin(legacy.getBankBin()).orElse(null);
            var conn = sepayConnections.findById(landlordId).filter(SepayLinkService::linked).orElse(null);
            boolean legacySepay = SepayLinkService.matches(conn, legacy.getBankBin(), legacy.getBankCode(), legacy.getAccountNumber());
            return new ResolvedAccount(
                    ResolutionStatus.VALID_LEGACY,
                    null,
                    SetupMethod.MANUAL_ACCOUNT,
                    legacy.getBankBin(),
                    legacy.getBankCode(),
                    bank != null ? bank.getName() : legacy.getBankName(),
                    bank != null ? bank.getShortName() : legacy.getBankCode(),
                    bank != null ? bank.getLogoUrl() : null,
                    legacy.getAccountNumber(),
                    legacy.getAccountHolder(),
                    null,
                    BankAccount.maskAccountNumber(legacy.getAccountNumber()),
                    null,
                    null,
                    true,
                    legacySepay,
                    legacySepay && conn != null ? conn.getPersonalAccountId() : null,
                    "Đang sử dụng cấu hình ngân hàng theo nhà trọ."
            );
        }

        var sepay = sepayConnections.findById(landlordId).filter(SepayLinkService::linked).orElse(null);
        if (sepay != null) {
            var bank = banks.findByBankCodeIgnoreCase(sepay.getBankCode()).orElse(null);
            String bin = sepay.getBankBin() != null ? sepay.getBankBin() : bank == null ? null : bank.getBin();
            if (bin != null && bin.matches("[0-9]{6}") && sepay.getAccountNumber().length()<=32) return new ResolvedAccount(
                ResolutionStatus.VALID_DEFAULT, null, SetupMethod.MANUAL_ACCOUNT, bin, sepay.getBankCode(),
                sepay.getBankName(), sepay.getBankName(), bank == null ? null : bank.getLogoUrl(),
                sepay.getAccountNumber(), sepay.getAccountHolder(), "SePay cá nhân", BankAccount.maskAccountNumber(sepay.getAccountNumber()),
                null, null, true, true, sepay.getPersonalAccountId(),
                "Dùng tài khoản SePay đã liên kết để nhận cọc và thanh toán hóa đơn.");
        }
        return missing("Chưa thiết lập thông tin nhận tiền cho nhà trọ này.");
    }

    /*
     * Thao tác chính đi qua «acc.getBankBin», «banks.findByBin», «bank.getBankCode», «acc.getBankCode», «bank.getName».
     * Đầu vào gồm «status» · trạng thái (ResolutionStatus), «acc» (BankAccount).
     * Trả về «ResolvedAccount».
     * Điểm gọi trong mã gồm «PaymentAccountResolver.resolveForProperty».
     * H08267 · banks, sepay_connections.
     */
    private ResolvedAccount fromAccount(ResolutionStatus status, BankAccount acc) {
        Bank bank = acc.getBankBin() != null ? banks.findByBin(acc.getBankBin()).orElse(null) : null;
        String bankCode = bank != null ? bank.getBankCode() : acc.getBankCode();
        String bankName = bank != null ? bank.getName() : acc.getBankName();
        String shortName = bank != null ? bank.getShortName()
                : (acc.getBankName() != null ? acc.getBankName()
                : (acc.isUploadedQr() ? "Ảnh mã QR nhận tiền" : bankCode));
        String logoUrl = bank != null ? bank.getLogoUrl() : null;
        var conn = sepayConnections.findById(acc.getLandlordId()).filter(SepayLinkService::linked).orElse(null);
        String sepayAccountId = null;
        if (conn != null && !acc.isUploadedQr()) {
            if (acc.isSepaySupported()) {
                sepayAccountId = acc.getSepayAccountId();
            } else if (SepayLinkService.matches(conn, acc.getBankBin(), bankCode, acc.getAccountNumber())) {
                sepayAccountId = conn.getPersonalAccountId();
            }
        }
        String msg = status == ResolutionStatus.VALID_CUSTOM
                ? "Đang áp dụng tài khoản thanh toán riêng của nhà trọ."
                : "Đang áp dụng tài khoản thanh toán mặc định của chủ trọ.";
        return new ResolvedAccount(
                status,
                acc.getId(),
                acc.effectiveSetupMethod(),
                acc.getBankBin(),
                bankCode,
                bankName,
                shortName,
                logoUrl,
                acc.getAccountNumber(),
                acc.getAccountHolder(),
                acc.getNickname(),
                BankAccount.maskAccountNumber(acc.getAccountNumber()),
                acc.getQrImageId(),
                acc.getQrImageUrl(),
                acc.isDefaultAccount(),
                sepayAccountId != null,
                sepayAccountId,
                msg
        );
    }

    /*
     * Xử lý «invalidCustom» trong phạm vi thanh toán · tài khoản.
     * Đầu vào gồm «message» (String).
     * Trả về «ResolvedAccount».
     * Điểm gọi trong mã gồm «PaymentAccountResolver.resolveForProperty».
     */
    private static ResolvedAccount invalidCustom(String message) {
        return new ResolvedAccount(ResolutionStatus.INVALID_CUSTOM_INACTIVE,
                null, null, null, null, null, null, null, null, null, null, null, null, null, false, false, null, message);
    }

    /*
     * Xử lý «missing» trong phạm vi thanh toán · tài khoản.
     * Đầu vào gồm «message» (String).
     * Trả về «ResolvedAccount».
     * Điểm gọi trong mã gồm «PaymentAccountResolver.resolveForProperty».
     */
    private static ResolvedAccount missing(String message) {
        return new ResolvedAccount(ResolutionStatus.MISSING_ACCOUNT,
                null, null, null, null, null, null, null, null, null, null, null, null, null, false, false, null, message);
    }
}
