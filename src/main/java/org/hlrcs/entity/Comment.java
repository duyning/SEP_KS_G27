package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "comments", indexes = @Index(name = "idx_comment_thread", columnList = "post_id,parent_comment_id,created_at,comment_id"))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Comment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "comment_id")
    private Integer commentId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "post_id", nullable = false)
    private Post post;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "author_id", nullable = false)
    private User author;

    @Column(name = "content", columnDefinition = "TEXT", nullable = false)
    private String content;

    // Replies are grouped under one root; replyToId keeps the actual reply target.
    @Column(name = "parent_comment_id")
    private Integer parentCommentId;

    @Column(name = "reply_to_comment_id")
    private Integer replyToCommentId;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    // Keep the node so removing one violation does not remove legitimate replies.
    private LocalDateTime hiddenAt;

    private Integer hiddenBy;

    @Column(length = 1000)
    private String hiddenReason;

    // Post author can hide any comment on their own post; invisible to public & comment author, visible to post author & admin.
    @Column(name = "hidden_by_post_author_at")
    private LocalDateTime hiddenByPostAuthorAt;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
