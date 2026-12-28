/*
 * Module Xem phòng và lịch hẹn · Backend Spring Boot.
 * Ánh xạ «ViewingSmsReminder» tới bảng «viewing_sms_reminders».
 * Được tham chiếu từ «ViewingSmsReminderRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ViewingSmsReminder», «State».
 * ViewingSmsReminder.java · F01591 · docs/modules/M11.md. Bảng liên quan gồm viewing_sms_reminders.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.time.Instant;

/* Biểu diễn bản ghi lịch xem phòng được JPA ánh xạ tới bảng «viewing_sms_reminders». */
@Entity @Table(name = "viewing_sms_reminders") @Getter @Setter @NoArgsConstructor
public class ViewingSmsReminder {
    /* Định danh bản ghi trong bảng «viewing_sms_reminders». */
    @Id private Integer bookingId;
    /* Liên kết «Booking» bằng cột «booking_id». */
    @MapsId @OneToOne(fetch = FetchType.LAZY) @JoinColumn(name = "booking_id")
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Booking booking;
    /* Lưu giá trị «state» trong cột «state». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING) @JdbcTypeCode(SqlTypes.VARCHAR) @Column(nullable = false, length = 20)
    private State state;
    /* Lưu thời điểm tạo trong cột «created_at». Cột được khai báo không nhận NULL. */
    @Column(nullable = false) private Instant createdAt;
    /* Lưu giá trị «attemptedAt» trong cột «attempted_at». */
    private Instant attemptedAt;
    /* Lưu giá trị «providerId» trong cột «provider_id». */
    @Column(length = 40) private String providerId;
    /* Lưu giá trị «outcome» trong cột «outcome». */
    @Column(length = 40) private String outcome;
    /* Tập giá trị được dùng cho «State» trong các phép so sánh hoặc chuyển trạng thái. */
    /* State · QUEUED — đã xếp hàng chờ · SENDING — đang gửi · SENT — đã gửi · FAILED — thất bại · SKIPPED — bỏ qua lượt này. */
    public enum State { QUEUED, SENDING, SENT, FAILED, SKIPPED }
}
