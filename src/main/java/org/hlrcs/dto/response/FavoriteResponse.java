/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho yêu thích.
 * Được tham chiếu từ «FavoriteController.java», «FavoriteService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «FavoriteResponse», «Page», «StateItem», «State».
 * FavoriteResponse.java · F01484 · docs/modules/M05.md.
 */
package org.hlrcs.dto.response;

import java.time.LocalDateTime;
import java.util.List;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý yêu thích. */
public record FavoriteResponse(Integer favoriteId, Integer roomTypeId, LocalDateTime createdAt,
                               boolean available, AccommodationSummary accommodation) {
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Page». */
    public record Page(List<FavoriteResponse> items, int page, int size, long totalElements, int totalPages) { }
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «StateItem». */
    public record StateItem(Integer roomTypeId, Integer favoriteId) { }
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «State». */
    public record State(List<StateItem> items, long total) { }
}
