package org.hlrcs.dto.response;

import java.util.List;

/** Zero-based page index; totals are calculated after applying the public visibility policy. */
// Tổng số kết quả và số trang tính theo bộ lọc hiện tại; chỉ số trang đầu tiên là 0.
public record AccommodationPage(List<AccommodationSummary> items, int page, int size,
                                long totalElements, int totalPages) {
}
