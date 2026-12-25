/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho tìm phòng.
 * Phụ thuộc nội bộ gồm «PropertyUtilityConfig.java», «PropertyAdTierPolicy.java».
 * Được tham chiếu từ «AccommodationRecommendationService.java», «AccommodationService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «AccommodationSummary».
 * AccommodationSummary.java · F01479 · docs/modules/M05.md.
 */
package org.hlrcs.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import org.hlrcs.entity.PropertyUtilityConfig.WaterCalculationMethod;
import org.hlrcs.service.PropertyAdTierPolicy;

import java.math.BigDecimal;
import java.util.List;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý tìm phòng. */
/** Public contract shared by accommodation lists and their summary links. No owner documents or contacts. */
public record AccommodationSummary(
        /* propertyId — khóa nhà trọ dùng để giới hạn phạm vi tra cứu. */
        Integer propertyId, Integer roomTypeId, String propertyName, String roomTypeName,
        String address, String imageUrl, List<String> imageUrls, BigDecimal price, Float areaSqm,
        String verificationStatus, long availableRooms, Integer capacity, List<String> amenities,
        BigDecimal electricityPrice, BigDecimal waterPrice, BigDecimal latitude, BigDecimal longitude,
        java.time.Instant availabilityConfirmedAt, String availabilityConfirmationStatus, boolean availabilityStale,
        Double distanceKm, WaterCalculationMethod waterCalculationMethod,
        boolean sponsored,
        @JsonProperty("isSponsored") boolean isSponsored,
        Long adCampaignId,
        String adLabel,
        PropertyAdTierPolicy.PropertyAdView advertisement) {

    public AccommodationSummary(
            Integer propertyId, Integer roomTypeId, String propertyName, String roomTypeName,
            String address, String imageUrl, BigDecimal price, Float areaSqm,
            String verificationStatus, long availableRooms, Integer capacity, List<String> amenities,
            BigDecimal electricityPrice, BigDecimal waterPrice, BigDecimal latitude, BigDecimal longitude,
            java.time.Instant availabilityConfirmedAt, String availabilityConfirmationStatus, boolean availabilityStale,
            Double distanceKm, WaterCalculationMethod waterCalculationMethod) {
        this(propertyId, roomTypeId, propertyName, roomTypeName, address, imageUrl,
                imageUrl != null ? List.of(imageUrl) : List.of(), price, areaSqm,
                verificationStatus, availableRooms, capacity, amenities, electricityPrice, waterPrice,
                latitude, longitude, availabilityConfirmedAt, availabilityConfirmationStatus, availabilityStale,
                distanceKm, waterCalculationMethod, false, false, null, null, null);
    }

    public AccommodationSummary(
            Integer propertyId, Integer roomTypeId, String propertyName, String roomTypeName,
            String address, String imageUrl, BigDecimal price, Float areaSqm,
            String verificationStatus, long availableRooms, Integer capacity, List<String> amenities,
            BigDecimal electricityPrice, BigDecimal waterPrice, BigDecimal latitude, BigDecimal longitude,
            java.time.Instant availabilityConfirmedAt, String availabilityConfirmationStatus, boolean availabilityStale,
            Double distanceKm, WaterCalculationMethod waterCalculationMethod,
            boolean sponsored, Long adCampaignId, String adLabel) {
        this(propertyId, roomTypeId, propertyName, roomTypeName, address, imageUrl,
                imageUrl != null ? List.of(imageUrl) : List.of(), price, areaSqm,
                verificationStatus, availableRooms, capacity, amenities, electricityPrice, waterPrice,
                latitude, longitude, availabilityConfirmedAt, availabilityConfirmationStatus, availabilityStale,
                distanceKm, waterCalculationMethod, sponsored, sponsored, adCampaignId, adLabel, null);
    }
}
