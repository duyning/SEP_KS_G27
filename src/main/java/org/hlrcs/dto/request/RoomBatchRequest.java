/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho phòng.
 * Điểm đọc đầu tiên gồm «RoomBatchRequest», «Draft».
 * RoomBatchRequest.java · F01459 · docs/modules/M05.md.
 */
package org.hlrcs.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý phòng. */
public record RoomBatchRequest(@NotNull @Size(min=1,max=200) List<@NotNull @Valid Draft> rooms) {
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Draft». */
    public record Draft(@NotBlank @Size(max=30) String roomNumber,@NotBlank @Size(max=50) String floor) {}
}
