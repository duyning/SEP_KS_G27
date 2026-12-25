/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho thuê phòng · hợp đồng.
 * Được tham chiếu từ «RentalContractController.java», «BillingTestDataService.java», «RentalContractService.java», «RoomBillingService.java», «RoomSheetManagementData.java», «RoomTenancyService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RentalContractRequest», «AdditionalOccupant», «ContractServiceItem», «effectiveMethod», «effectiveCycleMonths».
 * RentalContractRequest.java · F01457 · docs/modules/M03.md.
 */
package org.hlrcs.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý thuê phòng · hợp đồng. */
public record RentalContractRequest(
        /* Trường «roomId» · phòng cần xử lý có ràng buộc «@NotNull», «@Positive» khi được kiểm tra bằng Bean Validation. */
        /* roomId — khóa phòng, phân biệt các phòng trùng số ở các nhà trọ khác nhau. */
        @NotNull @Positive Integer roomId,
        /* Trường «template» có ràng buộc «@NotBlank», «@Pattern» khi được kiểm tra bằng Bean Validation. */
        @NotBlank @Pattern(regexp="BASIC|HOUSE_RENTAL|SHARED|OWNER_SCAN") String template,
        /* Trường «landlordName» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotBlank @Size(max=150) String landlordName,
        /* Trường «landlordPhone» có ràng buộc «@NotBlank», «@Pattern» khi được kiểm tra bằng Bean Validation. */
        @NotBlank @Pattern(regexp="[+0-9 ()-]{8,20}") String landlordPhone,
        /* Trường «tenantName» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotBlank @Size(max=150) String tenantName,
        /* Trường «tenantPhone» có ràng buộc «@NotBlank», «@Pattern» khi được kiểm tra bằng Bean Validation. */
        @NotBlank @Pattern(regexp="[+0-9 ()-]{8,20}") String tenantPhone,
        /* Trường «tenantIdentity» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max=30) String tenantIdentity,
        /* Trường «tenantAddress» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max=300) String tenantAddress,
        /* Trường «rent» có ràng buộc «@NotNull», «@DecimalMin», «@DecimalMax», «@Digits» khi được kiểm tra bằng Bean Validation. */
        @NotNull @DecimalMin("1") @DecimalMax("9999999999") @Digits(integer=10,fraction=0) BigDecimal rent,
        /* Trường «deposit» có ràng buộc «@NotNull», «@DecimalMin», «@DecimalMax», «@Digits» khi được kiểm tra bằng Bean Validation. */
        @NotNull @DecimalMin("0") @DecimalMax("9999999999") @Digits(integer=10,fraction=0) BigDecimal deposit,
        /* Trường «paymentDay» có ràng buộc «@NotNull», «@Min», «@Max» khi được kiểm tra bằng Bean Validation. */
        @NotNull @Min(1) @Max(28) Integer paymentDay,
        /* Trường «terms» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotBlank @Size(max=30000) String terms,
        /* Trường «sourceName» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max=255) String sourceName,
        @AssertTrue(message="Vui lòng kiểm tra và xác nhận nội dung hợp đồng.") boolean reviewed,
        /* Trường «contractDate» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max=20) String contractDate,
        /* Trường «landlordBirthDate» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max=20) String landlordBirthDate,
        /* Trường «landlordAddress» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max=300) String landlordAddress,
        /* Trường «landlordIdentity» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max=30) String landlordIdentity,
        /* Trường «landlordIdentityDate» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max=20) String landlordIdentityDate,
        /* Trường «landlordIdentityPlace» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max=150) String landlordIdentityPlace,
        /* Trường «tenantBirthDate» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max=20) String tenantBirthDate,
        /* Trường «tenantIdentityDate» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max=20) String tenantIdentityDate,
        /* Trường «tenantIdentityPlace» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max=150) String tenantIdentityPlace,
        /* Trường «paymentMethod» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max=200) String paymentMethod,
        @DecimalMin("0") @DecimalMax("999999999") @Digits(integer=9,fraction=0) BigDecimal electricityPrice,
        /* Trường «initialElectricityReading» có ràng buộc «@PositiveOrZero», «@Digits» khi được kiểm tra bằng Bean Validation. */
        @PositiveOrZero(message="Chỉ số điện khi bàn giao phải lớn hơn hoặc bằng 0.") @Digits(integer=9,fraction=3,message="Chỉ số điện tối đa 3 chữ số thập phân.") BigDecimal initialElectricityReading,
        @DecimalMin("0") @DecimalMax("999999999") @Digits(integer=9,fraction=0) BigDecimal waterPrice,
        /* Trường «waterUnit» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max=30) String waterUnit,
        /* Trường «initialWaterReading» có ràng buộc «@PositiveOrZero», «@Digits» khi được kiểm tra bằng Bean Validation. */
        @PositiveOrZero(message="Chỉ số nước khi bàn giao phải lớn hơn hoặc bằng 0.") @Digits(integer=9,fraction=3,message="Chỉ số nước tối đa 3 chữ số thập phân.") BigDecimal initialWaterReading,
        @DecimalMin("0") @DecimalMax("999999999") @Digits(integer=9,fraction=0) BigDecimal internetPrice,
        @DecimalMin("0") @DecimalMax("999999999") @Digits(integer=9,fraction=0) BigDecimal servicePrice,
        /* Trường «fullScannedTranscript» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max=60000) String fullScannedTranscript,
        /* Trường «rentalScope» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max=300) String rentalScope,
        /* Trường «includedEquipment» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max=2000) String includedEquipment,
        /* Trường «occupantCount» có ràng buộc «@Positive» khi được kiểm tra bằng Bean Validation. */
        @Positive Integer occupantCount,
        /* Trường «firstPaymentDate» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max=20) String firstPaymentDate,
        /* Trường «tenantCurrentAddress» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max=300) String tenantCurrentAddress,
        /* Trường «paymentCycle» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max=100) String paymentCycle,
        Boolean scanFullDocument,
        java.time.LocalDate startDate,
        java.time.LocalDate endDate,
        /* Trường «contractNumber» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max=80) String contractNumber,
        /* Trường «additionalOccupants» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max=199) List<@NotNull @Valid AdditionalOccupant> additionalOccupants,
        /* Trường «contractServices» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max=30) List<@NotNull @Valid ContractServiceItem> contractServices,
        /* Trường «tenantEmail» có ràng buộc «@Email», «@Size» khi được kiểm tra bằng Bean Validation. */
        @Email @Size(max=255) String tenantEmail) {
    /*
     * Khởi tạo «RentalContractRequest» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «roomId» · phòng cần xử lý (Integer @NotNull @Positive), «template» (String @NotBlank @Pattern(regexp = …)), «landlordName» (String @NotBlank @Size(max = 150)), «landlordPhone» (String @NotBlank @Pattern(regexp = …)), «tenantName» (String @NotBlank @Size(max = 150)), «tenantPhone» (String @NotBlank @Pattern(regexp = …)), «tenantIdentity» (String @Size(max = 30)), «tenantAddress» (String @Size(max = 300)), «rent» (BigDecimal @NotNull @DecimalMin(…) @DecimalMax(…) @Digits(integer = 10, fraction = 0)), «deposit» (BigDecimal @NotNull @DecimalMin(…) @DecimalMax(…) @Digits(integer = 10, fraction = 0)), «paymentDay» (Integer @NotNull @Min(1) @Max(28)), «terms» (String @NotBlank @Size(max = 30000)), «sourceName» (String @Size(max = 255)), «reviewed» (boolean @AssertTrue(message = …)), «contractDate» (String @Size(max = 20)), «landlordBirthDate» (String @Size(max = 20)), «landlordAddress» (String @Size(max = 300)), «landlordIdentity» (String @Size(max = 30)), «landlordIdentityDate» (String @Size(max = 20)), «landlordIdentityPlace» (String @Size(max = 150)), «tenantBirthDate» (String @Size(max = 20)), «tenantIdentityDate» (String @Size(max = 20)), «tenantIdentityPlace» (String @Size(max = 150)), «paymentMethod» (String @Size(max = 200)), «electricityPrice» (BigDecimal @DecimalMin(…) @DecimalMax(…) @Digits(integer = 9, fraction = 0)), «initialElectricityReading» (kiểu khai báo), «waterPrice» (BigDecimal @DecimalMin(…) @DecimalMax(…) @Digits(integer = 9, fraction = 0)), «waterUnit» (String @Size(max = 30)), «initialWaterReading» (kiểu khai báo), «internetPrice» (BigDecimal @DecimalMin(…) @DecimalMax(…) @Digits(integer = 9, fraction = 0)), «servicePrice» (BigDecimal @DecimalMin(…) @DecimalMax(…) @Digits(integer = 9, fraction = 0)), «fullScannedTranscript» (String @Size(max = 60000)), «rentalScope» (String @Size(max = 300)), «includedEquipment» (String @Size(max = 2000)), «occupantCount» (Integer @Positive), «firstPaymentDate» (String @Size(max = 20)), «tenantCurrentAddress» (String @Size(max = 300)), «paymentCycle» (String @Size(max = 100)), «scanFullDocument» (Boolean), «startDate» · ngày bắt đầu (java.time.LocalDate), «endDate» · ngày kết thúc (java.time.LocalDate), «contractNumber» (String @Size(max = 80)), «additionalOccupants» (List<@NotNull @Valid AdditionalOccupant> @Size(max = 199)), «contractServices» (List<@NotNull @Valid ContractServiceItem> @Size(max = 30)), «tenantEmail» (String @Email @Size(max = 255)).
     * Thao tác chính đi qua «tenantEmail.isBlank», «tenantEmail.trim».
     */
    public RentalContractRequest {
        tenantEmail = tenantEmail == null || tenantEmail.isBlank() ? null : tenantEmail.trim();
        if (additionalOccupants == null) additionalOccupants = List.of();
        if (contractServices == null) contractServices = List.of();
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý người ở. */
    public record AdditionalOccupant(
            /* Trường «occupantId» có ràng buộc «@Positive» khi được kiểm tra bằng Bean Validation. */
            @Positive Long occupantId,
            /* Trường «name» · tên có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
            @NotBlank @Size(min=2, max=150) String name,
            /* Trường «identity» có ràng buộc «@NotBlank», «@Pattern» khi được kiểm tra bằng Bean Validation. */
            @NotBlank @Pattern(regexp="(?:[0-9]{9}|[0-9]{12})") String identity,
            /* Trường «phone» · điện thoại có ràng buộc «@Pattern» khi được kiểm tra bằng Bean Validation. */
            @Pattern(regexp="[+0-9 ()-]{8,20}") String phone,
            /* Trường «address» · địa chỉ có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
            @Size(max=300) String address,
            LocalDate birthDate,
            LocalDate identityDate) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý hợp đồng · dịch vụ. */
    /**
     * Arbitrary contract service definition (Internet, Vệ sinh, Gửi xe, Quản lý, ...)
     * supporting independent billing cycles and FIXED / PER_PERSON calculation methods.
     */
    public record ContractServiceItem(
            /* Trường «code» · mã có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
            @Size(max=64) String code,
            /* Trường «name» · tên có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
            @NotBlank @Size(max=120) String name,
            /* Trường «unitPrice» có ràng buộc «@NotNull», «@DecimalMin», «@DecimalMax», «@Digits» khi được kiểm tra bằng Bean Validation. */
            @NotNull @DecimalMin("0") @DecimalMax("999999999") @Digits(integer=9,fraction=0) BigDecimal unitPrice,
            /* Trường «billingMethod» có ràng buộc «@Pattern» khi được kiểm tra bằng Bean Validation. */
            @Pattern(regexp="FIXED|PER_PERSON") String billingMethod,
            /* Trường «cycleMonths» có ràng buộc «@Min», «@Max» khi được kiểm tra bằng Bean Validation. */
            @Min(1) @Max(12) Integer cycleMonths,
            /* Trường «firstDueDate» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
            @Size(max=20) String firstDueDate) {
        /*
         * Thao tác chính đi qua «billingMethod.isBlank», «billingMethod.trim».
         * Trả về «String».
         */
        public String effectiveMethod() {
            return billingMethod == null || billingMethod.isBlank() ? "FIXED" : billingMethod.trim().toUpperCase();
        }
        /*
         * Xử lý «effectiveCycleMonths» trong phạm vi hợp đồng · dịch vụ.
         * Trả về «int».
         */
        public int effectiveCycleMonths() {
            return cycleMonths == null || cycleMonths < 1 ? 1 : cycleMonths;
        }
    }
}
