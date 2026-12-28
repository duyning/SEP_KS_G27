/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho nhà trọ trong tầng repository.
 * Phụ thuộc nội bộ gồm «Property.java».
 * Được tham chiếu từ «AccommodationService.java», «BankAccountService.java», «HostDashboardService.java», «HostPropertyService.java», «HostRoomTypeService.java», «HostViewingService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PropertyRepository», «publicHouseIdsForOwner», «DashboardRow», «getPropertyId», «getName», «getAddress», «getStatus».
 * PropertyRepository.java · F01670 · docs/modules/M05.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.Property;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

/* Cổng truy cập dữ liệu nhà trọ qua Spring Data. */
public interface PropertyRepository extends JpaRepository<Property, Integer> {
    /*
     * Xử lý «publicHouseIdsForOwner» trong phạm vi nhà trọ.
     * Đầu vào gồm «owner» (Integer).
     * Trả về «List<Integer>».
     * Điểm gọi trong mã gồm «RoomRealtime.entitlement».
     */
    @org.springframework.data.jpa.repository.Query("select p.propertyId from Property p join p.registration r where p.owner.userId=:owner and p.status='ACTIVE' and p.reverificationRequired=false and r.status=org.hlrcs.entity.enums.RegistrationStatus.APPROVED and p.owner.status=org.hlrcs.entity.enums.UserStatus.ACTIVE")
    List<Integer> publicHouseIdsForOwner(Integer owner);
    /* Định nghĩa giao diện mà các thành phần xử lý tổng quan dùng chung. */
    interface DashboardRow {/* Đọc hoặc tra cứu «getPropertyId» trong phạm vi nhà trọ. Trả về «Integer». */ Integer getPropertyId();/* Đọc hoặc tra cứu «getName» trong phạm vi tổng quan. Trả về «String». */ String getName();/* Đọc hoặc tra cứu «getAddress» trong phạm vi tổng quan. Trả về «String». */ String getAddress();/* Đọc hoặc tra cứu «getStatus» trong phạm vi tổng quan. Trả về «String». */ String getStatus();/* Đọc hoặc tra cứu «getTypeCount» trong phạm vi loại. Trả về «long». */ long getTypeCount();/* Đọc hoặc tra cứu «getMinimumPrice» trong phạm vi tổng quan. Trả về «java.math.BigDecimal». */ java.math.BigDecimal getMinimumPrice();}
    /*
     * Xử lý «dashboardRows» trong phạm vi tổng quan.
     * Đầu vào gồm «owner» (Integer).
     * Trả về «java.util.List<DashboardRow>».
     * Điểm gọi trong mã gồm «HostDashboardService.getDashboard».
     */
    @org.springframework.data.jpa.repository.Query("select p.propertyId as propertyId,p.name as name,p.address as address,p.status as status,count(t) as typeCount,min(t.price) as minimumPrice from Property p left join RoomType t on t.property=p where p.owner.userId=:owner group by p.propertyId,p.name,p.address,p.status order by p.propertyId")
    java.util.List<DashboardRow> dashboardRows(Integer owner);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findOwnerIdForRealtime».
     * Đầu vào gồm «id» · định danh (Integer @org.springframework.data.repository.query.Param(…)).
     * Trả về «java.util.Optional<Integer>».
     */
    @org.springframework.data.jpa.repository.Query("select p.owner.userId from Property p where p.propertyId=:id")
    java.util.Optional<Integer> findOwnerIdForRealtime(@org.springframework.data.repository.query.Param("id") Integer id);
    /* Định nghĩa giao diện mà các thành phần xử lý lịch xem phòng dùng chung. */
    interface ViewingHeader { /* Đọc hoặc tra cứu «getName» trong phạm vi lịch xem phòng. Trả về «String». */ String getName(); /* Đọc hoặc tra cứu «getOwnerId» trong phạm vi lịch xem phòng. Trả về «Integer». */ Integer getOwnerId(); }
    /*
     * Xử lý «publicViewingHeader» trong phạm vi lịch xem phòng.
     * Đầu vào gồm «id» · định danh (Integer @org.springframework.data.repository.query.Param(…)).
     * Trả về «java.util.Optional<ViewingHeader>».
     * Điểm gọi trong mã gồm «RealtimeGateway.session», «RoomDepositService.list».
     */
    @org.springframework.data.jpa.repository.Query("select p.name as name, u.userId as ownerId from Property p join p.owner u join p.registration r where p.propertyId=:id and p.status='ACTIVE' and p.reverificationRequired=false and r.status=org.hlrcs.entity.enums.RegistrationStatus.APPROVED and u.status=org.hlrcs.entity.enums.UserStatus.ACTIVE")
    java.util.Optional<ViewingHeader> publicViewingHeader(@org.springframework.data.repository.query.Param("id") Integer id);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findForVerificationReview».
     * Đầu vào gồm «id» · định danh (Integer @org.springframework.data.repository.query.Param(…)).
     * Trả về «java.util.Optional<Property>».
     * Điểm gọi trong mã gồm «PropertyVerificationAccess.decision».
     */
    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @org.springframework.data.jpa.repository.Query("select p from Property p where p.propertyId=:id")
    java.util.Optional<Property> findForVerificationReview(@org.springframework.data.repository.query.Param("id") Integer id);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByRegistration_RegistrationId».
     * Đầu vào gồm «registrationId» (Integer).
     * Trả về «java.util.Optional<Property>».
     * Điểm gọi trong mã gồm «PropertyVerificationAccess.decision», «PropertyVerificationAccess.canReview», «StaffService.summary».
     */
    java.util.Optional<Property> findByRegistration_RegistrationId(Integer registrationId);
    /*
     * Xử lý «countActiveForAssignedStaff» trong phạm vi vận hành.
     * Đầu vào gồm «staffId» (Integer @org.springframework.data.repository.query.Param(…)).
     * Trả về «long».
     * Điểm gọi trong mã gồm «StaffService.dashboard».
     */
    @org.springframework.data.jpa.repository.Query("select count(distinct p.propertyId) from Property p where p.status='ACTIVE' and exists (select r.registrationId from PropertyRegistration r where (r.targetPropertyId=p.propertyId or r=p.registration) and " + PropertyRegistrationRepository.ASSIGNED_SCOPE + ")")
    long countActiveForAssignedStaff(@org.springframework.data.repository.query.Param("staffId") Integer staffId);
    /* Định nghĩa giao diện mà các thành phần xử lý «PublicProfile» dùng chung. */
    interface PublicProfile { /* Đọc hoặc tra cứu «getPropertyId» trong phạm vi nhà trọ. Trả về «Integer». */ Integer getPropertyId(); /* Đọc hoặc tra cứu «getDetails» trong phạm vi «PublicProfile». Trả về «String». */ String getDetails(); }
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findPublicProfiles».
     * Trả về «List<PublicProfile>».
     * Điểm gọi trong mã gồm «AccommodationService.list», «AccommodationService.amenityFilter».
     */
    @org.springframework.data.jpa.repository.Query("select p.propertyId as propertyId, r.registrationDetails as details from Property p join p.registration r join p.owner u where p.status='ACTIVE' and p.reverificationRequired=false and r.status=org.hlrcs.entity.enums.RegistrationStatus.APPROVED and u.status=org.hlrcs.entity.enums.UserStatus.ACTIVE")
    List<PublicProfile> findPublicProfiles();
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByStatusOrderByPropertyIdDesc».
     * Đầu vào gồm «status» · trạng thái (String).
     * Trả về «List<Property>».
     * Điểm gọi trong mã gồm «PublicPropertyService.list», «PublicPropertyService.photo».
     */
    @org.springframework.data.jpa.repository.EntityGraph(attributePaths={"registration"})
    List<Property> findByStatusOrderByPropertyIdDesc(String status);
    /*
     * Xử lý «existsByRegistration_RegistrationId» trong phạm vi đăng ký.
     * Đầu vào gồm «registrationId» (Integer).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «StaffService.publishApprovedProperty», «PropertyAssignmentSecurityTests.applicantCannotMassAssignResponsibilityReviewerOrApproval», «PropertyAssignmentSecurityTests.provisioningRejectsConflictsAndStaleOverridesIsIdempotentAndDoesNotPublish».
     */
    boolean existsByRegistration_RegistrationId(Integer registrationId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByOwner_UserIdOrderByPropertyIdAsc».
     * Đầu vào gồm «ownerId» · chủ sở hữu (Integer).
     * Trả về «List<Property>».
     * Điểm gọi trong mã gồm «BankAccountService.listMyAccounts», «BankAccountService.resolveOwnedProperties», «BankAccountService.resolveAssignedPropertiesForAccount».
     */
    List<Property> findByOwner_UserIdOrderByPropertyIdAsc(Integer ownerId);
    /*
     * Xử lý «countByOwner_UserId» trong phạm vi tài khoản.
     * Đầu vào gồm «ownerId» · chủ sở hữu (Integer).
     * Trả về «long».
     */
    long countByOwner_UserId(Integer ownerId);
}
