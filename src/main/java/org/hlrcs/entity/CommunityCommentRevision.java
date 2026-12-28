/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Ánh xạ «CommunityCommentRevision» tới bảng «community_comment_revisions».
 * Được tham chiếu từ «CommunityCommentRevisionRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityCommentRevision».
 * CommunityCommentRevision.java · F01505 · docs/modules/M08.md. Bảng liên quan gồm community_comment_revisions.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

/* Biểu diễn bản ghi cộng đồng · bình luận được JPA ánh xạ tới bảng «community_comment_revisions». */
@Entity @Table(name="community_comment_revisions", indexes=@Index(name="idx_comment_revision",columnList="comment_id,id"))
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CommunityCommentRevision {
    /* Định danh bản ghi trong bảng «community_comment_revisions». */
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    /* Lưu bình luận trong cột «comment_id». Cột được khai báo không nhận NULL. */
    @Column(name="comment_id",nullable=false) private Integer commentId;
    /* Lưu bài đăng trong cột «post_id». Cột được khai báo không nhận NULL. */
    @Column(nullable=false) private Integer postId;
    /* Lưu giá trị «content» trong cột «content». Cột được khai báo không nhận NULL. */
    @Column(columnDefinition="TEXT",nullable=false) private String content;
    /* Lưu giá trị «contentAt» trong cột «content_at». */
    private LocalDateTime contentAt;
    /* Lưu giá trị «original» trong cột «original». Cột được khai báo không nhận NULL. */
    @Column(nullable=false) private boolean original;
}
