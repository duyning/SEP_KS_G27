/*
 * Module Điện, nước và phí dịch vụ · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho phòng · điện nước.
 * Phụ thuộc nội bộ gồm «RoomUtilityReading.java».
 * Được tham chiếu từ «RoomUtilityController.java», «RoomUtilityService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomUtilityRequest», «Entry».
 * RoomUtilityRequest.java · F01468 · docs/modules/M01.md.
 */
package org.hlrcs.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.hlrcs.entity.RoomUtilityReading.WaterMode;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý phòng · điện nước. */
public record RoomUtilityRequest(
        /* Trường «propertyId» · nhà trọ có ràng buộc «@NotNull», «@Positive» khi được kiểm tra bằng Bean Validation. */
        /* propertyId — khóa nhà trọ dùng để giới hạn phạm vi tra cứu. */
        @NotNull @Positive Integer propertyId,
        /* Trường «month» · kỳ tháng có ràng buộc «@NotBlank», «@Pattern» khi được kiểm tra bằng Bean Validation. */
        @NotBlank @Pattern(regexp = "[0-9]{4}-(0[1-9]|1[0-2])") String month,
        /* Trường «entries» có ràng buộc «@NotNull», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotNull @Size(min = 1, max = 500) List<@NotNull @Valid Entry> entries
) {
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Entry». */
    public record Entry(
            /* Trường «roomId» · phòng cần xử lý có ràng buộc «@NotNull», «@Positive» khi được kiểm tra bằng Bean Validation. */
            /* roomId — khóa phòng, phân biệt các phòng trùng số ở các nhà trọ khác nhau. */
            @NotNull @Positive Integer roomId,
            /* Trường «tenancyKey» có ràng buộc «@NotBlank», «@Pattern» khi được kiểm tra bằng Bean Validation. */
            @NotBlank @Pattern(regexp = "[tc]-[0-9]{1,18}") String tenancyKey,
            /* Trường «revision» có ràng buộc «@PositiveOrZero» khi được kiểm tra bằng Bean Validation. */
            /* revision — phiên bản bản ghi để đối chiếu lúc cập nhật. */
            @PositiveOrZero Long revision,
            /* Trường «readOn» có ràng buộc «@NotNull» khi được kiểm tra bằng Bean Validation. */
            @NotNull LocalDate readOn,
            /* Trường «electricityStart» có ràng buộc «@NotNull», «@PositiveOrZero», «@Digits» khi được kiểm tra bằng Bean Validation. */
            @NotNull @PositiveOrZero @Digits(integer = 9, fraction = 3) BigDecimal electricityStart,
            /* Trường «electricityEnd» có ràng buộc «@NotNull», «@PositiveOrZero», «@Digits» khi được kiểm tra bằng Bean Validation. */
            @NotNull @PositiveOrZero @Digits(integer = 9, fraction = 3) BigDecimal electricityEnd,
            /* Trường «electricityRate» có ràng buộc «@NotNull», «@PositiveOrZero», «@Digits» khi được kiểm tra bằng Bean Validation. */
            @NotNull @PositiveOrZero @Digits(integer = 9, fraction = 0) BigDecimal electricityRate,
            /* Trường «waterMode» có ràng buộc «@NotNull» khi được kiểm tra bằng Bean Validation. */
            @NotNull WaterMode waterMode,
            /* Trường «waterStart» có ràng buộc «@PositiveOrZero», «@Digits» khi được kiểm tra bằng Bean Validation. */
            @PositiveOrZero @Digits(integer = 9, fraction = 3) BigDecimal waterStart,
            /* Trường «waterEnd» có ràng buộc «@PositiveOrZero», «@Digits» khi được kiểm tra bằng Bean Validation. */
            @PositiveOrZero @Digits(integer = 9, fraction = 3) BigDecimal waterEnd,
            /* Trường «waterRate» có ràng buộc «@NotNull», «@PositiveOrZero», «@Digits» khi được kiểm tra bằng Bean Validation. */
            @NotNull @PositiveOrZero @Digits(integer = 9, fraction = 0) BigDecimal waterRate,
            /* Trường «occupantCount» có ràng buộc «@Min», «@Max» khi được kiểm tra bằng Bean Validation. */
            @Min(0) @Max(200) Integer occupantCount
    ) {}
}
