/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho đăng ký · OTP.
 * Được tham chiếu từ «AuthController.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RegistrationOtpRequest», «Send», «Verify».
 * RegistrationOtpRequest.java · F01456 · docs/modules/M04.md.
 */
package org.hlrcs.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/* Cung cấp «RegistrationOtpRequest» trong phạm vi đăng ký · OTP. */
public final class RegistrationOtpRequest {
    /* Khởi tạo «RegistrationOtpRequest» và nhận cấu hình hoặc phụ thuộc qua tham số. */
    private RegistrationOtpRequest() {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Send». */
    public record Send(
            /* Trường «identifier» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
            @NotBlank(message = "Vui lòng nhập email hoặc số điện thoại")
            @Size(max = 254, message = "Email hoặc số điện thoại quá dài") String identifier) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Verify». */
    public record Verify(
            /* Trường «identifier» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
            @NotBlank(message = "Vui lòng nhập email hoặc số điện thoại")
            @Size(max = 254, message = "Email hoặc số điện thoại quá dài") String identifier,
            /* Trường «code» · mã có ràng buộc «@NotBlank», «@Pattern» khi được kiểm tra bằng Bean Validation. */
            @NotBlank(message = "Vui lòng nhập mã OTP")
            @Pattern(regexp = "[0-9]{6}", message = "Mã OTP gồm 6 chữ số") String code) {}
}
