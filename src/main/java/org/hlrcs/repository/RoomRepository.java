/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho phòng trong tầng repository.
 * Phụ thuộc nội bộ gồm «Room.java».
 * Được tham chiếu từ «BillingTestDataService.java», «AccommodationService.java», «BillingNotificationService.java», «HostDashboardService.java», «HostPropertyService.java», «HostRoomTypeService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomRepository», «InventoryCounts», «getTotal», «getVacant», «getOccupied», «getDeposited», «inventoryCounts».
 * RoomRepository.java · F01685 · docs/modules/M05.md.
 */
package org.hlrcs.repository;
import org.hlrcs.entity.Room;
import org.springframework.data.jpa.repository.*;
import java.util.List;

/* Cổng truy cập dữ liệu phòng qua Spring Data. */
public interface RoomRepository extends JpaRepository<Room,Integer> {
    /* Định nghĩa giao diện mà các thành phần xử lý «InventoryCounts» dùng chung. */
    interface InventoryCounts {/* Đọc hoặc tra cứu «getTotal» trong phạm vi «InventoryCounts». Trả về «long». */ long getTotal();/* Đọc hoặc tra cứu «getVacant» trong phạm vi «InventoryCounts». Trả về «long». */ long getVacant();/* Đọc hoặc tra cứu «getOccupied» trong phạm vi «InventoryCounts». Trả về «long». */ long getOccupied();/* Đọc hoặc tra cứu «getDeposited» trong phạm vi «InventoryCounts». Trả về «long». */ long getDeposited();}
    /*
     * Xử lý «inventoryCounts» trong phạm vi phòng.
     * Đầu vào gồm «owner» (Integer).
     * Trả về «InventoryCounts».
     * Truy vấn khai báo riêng ràng buộc «owner».
     * Điểm gọi trong mã gồm «HostDashboardService.getDashboard».
     */
    @Query("select count(r) as total,coalesce(sum(case when r.status='VACANT' then 1 else 0 end),0) as vacant,coalesce(sum(case when r.status='OCCUPIED' then 1 else 0 end),0) as occupied,coalesce(sum(case when r.status='DEPOSITED' then 1 else 0 end),0) as deposited from Room r where r.property.owner.userId=:owner")
    InventoryCounts inventoryCounts(Integer owner);
    /*
     * Xử lý «inventoryByProperty» trong phạm vi nhà trọ.
     * Đầu vào gồm «property» (Integer).
     * Trả về «InventoryCounts».
     * Truy vấn khai báo riêng ràng buộc «property».
     * Điểm gọi trong mã gồm «HostPropertyService.detail».
     */
    @Query("select count(r) as total,coalesce(sum(case when r.status='VACANT' then 1 else 0 end),0) as vacant,coalesce(sum(case when r.status='OCCUPIED' then 1 else 0 end),0) as occupied,coalesce(sum(case when r.status='DEPOSITED' then 1 else 0 end),0) as deposited from Room r where r.property.propertyId=:property")
    InventoryCounts inventoryByProperty(Integer property);
    /* Định nghĩa giao diện mà các thành phần xử lý lịch xem phòng dùng chung. */
    interface ViewingRow {
        /*
         * Đọc hoặc tra cứu «getRoomId» trong phạm vi phòng.
         * Trả về «Integer».
         */
        Integer getRoomId(); /* Đọc hoặc tra cứu «getNumber» trong phạm vi lịch xem phòng. Trả về «String». */ String getNumber(); /* Đọc hoặc tra cứu «getType» trong phạm vi loại. Trả về «String». */ String getType(); /* Đọc hoặc tra cứu «getFloor» trong phạm vi lịch xem phòng. Trả về «String». */ String getFloor(); /* Đọc hoặc tra cứu «getStatus» trong phạm vi lịch xem phòng. Trả về «String». */ String getStatus();
        /*
         * Đọc hoặc tra cứu «getPrice» trong phạm vi lịch xem phòng.
         * Trả về «java.math.BigDecimal».
         */
        java.math.BigDecimal getPrice(); /* Đọc hoặc tra cứu «getDeposit» trong phạm vi đặt cọc. Trả về «java.math.BigDecimal». */ java.math.BigDecimal getDeposit(); /* Đọc hoặc tra cứu «getHeld» trong phạm vi lịch xem phòng. Trả về «Boolean». */ Boolean getHeld(); /* Đọc hoặc tra cứu «getContractEnd» trong phạm vi hợp đồng. Trả về «java.time.LocalDate». */ java.time.LocalDate getContractEnd();
    }
    /*
     * Xử lý «publicViewingRows» trong phạm vi lịch xem phòng.
     * Đầu vào gồm «house» (Integer @org.springframework.data.repository.query.Param(…)), «today» (java.time.LocalDate @org.springframework.data.repository.query.Param(…)), «until» (java.time.LocalDate @org.springframework.data.repository.query.Param(…)).
     * Trả về «List<ViewingRow>».
     * Truy vấn khai báo riêng ràng buộc «house», «today», «until» với thứ tự do truy vấn xác định.
     * Điểm gọi trong mã gồm «RoomDepositService.list».
     */
    @Query("""
        select r.roomId as roomId, r.roomNumber as number, t.roomType as type, r.floor as floor,
               r.status as status, coalesce(r.customPrice,t.price) as price, t.deposit as deposit,
               (d.id is not null) as held, c.endDate as contractEnd
        from Room r join r.roomType t join r.property p join p.owner u join p.registration registration
        left join DepositLog d on d.activeRoomId=r.roomId
        left join RoomTenancy tenancy on tenancy.activeRoomId=r.roomId and tenancy.ownerId=u.userId
        left join RentalContract c on c.id=tenancy.contractId and c.roomId=r.roomId and c.ownerId=u.userId and c.status='ACTIVE'
        where p.propertyId=:house and t.property=p and r.publicVisible=true
          and p.status='ACTIVE' and p.reverificationRequired=false
          and registration.status=org.hlrcs.entity.enums.RegistrationStatus.APPROVED
          and u.status=org.hlrcs.entity.enums.UserStatus.ACTIVE
          and (r.status='VACANT' or (r.status='OCCUPIED' and c.endDate between :today and :until))
          and not exists(select scheduled.id from RentalContract scheduled where scheduled.roomId=r.roomId and scheduled.ownerId=u.userId and scheduled.status='SCHEDULED')
        order by r.roomNumber, r.roomId
        """)
    List<ViewingRow> publicViewingRows(@org.springframework.data.repository.query.Param("house") Integer house,
            @org.springframework.data.repository.query.Param("today") java.time.LocalDate today,
            @org.springframework.data.repository.query.Param("until") java.time.LocalDate until);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findManagedRooms».
     * Đầu vào gồm «owner» (Integer @org.springframework.data.repository.query.Param(…)), «property» (Integer @org.springframework.data.repository.query.Param(…)).
     * Trả về «List<Room>».
     * Truy vấn khai báo riêng ràng buộc «owner», «property» với thứ tự do truy vấn xác định.
     * Điểm gọi trong mã gồm «HostRoomTypeService.getRoomTypes».
     */
    @EntityGraph(attributePaths={"property","roomType"})
    @Query("select r from Room r where r.property.owner.userId=:owner and (:property is null or r.property.propertyId=:property) order by r.roomNumber, r.roomId")
    List<Room> findManagedRooms(@org.springframework.data.repository.query.Param("owner") Integer owner,
            @org.springframework.data.repository.query.Param("property") Integer property);
    /*
     * Xử lý «lockDepositRoom» trong phạm vi đặt cọc · phòng.
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «java.util.Optional<Room>».
     * Truy vấn khai báo riêng ràng buộc «id».
     * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
     * Điểm gọi trong mã gồm «RoomDepositService.create», «RoomDepositService.updateContact», «RoomDepositService.cash».
     */
    @Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from Room r where r.roomId=:id")
    java.util.Optional<Room> lockDepositRoom(Integer id);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByProperty_PropertyIdAndPublicVisibleTrueOrderByRoomNumberAsc».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «List<Room>».
     */
    @EntityGraph(attributePaths={"property","roomType","property.owner","property.registration"})
    List<Room> findByProperty_PropertyIdAndPublicVisibleTrueOrderByRoomNumberAsc(Integer id);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findForStatusUpdate».
     * Đầu vào gồm «ids» (java.util.Set<Integer> @org.springframework.data.repository.query.Param(…)), «ownerId» · chủ sở hữu (Integer @org.springframework.data.repository.query.Param(…)), «propertyId» · nhà trọ (Integer @org.springframework.data.repository.query.Param(…)).
     * Trả về «List<Room>».
     * Truy vấn khai báo riêng ràng buộc «ids», «ownerId», «propertyId» với thứ tự do truy vấn xác định.
     * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
     * Điểm gọi trong mã gồm «RentalContractService.createExternal», «RentalContractService.activateScheduledContract».
     */
    @Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from Room r where r.roomId in :ids and r.property.owner.userId = :ownerId and r.property.propertyId = :propertyId order by r.roomId")
    List<Room> findForStatusUpdate(@org.springframework.data.repository.query.Param("ids") java.util.Set<Integer> ids,
            @org.springframework.data.repository.query.Param("ownerId") Integer ownerId,
            @org.springframework.data.repository.query.Param("propertyId") Integer propertyId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findFirstByRoomTypeAndPropertyAndStatusAndPublicVisibleTrueOrderByRoomIdAsc».
     * Đầu vào gồm «roomType» (org.hlrcs.entity.RoomType), «property» (org.hlrcs.entity.Property), «status» · trạng thái (String).
     * Trả về «java.util.Optional<Room>».
     * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
     * Điểm gọi trong mã gồm «ViewingService.requireVacancy», «ViewingService.decide».
     */
    @Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    java.util.Optional<Room> findFirstByRoomTypeAndPropertyAndStatusAndPublicVisibleTrueOrderByRoomIdAsc(
            org.hlrcs.entity.RoomType roomType, org.hlrcs.entity.Property property, String status);

    /* Định nghĩa giao diện mà các thành phần xử lý «VacancyCount» dùng chung. */
    interface VacancyCount { /* Đọc hoặc tra cứu «getRoomTypeId» trong phạm vi phòng · loại. Trả về «Integer». */ Integer getRoomTypeId(); /* Đọc hoặc tra cứu «getAvailableRooms» trong phạm vi phòng. Trả về «Long». */ Long getAvailableRooms(); }
    /*
     * Xử lý «countPublicVacancies» trong phạm vi phòng.
     * Đầu vào gồm «ids» (List<Integer> @org.springframework.data.repository.query.Param(…)).
     * Trả về «List<VacancyCount>».
     * Truy vấn khai báo riêng ràng buộc «ids».
     * Điểm gọi trong mã gồm «AccommodationService.publicVacancies», «HostViewingService.availableRooms».
     */
    @Query("select r.roomType.roomTypeId as roomTypeId, count(r) as availableRooms from Room r " +
            "where r.roomType.roomTypeId in :ids and r.property = r.roomType.property and r.publicVisible = true and r.status = 'VACANT' group by r.roomType.roomTypeId")
    List<VacancyCount> countPublicVacancies(@org.springframework.data.repository.query.Param("ids") List<Integer> ids);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByRoomIdAndProperty_Owner_UserId».
     * Đầu vào gồm «roomId» · phòng cần xử lý (Integer), «ownerId» · chủ sở hữu (Integer).
     * Trả về «java.util.Optional<Room>».
     * Điểm gọi trong mã gồm «RentalContractService.owned».
     */
    @EntityGraph(attributePaths={"property","property.owner"})
    java.util.Optional<Room> findByRoomIdAndProperty_Owner_UserId(Integer roomId, Integer ownerId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByProperty_Owner_UserIdOrderByRoomNumberAsc».
     * Đầu vào gồm «ownerId» · chủ sở hữu (Integer).
     * Trả về «List<Room>».
     * Điểm gọi trong mã gồm «HostDashboardTests.batchTypePersistsFinalPreviewAndRollsBackConflicts», «HostDashboardTests.invalidBatchCannotLeavePartialTypesOrRooms».
     */
    @EntityGraph(attributePaths={"property","roomType"})
    List<Room> findByProperty_Owner_UserIdOrderByRoomNumberAsc(Integer ownerId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByProperty_PropertyIdAndProperty_Owner_UserIdOrderByRoomNumberAsc».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «ownerId» · chủ sở hữu (Integer).
     * Trả về «List<Room>».
     * Điểm gọi trong mã gồm «BillingTestDataService.seedComprehensiveDataInternal», «BillingNotificationService.notifyUtilityReadings», «InvoiceTransferContentService.hasDuplicateRoomName».
     */
    @EntityGraph(attributePaths = {"property", "roomType"})
    List<Room> findByProperty_PropertyIdAndProperty_Owner_UserIdOrderByRoomNumberAsc(Integer propertyId, Integer ownerId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByProperty_PropertyId».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer).
     * Trả về «List<Room>».
     * Điểm gọi trong mã gồm «IncidentReportService.getEligibleRoomsForTenant», «PropertyGroupLifecycleService.revokeMembershipIfNoRemainingActiveContract».
     */
    List<Room> findByProperty_PropertyId(Integer propertyId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByRoomType_RoomTypeIdOrderByRoomNumberAsc».
     * Đầu vào gồm «typeId» (Integer).
     * Trả về «List<Room>».
     * Điểm gọi trong mã gồm «HostRoomTypeService.summary», «HostRoomTypeService.confirmAvailability», «PublicPropertyService.list».
     */
    @EntityGraph(attributePaths={"roomType"})
    List<Room> findByRoomType_RoomTypeIdOrderByRoomNumberAsc(Integer typeId);
    /*
     * Xử lý «existsByRoomType_RoomTypeId» trong phạm vi phòng · loại.
     * Đầu vào gồm «typeId» (Integer).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «HostRoomTypeService.delete».
     */
    boolean existsByRoomType_RoomTypeId(Integer typeId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findRoomNumbers».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «excludedId» (Integer).
     * Trả về «List<String>».
     * Truy vấn khai báo riêng ràng buộc «propertyId», «excludedId».
     * Điểm gọi trong mã gồm «HostRoomTypeService.createWithRooms».
     */
    @Query("select r.roomNumber from Room r where r.property.propertyId = :propertyId and r.roomId <> :excludedId")
    List<String> findRoomNumbers(Integer propertyId, Integer excludedId);
    /*
     * Xử lý «existsByProperty_PropertyIdAndPublicVisibleTrue» trong phạm vi nhà trọ.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «HostPropertyService.detail», «PublicPropertyService.published».
     */
    boolean existsByProperty_PropertyIdAndPublicVisibleTrue(Integer propertyId);
    /*
     * Xử lý «existsByRoomType_RoomTypeIdAndPublicVisibleTrue» trong phạm vi phòng · loại.
     * Đầu vào gồm «roomTypeId» (Integer).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «PublicPropertyService.roomImage», «RoomRealtime.type».
     */
    boolean existsByRoomType_RoomTypeIdAndPublicVisibleTrue(Integer roomTypeId);
    /*
     * Xử lý «countByProperty_PropertyId» trong phạm vi nhà trọ.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer).
     * Trả về «long».
     * Điểm gọi trong mã gồm «PropertyPaymentSettingsService.listForLandlord», «HostDashboardTests.multiFloorLayoutCreatesMixedTypesAtomicallyPrivateAndRejectsForeignTypesAndRetries», «HostDashboardTests.roomPublicationRequiresExplicitSelectionAndProtectsEveryPublicRead».
     */
    long countByProperty_PropertyId(Integer propertyId);
    /*
     * Xử lý «countByProperty_PropertyIdAndStatus» trong phạm vi nhà trọ.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «status» · trạng thái (String).
     * Trả về «long».
     * Điểm gọi trong mã gồm «HostDashboardTests.bulkRoomStatusesPersistLeaseDatesClearVacancyAndInvalidateInventory», «HostDashboardTests.roomsUseExistingOwnedTypeAndInheritedValuesSurviveReload».
     */
    long countByProperty_PropertyIdAndStatus(Integer propertyId,String status);
    /*
     * Xử lý «countByProperty_Owner_UserId» trong phạm vi nhà trọ · tài khoản.
     * Đầu vào gồm «ownerId» · chủ sở hữu (Integer).
     * Trả về «long».
     * Điểm gọi trong mã gồm «HostDashboardTests.freeRoomQuotaRejectsAnOversizedBatchAndSerializesCompetingCreations».
     */
    long countByProperty_Owner_UserId(Integer ownerId);
    /*
     * Xử lý «countByProperty_Owner_UserIdAndStatus» trong phạm vi nhà trọ · tài khoản.
     * Đầu vào gồm «ownerId» · chủ sở hữu (Integer), «status» · trạng thái (String).
     * Trả về «long».
     */
    long countByProperty_Owner_UserIdAndStatus(Integer ownerId,String status);
}
