package org.hlrcs.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record RentalContractRequest(
        @NotNull @Positive Integer roomId,
        @NotBlank @Pattern(regexp="BASIC|HOUSE_RENTAL|SHARED|OWNER_SCAN") String template,
        @NotBlank @Size(max=150) String landlordName,
        @NotBlank @Pattern(regexp="[+0-9 ()-]{8,20}") String landlordPhone,
        @NotBlank @Size(max=150) String tenantName,
        @NotBlank @Pattern(regexp="[+0-9 ()-]{8,20}") String tenantPhone,
        @Size(max=30) String tenantIdentity,
        @Size(max=300) String tenantAddress,
        @NotNull @DecimalMin("1") @DecimalMax("9999999999") @Digits(integer=10,fraction=0) BigDecimal rent,
        @NotNull @DecimalMin("0") @DecimalMax("9999999999") @Digits(integer=10,fraction=0) BigDecimal deposit,
        @NotNull @Min(1) @Max(28) Integer paymentDay,
        @NotBlank @Size(max=30000) String terms,
        @Size(max=255) String sourceName,
        @AssertTrue(message="Vui lòng kiểm tra và xác nhận nội dung hợp đồng.") boolean reviewed,
        @Size(max=20) String contractDate,
        @Size(max=20) String landlordBirthDate,
        @Size(max=300) String landlordAddress,
        @Size(max=30) String landlordIdentity,
        @Size(max=20) String landlordIdentityDate,
        @Size(max=150) String landlordIdentityPlace,
        @Size(max=20) String tenantBirthDate,
        @Size(max=20) String tenantIdentityDate,
        @Size(max=150) String tenantIdentityPlace,
        @Size(max=200) String paymentMethod,
        @DecimalMin("0") @DecimalMax("999999999") @Digits(integer=9,fraction=0) BigDecimal electricityPrice,
        @PositiveOrZero(message="Chỉ số điện khi bàn giao phải lớn hơn hoặc bằng 0.") @Digits(integer=9,fraction=3,message="Chỉ số điện tối đa 3 chữ số thập phân.") BigDecimal initialElectricityReading,
        @DecimalMin("0") @DecimalMax("999999999") @Digits(integer=9,fraction=0) BigDecimal waterPrice,
        @Size(max=30) String waterUnit,
        @PositiveOrZero(message="Chỉ số nước khi bàn giao phải lớn hơn hoặc bằng 0.") @Digits(integer=9,fraction=3,message="Chỉ số nước tối đa 3 chữ số thập phân.") BigDecimal initialWaterReading,
        @DecimalMin("0") @DecimalMax("999999999") @Digits(integer=9,fraction=0) BigDecimal internetPrice,
        @DecimalMin("0") @DecimalMax("999999999") @Digits(integer=9,fraction=0) BigDecimal servicePrice,
        @Size(max=60000) String fullScannedTranscript,
        @Size(max=300) String rentalScope,
        @Size(max=2000) String includedEquipment,
        @Positive Integer occupantCount,
        @Size(max=20) String firstPaymentDate,
        @Size(max=300) String tenantCurrentAddress,
        @Size(max=100) String paymentCycle,
        Boolean scanFullDocument,
        java.time.LocalDate startDate,
        java.time.LocalDate endDate,
        @Size(max=80) String contractNumber,
        @Size(max=199) List<@NotNull @Valid AdditionalOccupant> additionalOccupants,
        @Size(max=30) List<@NotNull @Valid ContractServiceItem> contractServices,
        @Email @Size(max=255) String tenantEmail) {
    public RentalContractRequest {
        tenantEmail = tenantEmail == null || tenantEmail.isBlank() ? null : tenantEmail.trim();
        if (additionalOccupants == null) additionalOccupants = List.of();
        if (contractServices == null) contractServices = List.of();
    }

    public record AdditionalOccupant(
            @Positive Long occupantId,
            @NotBlank @Size(min=2, max=150) String name,
            @NotBlank @Pattern(regexp="(?:[0-9]{9}|[0-9]{12})") String identity,
            @Pattern(regexp="[+0-9 ()-]{8,20}") String phone,
            @Size(max=300) String address,
            LocalDate birthDate,
            LocalDate identityDate) {}

    /**
     * Arbitrary contract service definition (Internet, Vệ sinh, Gửi xe, Quản lý, ...)
     * supporting independent billing cycles and FIXED / PER_PERSON calculation methods.
     */
    public record ContractServiceItem(
            @Size(max=64) String code,
            @NotBlank @Size(max=120) String name,
            @NotNull @DecimalMin("0") @DecimalMax("999999999") @Digits(integer=9,fraction=0) BigDecimal unitPrice,
            @Pattern(regexp="FIXED|PER_PERSON") String billingMethod,
            @Min(1) @Max(12) Integer cycleMonths,
            @Size(max=20) String firstDueDate) {
        public String effectiveMethod() {
            return billingMethod == null || billingMethod.isBlank() ? "FIXED" : billingMethod.trim().toUpperCase();
        }
        public int effectiveCycleMonths() {
            return cycleMonths == null || cycleMonths < 1 ? 1 : cycleMonths;
        }
    }
}
