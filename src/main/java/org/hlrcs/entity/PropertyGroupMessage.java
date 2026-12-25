/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Ánh xạ «PropertyGroupMessage» tới bảng «property_group_messages».
 * Được tham chiếu từ «PropertyGroupMessageRepository.java», «PropertyGroupService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PropertyGroupMessage», «MessageType».
 * PropertyGroupMessage.java · F01544 · docs/modules/M13.md. Bảng liên quan gồm property_group_messages.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

/*
 * Biểu diễn bản ghi nhà trọ · nhóm · tin nhắn được JPA ánh xạ tới bảng «property_group_messages».
 * Khai báo ràng buộc duy nhất qua @Table. Xem tập cột trong annotation.
 */
@Entity
@Table(name = "property_group_messages",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_pg_message_seq", columnNames = {"group_id", "message_seq"}),
                @UniqueConstraint(name = "uk_pg_message_retry", columnNames = {"group_id", "sender_id", "client_message_id"})
        },
        indexes = {
                @Index(name = "ix_pg_message_group_seq", columnList = "group_id,message_seq"),
                @Index(name = "ix_pg_message_pinned", columnList = "group_id,pinned,pinned_at")
        })
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PropertyGroupMessage {

    /* Tập giá trị được dùng cho tin nhắn · loại trong các phép so sánh hoặc chuyển trạng thái. */
    /* MessageType · TEXT — tin nhắn văn bản · SYSTEM — tin do hệ thống tạo · ANNOUNCEMENT — thông báo trong nhóm · INCIDENT_CARD — thẻ thông tin sự cố. */
    public enum MessageType { TEXT, SYSTEM, ANNOUNCEMENT, INCIDENT_CARD }

    /* Định danh bản ghi trong bảng «property_group_messages». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /* Liên kết «PropertyGroupChat» bằng cột «group_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "group_id", nullable = false)
    private PropertyGroupChat group;

    /* Lưu giá trị «senderId» trong cột «sender_id». */
    @Column(name = "sender_id")
    private Integer senderId;

    /* Lưu giá trị «sequenceNumber» trong cột «message_seq». Cột được khai báo không nhận NULL. */
    @Column(name = "message_seq", nullable = false)
    private long sequenceNumber;

    /* Lưu tin nhắn trong cột «client_message_id». */
    @Column(name = "client_message_id", length = 36)
    private String clientMessageId;

    /* Lưu tin nhắn · loại trong cột «message_type». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @Column(name = "message_type", nullable = false, length = 24)
    @Builder.Default
    private MessageType messageType = MessageType.TEXT;

    /* Lưu giá trị «content» trong cột «content». Cột được khai báo không nhận NULL. */
    @Column(name = "content", nullable = false, length = 2000)
    private String content;

    /* Lưu giá trị «pinned» trong cột «pinned». Cột được khai báo không nhận NULL. */
    @Column(name = "pinned", nullable = false)
    @Builder.Default
    private boolean pinned = false;

    /* Lưu giá trị «pinnedById» trong cột «pinned_by_id». */
    @Column(name = "pinned_by_id")
    private Integer pinnedById;

    /* Lưu giá trị «pinnedAt» trong cột «pinned_at». */
    @Column(name = "pinned_at")
    private Instant pinnedAt;

    /* Liên kết «PropertyGroupMessage» bằng cột «reply_to_id». */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reply_to_id")
    private PropertyGroupMessage replyTo;

    /* Lưu sự cố · báo cáo trong cột «incident_report_id». */
    @Column(name = "incident_report_id")
    private Long incidentReportId;

    /* Lưu thời điểm tạo trong cột «created_at». Cột được khai báo không nhận NULL. */
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    /* Lưu thời điểm cập nhật trong cột «updated_at». Cột được khai báo không nhận NULL. */
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
