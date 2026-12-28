/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho tìm phòng.
 * Được tham chiếu từ «AccommodationService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «AccommodationPage».
 * AccommodationPage.java · F01478 · docs/modules/M05.md.
 */
package org.hlrcs.dto.response;

import java.util.List;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý tìm phòng. */
/** Zero-based page index; totals are calculated after applying the public visibility policy. */
public record AccommodationPage(List<AccommodationSummary> items, int page, int size,
                                long totalElements, int totalPages) {
}
