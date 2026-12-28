/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho «RegisterRequest».
 * Được tham chiếu từ «AuthController.java», «AuthService.java», «AuthServiceImpl.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RegisterRequest».
 * RegisterRequest.java · F01455 · docs/modules/M04.md.
 */
package org.hlrcs.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/* Cung cấp «RegisterRequest» trong phạm vi «RegisterRequest». */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RegisterRequest {

    /* Trường «email» · địa chỉ thư điện tử có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
    @Size(max = 254, message = "Email quá dài")
    private String email;

    /* Trường «password» có ràng buộc «@NotBlank», «@Size», «@Pattern» khi được kiểm tra bằng Bean Validation. */
    @NotBlank(message = "Mật khẩu không được để trống")
    @Size(max = 72, message = "Mật khẩu quá dài")
    @Pattern(regexp = "(?s)(?=.*\\p{Lu})(?=.*\\p{Ll})(?=.*\\p{Nd}).{8,}",
            message = "Mật khẩu cần ít nhất 8 ký tự, gồm chữ hoa, chữ thường và chữ số")
    private String password;

    /* Trường «fullName» · họ tên có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
    @NotBlank(message = "Họ và tên không được để trống")
    @Size(max = 100, message = "Họ và tên tối đa 100 ký tự")
    private String fullName;

    /* Trường «phoneNumber» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
    @Size(max = 12, message = "Số điện thoại không hợp lệ")
    private String phoneNumber;

    /* Trường «verificationToken» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
    @NotBlank(message = "Vui lòng xác minh email hoặc số điện thoại")
    @Size(max = 36, message = "Phiên xác minh không hợp lệ")
    private String verificationToken;
}
