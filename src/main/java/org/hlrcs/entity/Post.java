/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Ánh xạ «Post» tới bảng «posts».
 * Phụ thuộc nội bộ gồm «PostStatus.java», «PostType.java».
 * Được tham chiếu từ «PostRepository.java», «CommunityAutoModeration.java», «CommunityCommentService.java», «CommunityFeedService.java», «CommunityImageService.java», «CommunityMessagingContext.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «Post», «revision».
 * Post.java · F01534 · docs/modules/M08.md. Bảng liên quan gồm posts.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import org.hlrcs.entity.enums.PostStatus;
import org.hlrcs.entity.enums.PostType;

import java.time.LocalDateTime;
import java.math.BigDecimal;

/* Biểu diễn bản ghi bài đăng được JPA ánh xạ tới bảng «posts». */
@Entity
@Table(name = "posts")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Post {

    /* Định danh bản ghi trong bảng «posts». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "post_id")
    private Integer postId;

    /* Liên kết «User» bằng cột «author_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "author_id", nullable = false)
    private User author;

    /* Lưu bài đăng · loại trong cột «post_type». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @Column(name = "post_type", nullable = false)
    private PostType postType;

    /* Lưu tiêu đề trong cột «title». Cột được khai báo không nhận NULL. */
    @Column(name = "title", nullable = false)
    private String title;

    /* Lưu mô tả trong cột «description». */
    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    /* Lưu giá trị «contentFormat» trong cột «content_format». */
    @Column(name = "content_format", columnDefinition = "MEDIUMTEXT")
    private String contentFormat;

    /* Lưu đơn giá trong cột «price». */
    @Column(name = "price", precision = 12, scale = 0)
    private BigDecimal price;

    /* Lưu vị trí trong cột «location». */
    @Column(name = "location", length = 255)
    private String location;

    /* Lưu giá trị «contactName» trong cột «contact_name». */
    @Column(name = "contact_name", length = 100)
    private String contactName;

    /* Lưu điện thoại trong cột «contact_phone». */
    @Column(name = "contact_phone", length = 20)
    private String contactPhone;

    /* Lưu giá trị «facebookUrl» trong cột «facebook_url». */
    @Column(name = "facebook_url", length = 500)
    private String facebookUrl;

    /* Lưu giá trị «zaloUrl» trong cột «zalo_url». */
    @Column(name = "zalo_url", length = 500)
    private String zaloUrl;

    /* Lưu giá trị «reviewNote» trong cột «review_note». */
    @Column(name = "review_note", length = 2000)
    private String reviewNote;

    /* Lưu trạng thái trong cột «status». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @org.hibernate.annotations.JdbcTypeCode(org.hibernate.type.SqlTypes.VARCHAR)
    @Column(name = "status", nullable = false, length = 50)
    private PostStatus status;

    /* Liên kết «User» bằng cột «reviewed_by». */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reviewed_by")
    private User reviewer;

    /* Lưu giá trị «reviewedAt» trong cột «reviewed_at». */
    @Column(name = "reviewed_at")
    private LocalDateTime reviewedAt;

    /* Lưu giá trị «submissionRevision» trong cột «submission_revision». */
    private Integer submissionRevision;

    /*
     * Xử lý «revision» trong phạm vi bài đăng.
     * Trả về «int».
     * Điểm gọi trong mã gồm «CommunityNotificationEvent.reviewed», «CommunityNotificationEvent.hidden».
     */
    public int revision() {
        return submissionRevision == null ? 0 : submissionRevision;
    }

    /* Lưu thời điểm tạo trong cột «created_at». */
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    /* Lưu thời điểm cập nhật trong cột «updated_at». */
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
