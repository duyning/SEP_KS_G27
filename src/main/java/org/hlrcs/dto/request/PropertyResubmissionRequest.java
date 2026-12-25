/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho nhà trọ.
 * Được tham chiếu từ «PropertyRegistrationController.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PropertyResubmissionRequest».
 * PropertyResubmissionRequest.java · F01454 · docs/modules/M05.md.
 */
package org.hlrcs.dto.request;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;
/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý nhà trọ. */
public record PropertyResubmissionRequest(@Valid @NotNull PropertyRegistrationRequest details,
    /* Trường «versionToken» có ràng buộc «@NotBlank» khi được kiểm tra bằng Bean Validation. */
    @NotBlank String versionToken,@NotNull @Size(max=10) List<@NotNull Integer> retainedPhotoIds) {}
