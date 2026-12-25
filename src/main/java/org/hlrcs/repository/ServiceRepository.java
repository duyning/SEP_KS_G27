/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho dịch vụ trong tầng repository.
 * Phụ thuộc nội bộ gồm «Service.java».
 * Được tham chiếu từ «PublicServiceController.java», «ServiceRegistrationService.java», «ServiceReviewService.java», «ServiceRegistrationTests.java», «ServiceFeedbackUnitTests.java», «ServiceReviewUnitTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServiceRepository», «findByProvider_UserIdOrderByServiceIdDesc», «existsByProvider_UserIdAndServiceNameIgnoreCaseAndStatusNot», «existsByRegistration_RegistrationId», «findByStatusOrderByServiceIdDesc», «findByStatusAndCategory_CategoryIdOrderByServiceIdDesc», «findByRegistration_RegistrationId».
 * ServiceRepository.java · F01701 · docs/modules/M04.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.Service;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

/* Cổng truy cập dữ liệu dịch vụ qua Spring Data. */
public interface ServiceRepository extends JpaRepository<Service, Integer> {
    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    java.util.Optional<Service> findForUpdateByServiceId(Integer serviceId);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByProvider_UserIdOrderByServiceIdDesc».
     * Đầu vào gồm «providerId» (Integer).
     * Trả về «List<Service>».
     * Điểm gọi trong mã gồm «ServiceRegistrationService.myServices», «ServiceRegistrationService.change», «ServiceReviewService.review».
     */
    List<Service> findByProvider_UserIdOrderByServiceIdDesc(Integer providerId);
    /*
     * Xử lý «existsByProvider_UserIdAndServiceNameIgnoreCaseAndStatusNot» trong phạm vi tài khoản · dịch vụ.
     * Đầu vào gồm «providerId» (Integer), «name» · tên (String), «status» · trạng thái (String).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «ServiceRegistrationService.submit».
     */
    boolean existsByProvider_UserIdAndServiceNameIgnoreCaseAndStatusNot(Integer providerId, String name, String status);
    /*
     * Xử lý «existsByRegistration_RegistrationId» trong phạm vi đăng ký.
     * Đầu vào gồm «registrationId» (Integer).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «ServiceRegistrationService.resubmit», «ServiceReviewService.review», «ServiceRegistrationTests.formerAiAccountCannotReviewApplications».
     */
    boolean existsByRegistration_RegistrationId(Integer registrationId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByStatusOrderByServiceIdDesc».
     * Đầu vào gồm «status» · trạng thái (String).
     * Trả về «List<Service>».
     * Điểm gọi trong mã gồm «PublicServiceController.list».
     */
    List<Service> findByStatusOrderByServiceIdDesc(String status);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByStatusAndCategory_CategoryIdOrderByServiceIdDesc».
     * Đầu vào gồm «status» · trạng thái (String), «categoryId» (Integer).
     * Trả về «List<Service>».
     * Điểm gọi trong mã gồm «PublicServiceController.list».
     */
    List<Service> findByStatusAndCategory_CategoryIdOrderByServiceIdDesc(String status, Integer categoryId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByRegistration_RegistrationId».
     * Đầu vào gồm «registrationId» (Integer).
     * Trả về «java.util.Optional<Service>».
     * Điểm gọi trong mã gồm «ServiceRegistrationService.info», «ServiceRegistrationTests.pendingApplicationsCanBeCancelledOnlyByOwnerWithFreshRevision», «ServiceRegistrationTests.galleriesArePrivateAtomicAndPublishedOnlyAfterApproval».
     */
    java.util.Optional<Service> findByRegistration_RegistrationId(Integer registrationId);
}
