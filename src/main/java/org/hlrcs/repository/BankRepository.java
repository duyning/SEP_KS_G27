/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho ngân hàng trong tầng repository.
 * Phụ thuộc nội bộ gồm «Bank.java».
 * Được tham chiếu từ «BankAccountService.java», «BankDirectoryService.java», «HostPlanPurchaseService.java», «PaymentAccountResolver.java», «PaymentQrAssetService.java», «SepayBillingAccountBridge.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «BankRepository», «findByActiveTrueOrderByShortNameAsc», «findByBin», «findByBankCodeIgnoreCase».
 * BankRepository.java · F01623 · docs/modules/M02.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.Bank;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

/* Cổng truy cập dữ liệu ngân hàng qua Spring Data. */
public interface BankRepository extends JpaRepository<Bank, String> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByActiveTrueOrderByShortNameAsc».
     * Trả về «List<Bank>».
     * Điểm gọi trong mã gồm «BankDirectoryService.reloadCacheFromDb».
     */
    List<Bank> findByActiveTrueOrderByShortNameAsc();
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByBin».
     * Đầu vào gồm «bin» (String).
     * Trả về «Optional<Bank>».
     * Điểm gọi trong mã gồm «BankAccountService.getMyAccountDetail», «BankAccountService.setDefaultAccount», «BankAccountService.deactivateAccount».
     */
    Optional<Bank> findByBin(String bin);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByBankCodeIgnoreCase».
     * Đầu vào gồm «bankCode» (String).
     * Trả về «Optional<Bank>».
     * Điểm gọi trong mã gồm «BankDirectoryService.findSupportedBankByBinOrCode», «PaymentAccountResolver.resolveForProperty», «SepayBillingAccountBridge.resolveBankBin».
     */
    Optional<Bank> findByBankCodeIgnoreCase(String bankCode);
}
