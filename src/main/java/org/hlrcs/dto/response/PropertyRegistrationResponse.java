/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho nhà trọ · đăng ký.
 * Phụ thuộc nội bộ gồm «PropertyRegistration.java».
 * Được tham chiếu từ «PropertyRegistrationController.java», «HostOnboardingService.java», «PropertyEditService.java», «PropertyRegistrationService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PropertyRegistrationResponse», «from».
 * PropertyRegistrationResponse.java · F01491 · docs/modules/M05.md.
 */
package org.hlrcs.dto.response;

import java.time.LocalDateTime;
import org.hlrcs.entity.PropertyRegistration;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý nhà trọ · đăng ký. */
public record PropertyRegistrationResponse(Integer registrationId, String name, String status, LocalDateTime createdAt, String reasonNote) {
    /*
     * Thao tác chính đi qua «registration.getRegistrationId», «registration.getName», «registration.getStatus», «registration.getCreatedAt», «registration.getReasonNote».
     * Đầu vào gồm «registration» (PropertyRegistration).
     * Trả về «PropertyRegistrationResponse».
     * Điểm gọi trong mã gồm «PropertyEditService.submit», «PropertyRegistrationService.submitInternal».
     */
    public static PropertyRegistrationResponse from(PropertyRegistration registration) {
        return new PropertyRegistrationResponse(registration.getRegistrationId(), registration.getName(), registration.getStatus().name(), registration.getCreatedAt(), registration.getReasonNote());
    }
}
