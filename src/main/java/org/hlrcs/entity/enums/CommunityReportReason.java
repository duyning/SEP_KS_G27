/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Khai báo dữ liệu và trạng thái liên quan cộng đồng · báo cáo.
 * Được tham chiếu từ «CommunityReportRequest.java», «CommunityCommentReport.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityReportReason», «fromCode».
 * CommunityReportReason.java · F01594 · docs/modules/M08.md.
 */
package org.hlrcs.entity.enums;

import com.fasterxml.jackson.annotation.JsonCreator;

/* Tập giá trị được dùng cho cộng đồng · báo cáo trong các phép so sánh hoặc chuyển trạng thái. */
public enum CommunityReportReason {
    /* FRAUD — nghi gian lận · SPAM — nội dung rác · INAPPROPRIATE — nội dung không phù hợp · MISLEADING — gây hiểu nhầm · OTHER — nhóm khác. */
    FRAUD, SPAM, INAPPROPRIATE, MISLEADING, OTHER;

    /*
     * Thao tác chính đi qua «valueOf».
     * Đầu vào gồm «code» · mã (String).
     * Trả về «CommunityReportReason».
     */
    @JsonCreator
    public static CommunityReportReason fromCode(String code) {
        return valueOf(code);
    }
}
