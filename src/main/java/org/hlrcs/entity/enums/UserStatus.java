/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Khai báo dữ liệu và trạng thái liên quan tài khoản.
 * Được tham chiếu từ «DataInitializer.java», «AdminOverviewController.java», «CommunityRealtimeController.java», «AuthResponse.java», «UserProfileResponse.java», «User.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «UserStatus».
 * UserStatus.java · F01605 · docs/modules/M04.md.
 */
package org.hlrcs.entity.enums;

/* Tập giá trị được dùng cho tài khoản trong các phép so sánh hoặc chuyển trạng thái. */
public enum UserStatus {
    /* ACTIVE — đang hoạt động. */
    ACTIVE,
    /* INACTIVE — ngưng hoạt động. */
    INACTIVE
}
