/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho nhà trọ · hóa đơn và công nợ trong tầng repository.
 * Phụ thuộc nội bộ gồm «PropertyBillingConfig.java».
 * Được tham chiếu từ «BillingNotificationService.java», «InvoiceTransferContentService.java», «PaymentAccountResolver.java», «PropertyBillingConfigService.java», «RoomBillingService.java», «SepayBillingAccountBridge.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PropertyBillingConfigRepository», «existsByOwnerIdAndAccountNumberIsNotNull», «findByPropertyId», «findByPropertyIdAndOwnerId».
 * PropertyBillingConfigRepository.java · F01661 · docs/modules/M02.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.PropertyBillingConfig;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/* Cổng truy cập dữ liệu nhà trọ · hóa đơn và công nợ qua Spring Data. */
public interface PropertyBillingConfigRepository extends JpaRepository<PropertyBillingConfig, Long> {
    /*
     * Xử lý «existsByOwnerIdAndAccountNumberIsNotNull» trong phạm vi tài khoản.
     * Đầu vào gồm «ownerId» · chủ sở hữu (Integer).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «SepayBillingAccountBridge.upsertSepayBankAccount».
     */
    boolean existsByOwnerIdAndAccountNumberIsNotNull(Integer ownerId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByPropertyId».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer).
     * Trả về «Optional<PropertyBillingConfig>».
     * Điểm gọi trong mã gồm «BillingNotificationService.previewSingle», «BillingNotificationService.previewBatch», «BillingNotificationService.dispatchBillInternal».
     */
    Optional<PropertyBillingConfig> findByPropertyId(Integer propertyId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByPropertyIdAndOwnerId».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «ownerId» · chủ sở hữu (Integer).
     * Trả về «Optional<PropertyBillingConfig>».
     * Điểm gọi trong mã gồm «PaymentAccountResolver.resolveForProperty», «PropertyBillingConfigService.summaryForProperty», «PropertyBillingConfigService.getSettings».
     */
    Optional<PropertyBillingConfig> findByPropertyIdAndOwnerId(Integer propertyId, Integer ownerId);
}
