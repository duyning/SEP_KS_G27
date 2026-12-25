/*
 * Module Xem phòng và lịch hẹn · Backend Spring Boot.
 * Ánh xạ «Booking» tới bảng «bookings».
 * Phụ thuộc nội bộ gồm «BookingStatus.java».
 * Được tham chiếu từ «ViewingResponses.java», «BookingRepository.java», «ViewingService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «Booking», «initializeCreatedAt».
 * Booking.java · F01499 · docs/modules/M11.md. Bảng liên quan gồm bookings.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hlrcs.entity.enums.BookingStatus;

import java.time.LocalDateTime;

/* Biểu diễn bản ghi «Booking» được JPA ánh xạ tới bảng «bookings». */
@Entity
@Table(name = "bookings",indexes={@Index(name="ix_booking_review_due",columnList="status,scheduled_date,booking_id"),@Index(name="ix_booking_offer_due",columnList="status,offer_expires_at,booking_id")})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Booking {

    /* Định danh bản ghi trong bảng «bookings». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "booking_id")
    private Integer bookingId;

    /* Liên kết «User» bằng cột «renter_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "renter_id", nullable = false)
    private User renter;

    /* Liên kết «RoomType» bằng cột «room_type_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "room_type_id", nullable = false)
    private RoomType roomType;

    /* Lưu giá trị «scheduledDate» trong cột «scheduled_date». Cột được khai báo không nhận NULL. */
    @Column(name = "scheduled_date", nullable = false)
    private LocalDateTime scheduledDate;

    /* Lưu trạng thái trong cột «status». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private BookingStatus status;

    /* Lưu giá trị «note» trong cột «note». */
    @Column(name = "note", columnDefinition = "TEXT")
    private String note;

    /* Lưu giá trị «contactName» trong cột «contact_name». */
    @Column(name = "contact_name", length = 120)
    private String contactName;

    /* Lưu điện thoại trong cột «contact_phone». */
    @Column(name = "contact_phone", length = 20)
    private String contactPhone;

    /* Lưu giá trị «decisionReason» trong cột «decision_reason». */
    @Column(name = "decision_reason", length = 500)
    private String decisionReason;

    /* Liên kết «User» bằng cột «processed_by». */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "processed_by")
    private User processedBy;

    /* Lưu giá trị «processedAt» trong cột «processed_at». */
    @Column(name = "processed_at")
    private LocalDateTime processedAt;

    /* Lưu giá trị «offerFrom» trong cột «offer_from». */
    @Column(name = "offer_from")
    private LocalDateTime offerFrom;
    /* Lưu giá trị «offerTo» trong cột «offer_to». */
    @Column(name = "offer_to")
    private LocalDateTime offerTo;
    /* Lưu giá trị «offerExpiresAt» trong cột «offer_expires_at». */
    @Column(name = "offer_expires_at")
    private LocalDateTime offerExpiresAt;
    /* Lưu giá trị «offerRevision» trong cột «offer_revision». Cột được khai báo không nhận NULL. */
    @Column(name = "offer_revision", nullable = false, columnDefinition = "BIGINT DEFAULT 0")
    private long offerRevision;

    /* Lưu thời điểm tạo trong cột «created_at». */
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    /* Thao tác chính đi qua «LocalDateTime.now». */
    @PrePersist
    private void initializeCreatedAt() {
        if (createdAt == null) createdAt = LocalDateTime.now();
    }
}
