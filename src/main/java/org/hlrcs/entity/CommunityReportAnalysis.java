/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Ánh xạ «CommunityReportAnalysis» tới bảng «community_report_analyses».
 * Được tham chiếu từ «CommunityReportAnalysisRepository.java», «CommunityReportAiTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityReportAnalysis», «State».
 * CommunityReportAnalysis.java · F01507 · docs/modules/M08.md. Bảng liên quan gồm community_report_analyses.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

/* Biểu diễn bản ghi cộng đồng · báo cáo được JPA ánh xạ tới bảng «community_report_analyses». */
@Entity @Table(name = "community_report_analyses", indexes = @Index(columnList = "state,report_id"))
@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
public class CommunityReportAnalysis {
    /* Tập giá trị được dùng cho «State» trong các phép so sánh hoặc chuyển trạng thái. */
    /* State · QUEUED — đã xếp hàng chờ · RUNNING — đang chạy · READY — đã có kết quả · FAILED — thất bại · DISABLED — chức năng bị tắt · SKIPPED — bỏ qua lượt này. */
    public enum State { QUEUED, RUNNING, READY, FAILED, DISABLED, SKIPPED }
    /* Định danh bản ghi trong bảng «community_report_analyses». */
    @Id @Column(name = "report_id") private Integer reportId;
    /* Lưu bài đăng trong cột «post_id». Cột được khai báo không nhận NULL. */
    @Column(nullable = false) private Integer postId;
    /* Lưu giá trị «state» trong cột «state». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20) private State state;
    /* Lưu giá trị «generation» trong cột «generation». Cột được khai báo không nhận NULL. */
    @Column(nullable = false) private int generation;
    /* Lưu giá trị «fingerprint» trong cột «fingerprint». */
    @Column(length = 64) private String fingerprint;
    /* Lưu giá trị «rulesVersion» trong cột «rules_version». */
    @Column(length = 40) private String rulesVersion;
    /* Lưu giá trị «model» trong cột «model». */
    @Column(length = 100) private String model;
    /* Lưu giá trị «findings» trong cột «findings». */
    @Column(columnDefinition = "TEXT") private String findings;
    /* Lưu giá trị «recommendation» trong cột «recommendation». */
    @Column(length = 30) private String recommendation;
    /* Lưu giá trị «errorCode» trong cột «error_code». */
    @Column(length = 40) private String errorCode;
    /* Lưu giá trị «completedChecks» trong cột «completed_checks». */
    private int completedChecks;
    /* Lưu giá trị «totalChecks» trong cột «total_checks». */
    private int totalChecks;
    /* Lưu giá trị «requestedAt» trong cột «requested_at». */
    private LocalDateTime requestedAt;
    /* Lưu giá trị «startedAt» trong cột «started_at». */
    private LocalDateTime startedAt;
    /* Lưu giá trị «finishedAt» trong cột «finished_at». */
    private LocalDateTime finishedAt;
}
