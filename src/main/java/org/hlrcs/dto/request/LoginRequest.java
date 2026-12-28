/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho «LoginRequest».
 * Được tham chiếu từ «AuthController.java», «AuthService.java», «AuthServiceImpl.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «LoginRequest».
 * LoginRequest.java · F01451 · docs/modules/M04.md.
 */
package org.hlrcs.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/* Cung cấp «LoginRequest» trong phạm vi «LoginRequest». */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LoginRequest {

    /* Trường «email» · địa chỉ thư điện tử có ràng buộc «@NotBlank» khi được kiểm tra bằng Bean Validation. */
    @NotBlank(message = "Email không được để trống")
    private String email;

    /* Trường «password» có ràng buộc «@NotBlank» khi được kiểm tra bằng Bean Validation. */
    @NotBlank(message = "Mật khẩu không được để trống")
    private String password;
}
