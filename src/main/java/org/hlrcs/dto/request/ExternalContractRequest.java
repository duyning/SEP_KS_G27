package org.hlrcs.dto.request;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public record ExternalContractRequest(
        @NotNull @Positive Integer roomId,
        @Size(max = 80) String contractNumber,
        @Size(max = 20) String contractDate,
        @NotBlank @Size(max = 150) String landlordName,
        @NotBlank @Pattern(regexp = "[+0-9 ()-]{8,20}") String landlordPhone,
        @Size(max = 20) String landlordBirthDate,
        @Size(max = 30) String landlordIdentity,
        @Size(max = 20) String landlordIdentityDate,
        @Size(max = 150) String landlordIdentityPlace,
        @Size(max = 300) String landlordAddress,
        @NotBlank @Size(max = 150) String tenantName,
        @NotBlank @Pattern(regexp = "[+0-9 ()-]{8,20}") String tenantPhone,
        @Size(max = 20) String tenantBirthDate,
        @Size(max = 30) String tenantIdentity,
        @Size(max = 20) String tenantIdentityDate,
        @Size(max = 150) String tenantIdentityPlace,
        @Size(max = 300) String tenantAddress,
        @NotNull LocalDate startDate,
        @NotNull LocalDate endDate,
        @NotNull @DecimalMin("1") @DecimalMax("9999999999") @Digits(integer = 10, fraction = 0) BigDecimal rent,
        @NotNull @DecimalMin("0") @DecimalMax("9999999999") @Digits(integer = 10, fraction = 0) BigDecimal deposit,
        @NotNull @Min(1) @Max(28) Integer paymentDay,
        @Size(max = 100) String paymentCycle,
        @Size(max = 200) String paymentMethod,
        @DecimalMin("0") @DecimalMax("999999999") @Digits(integer = 9, fraction = 0) BigDecimal electricityPrice,
        @PositiveOrZero(message = "Chỉ số điện khi bàn giao phải lớn hơn hoặc bằng 0.") @Digits(integer = 9, fraction = 3, message = "Chỉ số điện tối đa 3 chữ số thập phân.") BigDecimal initialElectricityReading,
        @DecimalMin("0") @DecimalMax("999999999") @Digits(integer = 9, fraction = 0) BigDecimal waterPrice,
        @Size(max = 30) String waterUnit,
        @PositiveOrZero(message = "Chỉ số nước khi bàn giao phải lớn hơn hoặc bằng 0.") @Digits(integer = 9, fraction = 3, message = "Chỉ số nước tối đa 3 chữ số thập phân.") BigDecimal initialWaterReading,
        @DecimalMin("0") @DecimalMax("999999999") @Digits(integer = 9, fraction = 0) BigDecimal internetPrice,
        @DecimalMin("0") @DecimalMax("999999999") @Digits(integer = 9, fraction = 0) BigDecimal servicePrice,
        @Size(max = 30000) String terms,
        @Size(max = 60000) String ocrRawTranscript,
        @AssertTrue(message = "Vui lòng xác nhận đây là hợp đồng thuê phòng đã được các bên ký kết và thông tin cung cấp là chính xác.") boolean confirmedExternalSigned,
        @Email @Size(max = 255) String tenantEmail
) {}
