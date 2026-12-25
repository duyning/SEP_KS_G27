/*
 * Module Tài khoản và phân quyền · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho mật khẩu.
 * Được tham chiếu từ «AuthController.java», «AuthService.java», «AuthServiceImpl.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ChangePasswordRequest».
 * ChangePasswordRequest.java · F01442 · docs/modules/M06.md.
 */
package org.hlrcs.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/* Cung cấp «ChangePasswordRequest» trong phạm vi mật khẩu. */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChangePasswordRequest {

    /* Trường «oldPassword» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
    @NotBlank(message = "Mật khẩu cũ không được để trống")
    @Size(max = 128, message = "Mật khẩu hiện tại quá dài")
    private String oldPassword;

    /* Trường «newPassword» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
    @NotBlank(message = "Mật khẩu mới không được để trống")
    @Size(min = 6, max = 72, message = "Mật khẩu mới cần từ 6 đến 72 ký tự")
    private String newPassword;
}
