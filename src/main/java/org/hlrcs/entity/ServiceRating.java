/*
 * Module Dịch vụ và xét duyệt · Backend Spring Boot.
 * Ánh xạ «ServiceRating» tới bảng «service_ratings».
 * Được tham chiếu từ «ServiceRatingRepository.java», «ServiceRatingService.java», «ServiceFeedbackUnitTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServiceRating».
 * ServiceRating.java · F01580 · docs/modules/M12.md. Bảng liên quan gồm service_ratings.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;
import java.util.*;

/*
 * Biểu diễn bản ghi dịch vụ được JPA ánh xạ tới bảng «service_ratings».
 * Khai báo ràng buộc duy nhất qua @Table. Xem tập cột trong annotation.
 */
@Entity
@Table(name = "service_ratings", uniqueConstraints = @UniqueConstraint(name = "uk_service_rating_author", columnNames = {"service_id", "author_id"}))
@Getter @Setter @NoArgsConstructor
public class ServiceRating {
    /* Định danh bản ghi trong bảng «service_ratings». */
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer ratingId;
    /* Liên kết «Service» bằng cột «service_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "service_id", nullable = false)
    private Service service;
    /* Liên kết «User» bằng cột «author_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "author_id", nullable = false)
    private User author;
    /* Lưu giá trị «stars» trong cột «stars». Cột được khai báo không nhận NULL. */
    @Column(nullable = false) private int stars;
    /* Lưu giá trị «content» trong cột «content». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, length = 3000) private String content;
    /* Lưu thời điểm tạo trong cột «created_at». Cột được khai báo không nhận NULL. */
    @Column(nullable = false) private Instant createdAt;
    /* Lưu giá trị «reply» trong cột «reply». */
    @Column(length = 3000) private String reply;
    /* Lưu giá trị «repliedAt» trong cột «replied_at». */
    private Instant repliedAt;
    /* Lưu giá trị «images» trong cột «images». */
    @ElementCollection @CollectionTable(name = "service_rating_images", joinColumns = @JoinColumn(name = "rating_id"))
    @OrderColumn(name = "image_position")
    private List<ServiceImage> images = new ArrayList<>();
}
