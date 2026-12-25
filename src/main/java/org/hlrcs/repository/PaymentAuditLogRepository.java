/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho thanh toán trong tầng repository.
 * Phụ thuộc nội bộ gồm «PaymentAuditLog.java».
 * Được tham chiếu từ «PaymentAuditService.java», «ManualPaymentConfirmationE2ETests.java», «PaymentSettingsAndVietQrTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PaymentAuditLogRepository», «findTop100ByLandlordIdOrderByCreatedAtDescIdDesc», «findRentScheduleOverrides».
 * PaymentAuditLogRepository.java · F01655 · docs/modules/M02.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.PaymentAuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Collection;
import java.util.List;

/* Cổng truy cập dữ liệu thanh toán qua Spring Data. */
public interface PaymentAuditLogRepository extends JpaRepository<PaymentAuditLog, Long> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findTop100ByLandlordIdOrderByCreatedAtDescIdDesc».
     * Đầu vào gồm «landlordId» (Integer).
     * Trả về «List<PaymentAuditLog>».
     * Điểm gọi trong mã gồm «PaymentAuditService.recentForLandlord», «ManualPaymentConfirmationE2ETests.fullManualPaymentConfirmationUploadedQrSnapshotsConcurrencyAndSecurityE2E», «PaymentSettingsAndVietQrTests.fullMultiTenantPaymentSettingsDynamicVietQrSnapshotsAndSecuritySuite».
     */
    List<PaymentAuditLog> findTop100ByLandlordIdOrderByCreatedAtDescIdDesc(Integer landlordId);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findRentScheduleOverrides».
     * Đầu vào gồm «landlordId» (Integer), «tenancyIds» (Collection<String>).
     * Trả về «List<String>».
     * Truy vấn khai báo riêng ràng buộc «landlordId», «tenancyIds».
     * Điểm gọi trong mã gồm «PaymentAuditService.rentScheduleOverrides».
     */
    @Query("""
            select distinct entry.entityId from PaymentAuditLog entry
            where entry.landlordId = :landlordId and entry.entityType = 'TENANCY'
                and entry.action = 'RENT_CYCLE_UPDATED' and entry.entityId in :tenancyIds
            """)
    List<String> findRentScheduleOverrides(Integer landlordId, Collection<String> tenancyIds);
}
