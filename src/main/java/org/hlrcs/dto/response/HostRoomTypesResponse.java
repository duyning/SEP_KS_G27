package org.hlrcs.dto.response;

import org.hlrcs.entity.PropertyUtilityConfig.WaterCalculationMethod;
import java.math.BigDecimal;
import java.util.List;

public record HostRoomTypesResponse(List<PropertySummary> properties, long pendingRegistrationCount,
                                    List<RoomTypeSummary> roomTypes) {
    public record PropertySummary(Integer propertyId, String name, String address, String status) {}
    public record RoomTypeSummary(Integer roomTypeId, Integer propertyId, String roomType,
                                   BigDecimal price, Float areaSqm, BigDecimal servicePrice,
                                   String description, Integer capacity, BigDecimal deposit, String imageUrl,
                                   List<String> amenities, BigDecimal electricityPrice, BigDecimal waterPrice,
                                   BigDecimal internetPrice, Integer totalRooms, Integer vacantRooms,
                                   java.time.LocalDateTime createdAt, List<Image> images, List<HostRoomsResponse.RoomSummary> rooms,
                                   java.time.Instant availabilityConfirmedAt, String availabilityConfirmationStatus,
                                   boolean availabilityStale, WaterCalculationMethod waterCalculationMethod) {
        public RoomTypeSummary withoutNestedRooms(){return new RoomTypeSummary(roomTypeId,propertyId,roomType,price,areaSqm,servicePrice,description,capacity,deposit,imageUrl,amenities,electricityPrice,waterPrice,internetPrice,totalRooms,vacantRooms,createdAt,images,List.of(),availabilityConfirmedAt,availabilityConfirmationStatus,availabilityStale,waterCalculationMethod);}
    }
    public record Image(Integer imageId, String fileName) {}
}
