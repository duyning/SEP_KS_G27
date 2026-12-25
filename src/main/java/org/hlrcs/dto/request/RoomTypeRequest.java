/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho phòng · loại.
 * Phụ thuộc nội bộ gồm «PropertyUtilityConfig.java».
 * Được tham chiếu từ «HostRoomTypeService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomTypeRequest».
 * RoomTypeRequest.java · F01467 · docs/modules/M05.md.
 */
package org.hlrcs.dto.request;

import jakarta.validation.constraints.*;
import org.hlrcs.entity.PropertyUtilityConfig.WaterCalculationMethod;
import java.math.BigDecimal;
import java.util.List;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý phòng · loại. */
public record RoomTypeRequest(
        /* Trường «propertyId» · nhà trọ có ràng buộc «@NotNull», «@Positive» khi được kiểm tra bằng Bean Validation. */
        /* propertyId — khóa nhà trọ dùng để giới hạn phạm vi tra cứu. */
        @NotNull @Positive Integer propertyId,
        /* Trường «roomType» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotBlank @Size(min=3,max=100) String roomType,
        /* Trường «areaSqm» có ràng buộc «@NotNull», «@DecimalMin», «@DecimalMax», «@Digits» khi được kiểm tra bằng Bean Validation. */
        @NotNull @DecimalMin("1") @DecimalMax("10000") @Digits(integer=5,fraction=2) BigDecimal areaSqm,
        /* Trường «capacity» có ràng buộc «@NotNull», «@Min», «@Max» khi được kiểm tra bằng Bean Validation. */
        @NotNull @Min(1) @Max(20) Integer capacity,
        /* Trường «price» · đơn giá có ràng buộc «@NotNull», «@DecimalMin», «@DecimalMax», «@Digits» khi được kiểm tra bằng Bean Validation. */
        @NotNull @DecimalMin("1") @DecimalMax("999999999") @Digits(integer=9,fraction=0) BigDecimal price,
        @DecimalMin("0") @DecimalMax("999999999") @Digits(integer=9,fraction=0) BigDecimal deposit,
        /* Trường «imageUrl» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max=1000) String imageUrl,
        /* Trường «description» · mô tả có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max=2000) String description,
        /* Trường «amenities» có ràng buộc «@NotNull», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotNull @Size(max=23) List<@NotBlank String> amenities,
        @DecimalMin("0") @DecimalMax("999999999") @Digits(integer=9,fraction=0) BigDecimal electricityPrice,
        @DecimalMin("0") @DecimalMax("999999999") @Digits(integer=9,fraction=0) BigDecimal waterPrice,
        @DecimalMin("0") @DecimalMax("999999999") @Digits(integer=9,fraction=0) BigDecimal internetPrice,
        @DecimalMin("0") @DecimalMax("999999999") @Digits(integer=9,fraction=0) BigDecimal servicePrice,
        /* Trường «retainedImageIds» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max=10) List<@NotNull @Positive Integer> retainedImageIds,
        WaterCalculationMethod waterCalculationMethod
) {}
