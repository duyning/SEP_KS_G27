/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho nhà trọ · nhóm trong tầng repository.
 * Phụ thuộc nội bộ gồm «PropertyGroupAttachment.java».
 * Điểm đọc đầu tiên gồm «PropertyGroupAttachmentRepository», «Metadata», «getId», «getType», «getFileName», «getContentType», «getByteSize».
 * PropertyGroupAttachmentRepository.java · F01663 · docs/modules/M13.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.PropertyGroupAttachment;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

/* Cổng truy cập dữ liệu nhà trọ · nhóm qua Spring Data. */
public interface PropertyGroupAttachmentRepository extends JpaRepository<PropertyGroupAttachment, Long> {

    /* Định nghĩa giao diện mà các thành phần xử lý «Metadata» dùng chung. */
    interface Metadata {
        /*
         * Đọc hoặc tra cứu «getId» trong phạm vi «Metadata».
         * Trả về «Long».
         */
        Long getId();
        /*
         * Đọc hoặc tra cứu «getType» trong phạm vi loại.
         * Trả về «String».
         */
        String getType();
        /*
         * Đọc hoặc tra cứu «getFileName» trong phạm vi «Metadata».
         * Trả về «String».
         * Điểm gọi trong mã gồm «F.F».
         */
        String getFileName();
        /*
         * Đọc hoặc tra cứu «getContentType» trong phạm vi loại.
         * Trả về «String».
         */
        String getContentType();
        /*
         * Đọc hoặc tra cứu «getByteSize» trong phạm vi «Metadata».
         * Trả về «long».
         */
        long getByteSize();
        /*
         * Đọc hoặc tra cứu «getDigest» trong phạm vi «Metadata».
         * Trả về «String».
         */
        String getDigest();
        /*
         * Đọc hoặc tra cứu «getMessageId» trong phạm vi tin nhắn.
         * Trả về «Long».
         */
        Long getMessageId();
    }

    /*
     * Xử lý «metadata» trong phạm vi nhà trọ · nhóm.
     * Đầu vào gồm «messageId» · tin nhắn (Long @Param(…)).
     * Trả về «List<Metadata>».
     * Truy vấn khai báo riêng ràng buộc «messageId» với thứ tự do truy vấn xác định.
     */
    @Query("""
            select a.id as id, a.type as type, a.fileName as fileName, a.contentType as contentType,
                   a.byteSize as byteSize, a.digest as digest, a.message.id as messageId
            from PropertyGroupAttachment a
            where a.message.id = :messageId
            order by a.id asc
            """)
    List<Metadata> metadata(@Param("messageId") Long messageId);

    /*
     * Xử lý «sharedInGroup» trong phạm vi nhóm.
     * Đầu vào gồm «groupId» · nhóm (Long @Param(…)), «page» · trang kết quả (Pageable).
     * Trả về «List<Metadata>».
     * Truy vấn khai báo riêng ràng buộc «groupId» với thứ tự do truy vấn xác định.
     */
    @Query("""
            select a.id as id, a.type as type, a.fileName as fileName, a.contentType as contentType,
                   a.byteSize as byteSize, a.digest as digest, a.message.id as messageId
            from PropertyGroupAttachment a
            where a.message.group.id = :groupId
            order by a.id desc
            """)
    List<Metadata> sharedInGroup(@Param("groupId") Long groupId, Pageable page);
}
