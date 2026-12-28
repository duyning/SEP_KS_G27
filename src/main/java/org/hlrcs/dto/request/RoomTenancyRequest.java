/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho phòng · đợt thuê.
 * Được tham chiếu từ «HostRoomsController.java», «HostRoomsService.java», «RoomTenancyService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomTenancyRequest», «Occupant», «Dated».
 * RoomTenancyRequest.java · F01466 · docs/modules/M03.md.
 */
package org.hlrcs.dto.request;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý phòng · đợt thuê. */
public record RoomTenancyRequest(
        /* Trường «name» · tên có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotBlank @Size(min = 2, max = 150) String name,
        /* Trường «phone» · điện thoại có ràng buộc «@NotBlank», «@Pattern» khi được kiểm tra bằng Bean Validation. */
        @NotBlank @Pattern(regexp = "[+0-9 ().-]{8,20}") String phone,
        /* Trường «startDate» · ngày bắt đầu có ràng buộc «@NotNull» khi được kiểm tra bằng Bean Validation. */
        @NotNull LocalDate startDate,
        /* Trường «endDate» · ngày kết thúc có ràng buộc «@NotNull» khi được kiểm tra bằng Bean Validation. */
        @NotNull LocalDate endDate
) {
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý người ở. */
    public record Occupant(
            /* Trường «name» · tên có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
            @NotBlank @Size(min = 2, max = 150) String name,
            /* Trường «phone» · điện thoại có ràng buộc «@Pattern» khi được kiểm tra bằng Bean Validation. */
            @Pattern(regexp = "[+0-9 ().-]{8,20}") String phone,
            /* Trường «joinedOn» có ràng buộc «@NotNull» khi được kiểm tra bằng Bean Validation. */
            @NotNull LocalDate joinedOn
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Dated». */
    public record Dated(
            /* Trường «date» · ngày có ràng buộc «@NotNull» khi được kiểm tra bằng Bean Validation. */
            @NotNull LocalDate date,
            /* Trường «finalElectricityReading» có ràng buộc «@PositiveOrZero», «@Digits» khi được kiểm tra bằng Bean Validation. */
            @PositiveOrZero(message = "Chỉ số điện cuối kỳ phải lớn hơn hoặc bằng 0.")
            @Digits(integer = 9, fraction = 3, message = "Chỉ số điện tối đa 3 chữ số thập phân.")
            BigDecimal finalElectricityReading,
            /* Trường «finalWaterReading» có ràng buộc «@PositiveOrZero», «@Digits» khi được kiểm tra bằng Bean Validation. */
            @PositiveOrZero(message = "Chỉ số nước cuối kỳ phải lớn hơn hoặc bằng 0.")
            @Digits(integer = 9, fraction = 3, message = "Chỉ số nước tối đa 3 chữ số thập phân.")
            BigDecimal finalWaterReading,
            @PositiveOrZero @Digits(integer=9,fraction=3) BigDecimal previousElectricityReading,
            @PositiveOrZero @Digits(integer=9,fraction=3) BigDecimal previousWaterReading
    ) {
        public Dated(LocalDate date, BigDecimal electricity, BigDecimal water) {
            this(date, electricity, water, null, null);
        }

        public Dated(LocalDate date) {
            this(date, null, null);
        }

        /*
         * Khởi tạo «Dated» và nhận cấu hình hoặc phụ thuộc qua tham số.
         * Đầu vào gồm «date» · ngày (LocalDate), «finalElectricityReading» (BigDecimal).
         * Thao tác chính đi qua «this».
         */
        public Dated(LocalDate date, BigDecimal finalElectricityReading) {
            this(date, finalElectricityReading, null);
        }
    }
}
