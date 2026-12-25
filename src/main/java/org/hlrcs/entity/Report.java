/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Ánh xạ «Report» tới bảng «reports».
 * Phụ thuộc nội bộ gồm «ReportStatus.java», «ReportTargetType.java».
 * Được tham chiếu từ «ReportRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «Report».
 * Report.java · F01555 · docs/modules/M04.md. Bảng liên quan gồm reports.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hlrcs.entity.enums.ReportStatus;
import org.hlrcs.entity.enums.ReportTargetType;

import java.time.LocalDateTime;

/* Biểu diễn bản ghi báo cáo được JPA ánh xạ tới bảng «reports». */
@Entity
@Table(name = "reports", indexes = {
        @Index(name = "idx_report_target", columnList = "target_type,target_id"),
        @Index(name = "idx_report_queue", columnList = "target_type,status,created_at")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Report {

    /* Định danh bản ghi trong bảng «reports». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "report_id")
    private Integer reportId;

    /* Liên kết «User» bằng cột «reporter_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reporter_id", nullable = false)
    private User reporter;

    /* Lưu loại trong cột «target_type». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @Column(name = "target_type", nullable = false)
    private ReportTargetType targetType;

    /* Lưu giá trị «targetId» trong cột «target_id». Cột được khai báo không nhận NULL. */
    @Column(name = "target_id", nullable = false)
    private Integer targetId;

    /* Lưu lý do trong cột «reason». */
    @Column(name = "reason", columnDefinition = "TEXT")
    private String reason;

    /* Lưu giá trị «reasonCode» trong cột «reason_code». */
    @Column(length = 40)
    private String reasonCode;

    /* Lưu bài đăng trong cột «post_title». */
    private String postTitle;

    /* Lưu bài đăng trong cột «post_snapshot». */
    @Column(columnDefinition = "MEDIUMTEXT")
    private String postSnapshot;

    /* Lưu trạng thái trong cột «status». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @org.hibernate.annotations.JdbcTypeCode(org.hibernate.type.SqlTypes.VARCHAR)
    @Column(name = "status", nullable = false, length = 50)
    private ReportStatus status;

    /* Liên kết «User» bằng cột «handler_id». */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "handler_id")
    private User handler;

    /* Lưu giá trị «resolutionNote» trong cột «resolution_note». */
    @Column(length = 1000)
    private String resolutionNote;

    /* Lưu giá trị «resolvedAt» trong cột «resolved_at». */
    private LocalDateTime resolvedAt;

    /* Lưu thời điểm tạo trong cột «created_at». */
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
