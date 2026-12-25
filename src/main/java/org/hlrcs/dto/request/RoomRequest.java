/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho phòng.
 * Được tham chiếu từ «HostRoomsController.java», «HostRoomsService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomRequest».
 * RoomRequest.java · F01463 · docs/modules/M05.md.
 */
package org.hlrcs.dto.request;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý phòng. */
public record RoomRequest(
        /* Trường «roomTypeId» có ràng buộc «@NotNull», «@Positive» khi được kiểm tra bằng Bean Validation. */
        /* roomTypeId — khóa loại phòng dùng khi tra cứu giá và thuộc tính chung. */
        @NotNull @Positive Integer roomTypeId,
        /* Trường «roomNumber» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
        /* roomNumber — số phòng hiển thị, khác với khóa phòng. */
        @NotBlank @Size(max=30) String roomNumber,
        /* Trường «floor» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotBlank @Size(max=50) String floor,
        /* Trường «status» · trạng thái có ràng buộc «@NotBlank», «@Pattern» khi được kiểm tra bằng Bean Validation. */
        @NotBlank @Pattern(regexp="VACANT|OCCUPIED|DEPOSITED") String status,
        @DecimalMin("1") @DecimalMax("999999999") @Digits(integer=9,fraction=0) BigDecimal customPrice,
        java.time.LocalDate leaseStartDate,
        java.time.LocalDate leaseEndDate
) {}
