/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Ánh xạ «PostMedia» tới bảng «post_media».
 * Phụ thuộc nội bộ gồm «MediaType.java».
 * Được tham chiếu từ «PostMediaRepository.java», «CommunityAutoModeration.java», «CommunityImageService.java», «CommunityVideoService.java», «GeminiCommunityScanner.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PostMedia».
 * PostMedia.java · F01535 · docs/modules/M08.md. Bảng liên quan gồm post_media.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hlrcs.entity.enums.MediaType;

/* Biểu diễn bản ghi bài đăng được JPA ánh xạ tới bảng «post_media». */
@Entity
@Table(name = "post_media")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PostMedia {

    /* Định danh bản ghi trong bảng «post_media». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "media_id")
    private Integer mediaId;

    /* Liên kết «Post» bằng cột «post_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "post_id", nullable = false)
    private Post post;

    /* Lưu loại trong cột «media_type». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @Column(name = "media_type", nullable = false)
    private MediaType mediaType;

    /* Lưu giá trị «mediaUrl» trong cột «media_url». Cột được khai báo không nhận NULL. */
    @Column(name = "media_url", nullable = false)
    private String mediaUrl;

    /* Lưu giá trị «fileName» trong cột «file_name». */
    @Column(length = 200)
    private String fileName;

    /* Lưu loại trong cột «content_type». */
    private String contentType;

    /* Lưu giá trị «fileContent» trong cột «file_content». Chỉ tham chiếu giá trị qua luồng xử lý được phép. */
    @Lob
    @Column(columnDefinition = "LONGBLOB")
    private byte[] fileContent;
}
