/*
 * Module Xem phòng và lịch hẹn · Backend Spring Boot.
 * Khai báo dữ liệu và trạng thái liên quan «BookingStatus».
 * Được tham chiếu từ «ViewingController.java», «ViewingRequests.java», «ViewingResponses.java», «Booking.java», «BookingRepository.java», «HostDashboardService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «BookingStatus».
 * BookingStatus.java · F01593 · docs/modules/M11.md.
 */
package org.hlrcs.entity.enums;

/* Tập giá trị được dùng cho «BookingStatus» trong các phép so sánh hoặc chuyển trạng thái. */
public enum BookingStatus {
    /* PENDING — chờ xử lý. */
    PENDING,
    /* APPROVED — đã duyệt. */
    APPROVED,
    /* REJECTED — đã từ chối. */
    REJECTED,
    /* CANCELLED — đã hủy. */
    CANCELLED
}
