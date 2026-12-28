/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho chủ trọ · bài đăng · nhà trọ.
 * Được tham chiếu từ «HostDashboardController.java», «AccommodationService.java», «HostDashboardService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostPostTemplateProperty», «RoomType».
 * HostPostTemplateProperty.java · F01486 · docs/modules/M05.md.
 */
package org.hlrcs.dto.response;

import java.math.BigDecimal;
import java.util.List;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý chủ trọ · bài đăng · nhà trọ. */
public record HostPostTemplateProperty(Integer propertyId, String name, String address,
                                       AccommodationDetail.PublicContact publicContact, List<RoomType> roomTypes) {
    /* Biểu diễn bản ghi phòng · loại được JPA ánh xạ tới bảng «room_types». */
    public record RoomType(Integer roomTypeId, String name, BigDecimal price, Float areaSqm,
                           Integer capacity, List<String> amenities, long availableRooms) {}
}
