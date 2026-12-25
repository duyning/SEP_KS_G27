/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Khai báo dữ liệu và trạng thái liên quan tài khoản.
 * Được tham chiếu từ «DataInitializer.java», «MessagingHubController.java», «AuthResponse.java», «UserProfileResponse.java», «User.java», «BillingTestDataService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «UserRole».
 * UserRole.java · F01604 · docs/modules/M04.md.
 */
package org.hlrcs.entity.enums;

/* Tập giá trị được dùng cho tài khoản trong các phép so sánh hoặc chuyển trạng thái. */
public enum UserRole {
    /* USER — người dùng. */
    USER,
    /* ROOM_HOST — chủ trọ. */
    ROOM_HOST,
    /* STAFF — nhân viên vận hành. */
    STAFF,
    /* ADMIN — quản trị viên. */
    ADMIN
}
