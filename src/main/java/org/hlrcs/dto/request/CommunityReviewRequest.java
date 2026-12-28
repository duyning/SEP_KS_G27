/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho cộng đồng.
 * Được tham chiếu từ «CommunityModerationController.java», «CommunityService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityReviewRequest».
 * CommunityReviewRequest.java · F01447 · docs/modules/M08.md.
 */
package org.hlrcs.dto.request;

import jakarta.validation.constraints.*;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý cộng đồng. */
public record CommunityReviewRequest(
        /* Trường «decision» có ràng buộc «@NotBlank», «@Pattern» khi được kiểm tra bằng Bean Validation. */
        @NotBlank(message = "Vui lòng chọn quyết định kiểm duyệt.")
        @Pattern(regexp = "APPROVE|REJECT|REQUEST_CHANGES", message = "Quyết định kiểm duyệt không hợp lệ.")
        String decision,
        /* Trường «note» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max = 2000, message = "Ghi chú không được vượt quá 2000 ký tự.") String note,
        /* Trường «revision» có ràng buộc «@PositiveOrZero» khi được kiểm tra bằng Bean Validation. */
        /* revision — phiên bản bản ghi để đối chiếu lúc cập nhật. */
        @PositiveOrZero Integer revision
) {
    /*
     * Khởi tạo «CommunityReviewRequest» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «decision» (String @NotBlank(message = …) @Pattern(regexp = …, message = …)), «note» (String @Size(max = 2000, message = …)), «revision» (Integer @PositiveOrZero).
     * Thao tác chính đi qua «note.strip».
     */
    public CommunityReviewRequest { note = note == null ? "" : note.strip(); }
}
