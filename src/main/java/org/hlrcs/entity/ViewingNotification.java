/*
 * Module Xem phòng và lịch hẹn · Backend Spring Boot.
 * Ánh xạ «ViewingNotification» tới bảng «viewing_notifications».
 * Được tham chiếu từ «ViewingResponses.java», «ViewingNotificationRepository.java», «ViewingService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ViewingNotification», «Event».
 * ViewingNotification.java · F01590 · docs/modules/M11.md. Bảng liên quan gồm viewing_notifications.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;

/*
 * Biểu diễn bản ghi lịch xem phòng · thông báo được JPA ánh xạ tới bảng «viewing_notifications».
 * Khai báo ràng buộc duy nhất qua @Table. Xem tập cột trong annotation.
 */
@Entity
@Table(name = "viewing_notifications", uniqueConstraints = @UniqueConstraint(
        name = "uk_viewing_notification_occurrence", columnNames = {"booking_id", "event_key", "occurrence"}),
        indexes = @Index(name = "idx_viewing_notification_inbox", columnList = "recipient_id,is_read,notification_id"))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ViewingNotification {
    /* Định danh bản ghi trong bảng «viewing_notifications». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "notification_id")
    private Integer notificationId;

    /* Liên kết «User» bằng cột «recipient_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "recipient_id", nullable = false)
    private User recipient;

    /* Liên kết «Booking» bằng cột «booking_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "booking_id", nullable = false)
    private Booking booking;

    /* Lưu sự kiện trong cột «event_key». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "event_key", nullable = false, length = 20)
    private Event event;

    /* Lưu giá trị «occurrence» trong cột «occurrence». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, columnDefinition = "BIGINT DEFAULT 0")
    private long occurrence;

    /* Lưu giá trị «content» trong cột «content». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, length = 500)
    private String content;

    /* Lưu giá trị «read» trong cột «is_read». Cột được khai báo không nhận NULL. */
    @Column(name = "is_read", nullable = false)
    private boolean read;

    /* Lưu thời điểm tạo trong cột «created_at». Cột được khai báo không nhận NULL. */
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    /* Tập giá trị được dùng cho «Event» trong các phép so sánh hoặc chuyển trạng thái. */
    /* Event · REQUESTED — đã gửi yêu cầu · APPROVED — đã duyệt · REJECTED — đã từ chối · CANCELLED — đã hủy · EXPIRED — đã hết hạn · TIME_OFFERED — đề xuất khung giờ · OFFER_DECLINED — từ chối khung giờ · OFFER_ACCEPTED — chấp nhận khung giờ. */
    public enum Event { REQUESTED, APPROVED, REJECTED, CANCELLED, EXPIRED, TIME_OFFERED, OFFER_DECLINED, OFFER_ACCEPTED }
}
