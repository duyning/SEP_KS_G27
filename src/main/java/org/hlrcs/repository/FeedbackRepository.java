/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho đánh giá trong tầng repository.
 * Phụ thuộc nội bộ gồm «Feedback.java».
 * Được tham chiếu từ «AccommodationService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «FeedbackRepository», «RatingCount», «getRating», «getTotal», «publicRatingCounts», «publicLatest».
 * FeedbackRepository.java · F01641 · docs/modules/M04.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.Feedback;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.util.List;

/* Cổng truy cập dữ liệu đánh giá qua Spring Data. */
public interface FeedbackRepository extends JpaRepository<Feedback, Integer> {
    /* Định nghĩa giao diện mà các thành phần xử lý «RatingCount» dùng chung. */
    interface RatingCount { /* Đọc hoặc tra cứu «getRating» trong phạm vi «RatingCount». Trả về «Integer». */ Integer getRating(); /* Đọc hoặc tra cứu «getTotal» trong phạm vi «RatingCount». Trả về «Long». */ Long getTotal(); }

    /* Projection điểm đánh giá trung bình theo từng nhà trọ (truy vấn batch tránh N+1 khi sắp xếp rating-desc). */
    interface PropertyAverageRating {
        Integer getPropertyId();
        Double getAverageRating();
    }

    @Query("select f.property.propertyId as propertyId, avg(f.rating) as averageRating from Feedback f " +
            "where f.property.propertyId in :propertyIds and f.user.status = org.hlrcs.entity.enums.UserStatus.ACTIVE " +
            "and f.rating between 1 and 5 group by f.property.propertyId")
    List<PropertyAverageRating> publicAverageRatingsByPropertyIds(@Param("propertyIds") java.util.Collection<Integer> propertyIds);
    /*
     * Xử lý «publicRatingCounts» trong phạm vi đánh giá.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer @Param(…)).
     * Trả về «List<RatingCount>».
     * Truy vấn khai báo riêng ràng buộc «propertyId».
     * Điểm gọi trong mã gồm «AccommodationService.reviews».
     */
    @Query("select f.rating as rating, count(f) as total from Feedback f where f.property.propertyId = :propertyId " +
            "and f.user.status = org.hlrcs.entity.enums.UserStatus.ACTIVE and f.rating between 1 and 5 group by f.rating")
    List<RatingCount> publicRatingCounts(@Param("propertyId") Integer propertyId);

    /*
     * Xử lý «publicLatest» trong phạm vi đánh giá.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer @Param(…)), «pageable» (Pageable).
     * Trả về «List<Feedback>».
     * Truy vấn khai báo riêng ràng buộc «propertyId».
     * Điểm gọi trong mã gồm «AccommodationService.reviews».
     */
    @EntityGraph(attributePaths = "user")
    @Query("select f from Feedback f where f.property.propertyId = :propertyId " +
            "and f.user.status = org.hlrcs.entity.enums.UserStatus.ACTIVE and f.rating between 1 and 5")
    List<Feedback> publicLatest(@Param("propertyId") Integer propertyId, Pageable pageable);
}
