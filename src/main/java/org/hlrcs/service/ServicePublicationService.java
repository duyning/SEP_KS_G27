/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho dịch vụ.
 * Phụ thuộc nội bộ gồm «Service.java», «RegistrationStatus.java», «UserStatus.java», «UserCapabilityRepository.java».
 * Được tham chiếu từ «PublicServiceController.java», «ServiceComplaintService.java», «ServiceRatingService.java», «ServiceRealtime.java», «ServiceRegistrationService.java», «ServiceRequestService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServicePublicationService», «hasCapability», «isPublic».
 * ServicePublicationService.java · F01855 · docs/modules/M04.md. Bảng liên quan gồm user_capabilities.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.enums.RegistrationStatus;
import org.hlrcs.entity.enums.UserStatus;
import org.hlrcs.repository.UserCapabilityRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/* Cung cấp «ServicePublicationService» trong phạm vi dịch vụ. */
/** The same eligibility rule is used for public listings and the applicant's result. */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ServicePublicationService {
    private final UserCapabilityRepository capabilities;

    /*
     * Thao tác chính đi qua «capabilities.existsByUser_UserIdAndCapability_CodeAndStatus».
     * Đầu vào gồm «providerId» (Integer).
     * Trả về «boolean».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «ServicePublicationService.isPublic», «ServiceRegistrationService.canManage», «ServiceRegistrationService.change».
     * H09002 · user_capabilities.
     */
    public boolean hasCapability(Integer providerId) {
        return capabilities.existsByUser_UserIdAndCapability_CodeAndStatus(providerId, "MANAGE_SERVICE", "ACTIVE");
    }
    /*
     * Thao tác chính đi qua «row.getRegistration», «row.isModerationHidden», «row.getStatus», «row.getProvider», «registration.getStatus».
     * Đầu vào gồm «row» (org.hlrcs.entity.Service).
     * Trả về «boolean».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «ServiceComplaintService.submit», «ServiceRatingService.publicService», «ServiceRatingService.submit».
     */
    public boolean isPublic(org.hlrcs.entity.Service row) {
        var registration = row.getRegistration();
        return !row.isModerationHidden() && "ACTIVE".equals(row.getStatus()) && row.getProvider().getStatus() == UserStatus.ACTIVE
                && registration != null && registration.getStatus() == RegistrationStatus.APPROVED
                && "APPROVE".equals(registration.getCapabilityDecision()) && "APPROVE".equals(registration.getListingDecision())
                && hasCapability(row.getProvider().getUserId());
    }
}
