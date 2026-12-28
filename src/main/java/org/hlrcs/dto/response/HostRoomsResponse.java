/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho chủ trọ · phòng.
 * Được tham chiếu từ «HostRoomsService.java», «RentalContractService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostRoomsResponse», «RoomSummary».
 * HostRoomsResponse.java · F01489 · docs/modules/M05.md.
 */
package org.hlrcs.dto.response;
import java.util.List;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý chủ trọ · phòng. */
public record HostRoomsResponse(List<HostRoomTypesResponse.PropertySummary> properties,long pendingRegistrationCount,
        List<HostRoomTypesResponse.RoomTypeSummary> roomTypes,List<RoomSummary> rooms) {
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý phòng. */
    public record RoomSummary(Integer roomId,Integer propertyId,Integer roomTypeId,String roomType,String roomNumber,String floor,
            String status,BigDecimal price,BigDecimal customPrice,Float areaSqm,Integer capacity,BigDecimal deposit,
            List<String> amenities,LocalDateTime confirmedAt,String confirmationStatus,boolean confirmationStale,
            java.time.LocalDate leaseStartDate,java.time.LocalDate leaseEndDate,boolean publicVisible,
            boolean hasActiveContract,Long activeContractId,String activeContractSource,boolean missingContract,
            java.time.LocalDate scheduledStartDate,boolean depositPaid,String depositStatus,java.time.Instant depositExpiresAt) {}
}
