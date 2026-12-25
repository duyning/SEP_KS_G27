/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho xác minh trong tầng repository.
 * Phụ thuộc nội bộ gồm «VerificationAssignmentQueue.java».
 * Được tham chiếu từ «AutomaticVerificationAssignment.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «VerificationAssignmentQueueRepository», «lockQueue».
 * VerificationAssignmentQueueRepository.java · F01708 · docs/modules/M04.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.VerificationAssignmentQueue;
import org.springframework.data.jpa.repository.*;
import jakarta.persistence.LockModeType;
import java.util.Optional;

/* Cổng truy cập dữ liệu xác minh qua Spring Data. */
public interface VerificationAssignmentQueueRepository extends JpaRepository<VerificationAssignmentQueue, Integer> {
    /*
     * Xử lý «lockQueue» trong phạm vi xác minh.
     * Trả về «Optional<VerificationAssignmentQueue>».
     * Truy vấn khai báo riêng.
     * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
     * Điểm gọi trong mã gồm «AutomaticVerificationAssignment.assign».
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select q from VerificationAssignmentQueue q where q.id=1")
    Optional<VerificationAssignmentQueue> lockQueue();
}
