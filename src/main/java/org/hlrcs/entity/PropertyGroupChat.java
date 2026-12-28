/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Ánh xạ «PropertyGroupChat» tới bảng «property_group_chats».
 * Được tham chiếu từ «PropertyGroupChatRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PropertyGroupChat».
 * PropertyGroupChat.java · F01541 · docs/modules/M13.md. Bảng liên quan gồm property_group_chats.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

/*
 * Biểu diễn bản ghi nhà trọ · nhóm được JPA ánh xạ tới bảng «property_group_chats».
 * Khai báo ràng buộc duy nhất qua @Table. Xem tập cột trong annotation.
 */
/** Official group chat tied 1:1 to a Property. */
@Entity
@Table(name = "property_group_chats",
        uniqueConstraints = @UniqueConstraint(name = "uk_property_group_property", columnNames = "property_id"),
        indexes = @Index(name = "ix_property_group_owner", columnList = "owner_id,updated_at"))
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PropertyGroupChat {

    /* Định danh bản ghi trong bảng «property_group_chats». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /* Lưu nhà trọ trong cột «property_id». Cột được khai báo không nhận NULL. */
    @Column(name = "property_id", nullable = false)
    private Integer propertyId;

    /* Lưu chủ sở hữu trong cột «owner_id». Cột được khai báo không nhận NULL. */
    @Column(name = "owner_id", nullable = false)
    private Integer ownerId;

    /* Lưu tiêu đề trong cột «title». Cột được khai báo không nhận NULL. */
    @Column(name = "title", nullable = false, length = 180)
    private String title;

    /* Lưu giá trị «customTitle» trong cột «custom_title». Cột được khai báo không nhận NULL. */
    @Column(name = "custom_title", nullable = false)
    @Builder.Default
    private boolean customTitle = false;

    /* Lưu giá trị «lastSequence» trong cột «last_sequence». Cột được khai báo không nhận NULL. */
    @Column(name = "last_sequence", nullable = false)
    @Builder.Default
    private long lastSequence = 0L;

    /* Lưu thời điểm tạo trong cột «created_at». Cột được khai báo không nhận NULL. */
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    /* Lưu thời điểm cập nhật trong cột «updated_at». Cột được khai báo không nhận NULL. */
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
