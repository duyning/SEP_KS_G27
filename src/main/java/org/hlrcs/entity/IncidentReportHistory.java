/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Ánh xạ «IncidentReportHistory» tới bảng «incident_report_history».
 * Được tham chiếu từ «IncidentReportHistoryRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «IncidentReportHistory».
 * IncidentReportHistory.java · F01524 · docs/modules/M13.md. Bảng liên quan gồm incident_report_history.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

/* Biểu diễn bản ghi sự cố · báo cáo được JPA ánh xạ tới bảng «incident_report_history». */
@Entity
@Table(name = "incident_report_history",
        indexes = @Index(name = "ix_incident_hist_report", columnList = "report_id,created_at"))
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class IncidentReportHistory {

    /* Định danh bản ghi trong bảng «incident_report_history». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /* Liên kết «IncidentReport» bằng cột «report_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "report_id", nullable = false)
    private IncidentReport report;

    /* Lưu giá trị «previousStatus» trong cột «previous_status». */
    @Enumerated(EnumType.STRING)
    @Column(name = "previous_status", length = 28)
    private IncidentReport.Status previousStatus;

    /* Lưu giá trị «newStatus» trong cột «new_status». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @Column(name = "new_status", nullable = false, length = 28)
    private IncidentReport.Status newStatus;

    /* Lưu giá trị «note» trong cột «note». */
    @Column(name = "note", length = 2000)
    private String note;

    /* Lưu tài khoản trong cột «changed_by_user_id». Cột được khai báo không nhận NULL. */
    @Column(name = "changed_by_user_id", nullable = false)
    private Integer changedByUserId;

    /* Lưu thời điểm tạo trong cột «created_at». Cột được khai báo không nhận NULL. */
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;
}
