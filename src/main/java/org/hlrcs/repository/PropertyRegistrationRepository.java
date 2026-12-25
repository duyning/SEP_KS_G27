/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho nhà trọ · đăng ký trong tầng repository.
 * Phụ thuộc nội bộ gồm «PropertyRegistration.java», «RegistrationStatus.java».
 * Được tham chiếu từ «AdminOverviewController.java», «AdminOverviewService.java», «AutomaticPropertyVerification.java», «AutomaticVerificationAssignment.java», «DevelopmentVerificationAssignments.java», «HostDashboardService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PropertyRegistrationRepository», «findWaitingAssignmentIds», «countByStatus», «countByAssignedStaffIsNull», «countByAssignedStaffIsNullAndStatus», «countByAssignedStaff_UserId», «countByAssignedStaff_UserIdAndStatus».
 * PropertyRegistrationRepository.java · F01669 · docs/modules/M05.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.PropertyRegistration;
import org.hlrcs.entity.enums.RegistrationStatus;
import org.springframework.data.jpa.repository.JpaRepository;

/* Cổng truy cập dữ liệu nhà trọ · đăng ký qua Spring Data. */
public interface PropertyRegistrationRepository extends JpaRepository<PropertyRegistration, Integer> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findWaitingAssignmentIds».
     * Đầu vào gồm «afterId» (Integer @org.springframework.data.repository.query.Param(…)), «pageable» (org.springframework.data.domain.Pageable).
     * Trả về «java.util.List<Integer>».
     * Điểm gọi trong mã gồm «AutomaticVerificationAssignment.retryWaiting».
     */
    @org.springframework.data.jpa.repository.Query("select r.registrationId from PropertyRegistration r where r.registrationId>:afterId and r.assignedStaff is null and r.status=org.hlrcs.entity.enums.RegistrationStatus.PENDING order by r.registrationId")
    java.util.List<Integer> findWaitingAssignmentIds(@org.springframework.data.repository.query.Param("afterId") Integer afterId, org.springframework.data.domain.Pageable pageable);
    /*
     * Xử lý «countByStatus» trong phạm vi nhà trọ · đăng ký.
     * Đầu vào gồm «status» · trạng thái (RegistrationStatus).
     * Trả về «long».
     * Điểm gọi trong mã gồm «AdminOverviewService.overview», «AdminOverviewTests.overviewUsesDatabaseCountsAndNeverExposesPasswordsOrRawRegistrationDetails».
     */
    long countByStatus(RegistrationStatus status);
    /*
     * Xử lý «countByAssignedStaffIsNull» trong phạm vi vận hành.
     * Trả về «long».
     */
    long countByAssignedStaffIsNull();
    /*
     * Xử lý «countByAssignedStaffIsNullAndStatus» trong phạm vi vận hành.
     * Đầu vào gồm «status» · trạng thái (RegistrationStatus).
     * Trả về «long».
     * Điểm gọi trong mã gồm «AdminOverviewService.overview», «AdminOverviewTests.overviewUsesDatabaseCountsAndNeverExposesPasswordsOrRawRegistrationDetails».
     */
    long countByAssignedStaffIsNullAndStatus(RegistrationStatus status);
    /*
     * Xử lý «countByAssignedStaff_UserId» trong phạm vi vận hành · tài khoản.
     * Đầu vào gồm «userId» · tài khoản (Integer).
     * Trả về «long».
     * Điểm gọi trong mã gồm «AdminOverviewService.overview».
     */
    long countByAssignedStaff_UserId(Integer userId);
    /*
     * Xử lý «countByAssignedStaff_UserIdAndStatus» trong phạm vi vận hành · tài khoản.
     * Đầu vào gồm «userId» · tài khoản (Integer), «status» · trạng thái (RegistrationStatus).
     * Trả về «long».
     * Điểm gọi trong mã gồm «AdminOverviewService.overview», «AutomaticVerificationAssignment.assign», «AutomaticVerificationAssignmentTests.concurrentWorkersBalanceAssignmentsAndNeverDuplicateAssignmentEvents».
     */
    long countByAssignedStaff_UserIdAndStatus(Integer userId,RegistrationStatus status);
    /* Định nghĩa giao diện mà các thành phần xử lý «AssignmentOverview» dùng chung. */
    interface AssignmentOverview {
        /*
         * Đọc hoặc tra cứu «getRegistrationId» trong phạm vi đăng ký.
         * Trả về «Integer».
         */
        Integer getRegistrationId(); /* Đọc hoặc tra cứu «getName» trong phạm vi «AssignmentOverview». Trả về «String». */ String getName(); /* Đọc hoặc tra cứu «getOwnerName» trong phạm vi «AssignmentOverview». Trả về «String». */ String getOwnerName(); /* Đọc hoặc tra cứu «getStatus» trong phạm vi «AssignmentOverview». Trả về «String». */ String getStatus();
        /*
         * Đọc hoặc tra cứu «getAssignedStaffId» trong phạm vi vận hành.
         * Trả về «Integer».
         */
        Integer getAssignedStaffId(); /* Đọc hoặc tra cứu «getAssignedStaffName» trong phạm vi vận hành. Trả về «String». */ String getAssignedStaffName(); /* Đọc hoặc tra cứu «getAssignedStaffStatus» trong phạm vi vận hành. Trả về «String». */ String getAssignedStaffStatus();
        /*
         * Đọc hoặc tra cứu «getAssignmentVersion» trong phạm vi «AssignmentOverview».
         * Trả về «long».
         */
        long getAssignmentVersion(); /* Đọc hoặc tra cứu «getCreatedAt» trong phạm vi «AssignmentOverview». Trả về «java.time.LocalDateTime». */ java.time.LocalDateTime getCreatedAt();
    }
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findAdminAssignments».
     * Đầu vào gồm «query» · truy vấn (String @org.springframework.data.repository.query.Param(…)), «unassigned» (boolean @org.springframework.data.repository.query.Param(…)), «pageable» (org.springframework.data.domain.Pageable).
     * Trả về «org.springframework.data.domain.Page<AssignmentOverview>».
     * Điểm gọi trong mã gồm «AdminOverviewService.overview», «AdminOverviewService.assignments».
     */
    @org.springframework.data.jpa.repository.Query("select r.registrationId as registrationId, r.name as name, u.fullName as ownerName, cast(r.status as string) as status, s.userId as assignedStaffId, s.fullName as assignedStaffName, cast(s.status as string) as assignedStaffStatus, r.assignmentVersion as assignmentVersion, r.createdAt as createdAt from PropertyRegistration r join r.user u left join r.assignedStaff s where (:unassigned=false or (s is null and r.status=org.hlrcs.entity.enums.RegistrationStatus.PENDING)) and (lower(r.name) like :query or lower(coalesce(u.fullName,'')) like :query) order by r.createdAt desc, r.registrationId desc")
    org.springframework.data.domain.Page<AssignmentOverview> findAdminAssignments(@org.springframework.data.repository.query.Param("query") String query, @org.springframework.data.repository.query.Param("unassigned") boolean unassigned, org.springframework.data.domain.Pageable pageable);
    // Shared SQL scope for list, dashboard, private detail and moderation history.
    String SHARED_SCOPE = "r.user.userId <> :staffId and not exists (select p.propertyId from Property p where (p.registration = r or p.propertyId = r.targetPropertyId) and p.owner.userId = :staffId)";
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findSharedQueue».
     * Đầu vào gồm «staffId» (Integer @org.springframework.data.repository.query.Param(…)).
     * Trả về «java.util.List<PropertyRegistration>».
     * Điểm gọi trong mã gồm «PropertyVerificationAccess.list».
     */
    @org.springframework.data.jpa.repository.EntityGraph(attributePaths = {"user", "reviewer", "assignedStaff"})
    @org.springframework.data.jpa.repository.Query("select r from PropertyRegistration r where " + SHARED_SCOPE + " order by r.createdAt desc")
    java.util.List<PropertyRegistration> findSharedQueue(@org.springframework.data.repository.query.Param("staffId") Integer staffId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findSharedQueueById».
     * Đầu vào gồm «id» · định danh (Integer @org.springframework.data.repository.query.Param(…)), «staffId» (Integer @org.springframework.data.repository.query.Param(…)).
     * Trả về «java.util.Optional<PropertyRegistration>».
     * Điểm gọi trong mã gồm «PropertyVerificationAccess.read».
     */
    @org.springframework.data.jpa.repository.Query("select r from PropertyRegistration r where r.registrationId=:id and " + SHARED_SCOPE)
    java.util.Optional<PropertyRegistration> findSharedQueueById(@org.springframework.data.repository.query.Param("id") Integer id, @org.springframework.data.repository.query.Param("staffId") Integer staffId);
    String ASSIGNED_SCOPE = "r.assignedStaff.userId = :staffId and r.assignedStaff.role = org.hlrcs.entity.enums.UserRole.STAFF "
        + "and r.assignedStaff.status = org.hlrcs.entity.enums.UserStatus.ACTIVE and r.user.userId <> :staffId "
        + "and not exists (select p.propertyId from Property p where (p.registration = r or p.propertyId = r.targetPropertyId) and p.owner.userId = :staffId)";

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findAssigned».
     * Đầu vào gồm «staffId» (Integer @org.springframework.data.repository.query.Param(…)).
     * Trả về «java.util.List<PropertyRegistration>».
     * Điểm gọi trong mã gồm «PropertyVerificationAccess.list».
     */
    @org.springframework.data.jpa.repository.EntityGraph(attributePaths = {"user", "reviewer", "assignedStaff"})
    @org.springframework.data.jpa.repository.Query("select r from PropertyRegistration r where " + ASSIGNED_SCOPE + " order by r.createdAt desc")
    java.util.List<PropertyRegistration> findAssigned(@org.springframework.data.repository.query.Param("staffId") Integer staffId);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findAssignedById».
     * Đầu vào gồm «id» · định danh (Integer @org.springframework.data.repository.query.Param(…)), «staffId» (Integer @org.springframework.data.repository.query.Param(…)).
     * Trả về «java.util.Optional<PropertyRegistration>».
     * Điểm gọi trong mã gồm «PropertyVerificationAccess.read».
     */
    @org.springframework.data.jpa.repository.Query("select r from PropertyRegistration r where r.registrationId = :id and " + ASSIGNED_SCOPE)
    java.util.Optional<PropertyRegistration> findAssignedById(@org.springframework.data.repository.query.Param("id") Integer id, @org.springframework.data.repository.query.Param("staffId") Integer staffId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findOwnerId».
     * Đầu vào gồm «id» · định danh (Integer @org.springframework.data.repository.query.Param(…)).
     * Trả về «java.util.Optional<Integer>».
     * Điểm gọi trong mã gồm «DevelopmentVerificationAssignments.apply», «StaffService.review».
     */
    @org.springframework.data.jpa.repository.Query("select r.user.userId from PropertyRegistration r where r.registrationId=:id")
    java.util.Optional<Integer> findOwnerId(@org.springframework.data.repository.query.Param("id") Integer id);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findAllByOrderByCreatedAtDesc».
     * Trả về «java.util.List<PropertyRegistration>».
     * Điểm gọi trong mã gồm «PropertyVerificationAccess.list».
     */
    @org.springframework.data.jpa.repository.EntityGraph(attributePaths = {"user", "reviewer"})
    java.util.List<PropertyRegistration> findAllByOrderByCreatedAtDesc();

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findForReview».
     * Đầu vào gồm «id» · định danh (Integer @org.springframework.data.repository.query.Param(…)).
     * Trả về «java.util.Optional<PropertyRegistration>».
     * Điểm gọi trong mã gồm «AutomaticPropertyVerification.verify», «AutomaticVerificationAssignment.assign», «DevelopmentVerificationAssignments.apply».
     */
    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @org.springframework.data.jpa.repository.Query("select r from PropertyRegistration r where r.registrationId = :id")
    java.util.Optional<PropertyRegistration> findForReview(@org.springframework.data.repository.query.Param("id") Integer id);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByUser_UserIdOrderByCreatedAtDesc».
     * Đầu vào gồm «userId» · tài khoản (Integer).
     * Trả về «java.util.List<PropertyRegistration>».
     * Điểm gọi trong mã gồm «HostOnboardingService.current», «HostOnboardingService.submit», «HostPropertyService.getProperties».
     */
    java.util.List<PropertyRegistration> findByUser_UserIdOrderByCreatedAtDesc(Integer userId);
    /*
     * Xử lý «countNewPropertyReservations» trong phạm vi nhà trọ.
     * Đầu vào gồm «ownerId» · chủ sở hữu (Integer @org.springframework.data.repository.query.Param(…)).
     * Trả về «long».
     * Điểm gọi trong mã gồm «HostPlanService.propertyUsage».
     */
    @org.springframework.data.jpa.repository.Query("""
            select count(r) from PropertyRegistration r
            where r.user.userId = :ownerId and r.targetPropertyId is null and r.status in
                (org.hlrcs.entity.enums.RegistrationStatus.PENDING, org.hlrcs.entity.enums.RegistrationStatus.NEEDS_SUPPLEMENT)
                and not exists (select p.propertyId from Property p where p.registration = r)
            """)
    long countNewPropertyReservations(@org.springframework.data.repository.query.Param("ownerId") Integer ownerId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findFirstByUser_UserIdAndStatusOrderByCreatedAtDesc».
     * Đầu vào gồm «userId» · tài khoản (Integer), «status» · trạng thái (RegistrationStatus).
     * Trả về «java.util.Optional<PropertyRegistration>».
     */
    java.util.Optional<PropertyRegistration> findFirstByUser_UserIdAndStatusOrderByCreatedAtDesc(Integer userId, RegistrationStatus status);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findFirstByUser_UserIdAndHostOnboardingTrueAndStatusOrderByRegistrationIdDesc».
     * Đầu vào gồm «userId» · tài khoản (Integer), «status» · trạng thái (RegistrationStatus).
     * Trả về «java.util.Optional<PropertyRegistration>».
     */
    java.util.Optional<PropertyRegistration> findFirstByUser_UserIdAndHostOnboardingTrueAndStatusOrderByRegistrationIdDesc(
            Integer userId, RegistrationStatus status);
    /*
     * Xử lý «countByUser_UserIdAndStatus» trong phạm vi tài khoản.
     * Đầu vào gồm «userId» · tài khoản (Integer), «status» · trạng thái (RegistrationStatus).
     * Trả về «long».
     * Điểm gọi trong mã gồm «HostDashboardService.getDashboard», «HostRoomTypeService.getRoomTypes», «HostViewingService.getViewings».
     */
    long countByUser_UserIdAndStatus(Integer userId, RegistrationStatus status);
}
