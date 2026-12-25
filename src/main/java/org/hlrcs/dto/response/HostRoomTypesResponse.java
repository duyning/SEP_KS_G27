/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho chủ trọ · phòng · loại.
 * Phụ thuộc nội bộ gồm «PropertyUtilityConfig.java».
 * Được tham chiếu từ «HostRoomTypeController.java», «HostRoomTypeService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostRoomTypesResponse», «PropertySummary», «RoomTypeSummary», «withoutNestedRooms», «Image».
 * HostRoomTypesResponse.java · F01488 · docs/modules/M05.md.
 */
package org.hlrcs.dto.response;

import org.hlrcs.entity.PropertyUtilityConfig.WaterCalculationMethod;
import java.math.BigDecimal;
import java.util.List;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý chủ trọ · phòng · loại. */
public record HostRoomTypesResponse(List<PropertySummary> properties, long pendingRegistrationCount,
                                    List<RoomTypeSummary> roomTypes) {
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý nhà trọ. */
    public record PropertySummary(Integer propertyId, String name, String address, String status) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý phòng · loại. */
    public record RoomTypeSummary(Integer roomTypeId, Integer propertyId, String roomType,
                                   BigDecimal price, Float areaSqm, BigDecimal servicePrice,
                                   String description, Integer capacity, BigDecimal deposit, String imageUrl,
                                   List<String> amenities, BigDecimal electricityPrice, BigDecimal waterPrice,
                                   BigDecimal internetPrice, Integer totalRooms, Integer vacantRooms,
                                   /* createdAt — mốc tạo bản ghi. */
                                   java.time.LocalDateTime createdAt, List<Image> images, List<HostRoomsResponse.RoomSummary> rooms,
                                   java.time.Instant availabilityConfirmedAt, String availabilityConfirmationStatus,
                                   boolean availabilityStale, WaterCalculationMethod waterCalculationMethod) {
        /*
         * Xử lý «withoutNestedRooms» trong phạm vi phòng.
         * Trả về «RoomTypeSummary».
         */
        public RoomTypeSummary withoutNestedRooms(){return new RoomTypeSummary(roomTypeId,propertyId,roomType,price,areaSqm,servicePrice,description,capacity,deposit,imageUrl,amenities,electricityPrice,waterPrice,internetPrice,totalRooms,vacantRooms,createdAt,images,List.of(),availabilityConfirmedAt,availabilityConfirmationStatus,availabilityStale,waterCalculationMethod);}
    }
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Image». */
    public record Image(Integer imageId, String fileName) {}
}
