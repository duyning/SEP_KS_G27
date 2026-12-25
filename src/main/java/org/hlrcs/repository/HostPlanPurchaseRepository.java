/*
 * Module Gói chủ trọ và quản trị · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho chủ trọ · gói sử dụng trong tầng repository.
 * Phụ thuộc nội bộ gồm «HostPlanPurchase.java», «VietmapLocationService.java».
 * Được tham chiếu từ «HostPlanPurchaseService.java», «HostPlanPayOsTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostPlanPurchaseRepository», «findByOrderCodeAndHostId», «findFirstByHostIdAndPlanIdAndStatusOrderByCreatedAtDesc», «findTop10ByStatusAndNextCheckAtLessThanEqualOrderByNextCheckAtAsc», «lockByOrderCode».
 * HostPlanPurchaseRepository.java · F01644 · docs/modules/M07.md.
 */
package org.hlrcs.repository;

import jakarta.persistence.LockModeType;
import org.hlrcs.entity.HostPlanPurchase;
import org.hlrcs.entity.HostPlanPurchase.Status;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

/* Cổng truy cập dữ liệu chủ trọ · gói sử dụng qua Spring Data. */
public interface HostPlanPurchaseRepository extends JpaRepository<HostPlanPurchase, Long> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByOrderCodeAndHostId».
     * Đầu vào gồm «orderCode» (Long), «hostId» (Integer).
     * Trả về «Optional<HostPlanPurchase>».
     * Điểm gọi trong mã gồm «HostPlanPurchaseService.status».
     */
    Optional<HostPlanPurchase> findByOrderCodeAndHostId(Long orderCode, Integer hostId);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findFirstByHostIdAndPlanIdAndStatusOrderByCreatedAtDesc».
     * Đầu vào gồm «hostId» (Integer), «planId» (Long), «status» · trạng thái (Status).
     * Trả về «Optional<HostPlanPurchase>».
     * Điểm gọi trong mã gồm «HostPlanPurchaseService.reserve».
     */
    Optional<HostPlanPurchase> findFirstByHostIdAndPlanIdAndStatusOrderByCreatedAtDesc(
            Integer hostId, Long planId, Status status);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findTop10ByStatusAndNextCheckAtLessThanEqualOrderByNextCheckAtAsc».
     * Đầu vào gồm «status» · trạng thái (Status), «cutoff» (Instant).
     * Trả về «List<HostPlanPurchase>».
     * Điểm gọi trong mã gồm «HostPlanPurchaseService.reconcileOpenOrders».
     */
    List<HostPlanPurchase> findTop10ByStatusAndNextCheckAtLessThanEqualOrderByNextCheckAtAsc(
            Status status, Instant cutoff);

    /*
     * Xử lý «lockByOrderCode» trong phạm vi chủ trọ · gói sử dụng.
     * Đầu vào gồm «orderCode» (Long).
     * Trả về «Optional<HostPlanPurchase>».
     * Truy vấn khai báo riêng ràng buộc «orderCode».
     * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
     * Điểm gọi trong mã gồm «HostPlanPurchaseService.start», «HostPlanPurchaseService.reconcileOpenOrders», «HostPlanPurchaseService.reconcile».
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from HostPlanPurchase p where p.orderCode = :orderCode")
    Optional<HostPlanPurchase> lockByOrderCode(Long orderCode);
}
