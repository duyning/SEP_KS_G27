/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Khai báo dữ liệu và trạng thái liên quan báo cáo · loại.
 * Được tham chiếu từ «Report.java», «ReportRepository.java», «CommunityReportArchive.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ReportTargetType».
 * ReportTargetType.java · F01601 · docs/modules/M04.md.
 */
package org.hlrcs.entity.enums;

/* Tập giá trị được dùng cho báo cáo · loại trong các phép so sánh hoặc chuyển trạng thái. */
public enum ReportTargetType {
    /* POST — bài đăng. */
    POST,
    /* PROPERTY — nhà trọ. */
    PROPERTY,
    /* SERVICE — dịch vụ. */
    SERVICE,
    /* USER — người dùng. */
    USER
}
