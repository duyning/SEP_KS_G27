/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho yêu cầu cập nhật / gỡ dịch vụ.
 * Bổ sung tùy chọn retainedDocumentIds và imageOrder (tương thích ngược 100% với constructor 4 tham số cũ)
 * để giữ nguyên ảnh dịch vụ cũ, xóa/sắp xếp lại ảnh đại diện và giữ/cập nhật tài liệu xác minh khi chỉnh sửa.
 */
package org.hlrcs.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;

public record ServiceChangeRequest(
        @NotBlank @Pattern(regexp = "UPDATE|DELETE") String operation,
        @NotNull @PositiveOrZero Integer serviceRevision,
        @Valid ServiceRegistrationRequest details,
        @NotBlank @Size(min = 10, max = 2000) String note,
        @Size(max = 5) List<@NotNull @Positive Integer> retainedDocumentIds,
        @Size(max = 5) List<@NotBlank String> imageOrder) {

    public ServiceChangeRequest(String operation, Integer serviceRevision,
                                ServiceRegistrationRequest details, String note) {
        this(operation, serviceRevision, details, note, null, null);
    }
}
