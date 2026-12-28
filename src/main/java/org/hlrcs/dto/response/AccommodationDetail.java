/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho tìm phòng.
 * Được tham chiếu từ «AccommodationService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «AccommodationDetail», «PublicContact», «Photo», «Review», «ReviewSummary».
 * AccommodationDetail.java · F01477 · docs/modules/M05.md.
 */
package org.hlrcs.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý tìm phòng. */
/** Public room information and explicitly published registration contacts; private account fields are excluded. */
public record AccommodationDetail(
        AccommodationSummary summary, List<Photo> gallery, Integer capacity, BigDecimal deposit,
        BigDecimal electricityPrice, BigDecimal waterPrice, BigDecimal internetPrice, BigDecimal servicePrice,
        String description, String propertyDescription, List<String> amenities, List<String> propertyAmenities,
        List<String> selectedRules, String rules, LocalDateTime publishedAt, String mapUrl, String nearby,
        ReviewSummary reviews, List<AccommodationSummary> similar, PublicContact publicContact,
        List<Photo> propertyGallery, List<AccommodationSummary> roomTypes) {
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «PublicContact». */
    public record PublicContact(String phone, String zaloPhone, String hostName) { }
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Photo». */
    public record Photo(String url, String caption) { }
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Review». */
    public record Review(Integer reviewId, String authorName, int rating, String content, LocalDateTime createdAt) { }
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «ReviewSummary». */
    public record ReviewSummary(Double averageRating, long totalReviews, List<Long> ratingCounts, List<Review> latest) { }
}
