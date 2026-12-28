package org.hlrcs.repository;
import org.hlrcs.entity.Room;
import org.springframework.data.jpa.repository.*;
import java.util.List;

public interface RoomRepository extends JpaRepository<Room,Integer> {
    interface InventoryCounts {long getTotal();long getVacant();long getOccupied();long getDeposited();}
    @Query("select count(r) as total,coalesce(sum(case when r.status='VACANT' then 1 else 0 end),0) as vacant,coalesce(sum(case when r.status='OCCUPIED' then 1 else 0 end),0) as occupied,coalesce(sum(case when r.status='DEPOSITED' then 1 else 0 end),0) as deposited from Room r where r.property.owner.userId=:owner")
    InventoryCounts inventoryCounts(Integer owner);
    @Query("select count(r) as total,coalesce(sum(case when r.status='VACANT' then 1 else 0 end),0) as vacant,coalesce(sum(case when r.status='OCCUPIED' then 1 else 0 end),0) as occupied,coalesce(sum(case when r.status='DEPOSITED' then 1 else 0 end),0) as deposited from Room r where r.property.propertyId=:property")
    InventoryCounts inventoryByProperty(Integer property);
    interface ViewingRow {
        Integer getRoomId(); String getNumber(); String getType(); String getFloor(); String getStatus();
        java.math.BigDecimal getPrice(); java.math.BigDecimal getDeposit(); Boolean getHeld(); java.time.LocalDate getContractEnd();
    }
    @Query("""
        select r.roomId as roomId, r.roomNumber as number, t.roomType as type, r.floor as floor,
               r.status as status, coalesce(r.customPrice,t.price) as price, t.deposit as deposit,
               (d.id is not null) as held, c.endDate as contractEnd
        from Room r join r.roomType t join r.property p join p.owner u join p.registration registration
        left join DepositLog d on d.activeRoomId=r.roomId
        left join RoomTenancy tenancy on tenancy.activeRoomId=r.roomId and tenancy.ownerId=u.userId
        left join RentalContract c on c.id=tenancy.contractId and c.roomId=r.roomId and c.ownerId=u.userId and c.status='ACTIVE'
        left join ContractRenewal renewal on renewal.contractId=c.id and renewal.tenancyId=tenancy.id
            and renewal.ownerId=u.userId and renewal.roomId=r.roomId and renewal.contractEnd=c.endDate
        where p.propertyId=:house and t.property=p and r.publicVisible=true
          and p.status='ACTIVE' and p.reverificationRequired=false
          and registration.status=org.hlrcs.entity.enums.RegistrationStatus.APPROVED
          and u.status=org.hlrcs.entity.enums.UserStatus.ACTIVE
          and (r.status='VACANT' or (r.status='OCCUPIED' and c.endDate>=:today and renewal.reminderOn<=:today
            and tenancy.closedDate is null
            and renewal.status in ('DECLINED','NO_RESPONSE')
            and (tenancy.billingEmail is null or trim(tenancy.billingEmail)='' or lower(trim(tenancy.billingEmail))=renewal.tenantEmail)))
          and not exists(select scheduled.id from RentalContract scheduled where scheduled.roomId=r.roomId and scheduled.ownerId=u.userId and scheduled.status='SCHEDULED')
        order by r.roomNumber, r.roomId
        """)
    List<ViewingRow> publicViewingRows(@org.springframework.data.repository.query.Param("house") Integer house,
            @org.springframework.data.repository.query.Param("today") java.time.LocalDate today);
    @EntityGraph(attributePaths={"property","roomType"})
    @Query("select r from Room r where r.property.owner.userId=:owner and (:property is null or r.property.propertyId=:property) order by r.roomNumber, r.roomId")
    List<Room> findManagedRooms(@org.springframework.data.repository.query.Param("owner") Integer owner,
            @org.springframework.data.repository.query.Param("property") Integer property);
    @Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from Room r where r.roomId=:id")
    java.util.Optional<Room> lockDepositRoom(Integer id);
    @EntityGraph(attributePaths={"property","roomType","property.owner","property.registration"})
    List<Room> findByProperty_PropertyIdAndPublicVisibleTrueOrderByRoomNumberAsc(Integer id);
    @Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from Room r where r.roomId in :ids and r.property.owner.userId = :ownerId and r.property.propertyId = :propertyId order by r.roomId")
    List<Room> findForStatusUpdate(@org.springframework.data.repository.query.Param("ids") java.util.Set<Integer> ids,
            @org.springframework.data.repository.query.Param("ownerId") Integer ownerId,
            @org.springframework.data.repository.query.Param("propertyId") Integer propertyId);
    @Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    java.util.Optional<Room> findFirstByRoomTypeAndPropertyAndStatusAndPublicVisibleTrueOrderByRoomIdAsc(
            org.hlrcs.entity.RoomType roomType, org.hlrcs.entity.Property property, String status);

    interface VacancyCount { Integer getRoomTypeId(); Long getAvailableRooms(); }
    @Query("select r.roomType.roomTypeId as roomTypeId, count(r) as availableRooms from Room r " +
            "where r.roomType.roomTypeId in :ids and r.property = r.roomType.property and r.publicVisible = true and r.status = 'VACANT' group by r.roomType.roomTypeId")
    List<VacancyCount> countPublicVacancies(@org.springframework.data.repository.query.Param("ids") List<Integer> ids);
    @EntityGraph(attributePaths={"property","property.owner"})
    java.util.Optional<Room> findByRoomIdAndProperty_Owner_UserId(Integer roomId, Integer ownerId);
    @EntityGraph(attributePaths={"property","roomType"})
    List<Room> findByProperty_Owner_UserIdOrderByRoomNumberAsc(Integer ownerId);
    @EntityGraph(attributePaths = {"property", "roomType"})
    List<Room> findByProperty_PropertyIdAndProperty_Owner_UserIdOrderByRoomNumberAsc(Integer propertyId, Integer ownerId);
    List<Room> findByProperty_PropertyId(Integer propertyId);
    @EntityGraph(attributePaths={"roomType"})
    List<Room> findByRoomType_RoomTypeIdOrderByRoomNumberAsc(Integer typeId);
    boolean existsByRoomType_RoomTypeId(Integer typeId);
    @Query("select r.roomNumber from Room r where r.property.propertyId = :propertyId and r.roomId <> :excludedId")
    List<String> findRoomNumbers(Integer propertyId, Integer excludedId);
    boolean existsByProperty_PropertyIdAndPublicVisibleTrue(Integer propertyId);
    boolean existsByRoomType_RoomTypeIdAndPublicVisibleTrue(Integer roomTypeId);
    long countByProperty_PropertyId(Integer propertyId);
    long countByProperty_PropertyIdAndStatus(Integer propertyId,String status);
    long countByProperty_Owner_UserId(Integer ownerId);
    long countByProperty_Owner_UserIdAndStatus(Integer ownerId,String status);
}
