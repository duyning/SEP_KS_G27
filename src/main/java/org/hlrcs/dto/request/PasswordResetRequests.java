/*
 * Module Tài khoản và phân quyền · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho mật khẩu.
 * Điểm đọc đầu tiên gồm «PasswordResetRequests», «Send», «Verify», «Confirm».
 * PasswordResetRequests.java · F01452 · docs/modules/M06.md.
 */
package org.hlrcs.dto.request;

import jakarta.validation.constraints.*;

/* Cung cấp «PasswordResetRequests» trong phạm vi mật khẩu. */
public final class PasswordResetRequests {
    /* Khởi tạo «PasswordResetRequests» và nhận cấu hình hoặc phụ thuộc qua tham số. */
    private PasswordResetRequests() {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Send». */
    public record Send(@NotBlank(message = "Nhập email hoặc SĐT.") @Size(max = 254) String identifier) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Verify». */
    public record Verify(@NotBlank(message = "Nhập email hoặc SĐT.") @Size(max = 254) String identifier,
                         /* Trường «code» · mã có ràng buộc «@NotBlank», «@Pattern» khi được kiểm tra bằng Bean Validation. */
                         @NotBlank @Pattern(regexp = "[0-9]{6}", message = "Mã OTP gồm 6 chữ số.") String code) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Confirm». */
    public record Confirm(@NotBlank(message = "Nhập email hoặc SĐT.") @Size(max = 254) String identifier,
                          /* Trường «verificationToken» có ràng buộc «@NotBlank», «@Pattern» khi được kiểm tra bằng Bean Validation. */
                          @NotBlank @Pattern(regexp = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}",
                                  message = "Phiên xác minh không hợp lệ. Vui lòng yêu cầu mã mới.") String verificationToken,
                          /* Trường «newPassword» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
                          @NotBlank(message = "Nhập mật khẩu mới.")
                          @Size(min = 6, max = 72, message = "Mật khẩu cần từ 6 đến 72 ký tự.") String newPassword) {}
}
