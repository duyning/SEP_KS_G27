/*
 * Module Dịch vụ và xét duyệt · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho dịch vụ · đăng ký trong tầng repository.
 * Phụ thuộc nội bộ gồm «ServiceRegistration.java», «RegistrationStatus.java».
 * Được tham chiếu từ «ServiceRegistrationService.java», «ServiceReviewService.java», «StaffService.java», «ServiceRegistrationTests.java», «ServiceOwnerRemovalTest.java», «ServiceReviewUnitTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServiceRegistrationRepository», «existsByTargetService_ServiceIdAndStatusIn», «existsByUser_UserIdAndServiceNameIgnoreCaseAndStatusIn», «findForReview», «findAllByOrderByRegistrationIdDesc», «findByAssignedStaff_UserIdOrderByRegistrationIdDesc», «findByUser_UserIdOrderByRegistrationIdDesc».
 * ServiceRegistrationRepository.java · F01700 · docs/modules/M12.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.ServiceRegistration;
import org.hlrcs.entity.enums.RegistrationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

/* Cổng truy cập dữ liệu dịch vụ · đăng ký qua Spring Data. */
public interface ServiceRegistrationRepository extends JpaRepository<ServiceRegistration, Integer> {
    /*
     * Xử lý «existsByTargetService_ServiceIdAndStatusIn» trong phạm vi dịch vụ.
     * Đầu vào gồm «serviceId» (Integer), «statuses» (List<RegistrationStatus>).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «ServiceRegistrationService.remove», «ServiceRegistrationService.change», «ServiceOwnerRemovalTest.rejectsRepeatedRemovalAndPendingChanges».
     */
    boolean existsByTargetService_ServiceIdAndStatusIn(Integer serviceId, List<RegistrationStatus> statuses);
    /*
     * Xử lý «existsByUser_UserIdAndServiceNameIgnoreCaseAndStatusIn» trong phạm vi tài khoản · dịch vụ.
     * Đầu vào gồm «userId» · tài khoản (Integer), «name» · tên (String), «statuses» (List<RegistrationStatus>).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «ServiceRegistrationService.submit».
     */
    boolean existsByUser_UserIdAndServiceNameIgnoreCaseAndStatusIn(Integer userId, String name, List<RegistrationStatus> statuses);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findForReview».
     * Đầu vào gồm «id» · định danh (Integer @org.springframework.data.repository.query.Param(…)).
     * Trả về «java.util.Optional<ServiceRegistration>».
     * Điểm gọi trong mã gồm «ServiceRegistrationService.cancel», «ServiceRegistrationService.resubmit», «ServiceReviewService.review».
     */
    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @org.springframework.data.jpa.repository.Query("select r from ServiceRegistration r where r.registrationId = :id")
    java.util.Optional<ServiceRegistration> findForReview(@org.springframework.data.repository.query.Param("id") Integer id);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findAllByOrderByRegistrationIdDesc».
     * Trả về «List<ServiceRegistration>».
     * Điểm gọi trong mã gồm «ServiceReviewService.list», «StaffService.dashboard».
     */
    List<ServiceRegistration> findAllByOrderByRegistrationIdDesc();
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByAssignedStaff_UserIdOrderByRegistrationIdDesc».
     * Đầu vào gồm «staffId» (Integer).
     * Trả về «List<ServiceRegistration>».
     */
    List<ServiceRegistration> findByAssignedStaff_UserIdOrderByRegistrationIdDesc(Integer staffId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByUser_UserIdOrderByRegistrationIdDesc».
     * Đầu vào gồm «userId» · tài khoản (Integer).
     * Trả về «List<ServiceRegistration>».
     * Điểm gọi trong mã gồm «ServiceRegistrationService.current», «ServiceRegistrationService.mine», «ServiceRegistrationTests.requiresBothActualImageSidesAndRollsBackInvalidUploads».
     */
    List<ServiceRegistration> findByUser_UserIdOrderByRegistrationIdDesc(Integer userId);
    /*
     * Xử lý «existsByUser_UserIdAndStatusIn» trong phạm vi tài khoản.
     * Đầu vào gồm «userId» · tài khoản (Integer), «statuses» (List<RegistrationStatus>).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «ServiceRegistrationService.restriction».
     */
    boolean existsByUser_UserIdAndStatusIn(Integer userId, List<RegistrationStatus> statuses);
}
