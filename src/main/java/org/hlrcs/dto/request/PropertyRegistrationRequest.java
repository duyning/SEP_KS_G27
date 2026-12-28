/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho nhà trọ · đăng ký.
 * Được tham chiếu từ «PropertyRegistrationController.java», «StaffResponse.java», «AccommodationService.java», «AutomaticPropertyVerification.java», «HostOnboardingService.java», «HostPropertyService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PropertyRegistrationRequest».
 * PropertyRegistrationRequest.java · F01453 · docs/modules/M05.md.
 */
package org.hlrcs.dto.request;

import jakarta.validation.constraints.*;
import java.util.List;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý nhà trọ · đăng ký. */
public record PropertyRegistrationRequest(
        /* Trường «name» · tên có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotBlank @Size(min = 3, max = 100) String name,
        /* Trường «propertyType» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotBlank @Size(min=2,max=100) String propertyType,
        /* Trường «description» · mô tả có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotBlank @Size(min = 30, max = 2000) String description,
        /* Trường «managerName» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotBlank @Size(min = 2, max = 100) String managerName,
        /* Trường «contactPhone» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotBlank @Size(max = 20) String contactPhone,
        /* Trường «zaloPhone» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max = 20) String zaloPhone,
        /* Trường «commune» có ràng buộc «@NotBlank» khi được kiểm tra bằng Bean Validation. */
        @NotBlank String commune,
        /* Trường «addressDetail» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotBlank @Size(min = 10, max = 255) String addressDetail,
        /* Trường «nearby» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max = 255) String nearby,
        /* Trường «latitude» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max = 40) String latitude,
        /* Trường «longitude» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max = 40) String longitude,
        /* Trường «amenities» có ràng buộc «@NotNull», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotNull @Size(max = 18) List<String> amenities,
        /* Trường «selectedRules» có ràng buộc «@NotNull», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotNull @Size(max = 12) List<String> selectedRules,
        /* Trường «rules» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max = 2000) String rules,
        /* Trường «termsAccepted» có ràng buộc «@NotNull», «@AssertTrue» khi được kiểm tra bằng Bean Validation. */
        @NotNull @AssertTrue Boolean termsAccepted) {}
