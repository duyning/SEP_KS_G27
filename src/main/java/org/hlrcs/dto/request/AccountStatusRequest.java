/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho tài khoản.
 * Được tham chiếu từ «AdminOverviewController.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «AccountStatusRequest».
 * AccountStatusRequest.java · F01441 · docs/modules/M04.md.
 */
package org.hlrcs.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý tài khoản. */
public record AccountStatusRequest(
        /* Trường «status» · trạng thái có ràng buộc «@NotNull», «@Pattern» khi được kiểm tra bằng Bean Validation. */
        @NotNull(message = "Vui lòng chọn trạng thái tài khoản.")
        @Pattern(regexp = "ACTIVE|INACTIVE", message = "Trạng thái tài khoản không hợp lệ.")
        String status
) {}
