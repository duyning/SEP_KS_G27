/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho cộng đồng · báo cáo.
 * Điểm đọc đầu tiên gồm «CommunityReportSubmitted».
 * CommunityReportSubmitted.java · F01754 · docs/modules/M08.md.
 */
package org.hlrcs.service;
/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý cộng đồng · báo cáo. */
public record CommunityReportSubmitted(Integer reportId, Integer postId) {}
