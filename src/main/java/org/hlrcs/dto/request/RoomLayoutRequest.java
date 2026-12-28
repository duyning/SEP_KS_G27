/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho phòng · bố cục.
 * Được tham chiếu từ «HostRoomsService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomLayoutRequest», «Draft».
 * RoomLayoutRequest.java · F01461 · docs/modules/M05.md.
 */
package org.hlrcs.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý phòng · bố cục. */
public record RoomLayoutRequest(@NotNull @Positive Integer propertyId,
        /* Trường «rooms» có ràng buộc «@NotNull», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotNull @Size(min=1,max=5000) List<@NotNull @Valid Draft> rooms) {
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Draft». */
    public record Draft(@NotNull @Positive Integer roomTypeId,
            /* Trường «roomNumber» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
            /* roomNumber — số phòng hiển thị, khác với khóa phòng. */
            @NotBlank @Size(max=30) String roomNumber, @NotBlank @Size(max=50) String floor) {}
}
