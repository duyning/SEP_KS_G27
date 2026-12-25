/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho nhà trọ · thanh toán trong tầng repository.
 * Phụ thuộc nội bộ gồm «PropertyPaymentSetting.java».
 * Được tham chiếu từ «BankAccountService.java», «PaymentAccountResolver.java», «PropertyPaymentSettingsService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PropertyPaymentSettingRepository», «findByPropertyId», «findByPropertyIdAndLandlordId», «findByLandlordId», «findByLandlordIdAndBankAccountId», «findByPropertyIdInAndLandlordId», «countByLandlordIdAndBankAccountIdAndUseDefaultAccountFalse».
 * PropertyPaymentSettingRepository.java · F01668 · docs/modules/M02.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.PropertyPaymentSetting;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

/* Cổng truy cập dữ liệu nhà trọ · thanh toán qua Spring Data. */
public interface PropertyPaymentSettingRepository extends JpaRepository<PropertyPaymentSetting, Long> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByPropertyId».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer).
     * Trả về «Optional<PropertyPaymentSetting>».
     * Điểm gọi trong mã gồm «BankAccountService.assignAccountToProperties», «PaymentAccountResolver.resolveForProperty», «PropertyPaymentSettingsService.updateSingle».
     */
    Optional<PropertyPaymentSetting> findByPropertyId(Integer propertyId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByPropertyIdAndLandlordId».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «landlordId» (Integer).
     * Trả về «Optional<PropertyPaymentSetting>».
     */
    Optional<PropertyPaymentSetting> findByPropertyIdAndLandlordId(Integer propertyId, Integer landlordId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByLandlordId».
     * Đầu vào gồm «landlordId» (Integer).
     * Trả về «List<PropertyPaymentSetting>».
     * Điểm gọi trong mã gồm «BankAccountService.listMyAccounts», «PropertyPaymentSettingsService.listForLandlord».
     */
    List<PropertyPaymentSetting> findByLandlordId(Integer landlordId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByLandlordIdAndBankAccountId».
     * Đầu vào gồm «landlordId» (Integer), «bankAccountId» (Long).
     * Trả về «List<PropertyPaymentSetting>».
     * Điểm gọi trong mã gồm «BankAccountService.deactivateAccount».
     */
    List<PropertyPaymentSetting> findByLandlordIdAndBankAccountId(Integer landlordId, Long bankAccountId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByPropertyIdInAndLandlordId».
     * Đầu vào gồm «propertyIds» (Collection<Integer>), «landlordId» (Integer).
     * Trả về «List<PropertyPaymentSetting>».
     */
    List<PropertyPaymentSetting> findByPropertyIdInAndLandlordId(Collection<Integer> propertyIds, Integer landlordId);
    /*
     * Xử lý «countByLandlordIdAndBankAccountIdAndUseDefaultAccountFalse» trong phạm vi chủ trọ · ngân hàng · tài khoản.
     * Đầu vào gồm «landlordId» (Integer), «bankAccountId» (Long).
     * Trả về «long».
     */
    long countByLandlordIdAndBankAccountIdAndUseDefaultAccountFalse(Integer landlordId, Long bankAccountId);
}
