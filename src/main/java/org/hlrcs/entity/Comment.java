/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Ánh xạ «Comment» tới bảng «comments».
 * Được tham chiếu từ «CommentRepository.java», «CommunityCommentService.java», «CommunityNotificationEvent.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «Comment».
 * Comment.java · F01502 · docs/modules/M08.md. Bảng liên quan gồm comments.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/* Biểu diễn bản ghi bình luận được JPA ánh xạ tới bảng «comments». */
@Entity
@Table(name = "comments", indexes = @Index(name = "idx_comment_thread", columnList = "post_id,parent_comment_id,created_at,comment_id"))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Comment {

    /* Định danh bản ghi trong bảng «comments». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "comment_id")
    private Integer commentId;

    /* Liên kết «Post» bằng cột «post_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "post_id", nullable = false)
    private Post post;

    /* Liên kết «User» bằng cột «author_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "author_id", nullable = false)
    private User author;

    /* Lưu giá trị «content» trong cột «content». Cột được khai báo không nhận NULL. */
    @Column(name = "content", columnDefinition = "TEXT", nullable = false)
    private String content;

    // Replies are grouped under one root; replyToId keeps the actual reply target.
    /* Lưu bình luận trong cột «parent_comment_id». */
    @Column(name = "parent_comment_id")
    private Integer parentCommentId;

    /* Lưu bình luận trong cột «reply_to_comment_id». */
    @Column(name = "reply_to_comment_id")
    private Integer replyToCommentId;

    /* Lưu thời điểm cập nhật trong cột «updated_at». */
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    // Keep the node so removing one violation does not remove legitimate replies.
    /* Lưu giá trị «hiddenAt» trong cột «hidden_at». */
    private LocalDateTime hiddenAt;

    /* Lưu giá trị «hiddenBy» trong cột «hidden_by». */
    private Integer hiddenBy;

    /* Lưu giá trị «hiddenReason» trong cột «hidden_reason». */
    @Column(length = 1000)
    private String hiddenReason;

    // Post author can hide any comment on their own post; invisible to public & comment author, visible to post author & admin.
    /* Lưu bài đăng trong cột «hidden_by_post_author_at». */
    @Column(name = "hidden_by_post_author_at")
    private LocalDateTime hiddenByPostAuthorAt;

    /* Lưu thời điểm tạo trong cột «created_at». */
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
