package org.hlrcs.dto.response;

import org.hlrcs.entity.PropertyUtilityConfig.WaterCalculationMethod;
import java.math.BigDecimal;

/** Public contract shared by accommodation lists and their summary links. No owner documents or contacts. */
public record AccommodationSummary(
        Integer propertyId, Integer roomTypeId, String propertyName, String roomTypeName,
        String address, String imageUrl, BigDecimal price, Float areaSqm,
        String verificationStatus, long availableRooms, Integer capacity, java.util.List<String> amenities,
        BigDecimal electricityPrice, BigDecimal waterPrice, BigDecimal latitude, BigDecimal longitude,
        java.time.Instant availabilityConfirmedAt, String availabilityConfirmationStatus, boolean availabilityStale,
        // Khoảng cách từ điểm gốc có thể trống khi thiếu tọa độ của một trong hai vị trí.
        Double distanceKm, WaterCalculationMethod waterCalculationMethod) {
}
