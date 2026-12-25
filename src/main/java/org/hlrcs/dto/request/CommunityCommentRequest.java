/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho cộng đồng · bình luận.
 * Được tham chiếu từ «CommunityCommentController.java», «CommunityCommentService.java», «CommunityCommentServiceUnitTest.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityCommentRequest».
 * CommunityCommentRequest.java · F01443 · docs/modules/M08.md.
 */
package org.hlrcs.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý cộng đồng · bình luận. */
public record CommunityCommentRequest(
        /* Trường «content» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotBlank(message = "Vui lòng nhập nội dung bình luận.")
        @Size(max = 2000, message = "Bình luận không được vượt quá 2000 ký tự.") String content
) {
    /*
     * Khởi tạo «CommunityCommentRequest» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «content» (String @NotBlank(message = …) @Size(max = 2000, message = …)).
     * Thao tác chính đi qua «content.strip».
     */
    public CommunityCommentRequest { content = content == null ? "" : content.strip(); }
}
