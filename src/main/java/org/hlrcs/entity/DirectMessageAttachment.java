/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Ánh xạ «DirectMessageAttachment» tới bảng «messaging_attachments».
 * Được tham chiếu từ «DirectMessageAttachmentRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «DirectMessageAttachment».
 * DirectMessageAttachment.java · F01515 · docs/modules/M13.md. Bảng liên quan gồm messaging_attachments.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;

/* Biểu diễn bản ghi tin nhắn được JPA ánh xạ tới bảng «messaging_attachments». */
@Entity @Table(name="messaging_attachments",indexes=@Index(columnList="message_id"))
@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
public class DirectMessageAttachment {
    /* Định danh bản ghi trong bảng «messaging_attachments». */
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    /* Liên kết «DirectMessage» bằng cột «message_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="message_id",nullable=false) private DirectMessage message;
    /* Lưu loại trong cột «type». Cột được khai báo không nhận NULL. */
    @Column(nullable=false,length=10) private String type;
    /* Lưu giá trị «fileName» trong cột «file_name». Cột được khai báo không nhận NULL. */
    @Column(nullable=false,length=200) private String fileName;
    /* Lưu loại trong cột «content_type». Cột được khai báo không nhận NULL. */
    @Column(nullable=false,length=50) private String contentType;
    /* Lưu giá trị «byteSize» trong cột «byte_size». Cột được khai báo không nhận NULL. */
    @Column(nullable=false) private long byteSize;
    /* Lưu giá trị «digest» trong cột «digest». Cột được khai báo không nhận NULL. */
    @Column(nullable=false,length=64) private String digest;
    /* Lưu giá trị «content» trong cột «content». Cột được khai báo không nhận NULL. */
    @Lob @Column(nullable=false,columnDefinition="LONGBLOB") private byte[] content;
}
