package org.hlrcs.dto.request;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public record RoomTenancyRequest(
        @NotBlank @Size(min = 2, max = 150) String name,
        @NotBlank @Pattern(regexp = "[+0-9 ().-]{8,20}") String phone,
        @NotNull LocalDate startDate,
        @NotNull LocalDate endDate
) {
    public record Occupant(
            @NotBlank @Size(min = 2, max = 150) String name,
            @Pattern(regexp = "[+0-9 ().-]{8,20}") String phone,
            @NotNull LocalDate joinedOn
    ) {}

    public record Dated(
            @NotNull LocalDate date,
            @PositiveOrZero(message = "Chỉ số điện cuối kỳ phải lớn hơn hoặc bằng 0.")
            @Digits(integer = 9, fraction = 3, message = "Chỉ số điện tối đa 3 chữ số thập phân.")
            BigDecimal finalElectricityReading,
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

        public Dated(LocalDate date, BigDecimal finalElectricityReading) {
            this(date, finalElectricityReading, null);
        }
    }
}
