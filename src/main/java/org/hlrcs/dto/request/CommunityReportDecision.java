/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho cộng đồng · báo cáo.
 * Được tham chiếu từ «CommunityReportController.java», «CommunityReportService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityReportDecision», «Action», «fromCode».
 * CommunityReportDecision.java · F01445 · docs/modules/M08.md.
 */
package org.hlrcs.dto.request;

import com.fasterxml.jackson.annotation.JsonCreator;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý cộng đồng · báo cáo. */
public record CommunityReportDecision(@NotNull Action action, @NotBlank @Size(max = 1000) String reason) {
    /* Tập giá trị được dùng cho «Action» trong các phép so sánh hoặc chuyển trạng thái. */
    public enum Action {
        /* HIDE_POST — ẩn bài bị báo cáo · DISMISS — bác báo cáo. */
        HIDE_POST, DISMISS;

        /*
         * Thao tác chính đi qua «valueOf».
         * Đầu vào gồm «code» · mã (String).
         * Trả về «Action».
         */
        @JsonCreator
        public static Action fromCode(String code) {
            return valueOf(code);
        }
    }
}
