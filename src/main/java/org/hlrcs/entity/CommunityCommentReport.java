package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import org.hlrcs.entity.enums.CommunityReportReason;
import org.hlrcs.entity.enums.ReportStatus;
import org.hibernate.annotations.CreationTimestamp;

@Entity
@Table(name = "community_comment_reports", uniqueConstraints = @UniqueConstraint(name = "uk_comment_report_member", columnNames = {"comment_id", "reporter_id"}),
        indexes = @Index(name = "idx_comment_report_queue", columnList = "status,created_at,comment_id"))
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CommunityCommentReport {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    // Scalar IDs and snapshots survive author deletion of a comment or its post.
    @Column(name = "comment_id", nullable = false) private Integer commentId;
    @Column(nullable = false) private Integer postId;
    private String postTitle;
    @Column(columnDefinition = "MEDIUMTEXT") private String postSnapshot;
    private String authorName;
    @Column(columnDefinition = "TEXT", nullable = false) private String contentSnapshot;
    private LocalDateTime commentUpdatedAt;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "reporter_id", nullable = false) private User reporter;
    @Enumerated(EnumType.STRING) @Column(length = 40, nullable = false) private CommunityReportReason reason;
    @Column(length = 1000) private String details;
    @Enumerated(EnumType.STRING) @org.hibernate.annotations.JdbcTypeCode(org.hibernate.type.SqlTypes.VARCHAR)
    @Column(length = 30, nullable = false) private ReportStatus status;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "handler_id") private User handler;
    @Column(length = 1000) private String resolutionNote;
    private LocalDateTime resolvedAt;
    @CreationTimestamp @Column(updatable = false) private LocalDateTime createdAt;
}
