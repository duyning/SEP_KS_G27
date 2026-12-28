package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.time.Instant;

@Entity @Table(name = "viewing_sms_reminders") @Getter @Setter @NoArgsConstructor
public class ViewingSmsReminder {
    @Id private Integer bookingId;
    @MapsId @OneToOne(fetch = FetchType.LAZY) @JoinColumn(name = "booking_id")
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Booking booking;
    @Enumerated(EnumType.STRING) @JdbcTypeCode(SqlTypes.VARCHAR) @Column(nullable = false, length = 20)
    private State state;
    @Column(nullable = false) private Instant createdAt;
    private Instant attemptedAt;
    @Column(length = 40) private String providerId;
    @Column(length = 40) private String outcome;
    // Theo dõi riêng kết quả gửi SMS để lỗi gửi nhắc không làm mất lịch xem đã tạo.
    public enum State { QUEUED, SENDING, SENT, FAILED, SKIPPED }
}
