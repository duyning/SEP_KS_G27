/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào khi người đăng ký bổ sung hồ sơ dịch vụ (NEEDS_SUPPLEMENT -> PENDING).
 * Bổ sung tùy chọn imageOrder (tương thích ngược 100% với constructor 4 tham số cũ) để giữ/xóa/đổi ảnh đại diện.
 */
package org.hlrcs.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;

public record ServiceResubmissionRequest(
        @NotNull @Valid ServiceRegistrationRequest details,
        @NotNull @PositiveOrZero Integer revision,
        @NotNull @Size(max = 5) List<@NotNull @Positive Integer> retainedDocumentIds,
        @NotBlank @Size(min = 10, max = 2000) String note,
        @Size(max = 5) List<@NotBlank String> imageOrder) {

    public ServiceResubmissionRequest(ServiceRegistrationRequest details, Integer revision,
                                      List<Integer> retainedDocumentIds, String note) {
        this(details, revision, retainedDocumentIds, note, null);
    }
}
