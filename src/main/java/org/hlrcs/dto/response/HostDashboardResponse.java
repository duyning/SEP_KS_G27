/*
 * Module Gói chủ trọ và quản trị · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho chủ trọ · tổng quan.
 * Được tham chiếu từ «HostDashboardController.java», «HostDashboardService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostDashboardResponse», «PropertySummary», «ViewingSummary».
 * HostDashboardResponse.java · F01485 · docs/modules/M07.md.
 */
package org.hlrcs.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý chủ trọ · tổng quan. */
public record HostDashboardResponse(
        List<PropertySummary> properties, int roomTypeCount,
        long pendingViewingCount, long pendingRegistrationCount,
        List<ViewingSummary> recentViewings, long totalRoomCount, long availableRoomCount, String occupancyRate,
        long occupiedRoomCount,long depositedRoomCount) {
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý nhà trọ. */
    public record PropertySummary(Integer propertyId, String name, String address,
                                  String status, long roomTypeCount, BigDecimal minimumPrice) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý lịch xem phòng. */
    public record ViewingSummary(Integer bookingId, String renterName, String renterPhone,
                                 String propertyName, String roomType, LocalDateTime scheduledDate,
                                 String status) {}
}
