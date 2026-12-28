/*
 * Module Tài khoản và phân quyền · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho «UpdateProfileRequest».
 * Được tham chiếu từ «AuthController.java», «AuthService.java», «AuthServiceImpl.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «UpdateProfileRequest».
 * UpdateProfileRequest.java · F01474 · docs/modules/M06.md.
 */
package org.hlrcs.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/* Cung cấp «UpdateProfileRequest» trong phạm vi «UpdateProfileRequest». */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateProfileRequest {

    /* Trường «fullName» · họ tên có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
    @NotBlank(message = "Họ và tên không được để trống")
    @Size(max = 100, message = "Họ và tên tối đa 100 ký tự")
    private String fullName;

    /* Trường «phoneNumber» có ràng buộc «@Pattern» khi được kiểm tra bằng Bean Validation. */
    @Pattern(regexp = "^(?:|0[35789][0-9]{8}|\\+84[35789][0-9]{8})$", message = "Số điện thoại không hợp lệ")
    private String phoneNumber;

    /* Trường «organization» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
    @Size(max = 255, message = "Trường học / nơi làm việc tối đa 255 ký tự")
    private String organization;

    /* Trường «preferredArea» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
    @Size(max = 255, message = "Khu vực ưu tiên tối đa 255 ký tự")
    private String preferredArea;

    /* Trường «avatar» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
    @Size(max = 3500000, message = "Ảnh đại diện tối đa 2.5 MB")
    private String avatar;
}
