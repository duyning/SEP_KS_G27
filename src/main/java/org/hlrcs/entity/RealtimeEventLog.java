/*
 * Module Thông báo và realtime · Backend Spring Boot.
 * Ánh xạ «RealtimeEventLog» tới bảng «realtime_event_log».
 * Được tham chiếu từ «RealtimeEventLogRepository.java», «RealtimeOutbox.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RealtimeEventLog».
 * RealtimeEventLog.java · F01550 · docs/modules/M10.md. Bảng liên quan gồm realtime_event_log.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

/*
 * Biểu diễn bản ghi cập nhật thời gian thực được JPA ánh xạ tới bảng «realtime_event_log».
 * Khai báo ràng buộc duy nhất qua @Table. Xem tập cột trong annotation.
 */
/** Outbox + bounded replay log. Deliberately has no free-form payload column. */
@Entity @Getter @Setter @NoArgsConstructor @org.hibernate.annotations.DynamicUpdate
@Table(name="realtime_event_log",uniqueConstraints=@UniqueConstraint(name="uq_live_scope_sequence",columnNames={"scope_key","scope_sequence"}),indexes={
    @Index(name="ix_live_dispatch_due",columnList="dispatchAt,id"),
    @Index(name="ix_live_push_due",columnList="nextPushAt,id"),
    @Index(name="ix_live_retention",columnList="occurredAt")})
public class RealtimeEventLog {
    /* Định danh bản ghi trong bảng «realtime_event_log». */
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    /* Lưu giá trị «scopeKey» trong cột «scope_key». Cột được khai báo không nhận NULL. */
    @Column(name="scope_key",nullable=false,length=80) private String scopeKey;
    /* Lưu giá trị «scopeSequence» trong cột «scope_sequence». Cột được khai báo không nhận NULL. */
    @Column(name="scope_sequence",nullable=false) private long scopeSequence;
    /* Lưu giá trị «eventId» trong cột «event_id». Cột được khai báo không nhận NULL. */
    @Column(nullable=false,length=36) private String eventId;
    /* Lưu loại trong cột «type». Cột được khai báo không nhận NULL. */
    @Column(nullable=false,length=64) private String type;
    /* Lưu giá trị «resourceId» trong cột «resource_id». Cột được khai báo không nhận NULL. */
    @Column(nullable=false,length=64) private String resourceId;
    /* Lưu giá trị «occurredAt» trong cột «occurred_at». Cột được khai báo không nhận NULL. */
    @Column(nullable=false) private Instant occurredAt;
    /* Lưu giá trị «dispatchAt» trong cột «dispatch_at». */
    private Instant dispatchAt;
    /* Lưu thông báo đẩy trong cột «next_push_at». */
    private Instant nextPushAt;
    /* Lưu thông báo đẩy trong cột «push_attempts». */
    private Integer pushAttempts;
}
