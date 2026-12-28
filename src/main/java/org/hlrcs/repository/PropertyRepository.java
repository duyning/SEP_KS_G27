package org.hlrcs.repository;

import org.hlrcs.entity.Property;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PropertyRepository extends JpaRepository<Property, Integer> {
    @org.springframework.data.jpa.repository.Query("select p.propertyId from Property p join p.registration r where p.owner.userId=:owner and p.status='ACTIVE' and p.reverificationRequired=false and r.status=org.hlrcs.entity.enums.RegistrationStatus.APPROVED and p.owner.status=org.hlrcs.entity.enums.UserStatus.ACTIVE")
    List<Integer> publicHouseIdsForOwner(Integer owner);
    interface DashboardRow {Integer getPropertyId();String getName();String getAddress();String getStatus();long getTypeCount();java.math.BigDecimal getMinimumPrice();}
    @org.springframework.data.jpa.repository.Query("select p.propertyId as propertyId,p.name as name,p.address as address,p.status as status,count(t) as typeCount,min(t.price) as minimumPrice from Property p left join RoomType t on t.property=p where p.owner.userId=:owner group by p.propertyId,p.name,p.address,p.status order by p.propertyId")
    java.util.List<DashboardRow> dashboardRows(Integer owner);
    @org.springframework.data.jpa.repository.Query("select p.owner.userId from Property p where p.propertyId=:id")
    java.util.Optional<Integer> findOwnerIdForRealtime(@org.springframework.data.repository.query.Param("id") Integer id);
    interface ViewingHeader { String getName(); Integer getOwnerId(); }
    @org.springframework.data.jpa.repository.Query("select p.name as name, u.userId as ownerId from Property p join p.owner u join p.registration r where p.propertyId=:id and p.status='ACTIVE' and p.reverificationRequired=false and r.status=org.hlrcs.entity.enums.RegistrationStatus.APPROVED and u.status=org.hlrcs.entity.enums.UserStatus.ACTIVE")
    java.util.Optional<ViewingHeader> publicViewingHeader(@org.springframework.data.repository.query.Param("id") Integer id);
    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @org.springframework.data.jpa.repository.Query("select p from Property p where p.propertyId=:id")
    java.util.Optional<Property> findForVerificationReview(@org.springframework.data.repository.query.Param("id") Integer id);

    java.util.Optional<Property> findByRegistration_RegistrationId(Integer registrationId);
    @org.springframework.data.jpa.repository.Query("select count(distinct p.propertyId) from Property p where p.status='ACTIVE' and exists (select r.registrationId from PropertyRegistration r where (r.targetPropertyId=p.propertyId or r=p.registration) and " + PropertyRegistrationRepository.ASSIGNED_SCOPE + ")")
    long countActiveForAssignedStaff(@org.springframework.data.repository.query.Param("staffId") Integer staffId);
    interface PublicProfile { Integer getPropertyId(); String getDetails(); }
    // Lấy thông tin hồ sơ công khai theo nhà trọ để tính khoảng cách một lần cho các loại phòng cùng địa chỉ.
    @org.springframework.data.jpa.repository.Query("select p.propertyId as propertyId, r.registrationDetails as details from Property p join p.registration r join p.owner u where p.status='ACTIVE' and p.reverificationRequired=false and r.status=org.hlrcs.entity.enums.RegistrationStatus.APPROVED and u.status=org.hlrcs.entity.enums.UserStatus.ACTIVE")
    List<PublicProfile> findPublicProfiles();
    @org.springframework.data.jpa.repository.EntityGraph(attributePaths={"registration"})
    List<Property> findByStatusOrderByPropertyIdDesc(String status);
    boolean existsByRegistration_RegistrationId(Integer registrationId);
    List<Property> findByOwner_UserIdOrderByPropertyIdAsc(Integer ownerId);
    long countByOwner_UserId(Integer ownerId);
}
