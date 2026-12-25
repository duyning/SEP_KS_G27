/*
 * Module Xem phòng và lịch hẹn · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho chủ trọ.
 * Được tham chiếu từ «HostViewingController.java», «HostDashboardService.java», «HostRoomTypeService.java», «HostViewingService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostViewingsResponse», «PropertySummary».
 * HostViewingsResponse.java · F01490 · docs/modules/M11.md.
 */
package org.hlrcs.dto.response;

import java.util.List;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý chủ trọ. */
public record HostViewingsResponse(List<PropertySummary> properties, long pendingRegistrationCount,
                                  List<ViewingResponses.Viewing> viewings) {
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý nhà trọ. */
    public record PropertySummary(Integer propertyId, String name) {}
}
