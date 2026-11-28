package org.hlrcs.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.hlrcs.entity.PropertyUtilityConfig.WaterCalculationMethod;
import org.hlrcs.entity.RoomUtilityMeterBaseline;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public final class UtilityModuleRequest {
    private UtilityModuleRequest() {}

    public record ConfigSave(
            @NotNull @Positive Integer propertyId,
            @PositiveOrZero @Digits(integer = 9, fraction = 0) BigDecimal electricityUnitPrice,
            WaterCalculationMethod waterCalculationMethod,
            @PositiveOrZero @Digits(integer = 9, fraction = 0) BigDecimal waterUnitPrice,
            @PositiveOrZero @Digits(integer = 6, fraction = 3) BigDecimal waterMinimumCubicMeters,
            @Pattern(regexp = "[0-9]{4}-(0[1-9]|1[0-2])") String effectiveFromMonth
    ) {}

    public record ElectricityEntry(
            @NotNull @Positive Integer roomId,
            @NotBlank @Pattern(regexp = "[tc]-[0-9]{1,18}") String tenancyKey,
            @PositiveOrZero Long revision,
            LocalDate readOn,
            @NotNull @PositiveOrZero @Digits(integer = 9, fraction = 3) BigDecimal currentReading
    ) {}

    public record ElectricitySave(
            @NotNull @Positive Integer propertyId,
            @NotBlank @Pattern(regexp = "[0-9]{4}-(0[1-9]|1[0-2])") String month,
            boolean finalizePeriod,
            @NotNull @Size(min = 1, max = 500) List<@NotNull @Valid ElectricityEntry> entries
    ) {}

    public record WaterEntry(
            @NotNull @Positive Integer roomId,
            @NotBlank @Pattern(regexp = "[tc]-[0-9]{1,18}") String tenancyKey,
            @PositiveOrZero Long revision,
            LocalDate readOn,
            @PositiveOrZero @Digits(integer = 9, fraction = 3) BigDecimal currentReading
    ) {}

    public record WaterSave(
            @NotNull @Positive Integer propertyId,
            @NotBlank @Pattern(regexp = "[0-9]{4}-(0[1-9]|1[0-2])") String month,
            boolean finalizePeriod,
            @NotNull @Size(min = 1, max = 500) List<@NotNull @Valid WaterEntry> entries
    ) {}

    public record MeterBaselineSave(
            @NotNull @Positive Integer propertyId,
            @NotNull @Positive Integer roomId,
            @Pattern(regexp = "[tc]-[0-9]{1,18}") String tenancyKey,
            @NotNull RoomUtilityMeterBaseline.Kind kind,
            @NotNull LocalDate effectiveDate,
            @PositiveOrZero @Digits(integer = 9, fraction = 3) BigDecimal oldMeterFinalReading,
            @NotNull @PositiveOrZero @Digits(integer = 9, fraction = 3) BigDecimal newMeterStartReading,
            @Size(max = 300) String reason
    ) {}

    public record NotifyReadings(
            @NotNull @Positive Integer propertyId,
            @NotBlank @Pattern(regexp = "[0-9]{4}-(0[1-9]|1[0-2])") String month,
            @NotNull RoomUtilityMeterBaseline.UtilityType utilityType,
            @Size(max = 200) List<@NotBlank @Pattern(regexp = "[tc]-[0-9]{1,18}") String> tenancyKeys
    ) {}
}
