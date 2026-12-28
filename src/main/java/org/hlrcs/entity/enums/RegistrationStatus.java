/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Khai báo dữ liệu và trạng thái liên quan đăng ký.
 * Được tham chiếu từ «PropertyRegistration.java», «ServiceRegistration.java», «PropertyRegistrationRepository.java», «ServiceRegistrationRepository.java», «AutomaticPropertyVerification.java», «HostDashboardService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RegistrationStatus».
 * RegistrationStatus.java · F01599 · docs/modules/M04.md.
 */
package org.hlrcs.entity.enums;

/* Tập giá trị được dùng cho đăng ký trong các phép so sánh hoặc chuyển trạng thái. */
public enum RegistrationStatus {
    /* PENDING — chờ xử lý. */
    PENDING,
    /* NEEDS_SUPPLEMENT — chờ bổ sung hồ sơ. */
    NEEDS_SUPPLEMENT,
    /* APPROVED — đã duyệt. */
    APPROVED,
    /* REJECTED — đã từ chối. */
    REJECTED,
    /* CANCELLED — đã hủy. */
    CANCELLED
}
