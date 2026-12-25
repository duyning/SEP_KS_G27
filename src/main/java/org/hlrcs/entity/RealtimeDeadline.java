/*
 * Module Thông báo và realtime · Backend Spring Boot.
 * Ánh xạ «RealtimeDeadline» tới bảng «realtime_deadlines».
 * Được tham chiếu từ «RealtimeDeadlineRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RealtimeDeadline».
 * RealtimeDeadline.java · F01549 · docs/modules/M10.md. Bảng liên quan gồm realtime_deadlines.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

/* Biểu diễn bản ghi cập nhật thời gian thực được JPA ánh xạ tới bảng «realtime_deadlines». */
@Entity @Getter @Setter @NoArgsConstructor
@Table(name="realtime_deadlines",indexes=@Index(name="ix_live_deadline_due",columnList="dueAt,taskKey"))
public class RealtimeDeadline {
    /* Định danh bản ghi trong bảng «realtime_deadlines». */
    @Id @Column(length=100) private String taskKey;
    /* Lưu chủ sở hữu trong cột «owner_id». Cột được khai báo không nhận NULL. */
    @Column(nullable=false) private Integer ownerId;
    /* Lưu gói sử dụng trong cột «subscription_id». Cột được khai báo không nhận NULL. */
    @Column(nullable=false) private Long subscriptionId;
    /* Lưu giá trị «dueAt» trong cột «due_at». */
    private Instant dueAt;
}
