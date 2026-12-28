/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Ánh xạ «PropertyGroupAttachment» tới bảng «property_group_attachments».
 * Được tham chiếu từ «PropertyGroupAttachmentRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PropertyGroupAttachment».
 * PropertyGroupAttachment.java · F01540 · docs/modules/M13.md. Bảng liên quan gồm property_group_attachments.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;

/* Biểu diễn bản ghi nhà trọ · nhóm được JPA ánh xạ tới bảng «property_group_attachments». */
@Entity
@Table(name = "property_group_attachments",
        indexes = @Index(name = "ix_pg_attach_message", columnList = "message_id"))
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PropertyGroupAttachment {

    /* Định danh bản ghi trong bảng «property_group_attachments». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /* Liên kết «PropertyGroupMessage» bằng cột «message_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "message_id", nullable = false)
    private PropertyGroupMessage message;

    /* Lưu loại trong cột «type». Cột được khai báo không nhận NULL. */
    @Column(name = "type", nullable = false, length = 16)
    private String type;

    /* Lưu giá trị «fileName» trong cột «file_name». Cột được khai báo không nhận NULL. */
    @Column(name = "file_name", nullable = false, length = 200)
    private String fileName;

    /* Lưu loại trong cột «content_type». Cột được khai báo không nhận NULL. */
    @Column(name = "content_type", nullable = false, length = 100)
    private String contentType;

    /* Lưu giá trị «byteSize» trong cột «byte_size». Cột được khai báo không nhận NULL. */
    @Column(name = "byte_size", nullable = false)
    private long byteSize;

    /* Lưu giá trị «digest» trong cột «digest». Cột được khai báo không nhận NULL. */
    @Column(name = "digest", nullable = false, length = 64)
    private String digest;

    /* Lưu giá trị «content» trong cột «content». Cột được khai báo không nhận NULL. */
    @Lob
    @Column(name = "content", nullable = false, columnDefinition = "LONGBLOB")
    private byte[] content;
}
