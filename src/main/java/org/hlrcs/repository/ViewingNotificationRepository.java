/*
 * Module Xem phòng và lịch hẹn · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho lịch xem phòng · thông báo trong tầng repository.
 * Phụ thuộc nội bộ gồm «ViewingNotification.java».
 * Được tham chiếu từ «NoticeService.java», «ViewingService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ViewingNotificationRepository», «markAllRead», «findAllByRecipient_UserId», «findByRecipient_UserId», «findByRecipient_UserIdAndReadFalse», «countByRecipient_UserIdAndReadFalse», «findByNotificationIdAndRecipient_UserId».
 * ViewingNotificationRepository.java · F01709 · docs/modules/M11.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.ViewingNotification;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Slice;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/* Cổng truy cập dữ liệu lịch xem phòng · thông báo qua Spring Data. */
public interface ViewingNotificationRepository extends JpaRepository<ViewingNotification, Integer> {
    /*
     * Đồng bộ hoặc cập nhật «markAllRead» trong phạm vi lịch xem phòng · thông báo.
     * Đầu vào gồm «user» (Integer @org.springframework.data.repository.query.Param(…)).
     * Trả về «int».
     * Điểm gọi trong mã gồm «NoticeService.readAll».
     */
    @org.springframework.data.jpa.repository.Modifying @org.springframework.data.jpa.repository.Query("update ViewingNotification n set n.read=true where n.recipient.userId=:user and n.read=false")
    int markAllRead(@org.springframework.data.repository.query.Param("user") Integer user);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findAllByRecipient_UserId».
     * Đầu vào gồm «userId» · tài khoản (Integer).
     * Trả về «java.util.List<ViewingNotification>».
     */
    java.util.List<ViewingNotification> findAllByRecipient_UserId(Integer userId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByRecipient_UserId».
     * Đầu vào gồm «userId» · tài khoản (Integer), «page» · trang kết quả (Pageable).
     * Trả về «Slice<ViewingNotification>».
     * Điểm gọi trong mã gồm «ViewingService.inbox».
     */
    Slice<ViewingNotification> findByRecipient_UserId(Integer userId, Pageable page);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByRecipient_UserIdAndReadFalse».
     * Đầu vào gồm «userId» · tài khoản (Integer), «page» · trang kết quả (Pageable).
     * Trả về «Slice<ViewingNotification>».
     * Điểm gọi trong mã gồm «ViewingService.inbox».
     */
    Slice<ViewingNotification> findByRecipient_UserIdAndReadFalse(Integer userId, Pageable page);
    /*
     * Xử lý «countByRecipient_UserIdAndReadFalse» trong phạm vi tài khoản.
     * Đầu vào gồm «userId» · tài khoản (Integer).
     * Trả về «long».
     * Điểm gọi trong mã gồm «ViewingService.inbox».
     */
    long countByRecipient_UserIdAndReadFalse(Integer userId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByNotificationIdAndRecipient_UserId».
     * Đầu vào gồm «id» · định danh (Integer), «userId» · tài khoản (Integer).
     * Trả về «Optional<ViewingNotification>».
     * Điểm gọi trong mã gồm «NoticeService.read», «NoticeService.viewing», «ViewingService.markRead».
     */
    Optional<ViewingNotification> findByNotificationIdAndRecipient_UserId(Integer id, Integer userId);
}
