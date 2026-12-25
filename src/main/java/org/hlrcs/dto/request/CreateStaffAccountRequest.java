/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho vận hành · tài khoản.
 * Được tham chiếu từ «AdminOverviewController.java», «StaffAccountService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CreateStaffAccountRequest».
 * CreateStaffAccountRequest.java · F01448 · docs/modules/M04.md.
 */
package org.hlrcs.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý vận hành · tài khoản. */
public record CreateStaffAccountRequest(
        /* Trường «identifier» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotBlank(message = "Vui lòng nhập email hoặc số điện thoại.")
        @Size(max = 254, message = "Email hoặc số điện thoại quá dài.")
        String identifier,
        /* Trường «fullName» · họ tên có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max = 100, message = "Họ và tên tối đa 100 ký tự.")
        String fullName) {}
