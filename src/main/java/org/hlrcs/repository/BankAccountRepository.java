/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho ngân hàng · tài khoản trong tầng repository.
 * Phụ thuộc nội bộ gồm «BankAccount.java», «VietmapLocationService.java».
 * Được tham chiếu từ «BankDirectoryService.java», «BillingNotificationService.java», «InvoiceTransferContentService.java», «PaymentAccountResolver.java», «PaymentQrAssetService.java», «PropertyBillingConfigService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «BankAccountRepository», «findByLandlordIdOrderByDefaultAccountDescStatusAscCreatedAtDesc», «findByLandlordIdAndStatusOrderByDefaultAccountDescCreatedAtDesc», «findByIdAndLandlordId», «findByLandlordIdAndDefaultAccountTrueAndStatus», «existsByLandlordIdAndBankBinAndAccountNumber», «existsByLandlordIdAndBankBinAndAccountNumberAndIdNot».
 * BankAccountRepository.java · F01621 · docs/modules/M02.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.BankAccount;
import org.hlrcs.entity.BankAccount.Status;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

/* Cổng truy cập dữ liệu ngân hàng · tài khoản qua Spring Data. */
public interface BankAccountRepository extends JpaRepository<BankAccount, Long> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByLandlordIdOrderByDefaultAccountDescStatusAscCreatedAtDesc».
     * Đầu vào gồm «landlordId» (Integer).
     * Trả về «List<BankAccount>».
     * Điểm gọi trong mã gồm «SepayBillingAccountBridge.upsertSepayBankAccount», «PaymentSettingsAndVietQrTests.fullMultiTenantPaymentSettingsDynamicVietQrSnapshotsAndSecuritySuite».
     */
    List<BankAccount> findByLandlordIdOrderByDefaultAccountDescStatusAscCreatedAtDesc(Integer landlordId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByLandlordIdAndStatusOrderByDefaultAccountDescCreatedAtDesc».
     * Đầu vào gồm «landlordId» (Integer), «status» · trạng thái (Status).
     * Trả về «List<BankAccount>».
     * Điểm gọi trong mã gồm «PropertyPaymentSettingsService.listForLandlord».
     */
    List<BankAccount> findByLandlordIdAndStatusOrderByDefaultAccountDescCreatedAtDesc(Integer landlordId, Status status);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByIdAndLandlordId».
     * Đầu vào gồm «id» · định danh (Long), «landlordId» (Integer).
     * Trả về «Optional<BankAccount>».
     * Điểm gọi trong mã gồm «PaymentAccountResolver.resolveForProperty», «PropertyPaymentSettingsService.validateTargetAccount», «SepayLinkService.syncAccountResult».
     */
    Optional<BankAccount> findByIdAndLandlordId(Long id, Integer landlordId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByLandlordIdAndDefaultAccountTrueAndStatus».
     * Đầu vào gồm «landlordId» (Integer), «status» · trạng thái (Status).
     * Trả về «Optional<BankAccount>».
     * Điểm gọi trong mã gồm «PaymentAccountResolver.resolveForProperty», «SepayBillingAccountBridge.upsertSepayBankAccount».
     */
    Optional<BankAccount> findByLandlordIdAndDefaultAccountTrueAndStatus(Integer landlordId, Status status);
    /*
     * Xử lý «existsByLandlordIdAndBankBinAndAccountNumber» trong phạm vi chủ trọ · ngân hàng · tài khoản.
     * Đầu vào gồm «landlordId» (Integer), «bankBin» (String), «accountNumber» (String).
     * Trả về «boolean».
     */
    boolean existsByLandlordIdAndBankBinAndAccountNumber(Integer landlordId, String bankBin, String accountNumber);
    /*
     * Xử lý «existsByLandlordIdAndBankBinAndAccountNumberAndIdNot» trong phạm vi chủ trọ · ngân hàng · tài khoản.
     * Đầu vào gồm «landlordId» (Integer), «bankBin» (String), «accountNumber» (String), «id» · định danh (Long).
     * Trả về «boolean».
     */
    boolean existsByLandlordIdAndBankBinAndAccountNumberAndIdNot(Integer landlordId, String bankBin, String accountNumber, Long id);
    /*
     * Xử lý «existsByBankBin» trong phạm vi ngân hàng.
     * Đầu vào gồm «bankBin» (String).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «BankDirectoryService.upsertBanks».
     */
    boolean existsByBankBin(String bankBin);
    /*
     * Xử lý «existsByQrImageId» trong phạm vi mã QR.
     * Đầu vào gồm «qrImageId» (String).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «PaymentQrAssetService.deleteIfUnreferenced».
     */
    boolean existsByQrImageId(String qrImageId);
    /*
     * Xử lý «existsByQrImageIdAndIdNot» trong phạm vi mã QR.
     * Đầu vào gồm «qrImageId» (String), «id» · định danh (Long).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «PaymentQrAssetService.deleteIfUnreferenced».
     */
    boolean existsByQrImageIdAndIdNot(String qrImageId, Long id);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByIdInAndLandlordId».
     * Đầu vào gồm «ids» (Collection<Long>), «landlordId» (Integer).
     * Trả về «List<BankAccount>».
     */
    List<BankAccount> findByIdInAndLandlordId(Collection<Long> ids, Integer landlordId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByLandlordIdAndSepayAccountIdIsNotNull».
     * Đầu vào gồm «landlordId» (Integer).
     * Trả về «List<BankAccount>».
     * Điểm gọi trong mã gồm «BillingNotificationService.buildQrView», «InvoiceTransferContentService.usesSepay», «PropertyBillingConfigService.sepaySummary».
     */
    List<BankAccount> findByLandlordIdAndSepayAccountIdIsNotNull(Integer landlordId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByLandlordIdAndSepayAccountId».
     * Đầu vào gồm «landlordId» (Integer), «sepayAccountId» (String).
     * Trả về «Optional<BankAccount>».
     */
    Optional<BankAccount> findByLandlordIdAndSepayAccountId(Integer landlordId, String sepayAccountId);
}
