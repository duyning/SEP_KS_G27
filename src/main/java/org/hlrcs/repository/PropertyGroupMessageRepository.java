/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho nhà trọ · nhóm · tin nhắn trong tầng repository.
 * Phụ thuộc nội bộ gồm «PropertyGroupMessage.java».
 * Được tham chiếu từ «PropertyGroupService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PropertyGroupMessageRepository», «findByGroup_IdAndSenderIdAndClientMessageId», «findFirstByGroup_IdOrderBySequenceNumberDesc», «history», «search», «findByGroup_IdAndPinnedTrueOrderByPinnedAtDescIdDesc», «unreadIn».
 * PropertyGroupMessageRepository.java · F01667 · docs/modules/M13.md.
 */
package org.hlrcs.repository;

import jakarta.persistence.LockModeType;
import org.hlrcs.entity.PropertyGroupMessage;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

/* Cổng truy cập dữ liệu nhà trọ · nhóm · tin nhắn qua Spring Data. */
public interface PropertyGroupMessageRepository extends JpaRepository<PropertyGroupMessage, Long> {

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByGroup_IdAndSenderIdAndClientMessageId».
     * Đầu vào gồm «groupId» · nhóm (Long), «senderId» (Integer), «clientMessageId» (String).
     * Trả về «Optional<PropertyGroupMessage>».
     * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
     * Điểm gọi trong mã gồm «PropertyGroupService.sendMessage».
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<PropertyGroupMessage> findByGroup_IdAndSenderIdAndClientMessageId(
            Long groupId, Integer senderId, String clientMessageId);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findFirstByGroup_IdOrderBySequenceNumberDesc».
     * Đầu vào gồm «groupId» · nhóm (Long).
     * Trả về «Optional<PropertyGroupMessage>».
     * Điểm gọi trong mã gồm «PropertyGroupService.toSummary».
     */
    Optional<PropertyGroupMessage> findFirstByGroup_IdOrderBySequenceNumberDesc(Long groupId);

    /*
     * Xử lý «history» trong phạm vi nhà trọ · nhóm · tin nhắn.
     * Đầu vào gồm «groupId» · nhóm (Long @Param(…)), «before» (long @Param(…)), «page» · trang kết quả (Pageable).
     * Trả về «List<PropertyGroupMessage>».
     * Truy vấn khai báo riêng ràng buộc «groupId», «before» với thứ tự do truy vấn xác định.
     * Điểm gọi trong mã gồm «PropertyGroupService.getHistory».
     */
    @Query("select m from PropertyGroupMessage m where m.group.id = :groupId and m.sequenceNumber < :before order by m.sequenceNumber desc")
    List<PropertyGroupMessage> history(@Param("groupId") Long groupId, @Param("before") long before, Pageable page);

    /*
     * Đọc hoặc tra cứu «search» trong phạm vi tìm kiếm.
     * Đầu vào gồm «groupId» · nhóm (Long @Param(…)), «term» (String @Param(…)), «page» · trang kết quả (Pageable).
     * Trả về «List<PropertyGroupMessage>».
     * Truy vấn khai báo riêng ràng buộc «groupId», «term» với thứ tự do truy vấn xác định.
     * Điểm gọi trong mã gồm «PropertyGroupService.searchMessages».
     */
    @Query("""
            select m from PropertyGroupMessage m
            where m.group.id = :groupId and lower(m.content) like :term escape '!'
            order by m.sequenceNumber desc
            """)
    List<PropertyGroupMessage> search(@Param("groupId") Long groupId, @Param("term") String term, Pageable page);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByGroup_IdAndPinnedTrueOrderByPinnedAtDescIdDesc».
     * Đầu vào gồm «groupId» · nhóm (Long).
     * Trả về «List<PropertyGroupMessage>».
     * Điểm gọi trong mã gồm «PropertyGroupService.getGroupDetail», «PropertyGroupService.toSummary».
     */
    List<PropertyGroupMessage> findByGroup_IdAndPinnedTrueOrderByPinnedAtDescIdDesc(Long groupId);

    /*
     * Xử lý «unreadIn» trong phạm vi nhà trọ · nhóm · tin nhắn.
     * Đầu vào gồm «groupId» · nhóm (Long @Param(…)), «viewer» (Integer @Param(…)), «after» (long @Param(…)).
     * Trả về «long».
     * Truy vấn khai báo riêng ràng buộc «groupId», «viewer», «after».
     * Điểm gọi trong mã gồm «PropertyGroupService.toSummary».
     */
    @Query("""
            select count(m) from PropertyGroupMessage m
            where m.group.id = :groupId
              and (m.senderId is null or m.senderId <> :viewer)
              and m.sequenceNumber > :after
            """)
    long unreadIn(@Param("groupId") Long groupId, @Param("viewer") Integer viewer, @Param("after") long after);
}
