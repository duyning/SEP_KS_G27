/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho đặt cọc · email trong tầng repository.
 * Phụ thuộc nội bộ gồm «DepositEmailDelivery.java».
 * Được tham chiếu từ «DepositEmailNotifications.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «DepositEmailDeliveryRepository», «existsByEventKey», «findTop20ByNextAttemptAtLessThanEqualOrderByIdAsc», «findFirstByNextAttemptAtIsNotNullOrderByNextAttemptAtAscIdAsc», «locked».
 * DepositEmailDeliveryRepository.java · F01635 · docs/modules/M02.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.DepositEmailDelivery;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.time.Instant;
import java.util.*;

/* Cổng truy cập dữ liệu đặt cọc · email qua Spring Data. */
public interface DepositEmailDeliveryRepository extends JpaRepository<DepositEmailDelivery,Long> {
    /*
     * Xử lý «existsByEventKey» trong phạm vi đặt cọc · email.
     * Đầu vào gồm «eventKey» (String).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «DepositEmailNotifications.enqueue».
     */
    boolean existsByEventKey(String eventKey);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findTop20ByNextAttemptAtLessThanEqualOrderByIdAsc».
     * Đầu vào gồm «now» (Instant).
     * Trả về «List<DepositEmailDelivery>».
     * Điểm gọi trong mã gồm «DepositEmailNotifications.drain».
     */
    List<DepositEmailDelivery> findTop20ByNextAttemptAtLessThanEqualOrderByIdAsc(Instant now);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findFirstByNextAttemptAtIsNotNullOrderByNextAttemptAtAscIdAsc».
     * Trả về «Optional<DepositEmailDelivery>».
     * Điểm gọi trong mã gồm «DepositEmailNotifications.drain».
     */
    Optional<DepositEmailDelivery> findFirstByNextAttemptAtIsNotNullOrderByNextAttemptAtAscIdAsc();
    /*
     * Xử lý «locked» trong phạm vi đặt cọc · email.
     * Đầu vào gồm «id» · định danh (Long @Param(…)).
     * Trả về «Optional<DepositEmailDelivery>».
     * Truy vấn khai báo riêng ràng buộc «id».
     * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
     * Điểm gọi trong mã gồm «DepositEmailNotifications.drain».
     */
    @Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @Query("select e from DepositEmailDelivery e where e.id=:id")
    Optional<DepositEmailDelivery> locked(@Param("id") Long id);
}
