/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho phòng.
 * Được tham chiếu từ «HostRoomsController.java», «HostRoomsService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomSetupRequest», «NewType», «DraftRoom».
 * RoomSetupRequest.java · F01464 · docs/modules/M05.md.
 */
package org.hlrcs.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý phòng. */
public record RoomSetupRequest(
        /* Trường «propertyId» · nhà trọ có ràng buộc «@NotNull», «@Positive» khi được kiểm tra bằng Bean Validation. */
        /* propertyId — khóa nhà trọ dùng để giới hạn phạm vi tra cứu. */
        @NotNull @Positive Integer propertyId,
        /* Trường «types» có ràng buộc «@NotNull», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotNull @Size(min = 1, max = 20) List<@NotNull @Valid NewType> types,
        /* Trường «rooms» có ràng buộc «@NotNull», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotNull @Size(max = 5000) List<@NotNull @Valid DraftRoom> rooms) {
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý loại. */
    public record NewType(
            /* Trường «localId» có ràng buộc «@NotNull», «@Negative» khi được kiểm tra bằng Bean Validation. */
            @NotNull @Negative Integer localId,
            /* Trường «details» có ràng buộc «@NotNull», «@Valid» khi được kiểm tra bằng Bean Validation. */
            @NotNull @Valid RoomTypeRequest details,
            /* Trường «photoCount» có ràng buộc «@NotNull», «@Min», «@Max» khi được kiểm tra bằng Bean Validation. */
            @NotNull @Min(0) @Max(10) Integer photoCount) { }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý phòng. */
    public record DraftRoom(
            /* Trường «roomTypeId» có ràng buộc «@NotNull» khi được kiểm tra bằng Bean Validation. */
            /* roomTypeId — khóa loại phòng dùng khi tra cứu giá và thuộc tính chung. */
            @NotNull Integer roomTypeId,
            /* Trường «roomNumber» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
            /* roomNumber — số phòng hiển thị, khác với khóa phòng. */
            @NotBlank @Size(max = 30) String roomNumber,
            /* Trường «floor» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
            @NotBlank @Size(max = 50) String floor) { }
}
