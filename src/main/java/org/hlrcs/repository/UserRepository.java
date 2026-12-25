/*
 * Module Tài khoản và phân quyền · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho tài khoản trong tầng repository.
 * Phụ thuộc nội bộ gồm «User.java».
 * Được tham chiếu từ «DataInitializer.java», «HostPlanController.java», «CustomUserDetailsService.java», «BillingTestDataService.java», «AdminOverviewService.java», «AutomaticPropertyVerification.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «UserRepository», «LivePrincipal», «getUserId», «getRole», «getStatus», «getSessionVersion», «livePrincipals».
 * UserRepository.java · F01707 · docs/modules/M06.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.Optional;

/* Cổng truy cập dữ liệu tài khoản qua Spring Data. */
@Repository
public interface UserRepository extends JpaRepository<User, Integer> {
    /* Định nghĩa giao diện mà các thành phần xử lý «LivePrincipal» dùng chung. */
    interface LivePrincipal { /* Đọc hoặc tra cứu «getUserId» trong phạm vi tài khoản. Trả về «Integer». */ Integer getUserId(); /* Đọc hoặc tra cứu «getRole» trong phạm vi «LivePrincipal». Trả về «org.hlrcs.entity.enums.UserRole». */ org.hlrcs.entity.enums.UserRole getRole(); /* Đọc hoặc tra cứu «getStatus» trong phạm vi «LivePrincipal». Trả về «org.hlrcs.entity.enums.UserStatus». */ org.hlrcs.entity.enums.UserStatus getStatus(); /* Đọc hoặc tra cứu «getSessionVersion» trong phạm vi phiên. Trả về «Long». */ Long getSessionVersion(); }
    /*
     * Xử lý «livePrincipals» trong phạm vi tài khoản.
     * Đầu vào gồm «ids» (Collection<Integer> @org.springframework.data.repository.query.Param(…)).
     * Trả về «java.util.List<LivePrincipal>».
     * Điểm gọi trong mã gồm «RealtimeGateway.valid», «RealtimeGateway.deliver».
     */
    @org.springframework.data.jpa.repository.Query("select u.userId as userId, u.role as role, u.status as status, u.sessionVersion as sessionVersion from User u where u.userId in :ids")
    java.util.List<LivePrincipal> livePrincipals(@org.springframework.data.repository.query.Param("ids") Collection<Integer> ids);
    /*
     * Xử lý «countByRole» trong phạm vi tài khoản.
     * Đầu vào gồm «role» (org.hlrcs.entity.enums.UserRole).
     * Trả về «long».
     * Điểm gọi trong mã gồm «AdminOverviewService.overview».
     */
    long countByRole(org.hlrcs.entity.enums.UserRole role);
    /*
     * Xử lý «countByStatus» trong phạm vi tài khoản.
     * Đầu vào gồm «status» · trạng thái (org.hlrcs.entity.enums.UserStatus).
     * Trả về «long».
     * Điểm gọi trong mã gồm «AdminOverviewService.overview», «AdminOverviewTests.overviewUsesDatabaseCountsAndNeverExposesPasswordsOrRawRegistrationDetails».
     */
    long countByStatus(org.hlrcs.entity.enums.UserStatus status);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findAdminAccounts».
     * Đầu vào gồm «role» (org.hlrcs.entity.enums.UserRole @org.springframework.data.repository.query.Param(…)), «query» · truy vấn (String @org.springframework.data.repository.query.Param(…)), «pageable» (org.springframework.data.domain.Pageable).
     * Trả về «org.springframework.data.domain.Page<User>».
     * Điểm gọi trong mã gồm «AdminOverviewService.accounts».
     */
    @org.springframework.data.jpa.repository.Query("select u from User u where (:role is null or u.role=:role) and (lower(coalesce(u.fullName,'')) like :query or lower(u.email) like :query or coalesce(u.phoneNumber,'') like :query) order by u.createdAt desc, u.userId desc")
    org.springframework.data.domain.Page<User> findAdminAccounts(@org.springframework.data.repository.query.Param("role") org.hlrcs.entity.enums.UserRole role, @org.springframework.data.repository.query.Param("query") String query, org.springframework.data.domain.Pageable pageable);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByRoleAndStatusOrderByUserIdAsc».
     * Đầu vào gồm «role» (org.hlrcs.entity.enums.UserRole), «status» · trạng thái (org.hlrcs.entity.enums.UserStatus).
     * Trả về «java.util.List<User>».
     * Điểm gọi trong mã gồm «HostPlanController.hosts», «AdminOverviewService.overview», «AutomaticVerificationAssignment.assign».
     */
    java.util.List<User> findByRoleAndStatusOrderByUserIdAsc(org.hlrcs.entity.enums.UserRole role, org.hlrcs.entity.enums.UserStatus status);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findForRegistrationUpdate».
     * Đầu vào gồm «id» · định danh (Integer @org.springframework.data.repository.query.Param(…)).
     * Trả về «Optional<User>».
     * Điểm gọi trong mã gồm «AdminOverviewService.lockAccount», «AutomaticPropertyVerification.verify», «AutomaticVerificationAssignment.assign».
     */
    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @org.springframework.data.jpa.repository.Query("select u from User u where u.userId = :id")
    Optional<User> findForRegistrationUpdate(@org.springframework.data.repository.query.Param("id") Integer id);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByGoogleSubject».
     * Đầu vào gồm «googleSubject» (String).
     * Trả về «Optional<User>».
     * Điểm gọi trong mã gồm «AuthServiceImpl.loginWithVerifiedGoogleUser», «GoogleAuthTests.createsUserWithDefaultRoleAndReusesGoogleSubject».
     */
    Optional<User> findByGoogleSubject(String googleSubject);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByEmail».
     * Đầu vào gồm «email» · địa chỉ thư điện tử (String).
     * Trả về «Optional<User>».
     * Điểm gọi trong mã gồm «CustomUserDetailsService.loadUserByUsername», «BillingTestDataService.ensureTestTenant», «AuthServiceImpl.getCurrentUser».
     */
    Optional<User> findByEmail(String email);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByEmailIgnoreCase».
     * Đầu vào gồm «email» · địa chỉ thư điện tử (String).
     * Trả về «Optional<User>».
     * Điểm gọi trong mã gồm «PropertyGroupLifecycleService.syncContract», «PropertyGroupLifecycleService.resendContractInvitation», «PropertyGroupLifecycleService.buildContractStatusView».
     */
    Optional<User> findByEmailIgnoreCase(String email);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findAllByEmailIgnoreCase».
     * Đầu vào gồm «email» · địa chỉ thư điện tử (String).
     * Trả về «java.util.List<User>».
     * Điểm gọi trong mã gồm «PasswordResetService.account».
     */
    java.util.List<User> findAllByEmailIgnoreCase(String email);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByPhoneNumberIn».
     * Đầu vào gồm «phones» (Collection<String>).
     * Trả về «java.util.List<User>».
     * Điểm gọi trong mã gồm «PasswordResetService.account», «PasswordRecoveryTests.setup».
     */
    java.util.List<User> findByPhoneNumberIn(Collection<String> phones);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByPhoneNumber».
     * Đầu vào gồm «phoneNumber» (String).
     * Trả về «Optional<User>».
     * Điểm gọi trong mã gồm «CustomUserDetailsService.loadUserByUsername», «CustomUserDetailsService.findAlternatePhone», «BillingNotificationService.resolvePrimaryTenantUser».
     */
    Optional<User> findByPhoneNumber(String phoneNumber);

    /*
     * Xử lý «existsByEmail» trong phạm vi email.
     * Đầu vào gồm «email» · địa chỉ thư điện tử (String).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «AuthServiceImpl.loginWithVerifiedGoogleUser», «AdminOverviewTests.phoneStaffUsesSmsAndEmailDeliveryFailureRollsBackAccountAndAudit», «GoogleAuthTests.rejectsForgedAndInvalidCredentials».
     */
    boolean existsByEmail(String email);

    /*
     * Xử lý «existsByEmailIgnoreCase» trong phạm vi email.
     * Đầu vào gồm «email» · địa chỉ thư điện tử (String).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «RegistrationOtpService.requireAvailable».
     */
    boolean existsByEmailIgnoreCase(String email);

    /*
     * Xử lý «existsByPhoneNumberIn» trong phạm vi điện thoại.
     * Đầu vào gồm «phoneNumbers» (Collection<String>).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «RegistrationOtpService.requireAvailable».
     */
    boolean existsByPhoneNumberIn(Collection<String> phoneNumbers);

    /*
     * Xử lý «existsByPhoneNumberInAndUserIdNot» trong phạm vi điện thoại · tài khoản.
     * Đầu vào gồm «phoneNumbers» (Collection<String>), «userId» · tài khoản (Integer).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «AuthServiceImpl.updateProfile».
     */
    boolean existsByPhoneNumberInAndUserIdNot(Collection<String> phoneNumbers, Integer userId);
}
