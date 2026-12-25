/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho nhà trọ · nhóm trong tầng repository.
 * Phụ thuộc nội bộ gồm «PropertyGroupChat.java».
 * Được tham chiếu từ «PropertyGroupLifecycleService.java», «PropertyGroupService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PropertyGroupChatRepository», «findByPropertyId», «lock», «lockByPropertyId», «findByOwnerIdOrderByUpdatedAtDescIdDesc», «findByPropertyIdIn».
 * PropertyGroupChatRepository.java · F01664 · docs/modules/M13.md.
 */
package org.hlrcs.repository;

import jakarta.persistence.LockModeType;
import org.hlrcs.entity.PropertyGroupChat;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

/* Cổng truy cập dữ liệu nhà trọ · nhóm qua Spring Data. */
public interface PropertyGroupChatRepository extends JpaRepository<PropertyGroupChat, Long> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByPropertyId».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer).
     * Trả về «Optional<PropertyGroupChat>».
     * Điểm gọi trong mã gồm «PropertyGroupLifecycleService.ensurePropertyGroup».
     */
    Optional<PropertyGroupChat> findByPropertyId(Integer propertyId);

    /*
     * Xử lý «lock» trong phạm vi nhà trọ · nhóm.
     * Đầu vào gồm «id» · định danh (Long @Param(…)).
     * Trả về «Optional<PropertyGroupChat>».
     * Truy vấn khai báo riêng ràng buộc «id».
     * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
     * Điểm gọi trong mã gồm «PropertyGroupLifecycleService.appendSystemMessage», «PropertyGroupService.sendMessage», «PropertyGroupService.renameGroup».
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select g from PropertyGroupChat g where g.id = :id")
    Optional<PropertyGroupChat> lock(@Param("id") Long id);

    /*
     * Xử lý «lockByPropertyId» trong phạm vi nhà trọ.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer @Param(…)).
     * Trả về «Optional<PropertyGroupChat>».
     * Truy vấn khai báo riêng ràng buộc «propertyId».
     * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select g from PropertyGroupChat g where g.propertyId = :propertyId")
    Optional<PropertyGroupChat> lockByPropertyId(@Param("propertyId") Integer propertyId);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByOwnerIdOrderByUpdatedAtDescIdDesc».
     * Đầu vào gồm «ownerId» · chủ sở hữu (Integer).
     * Trả về «List<PropertyGroupChat>».
     */
    List<PropertyGroupChat> findByOwnerIdOrderByUpdatedAtDescIdDesc(Integer ownerId);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByPropertyIdIn».
     * Đầu vào gồm «propertyIds» (Collection<Integer>).
     * Trả về «List<PropertyGroupChat>».
     */
    List<PropertyGroupChat> findByPropertyIdIn(Collection<Integer> propertyIds);
}
