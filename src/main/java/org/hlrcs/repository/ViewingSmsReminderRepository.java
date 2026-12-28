/*
 * Module Xem phòng và lịch hẹn · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho lịch xem phòng trong tầng repository.
 * Phụ thuộc nội bộ gồm «ViewingSmsReminder.java».
 * Được tham chiếu từ «ViewingSmsReminders.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ViewingSmsReminderRepository», «findTop20ByStateOrderByBookingId», «findLocked».
 * ViewingSmsReminderRepository.java · F01710 · docs/modules/M11.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.ViewingSmsReminder;
import org.springframework.data.jpa.repository.*;
import jakarta.persistence.LockModeType;
import java.util.*;

/* Cổng truy cập dữ liệu lịch xem phòng qua Spring Data. */
public interface ViewingSmsReminderRepository extends JpaRepository<ViewingSmsReminder, Integer> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findTop20ByStateOrderByBookingId».
     * Đầu vào gồm «state» (ViewingSmsReminder.State).
     * Trả về «List<ViewingSmsReminder>».
     * Điểm gọi trong mã gồm «ViewingSmsReminders.dispatch».
     */
    List<ViewingSmsReminder> findTop20ByStateOrderByBookingId(ViewingSmsReminder.State state);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findLocked».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «Optional<ViewingSmsReminder>».
     * Truy vấn khai báo riêng ràng buộc «id».
     * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
     * Điểm gọi trong mã gồm «ViewingSmsReminders.claim», «ViewingSmsReminders.finish».
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from ViewingSmsReminder r where r.bookingId = :id")
    Optional<ViewingSmsReminder> findLocked(Integer id);
}
