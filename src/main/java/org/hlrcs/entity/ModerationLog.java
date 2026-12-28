/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Ánh xạ «ModerationLog» tới bảng «moderation_logs».
 * Được tham chiếu từ «ModerationLogRepository.java», «AdminOverviewService.java», «StaffAccountService.java», «ServiceReviewUnitTests.java», «ServiceUpdateUnitTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ModerationLog».
 * ModerationLog.java · F01527 · docs/modules/M08.md. Bảng liên quan gồm moderation_logs.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/* Biểu diễn bản ghi kiểm duyệt được JPA ánh xạ tới bảng «moderation_logs». */
@Entity
@Table(name = "moderation_logs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ModerationLog {

    /* Định danh bản ghi trong bảng «moderation_logs». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "log_id")
    private Integer logId;

    /* Liên kết «User» bằng cột «staff_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "staff_id", nullable = false)
    private User staff;

    /* Lưu loại trong cột «target_type». Cột được khai báo không nhận NULL. */
    @Column(name = "target_type", nullable = false)
    private String targetType;

    /* Lưu giá trị «targetId» trong cột «target_id». Cột được khai báo không nhận NULL. */
    @Column(name = "target_id", nullable = false)
    private Integer targetId;

    /* Lưu giá trị «action» trong cột «action». Cột được khai báo không nhận NULL. */
    @Column(name = "action", nullable = false)
    private String action;

    /* Lưu giá trị «note» trong cột «note». */
    @Column(name = "note", columnDefinition = "TEXT")
    private String note;

    /* Lưu thời điểm tạo trong cột «created_at». */
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
