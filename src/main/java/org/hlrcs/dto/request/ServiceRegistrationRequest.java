/*
 * Module Dịch vụ và xét duyệt · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho dịch vụ · đăng ký.
 * Được tham chiếu từ «ServiceRegistrationController.java», «ServiceRegistrationService.java», «ServiceRegistrationSubmitUnitTest.java», «ServiceUpdateUnitTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServiceRegistrationRequest».
 * ServiceRegistrationRequest.java · F01471 · docs/modules/M12.md.
 */
package org.hlrcs.dto.request;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý dịch vụ · đăng ký. */
public record ServiceRegistrationRequest(
        /* Trường «applicantName» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotBlank @Size(max = 100) String applicantName,
        /* Trường «categoryId» có ràng buộc «@NotNull», «@Positive» khi được kiểm tra bằng Bean Validation. */
        @NotNull @Positive Integer categoryId,
        /* Trường «serviceName» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotBlank @Size(max = 255) String serviceName,
        /* Trường «description» · mô tả có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotBlank @Size(max = 5000) String description,
        /* Trường «pricingType» có ràng buộc «@NotBlank», «@Pattern» khi được kiểm tra bằng Bean Validation. */
        @NotBlank @Pattern(regexp = "FIXED|FROM|NEGOTIABLE") String pricingType,
        @DecimalMin("0.00") @Digits(integer = 10, fraction = 2) BigDecimal price,
        /* Trường «serviceArea» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max = 500) String serviceArea,
        /* Trường «contactPhone» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotBlank @Size(max = 30) String contactPhone,
        /* Trường «contactEmail» có ràng buộc «@Email», «@Size» khi được kiểm tra bằng Bean Validation. */
        @Email @Size(max = 255) String contactEmail,
        /* Trường «customServiceAreas» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max = 2000) String customServiceAreas,
        Boolean otherAreasEnabled,
        /* Trường «priceUnit» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max = 20) String priceUnit) {}
