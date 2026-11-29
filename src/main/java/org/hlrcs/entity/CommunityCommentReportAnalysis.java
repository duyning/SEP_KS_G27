package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

/** Advisory analysis only. No foreign key: report snapshots survive deletion. */
@Entity @Table(name="community_comment_report_analyses")
@Getter @Setter @NoArgsConstructor
public class CommunityCommentReportAnalysis {
    @Id private Integer reportId;
    @Column(nullable=false) private Integer postId;
    @Column(nullable=false) private Integer commentId;
    @Column(nullable=false,length=20) private String state;
    @Column(nullable=false) private int generation;
    @Column(length=64) private String fingerprint;
    @Column(length=40) private String rulesVersion;
    @Column(length=100) private String model;
    @Column(length=30) private String recommendation;
    @Column(columnDefinition="TEXT") private String finding;
    @Column(length=40) private String errorCode;
    private LocalDateTime requestedAt;
    private LocalDateTime finishedAt;
}
