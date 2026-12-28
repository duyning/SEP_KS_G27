/*
 * Module Thông báo và realtime · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho cộng đồng · thông báo trong tầng repository.
 * Phụ thuộc nội bộ gồm «CommunityNotification.java».
 * Được tham chiếu từ «CommunityNotificationService.java», «CommunityNotificationMatrixTest.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityNotificationRepository», «findByRecipient_UserId», «findByRecipient_UserIdAndReadFalse», «countByRecipient_UserIdAndReadFalse», «existsByRecipient_UserIdAndEventKey», «findByNotificationIdAndRecipient_UserId», «readAll».
 * CommunityNotificationRepository.java · F01631 · docs/modules/M10.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.CommunityNotification;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Slice;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.util.Optional;

/* Cổng truy cập dữ liệu cộng đồng · thông báo qua Spring Data. */
public interface CommunityNotificationRepository extends JpaRepository<CommunityNotification, Integer> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByRecipient_UserId».
     * Đầu vào gồm «id» · định danh (Integer), «page» · trang kết quả (Pageable).
     * Trả về «Slice<CommunityNotification>».
     * Điểm gọi trong mã gồm «CommunityNotificationService.inbox».
     */
    Slice<CommunityNotification> findByRecipient_UserId(Integer id, Pageable page);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByRecipient_UserIdAndReadFalse».
     * Đầu vào gồm «id» · định danh (Integer), «page» · trang kết quả (Pageable).
     * Trả về «Slice<CommunityNotification>».
     * Điểm gọi trong mã gồm «CommunityNotificationService.inbox».
     */
    Slice<CommunityNotification> findByRecipient_UserIdAndReadFalse(Integer id, Pageable page);
    /*
     * Xử lý «countByRecipient_UserIdAndReadFalse» trong phạm vi tài khoản.
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «long».
     * Điểm gọi trong mã gồm «CommunityNotificationService.inbox», «CommunityNotificationService.unread».
     */
    long countByRecipient_UserIdAndReadFalse(Integer id);
    /*
     * Xử lý «existsByRecipient_UserIdAndEventKey» trong phạm vi tài khoản.
     * Đầu vào gồm «id» · định danh (Integer), «key» (String).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «CommunityNotificationService.record».
     */
    boolean existsByRecipient_UserIdAndEventKey(Integer id, String key);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByNotificationIdAndRecipient_UserId».
     * Đầu vào gồm «id» · định danh (Integer), «userId» · tài khoản (Integer).
     * Trả về «Optional<CommunityNotification>».
     * Điểm gọi trong mã gồm «CommunityNotificationService.owned», «F.F».
     */
    Optional<CommunityNotification> findByNotificationIdAndRecipient_UserId(Integer id, Integer userId);
    /*
     * Đọc hoặc tra cứu «readAll» trong phạm vi cộng đồng · thông báo.
     * Đầu vào gồm «userId» · tài khoản (Integer @Param(…)).
     * Trả về «int».
     * Truy vấn khai báo riêng ràng buộc «userId».
     * Điểm gọi trong mã gồm «CommunityNotificationService.readAll».
     */
    @Modifying
    @Query("update CommunityNotification n set n.read=true where n.recipient.userId=:userId and n.read=false")
    int readAll(@Param("userId") Integer userId);
    /*
     * Gỡ hoặc kết thúc «deleteRead» trong phạm vi cộng đồng · thông báo.
     * Đầu vào gồm «userId» · tài khoản (Integer @Param(…)).
     * Trả về «int».
     * Truy vấn khai báo riêng ràng buộc «userId».
     * Điểm gọi trong mã gồm «CommunityNotificationService.deleteRead».
     */
    @Modifying
    @Query("delete from CommunityNotification n where n.recipient.userId=:userId and n.read=true")
    int deleteRead(@Param("userId") Integer userId);
}
