package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity @Table(name="community_comment_revisions", indexes=@Index(name="idx_comment_revision",columnList="comment_id,id"))
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CommunityCommentRevision {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(name="comment_id",nullable=false) private Integer commentId;
    @Column(nullable=false) private Integer postId;
    @Column(columnDefinition="TEXT",nullable=false) private String content;
    private LocalDateTime contentAt;
    @Column(nullable=false) private boolean original;
}
