/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho cộng đồng · báo cáo.
 * Phụ thuộc nội bộ gồm «CommunityReportReason.java».
 * Được tham chiếu từ «CommunityCommentReportController.java», «CommunityReportController.java», «CommunityCommentReportService.java», «CommunityReportService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityReportRequest».
 * CommunityReportRequest.java · F01446 · docs/modules/M08.md.
 */
package org.hlrcs.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.hlrcs.entity.enums.CommunityReportReason;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý cộng đồng · báo cáo. */
public record CommunityReportRequest(@NotNull CommunityReportReason reason, @Size(max = 1000) String details) {}
