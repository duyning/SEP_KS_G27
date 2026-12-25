/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho tài khoản trong tầng repository.
 * Phụ thuộc nội bộ gồm «UserCapability.java».
 * Được tham chiếu từ «DataInitializer.java», «CustomUserDetailsService.java», «ServicePublicationService.java», «ServiceReviewService.java», «AuthServiceImpl.java», «ServiceRegistrationTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «UserCapabilityRepository», «existsByUser_UserIdAndCapability_CodeAndStatus», «findByUser_UserId», «findByUser_UserIdAndStatus».
 * UserCapabilityRepository.java · F01704 · docs/modules/M04.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.UserCapability;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/* Cổng truy cập dữ liệu tài khoản qua Spring Data. */
@Repository
public interface UserCapabilityRepository extends JpaRepository<UserCapability, Integer> {
    /*
     * Xử lý «existsByUser_UserIdAndCapability_CodeAndStatus» trong phạm vi tài khoản.
     * Đầu vào gồm «userId» · tài khoản (Integer), «code» · mã (String), «status» · trạng thái (String).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «ServicePublicationService.hasCapability», «ServicePublicationIsPublicUnitTest.UTCID01_isPublic_AllEligible», «ServicePublicationIsPublicUnitTest.UTCID09_isPublic_MissingCapability».
     */
    boolean existsByUser_UserIdAndCapability_CodeAndStatus(Integer userId, String code, String status);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByUser_UserId».
     * Đầu vào gồm «userId» · tài khoản (Integer).
     * Trả về «List<UserCapability>».
     * Điểm gọi trong mã gồm «ServiceReviewService.review», «ServiceRegistrationTests.formerAiAccountCannotReviewApplications», «ServiceRegistrationTests.legacyMissingIdentityCannotApproveEvenCapabilityOnlyButCanRequestSupplementOrReject».
     */
    List<UserCapability> findByUser_UserId(Integer userId);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByUser_UserIdAndStatus».
     * Đầu vào gồm «userId» · tài khoản (Integer), «status» · trạng thái (String).
     * Trả về «List<UserCapability>».
     * Điểm gọi trong mã gồm «CustomUserDetailsService.loadUserByUsername», «AuthServiceImpl.loginWithVerifiedGoogleUser», «AuthServiceImpl.getProfile».
     */
    List<UserCapability> findByUser_UserIdAndStatus(Integer userId, String status);
}
