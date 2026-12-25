/*
 * Module Dịch vụ và xét duyệt · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho dịch vụ.
 * Được tham chiếu từ «ServiceRequestController.java», «ServiceRequestService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServiceRequestInput».
 * ServiceRequestInput.java · F01472 · docs/modules/M12.md.
 */
package org.hlrcs.dto.request;

import jakarta.validation.constraints.*;
import java.time.OffsetDateTime;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý dịch vụ. */
public record ServiceRequestInput(
        /* Trường «serviceId» có ràng buộc «@NotNull», «@Positive» khi được kiểm tra bằng Bean Validation. */
        @NotNull @Positive Integer serviceId,
        /* Trường «contactName» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotBlank @Size(max = 100) String contactName,
        /* Trường «contactPhone» có ràng buộc «@NotBlank», «@Pattern» khi được kiểm tra bằng Bean Validation. */
        @NotBlank @Pattern(regexp = "(?:0|\\+84)[35789]\\d{8}") String contactPhone,
        /* Trường «description» · mô tả có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotBlank @Size(min = 10, max = 2000) String description,
        /* Trường «address» · địa chỉ có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max = 500) String address,
        /* Trường «scheduledAt» có ràng buộc «@NotNull» khi được kiểm tra bằng Bean Validation. */
        @NotNull OffsetDateTime scheduledAt) {}
