/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho Google.
 * Được tham chiếu từ «AuthController.java», «AuthService.java», «AuthServiceImpl.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «GoogleLoginRequest».
 * GoogleLoginRequest.java · F01450 · docs/modules/M04.md.
 */
package org.hlrcs.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý Google. */
public record GoogleLoginRequest(
        /* Trường «idToken» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotBlank(message = "Google ID token không được để trống")
        @Size(max = 8192)
        String idToken
) {}
