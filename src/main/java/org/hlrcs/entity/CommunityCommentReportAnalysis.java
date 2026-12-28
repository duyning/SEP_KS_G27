/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Ánh xạ «CommunityCommentReportAnalysis» tới bảng «community_comment_report_analyses».
 * Được tham chiếu từ «CommunityCommentReportAnalysisRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityCommentReportAnalysis».
 * CommunityCommentReportAnalysis.java · F01504 · docs/modules/M08.md. Bảng liên quan gồm community_comment_report_analyses.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

/* Biểu diễn bản ghi cộng đồng · bình luận · báo cáo được JPA ánh xạ tới bảng «community_comment_report_analyses». */
/** Advisory analysis only. No foreign key: report snapshots survive deletion. */
@Entity @Table(name="community_comment_report_analyses")
@Getter @Setter @NoArgsConstructor
public class CommunityCommentReportAnalysis {
    /* Định danh bản ghi trong bảng «community_comment_report_analyses». */
    @Id private Integer reportId;
    /* Lưu bài đăng trong cột «post_id». Cột được khai báo không nhận NULL. */
    @Column(nullable=false) private Integer postId;
    /* Lưu bình luận trong cột «comment_id». Cột được khai báo không nhận NULL. */
    @Column(nullable=false) private Integer commentId;
    /* Lưu giá trị «state» trong cột «state». Cột được khai báo không nhận NULL. */
    @Column(nullable=false,length=20) private String state;
    /* Lưu giá trị «generation» trong cột «generation». Cột được khai báo không nhận NULL. */
    @Column(nullable=false) private int generation;
    /* Lưu giá trị «fingerprint» trong cột «fingerprint». */
    @Column(length=64) private String fingerprint;
    /* Lưu giá trị «rulesVersion» trong cột «rules_version». */
    @Column(length=40) private String rulesVersion;
    /* Lưu giá trị «model» trong cột «model». */
    @Column(length=100) private String model;
    /* Lưu giá trị «recommendation» trong cột «recommendation». */
    @Column(length=30) private String recommendation;
    /* Lưu giá trị «finding» trong cột «finding». */
    @Column(columnDefinition="TEXT") private String finding;
    /* Lưu giá trị «errorCode» trong cột «error_code». */
    @Column(length=40) private String errorCode;
    /* Lưu giá trị «requestedAt» trong cột «requested_at». */
    private LocalDateTime requestedAt;
    /* Lưu giá trị «finishedAt» trong cột «finished_at». */
    private LocalDateTime finishedAt;
}
