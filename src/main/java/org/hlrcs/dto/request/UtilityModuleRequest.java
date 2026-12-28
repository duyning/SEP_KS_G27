/*
 * Module Điện, nước và phí dịch vụ · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho điện nước.
 * Phụ thuộc nội bộ gồm «PropertyUtilityConfig.java», «RoomUtilityMeterBaseline.java».
 * Được tham chiếu từ «UtilityModuleController.java», «PropertyUtilityConfigService.java», «UtilityModuleService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «UtilityModuleRequest», «ConfigSave», «ElectricityEntry», «ElectricitySave», «WaterEntry», «WaterSave», «MeterBaselineSave».
 * UtilityModuleRequest.java · F01475 · docs/modules/M01.md.
 */
package org.hlrcs.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.hlrcs.entity.PropertyUtilityConfig.WaterCalculationMethod;
import org.hlrcs.entity.RoomUtilityMeterBaseline;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/* Cung cấp «UtilityModuleRequest» trong phạm vi điện nước. */
public final class UtilityModuleRequest {
    /* Khởi tạo «UtilityModuleRequest» và nhận cấu hình hoặc phụ thuộc qua tham số. */
    private UtilityModuleRequest() {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «ConfigSave». */
    public record ConfigSave(
            /* Trường «propertyId» · nhà trọ có ràng buộc «@NotNull», «@Positive» khi được kiểm tra bằng Bean Validation. */
            /* propertyId — khóa nhà trọ dùng để giới hạn phạm vi tra cứu. */
            @NotNull @Positive Integer propertyId,
            /* Trường «electricityUnitPrice» có ràng buộc «@PositiveOrZero», «@Digits» khi được kiểm tra bằng Bean Validation. */
            @PositiveOrZero @Digits(integer = 9, fraction = 0) BigDecimal electricityUnitPrice,
            WaterCalculationMethod waterCalculationMethod,
            /* Trường «waterUnitPrice» có ràng buộc «@PositiveOrZero», «@Digits» khi được kiểm tra bằng Bean Validation. */
            @PositiveOrZero @Digits(integer = 9, fraction = 0) BigDecimal waterUnitPrice,
            /* Trường «waterMinimumCubicMeters» có ràng buộc «@PositiveOrZero», «@Digits» khi được kiểm tra bằng Bean Validation. */
            @PositiveOrZero @Digits(integer = 6, fraction = 3) BigDecimal waterMinimumCubicMeters,
            /* Trường «effectiveFromMonth» có ràng buộc «@Pattern» khi được kiểm tra bằng Bean Validation. */
            @Pattern(regexp = "[0-9]{4}-(0[1-9]|1[0-2])") String effectiveFromMonth
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý điện. */
    public record ElectricityEntry(
            /* Trường «roomId» · phòng cần xử lý có ràng buộc «@NotNull», «@Positive» khi được kiểm tra bằng Bean Validation. */
            /* roomId — khóa phòng, phân biệt các phòng trùng số ở các nhà trọ khác nhau. */
            @NotNull @Positive Integer roomId,
            /* Trường «tenancyKey» có ràng buộc «@NotBlank», «@Pattern» khi được kiểm tra bằng Bean Validation. */
            @NotBlank @Pattern(regexp = "[tc]-[0-9]{1,18}") String tenancyKey,
            /* Trường «revision» có ràng buộc «@PositiveOrZero» khi được kiểm tra bằng Bean Validation. */
            /* revision — phiên bản bản ghi để đối chiếu lúc cập nhật. */
            @PositiveOrZero Long revision,
            LocalDate readOn,
            /* Trường «currentReading» có ràng buộc «@NotNull», «@PositiveOrZero», «@Digits» khi được kiểm tra bằng Bean Validation. */
            @NotNull @PositiveOrZero @Digits(integer = 9, fraction = 3) BigDecimal currentReading
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý điện. */
    public record ElectricitySave(
            /* Trường «propertyId» · nhà trọ có ràng buộc «@NotNull», «@Positive» khi được kiểm tra bằng Bean Validation. */
            /* propertyId — khóa nhà trọ dùng để giới hạn phạm vi tra cứu. */
            @NotNull @Positive Integer propertyId,
            /* Trường «month» · kỳ tháng có ràng buộc «@NotBlank», «@Pattern» khi được kiểm tra bằng Bean Validation. */
            @NotBlank @Pattern(regexp = "[0-9]{4}-(0[1-9]|1[0-2])") String month,
            boolean finalizePeriod,
            /* Trường «entries» có ràng buộc «@NotNull», «@Size» khi được kiểm tra bằng Bean Validation. */
            @NotNull @Size(min = 1, max = 500) List<@NotNull @Valid ElectricityEntry> entries
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý nước. */
    public record WaterEntry(
            /* Trường «roomId» · phòng cần xử lý có ràng buộc «@NotNull», «@Positive» khi được kiểm tra bằng Bean Validation. */
            /* roomId — khóa phòng, phân biệt các phòng trùng số ở các nhà trọ khác nhau. */
            @NotNull @Positive Integer roomId,
            /* Trường «tenancyKey» có ràng buộc «@NotBlank», «@Pattern» khi được kiểm tra bằng Bean Validation. */
            @NotBlank @Pattern(regexp = "[tc]-[0-9]{1,18}") String tenancyKey,
            /* Trường «revision» có ràng buộc «@PositiveOrZero» khi được kiểm tra bằng Bean Validation. */
            /* revision — phiên bản bản ghi để đối chiếu lúc cập nhật. */
            @PositiveOrZero Long revision,
            LocalDate readOn,
            /* Trường «currentReading» có ràng buộc «@PositiveOrZero», «@Digits» khi được kiểm tra bằng Bean Validation. */
            @PositiveOrZero @Digits(integer = 9, fraction = 3) BigDecimal currentReading
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý nước. */
    public record WaterSave(
            /* Trường «propertyId» · nhà trọ có ràng buộc «@NotNull», «@Positive» khi được kiểm tra bằng Bean Validation. */
            /* propertyId — khóa nhà trọ dùng để giới hạn phạm vi tra cứu. */
            @NotNull @Positive Integer propertyId,
            /* Trường «month» · kỳ tháng có ràng buộc «@NotBlank», «@Pattern» khi được kiểm tra bằng Bean Validation. */
            @NotBlank @Pattern(regexp = "[0-9]{4}-(0[1-9]|1[0-2])") String month,
            boolean finalizePeriod,
            /* Trường «entries» có ràng buộc «@NotNull», «@Size» khi được kiểm tra bằng Bean Validation. */
            @NotNull @Size(min = 1, max = 500) List<@NotNull @Valid WaterEntry> entries
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «MeterBaselineSave». */
    public record MeterBaselineSave(
            /* Trường «propertyId» · nhà trọ có ràng buộc «@NotNull», «@Positive» khi được kiểm tra bằng Bean Validation. */
            /* propertyId — khóa nhà trọ dùng để giới hạn phạm vi tra cứu. */
            @NotNull @Positive Integer propertyId,
            /* Trường «roomId» · phòng cần xử lý có ràng buộc «@NotNull», «@Positive» khi được kiểm tra bằng Bean Validation. */
            /* roomId — khóa phòng, phân biệt các phòng trùng số ở các nhà trọ khác nhau. */
            @NotNull @Positive Integer roomId,
            /* Trường «tenancyKey» có ràng buộc «@Pattern» khi được kiểm tra bằng Bean Validation. */
            @Pattern(regexp = "[tc]-[0-9]{1,18}") String tenancyKey,
            /* Trường «kind» có ràng buộc «@NotNull» khi được kiểm tra bằng Bean Validation. */
            @NotNull RoomUtilityMeterBaseline.Kind kind,
            /* Trường «effectiveDate» có ràng buộc «@NotNull» khi được kiểm tra bằng Bean Validation. */
            @NotNull LocalDate effectiveDate,
            /* Trường «oldMeterFinalReading» có ràng buộc «@PositiveOrZero», «@Digits» khi được kiểm tra bằng Bean Validation. */
            @PositiveOrZero @Digits(integer = 9, fraction = 3) BigDecimal oldMeterFinalReading,
            /* Trường «newMeterStartReading» có ràng buộc «@NotNull», «@PositiveOrZero», «@Digits» khi được kiểm tra bằng Bean Validation. */
            @NotNull @PositiveOrZero @Digits(integer = 9, fraction = 3) BigDecimal newMeterStartReading,
            /* Trường «reason» · lý do có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
            @Size(max = 300) String reason
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «NotifyReadings». */
    public record NotifyReadings(
            /* Trường «propertyId» · nhà trọ có ràng buộc «@NotNull», «@Positive» khi được kiểm tra bằng Bean Validation. */
            /* propertyId — khóa nhà trọ dùng để giới hạn phạm vi tra cứu. */
            @NotNull @Positive Integer propertyId,
            /* Trường «month» · kỳ tháng có ràng buộc «@NotBlank», «@Pattern» khi được kiểm tra bằng Bean Validation. */
            @NotBlank @Pattern(regexp = "[0-9]{4}-(0[1-9]|1[0-2])") String month,
            /* Trường «utilityType» có ràng buộc «@NotNull» khi được kiểm tra bằng Bean Validation. */
            @NotNull RoomUtilityMeterBaseline.UtilityType utilityType,
            /* Trường «tenancyKeys» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
            @Size(max = 200) List<@NotBlank @Pattern(regexp = "[tc]-[0-9]{1,18}") String> tenancyKeys
    ) {}
}
