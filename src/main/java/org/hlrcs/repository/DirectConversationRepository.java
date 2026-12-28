/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho hội thoại trong tầng repository.
 * Phụ thuộc nội bộ gồm «DirectConversation.java».
 * Được tham chiếu từ «MessagingService.java», «PropertyGroupLifecycleService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «DirectConversationRepository», «findByLowUser_UserIdAndHighUser_UserId», «lock», «inbox».
 * DirectConversationRepository.java · F01638 · docs/modules/M13.md.
 */
package org.hlrcs.repository;

import jakarta.persistence.LockModeType;
import org.hlrcs.entity.DirectConversation;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;
import java.util.Optional;

/* Cổng truy cập dữ liệu hội thoại qua Spring Data. */
public interface DirectConversationRepository extends JpaRepository<DirectConversation,Long> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByLowUser_UserIdAndHighUser_UserId».
     * Đầu vào gồm «low» (Integer), «high» (Integer).
     * Trả về «Optional<DirectConversation>».
     * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
     * Điểm gọi trong mã gồm «MessagingService.open», «PropertyGroupLifecycleService.findTenantLandlordContacts», «PropertyGroupLifecycleService.findHostTenantContacts».
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<DirectConversation> findByLowUser_UserIdAndHighUser_UserId(Integer low,Integer high);
    /*
     * Tra cứu chỉ đọc hội thoại giữa cặp người dùng (không khóa ghi, dùng khi chuẩn bị bản nháp hỏi phòng).
     */
    @Query("select c from DirectConversation c where c.lowUser.userId=:low and c.highUser.userId=:high")
    Optional<DirectConversation> findByPairReadOnly(Integer low,Integer high);
    /*
     * Xử lý «lock» trong phạm vi hội thoại.
     * Đầu vào gồm «id» · định danh (Long).
     * Trả về «Optional<DirectConversation>».
     * Truy vấn khai báo riêng ràng buộc «id».
     * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
     * Điểm gọi trong mã gồm «MessagingService.owned».
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from DirectConversation c where c.id=:id")
    Optional<DirectConversation> lock(Long id);
    /*
     * Xử lý «inbox» trong phạm vi hội thoại.
     * Đầu vào gồm «userId» · tài khoản (Integer), «query» · truy vấn (String), «page» · trang kết quả (Pageable).
     * Trả về «Slice<DirectConversation>».
     * Truy vấn khai báo riêng ràng buộc «userId», «query» với thứ tự do truy vấn xác định.
     * Điểm gọi trong mã gồm «MessagingService.inbox».
     */
    @Query("""
        select c from DirectConversation c where
        (c.lowUser.userId=:userId or c.highUser.userId=:userId) and
        (lower(coalesce(case when c.lowUser.userId=:userId then c.highUser.fullName else c.lowUser.fullName end,'Tài khoản')) like :query escape '!')
        order by c.updatedAt desc,c.id desc
        """)
    Slice<DirectConversation> inbox(Integer userId,String query,Pageable page);
}
