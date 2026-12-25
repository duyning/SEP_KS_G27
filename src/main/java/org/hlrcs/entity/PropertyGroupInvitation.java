/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Ánh xạ «PropertyGroupInvitation» tới bảng «property_group_invitations».
 * Được tham chiếu từ «PropertyGroupInvitationRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PropertyGroupInvitation», «Status».
 * PropertyGroupInvitation.java · F01542 · docs/modules/M13.md. Bảng liên quan gồm property_group_invitations.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

/*
 * Biểu diễn bản ghi nhà trọ · nhóm · lời mời được JPA ánh xạ tới bảng «property_group_invitations».
 * Khai báo ràng buộc duy nhất qua @Table. Xem tập cột trong annotation.
 */
@Entity
@Table(name = "property_group_invitations",
        uniqueConstraints = @UniqueConstraint(name = "uk_pg_invite_token", columnNames = "token_hash"),
        indexes = {
                @Index(name = "ix_pg_invite_contract", columnList = "contract_id,status"),
                @Index(name = "ix_pg_invite_email", columnList = "email,status")
        })
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PropertyGroupInvitation {

    /* Tập giá trị được dùng cho «Status» trong các phép so sánh hoặc chuyển trạng thái. */
    /* Status · PENDING — chờ xử lý · ACCEPTED — đã chấp nhận · EXPIRED — đã hết hạn · REVOKED — đã thu hồi. */
    public enum Status { PENDING, ACCEPTED, EXPIRED, REVOKED }

    /* Định danh bản ghi trong bảng «property_group_invitations». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /* Lưu nhà trọ trong cột «property_id». Cột được khai báo không nhận NULL. */
    @Column(name = "property_id", nullable = false)
    private Integer propertyId;

    /* Liên kết «PropertyGroupChat» bằng cột «group_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "group_id", nullable = false)
    private PropertyGroupChat group;

    /* Lưu hợp đồng trong cột «contract_id». Cột được khai báo không nhận NULL. */
    @Column(name = "contract_id", nullable = false)
    private Long contractId;

    /* Lưu phòng cần xử lý trong cột «room_id». Cột được khai báo không nhận NULL. */
    @Column(name = "room_id", nullable = false)
    private Integer roomId;

    /* Lưu phòng trong cột «room_number». */
    @Column(name = "room_number", length = 40)
    private String roomNumber;

    /* Lưu địa chỉ thư điện tử trong cột «email». Cột được khai báo không nhận NULL. */
    @Column(name = "email", nullable = false, length = 255)
    private String email;

    /* Lưu token trong cột «token_hash». Cột được khai báo không nhận NULL. Chỉ tham chiếu giá trị qua luồng xử lý được phép. */
    @Column(name = "token_hash", nullable = false, length = 64)
    private String tokenHash;

    /* Lưu trạng thái trong cột «status». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    @Builder.Default
    private Status status = Status.PENDING;

    /* Lưu giá trị «expiresAt» trong cột «expires_at». Cột được khai báo không nhận NULL. */
    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    /* Lưu giá trị «lastSentAt» trong cột «last_sent_at». */
    @Column(name = "last_sent_at")
    private Instant lastSentAt;

    /* Lưu giá trị «sendCount» trong cột «send_count». Cột được khai báo không nhận NULL. */
    @Column(name = "send_count", nullable = false)
    @Builder.Default
    private int sendCount = 0;

    /* Lưu giá trị «deliveryError» trong cột «delivery_error». */
    @Column(name = "delivery_error", length = 500)
    private String deliveryError;

    /* Lưu tài khoản trong cột «accepted_by_user_id». */
    @Column(name = "accepted_by_user_id")
    private Integer acceptedByUserId;

    /* Lưu giá trị «acceptedAt» trong cột «accepted_at». */
    @Column(name = "accepted_at")
    private Instant acceptedAt;

    /* Lưu thời điểm tạo trong cột «created_at». Cột được khai báo không nhận NULL. */
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    /* Lưu thời điểm cập nhật trong cột «updated_at». Cột được khai báo không nhận NULL. */
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
