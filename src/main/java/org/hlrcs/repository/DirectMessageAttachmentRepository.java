/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho tin nhắn trong tầng repository.
 * Phụ thuộc nội bộ gồm «DirectMessageAttachment.java».
 * Được tham chiếu từ «MessagingMediaService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «DirectMessageAttachmentRepository», «Metadata», «getId», «getType», «getFileName», «getContentType», «getByteSize».
 * DirectMessageAttachmentRepository.java · F01639 · docs/modules/M13.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.DirectMessageAttachment;
import org.springframework.data.jpa.repository.*;
import java.util.List;

/* Cổng truy cập dữ liệu tin nhắn qua Spring Data. */
public interface DirectMessageAttachmentRepository extends JpaRepository<DirectMessageAttachment,Long> {
    /* Định nghĩa giao diện mà các thành phần xử lý «Metadata» dùng chung. H06955 được tham chiếu từ F.F. */
    interface Metadata {/* Đọc hoặc tra cứu «getId» trong phạm vi «Metadata». Trả về «Long». */ Long getId();/* Đọc hoặc tra cứu «getType» trong phạm vi loại. Trả về «String». */ String getType();/* Đọc hoặc tra cứu «getFileName» trong phạm vi «Metadata». Trả về «String». Điểm gọi trong mã gồm «F.F». */ String getFileName();/* Đọc hoặc tra cứu «getContentType» trong phạm vi loại. Trả về «String». */ String getContentType();/* Đọc hoặc tra cứu «getByteSize» trong phạm vi «Metadata». Trả về «long». */ long getByteSize();/* Đọc hoặc tra cứu «getDigest» trong phạm vi «Metadata». Trả về «String». */ String getDigest();}
    /*
     * Xử lý «metadata» trong phạm vi tin nhắn.
     * Đầu vào gồm «id» · định danh (Long).
     * Trả về «List<Metadata>».
     * Truy vấn khai báo riêng ràng buộc «id» với thứ tự do truy vấn xác định.
     * Điểm gọi trong mã gồm «MessagingMediaService.metadata», «MessagingMediaService.matches».
     */
    @Query("select a.id as id,a.type as type,a.fileName as fileName,a.contentType as contentType,a.byteSize as byteSize,a.digest as digest from DirectMessageAttachment a where a.message.id=:id order by a.id")
    List<Metadata> metadata(Long id);
    /*
     * Xử lý «sharedInConversation» trong phạm vi hội thoại.
     * Đầu vào gồm «conversationId» (Long), «page» · trang kết quả (org.springframework.data.domain.Pageable).
     * Trả về «List<Metadata>».
     * Truy vấn khai báo riêng ràng buộc «conversationId» với thứ tự do truy vấn xác định.
     * Điểm gọi trong mã gồm «MessagingMediaService.sharedInConversation».
     */
    @Query("select a.id as id,a.type as type,a.fileName as fileName,a.contentType as contentType,a.byteSize as byteSize,a.digest as digest from DirectMessageAttachment a where a.message.conversation.id=:conversationId order by a.id desc")
    List<Metadata> sharedInConversation(Long conversationId, org.springframework.data.domain.Pageable page);
}
