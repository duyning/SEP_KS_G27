/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Ánh xạ «CommunityCommentReport» tới bảng «community_comment_reports».
 * Phụ thuộc nội bộ gồm «CommunityReportReason.java», «ReportStatus.java».
 * Được tham chiếu từ «CommunityCommentReportRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityCommentReport».
 * CommunityCommentReport.java · F01503 · docs/modules/M08.md. Bảng liên quan gồm community_comment_reports.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import org.hlrcs.entity.enums.CommunityReportReason;
import org.hlrcs.entity.enums.ReportStatus;
import org.hibernate.annotations.CreationTimestamp;

/*
 * Biểu diễn bản ghi cộng đồng · bình luận · báo cáo được JPA ánh xạ tới bảng «community_comment_reports».
 * Khai báo ràng buộc duy nhất qua @Table. Xem tập cột trong annotation.
 */
@Entity
@Table(name = "community_comment_reports", uniqueConstraints = @UniqueConstraint(name = "uk_comment_report_member", columnNames = {"comment_id", "reporter_id"}),
        indexes = @Index(name = "idx_comment_report_queue", columnList = "status,created_at,comment_id"))
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CommunityCommentReport {
    /* Định danh bản ghi trong bảng «community_comment_reports». */
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    // Scalar IDs and snapshots survive author deletion of a comment or its post.
    /* Lưu bình luận trong cột «comment_id». Cột được khai báo không nhận NULL. */
    @Column(name = "comment_id", nullable = false) private Integer commentId;
    /* Lưu bài đăng trong cột «post_id». Cột được khai báo không nhận NULL. */
    @Column(nullable = false) private Integer postId;
    /* Lưu bài đăng trong cột «post_title». */
    private String postTitle;
    /* Lưu bài đăng trong cột «post_snapshot». */
    @Column(columnDefinition = "MEDIUMTEXT") private String postSnapshot;
    /* Lưu giá trị «authorName» trong cột «author_name». */
    private String authorName;
    /* Lưu giá trị «contentSnapshot» trong cột «content_snapshot». Cột được khai báo không nhận NULL. */
    @Column(columnDefinition = "TEXT", nullable = false) private String contentSnapshot;
    /* Lưu bình luận trong cột «comment_updated_at». */
    private LocalDateTime commentUpdatedAt;
    /* Liên kết «User» bằng cột «reporter_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "reporter_id", nullable = false) private User reporter;
    /* Lưu lý do trong cột «reason». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING) @Column(length = 40, nullable = false) private CommunityReportReason reason;
    /* Lưu giá trị «details» trong cột «details». */
    @Column(length = 1000) private String details;
    /* Lưu trạng thái trong cột «status». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING) @org.hibernate.annotations.JdbcTypeCode(org.hibernate.type.SqlTypes.VARCHAR)
    @Column(length = 30, nullable = false) private ReportStatus status;
    /* Liên kết «User» bằng cột «handler_id». */
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "handler_id") private User handler;
    /* Lưu giá trị «resolutionNote» trong cột «resolution_note». */
    @Column(length = 1000) private String resolutionNote;
    /* Lưu giá trị «resolvedAt» trong cột «resolved_at». */
    private LocalDateTime resolvedAt;
    /* Lưu thời điểm tạo trong cột «created_at». */
    @CreationTimestamp @Column(updatable = false) private LocalDateTime createdAt;
}
