/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Ánh xạ «CollectedPost» tới bảng «collected_posts».
 * Được tham chiếu từ «CollectedPostRepository.java», «CollectedPostService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CollectedPost».
 * CollectedPost.java · F01501 · docs/modules/M08.md. Bảng liên quan gồm collected_posts.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/* Biểu diễn bản ghi tổng hợp · bài đăng được JPA ánh xạ tới bảng «collected_posts». */
@Entity
@Table(name = "collected_posts", indexes = @Index(name = "idx_collected_visibility_id", columnList = "published,id"))
@Getter @Setter @NoArgsConstructor
public class CollectedPost {
    /* Định danh bản ghi trong bảng «collected_posts». */
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    /* Lưu giá trị «externalId» trong cột «external_id». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, unique = true, length = 64)
    private String externalId;
    /* Lưu giá trị «sourceUrl» trong cột «source_url». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, length = 512)
    private String sourceUrl;
    /* Lưu nhóm trong cột «group_url». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, length = 512)
    private String groupUrl;
    /* Lưu giá trị «author» trong cột «author». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, length = 255)
    private String author;
    /* Lưu giá trị «caption» trong cột «caption». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, columnDefinition = "TEXT")
    private String caption;
    /* Lưu giá trị «images» trong cột «image_url». Cột được khai báo không nhận NULL. */
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "collected_post_images", joinColumns = @JoinColumn(name = "post_id"))
    @OrderColumn(name = "image_order")
    @Column(name = "image_url", length = 2048, nullable = false)
    private List<String> images = new ArrayList<>();
    /* Lưu giá trị «sourcePublishedAt» trong cột «source_published_at». Cột được khai báo không nhận NULL. */
    @Column(nullable = false)
    private Instant sourcePublishedAt;
    /* Lưu tổng hợp trong cột «collected_at». Cột được khai báo không nhận NULL. */
    @Column(nullable = false)
    private Instant collectedAt;
    /* Lưu giá trị «published» trong cột «published». Cột được khai báo không nhận NULL. */
    @Column(nullable = false)
    private boolean published;
    /* Lưu giá trị «deleted» trong cột «deleted». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, columnDefinition = "boolean default false")
    private boolean deleted;
    /* Lưu giá trị «publishedAt» trong cột «published_at». */
    private Instant publishedAt;
    /* Liên kết «User» bằng cột «collected_by». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "collected_by", nullable = false)
    private User collectedBy;
    /* Liên kết «User» bằng cột «published_by». */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "published_by")
    private User publishedBy;
}
