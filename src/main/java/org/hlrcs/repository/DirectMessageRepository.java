/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho tin nhắn trong tầng repository.
 * Phụ thuộc nội bộ gồm «DirectMessage.java».
 * Được tham chiếu từ «MessagingService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «DirectMessageRepository», «findByConversation_IdAndSender_UserIdAndClientMessageId», «findFirstByConversation_IdOrderBySequenceNumberDesc», «history», «search», «unreadIn», «unread».
 * DirectMessageRepository.java · F01640 · docs/modules/M13.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.DirectMessage;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import java.util.*;

/* Cổng truy cập dữ liệu tin nhắn qua Spring Data. */
public interface DirectMessageRepository extends JpaRepository<DirectMessage,Long> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByConversation_IdAndSender_UserIdAndClientMessageId».
     * Đầu vào gồm «conversationId» (Long), «senderId» (Integer), «key» (String).
     * Trả về «Optional<DirectMessage>».
     * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
     * Điểm gọi trong mã gồm «MessagingService.send».
     */
    @Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    Optional<DirectMessage> findByConversation_IdAndSender_UserIdAndClientMessageId(Long conversationId,Integer senderId,String key);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findFirstByConversation_IdOrderBySequenceNumberDesc».
     * Đầu vào gồm «id» · định danh (Long).
     * Trả về «Optional<DirectMessage>».
     * Điểm gọi trong mã gồm «MessagingService.view».
     */
    Optional<DirectMessage> findFirstByConversation_IdOrderBySequenceNumberDesc(Long id);
    /*
     * Tra cứu tin nhắn hỏi phòng gần nhất (ROOM_CARD hoặc PROPERTY_CARD) trong hội thoại
     * để hiển thị ngữ cảnh phòng đang quan tâm trong danh sách hội thoại của chủ trọ.
     */
    Optional<DirectMessage> findFirstByConversation_IdAndContextKindInOrderBySequenceNumberDesc(Long id, Collection<String> contextKinds);
    /*
     * Xử lý «history» trong phạm vi tin nhắn.
     * Đầu vào gồm «id» · định danh (Long), «before» (long), «page» · trang kết quả (Pageable).
     * Trả về «List<DirectMessage>».
     * Truy vấn khai báo riêng ràng buộc «id», «before» với thứ tự do truy vấn xác định.
     * Điểm gọi trong mã gồm «MessagingService.history».
     */
    @Query("select m from DirectMessage m where m.conversation.id=:id and m.sequenceNumber<:before order by m.sequenceNumber desc")
    List<DirectMessage> history(Long id,long before,Pageable page);
    /*
     * Đọc hoặc tra cứu «search» trong phạm vi tìm kiếm.
     * Đầu vào gồm «id» · định danh (Long), «term» (String), «page» · trang kết quả (Pageable).
     * Trả về «List<DirectMessage>».
     * Truy vấn khai báo riêng ràng buộc «id», «term» với thứ tự do truy vấn xác định.
     * Điểm gọi trong mã gồm «MessagingService.searchMessages».
     */
    @Query("select m from DirectMessage m where m.conversation.id=:id and lower(m.content) like :term escape '!' order by m.sequenceNumber desc")
    List<DirectMessage> search(Long id,String term,Pageable page);
    /*
     * Xử lý «unreadIn» trong phạm vi tin nhắn.
     * Đầu vào gồm «id» · định danh (Long), «viewer» (Integer), «after» (long).
     * Trả về «long».
     * Truy vấn khai báo riêng ràng buộc «id», «viewer», «after».
     * Điểm gọi trong mã gồm «MessagingService.view».
     */
    @Query("select count(m) from DirectMessage m where m.conversation.id=:id and m.sender.userId<>:viewer and m.sequenceNumber>:after")
    long unreadIn(Long id,Integer viewer,long after);
    /*
     * Xử lý «unread» trong phạm vi tin nhắn.
     * Đầu vào gồm «viewer» (Integer).
     * Trả về «long».
     * Truy vấn khai báo riêng ràng buộc «viewer».
     * Điểm gọi trong mã gồm «MessagingService.inbox».
     */
    @Query("""
        select count(m) from DirectMessage m join m.conversation c where m.sender.userId<>:viewer and
        ((c.lowUser.userId=:viewer and m.sequenceNumber>c.lowReadSequence) or
         (c.highUser.userId=:viewer and m.sequenceNumber>c.highReadSequence))
        """)
    long unread(Integer viewer);
}
