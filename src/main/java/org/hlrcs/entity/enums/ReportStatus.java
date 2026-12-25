/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Khai báo dữ liệu và trạng thái liên quan báo cáo.
 * Được tham chiếu từ «CommunityCommentReport.java», «Report.java», «CommunityCommentReportRepository.java», «ReportRepository.java», «CommunityCommentReportAiTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ReportStatus».
 * ReportStatus.java · F01600 · docs/modules/M04.md.
 */
package org.hlrcs.entity.enums;

/* Tập giá trị được dùng cho báo cáo trong các phép so sánh hoặc chuyển trạng thái. */
public enum ReportStatus {
    /* PENDING — chờ xử lý. */
    PENDING,
    /* OPEN — đang mở. */
    OPEN,
    /* RESOLVED — đã giải quyết. */
    RESOLVED,
    /* DISMISSED — đã bác báo cáo. */
    DISMISSED
}
