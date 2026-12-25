/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho hóa đơn · thanh toán trong tầng repository.
 * Phụ thuộc nội bộ gồm «InvoicePaymentSetting.java».
 * Được tham chiếu từ «InvoicePaymentSettingsService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «InvoicePaymentSettingRepository», «findByLandlordId».
 * InvoicePaymentSettingRepository.java · F01650 · docs/modules/M02.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.InvoicePaymentSetting;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/* Cổng truy cập dữ liệu hóa đơn · thanh toán qua Spring Data. */
public interface InvoicePaymentSettingRepository extends JpaRepository<InvoicePaymentSetting, Long> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByLandlordId».
     * Đầu vào gồm «landlordId» (Integer).
     * Trả về «Optional<InvoicePaymentSetting>».
     * Điểm gọi trong mã gồm «InvoicePaymentSettingsService.getForLandlordId», «InvoicePaymentSettingsService.resolveEntityForLandlord», «InvoicePaymentSettingsService.updateForCurrentLandlord».
     */
    Optional<InvoicePaymentSetting> findByLandlordId(Integer landlordId);
}
