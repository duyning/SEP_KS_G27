/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho hợp đồng.
 * Được tham chiếu từ «RentalContractController.java», «RentalContractService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ExternalContractRequest».
 * ExternalContractRequest.java · F01449 · docs/modules/M03.md.
 */
package org.hlrcs.dto.request;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý hợp đồng. */
public record ExternalContractRequest(
        /* Trường «roomId» · phòng cần xử lý có ràng buộc «@NotNull», «@Positive» khi được kiểm tra bằng Bean Validation. */
        /* roomId — khóa phòng, phân biệt các phòng trùng số ở các nhà trọ khác nhau. */
        @NotNull @Positive Integer roomId,
        /* Trường «contractNumber» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max = 80) String contractNumber,
        /* Trường «contractDate» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max = 20) String contractDate,
        /* Trường «landlordName» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotBlank @Size(max = 150) String landlordName,
        /* Trường «landlordPhone» có ràng buộc «@NotBlank», «@Pattern» khi được kiểm tra bằng Bean Validation. */
        @NotBlank @Pattern(regexp = "[+0-9 ()-]{8,20}") String landlordPhone,
        /* Trường «landlordBirthDate» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max = 20) String landlordBirthDate,
        /* Trường «landlordIdentity» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max = 30) String landlordIdentity,
        /* Trường «landlordIdentityDate» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max = 20) String landlordIdentityDate,
        /* Trường «landlordIdentityPlace» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max = 150) String landlordIdentityPlace,
        /* Trường «landlordAddress» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max = 300) String landlordAddress,
        /* Trường «tenantName» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotBlank @Size(max = 150) String tenantName,
        /* Trường «tenantPhone» có ràng buộc «@NotBlank», «@Pattern» khi được kiểm tra bằng Bean Validation. */
        @NotBlank @Pattern(regexp = "[+0-9 ()-]{8,20}") String tenantPhone,
        /* Trường «tenantBirthDate» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max = 20) String tenantBirthDate,
        /* Trường «tenantIdentity» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max = 30) String tenantIdentity,
        /* Trường «tenantIdentityDate» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max = 20) String tenantIdentityDate,
        /* Trường «tenantIdentityPlace» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max = 150) String tenantIdentityPlace,
        /* Trường «tenantAddress» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max = 300) String tenantAddress,
        /* Trường «startDate» · ngày bắt đầu có ràng buộc «@NotNull» khi được kiểm tra bằng Bean Validation. */
        @NotNull LocalDate startDate,
        /* Trường «endDate» · ngày kết thúc có ràng buộc «@NotNull» khi được kiểm tra bằng Bean Validation. */
        @NotNull LocalDate endDate,
        /* Trường «rent» có ràng buộc «@NotNull», «@DecimalMin», «@DecimalMax», «@Digits» khi được kiểm tra bằng Bean Validation. */
        @NotNull @DecimalMin("1") @DecimalMax("9999999999") @Digits(integer = 10, fraction = 0) BigDecimal rent,
        /* Trường «deposit» có ràng buộc «@NotNull», «@DecimalMin», «@DecimalMax», «@Digits» khi được kiểm tra bằng Bean Validation. */
        @NotNull @DecimalMin("0") @DecimalMax("9999999999") @Digits(integer = 10, fraction = 0) BigDecimal deposit,
        /* Trường «paymentDay» có ràng buộc «@NotNull», «@Min», «@Max» khi được kiểm tra bằng Bean Validation. */
        @NotNull @Min(1) @Max(28) Integer paymentDay,
        /* Trường «paymentCycle» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max = 100) String paymentCycle,
        /* Trường «paymentMethod» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max = 200) String paymentMethod,
        @DecimalMin("0") @DecimalMax("999999999") @Digits(integer = 9, fraction = 0) BigDecimal electricityPrice,
        /* Trường «initialElectricityReading» có ràng buộc «@PositiveOrZero», «@Digits» khi được kiểm tra bằng Bean Validation. */
        @PositiveOrZero(message = "Chỉ số điện khi bàn giao phải lớn hơn hoặc bằng 0.") @Digits(integer = 9, fraction = 3, message = "Chỉ số điện tối đa 3 chữ số thập phân.") BigDecimal initialElectricityReading,
        @DecimalMin("0") @DecimalMax("999999999") @Digits(integer = 9, fraction = 0) BigDecimal waterPrice,
        /* Trường «waterUnit» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max = 30) String waterUnit,
        /* Trường «initialWaterReading» có ràng buộc «@PositiveOrZero», «@Digits» khi được kiểm tra bằng Bean Validation. */
        @PositiveOrZero(message = "Chỉ số nước khi bàn giao phải lớn hơn hoặc bằng 0.") @Digits(integer = 9, fraction = 3, message = "Chỉ số nước tối đa 3 chữ số thập phân.") BigDecimal initialWaterReading,
        @DecimalMin("0") @DecimalMax("999999999") @Digits(integer = 9, fraction = 0) BigDecimal internetPrice,
        @DecimalMin("0") @DecimalMax("999999999") @Digits(integer = 9, fraction = 0) BigDecimal servicePrice,
        /* Trường «terms» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max = 30000) String terms,
        /* Trường «ocrRawTranscript» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max = 60000) String ocrRawTranscript,
        @AssertTrue(message = "Vui lòng xác nhận đây là hợp đồng thuê phòng đã được các bên ký kết và thông tin cung cấp là chính xác.") boolean confirmedExternalSigned,
        /* Trường «tenantEmail» có ràng buộc «@Email», «@Size» khi được kiểm tra bằng Bean Validation. */
        @Email @Size(max = 255) String tenantEmail
) {}
