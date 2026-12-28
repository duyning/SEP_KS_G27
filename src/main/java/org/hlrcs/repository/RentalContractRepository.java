/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho thuê phòng · hợp đồng trong tầng repository.
 * Phụ thuộc nội bộ gồm «RentalContract.java».
 * Được tham chiếu từ «DocumentProcessingOrchestrator.java», «DocumentBusinessValidator.java», «BillingNotificationService.java», «HostRoomsService.java», «IncidentReportService.java», «PropertyGroupLifecycleService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RentalContractRepository», «RoomSummary», «getId», «getRoomId», «getStatus», «getStartDate», «getSourceType».
 * RentalContractRepository.java · F01678 · docs/modules/M03.md.
 */
package org.hlrcs.repository;
import jakarta.persistence.LockModeType;
import org.hlrcs.entity.RentalContract;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.Collection;

/* Cổng truy cập dữ liệu thuê phòng · hợp đồng qua Spring Data. */
public interface RentalContractRepository extends JpaRepository<RentalContract,Long> {
    interface RosterImportRef {Long getId();String getRosterImportKey();}
    @Query("select c.id as id,c.rosterImportKey as rosterImportKey from RentalContract c where c.ownerId=:owner and c.rosterImportKey in :keys")
    List<RosterImportRef> rosterImports(Integer owner,Collection<String> keys);
    @Query("select distinct c.roomId from RentalContract c where c.ownerId=:owner and c.roomId in :rooms and c.status in ('ACTIVE','SCHEDULED')")
    List<Integer> openRosterRooms(Integer owner,Collection<Integer> rooms);
    @Query("select c.id from RentalContract c where c.id>:after and c.status='ACTIVE' and c.endDate>=:today order by c.id")
    List<Long> renewalCandidates(long after,LocalDate today,Pageable page);
    interface RoomSummary {
        /*
         * Đọc hoặc tra cứu «getId» trong phạm vi phòng.
         * Trả về «Long».
         */
        Long getId(); /* Đọc hoặc tra cứu «getRoomId» trong phạm vi phòng. Trả về «Integer». Điểm gọi trong mã gồm «HostRoomsService.updateStatuses», «HostRoomsService.publish», «RentalContractService.activateScheduledContract». */ Integer getRoomId(); /* Đọc hoặc tra cứu «getStatus» trong phạm vi phòng. Trả về «String». Điểm gọi trong mã gồm «HostRoomsService.startTenancy», «HostRoomsService.save», «HostRoomsService.applyLease». */ String getStatus(); /* Đọc hoặc tra cứu «getStartDate» trong phạm vi phòng. Trả về «LocalDate». */ LocalDate getStartDate();
        /*
         * Đọc hoặc tra cứu «getSourceType» trong phạm vi loại.
         * Trả về «org.hlrcs.entity.enums.ContractSource».
         */
        org.hlrcs.entity.enums.ContractSource getSourceType();
    }
    /*
     * Xử lý «summariesForRooms» trong phạm vi phòng.
     * Đầu vào gồm «owner» (Integer @org.springframework.data.repository.query.Param(…)), «rooms» (Collection<Integer> @org.springframework.data.repository.query.Param(…)).
     * Trả về «List<RoomSummary>».
     * Truy vấn khai báo riêng ràng buộc «owner», «rooms».
     * Điểm gọi trong mã gồm «RoomMapping.summary», «RoomMapping.summaries».
     */
    @Query("select c.id as id, c.roomId as roomId, c.status as status, c.startDate as startDate, c.sourceType as sourceType from RentalContract c where c.ownerId=:owner and c.roomId in :rooms and c.status in ('ACTIVE','SCHEDULED')")
    List<RoomSummary> summariesForRooms(@org.springframework.data.repository.query.Param("owner") Integer owner,
            @org.springframework.data.repository.query.Param("rooms") Collection<Integer> rooms);
    /* Định nghĩa giao diện mà các thành phần xử lý «ScheduledActivation» dùng chung. */
    interface ScheduledActivation {
        /*
         * Đọc hoặc tra cứu «getContractId» trong phạm vi hợp đồng.
         * Trả về «Long».
         */
        Long getContractId();
        /*
         * Đọc hoặc tra cứu «getRoomId» trong phạm vi phòng.
         * Trả về «Integer».
         */
        Integer getRoomId();
        /*
         * Đọc hoặc tra cứu «getOwnerId» trong phạm vi «ScheduledActivation».
         * Trả về «Integer».
         */
        Integer getOwnerId();
        /*
         * Đọc hoặc tra cứu «getPropertyId» trong phạm vi nhà trọ.
         * Trả về «Integer».
         */
        Integer getPropertyId();
    }

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findDueActivations».
     * Đầu vào gồm «today» (LocalDate), «limit» (Pageable).
     * Trả về «List<ScheduledActivation>».
     * Truy vấn khai báo riêng ràng buộc «today» với thứ tự do truy vấn xác định.
     * Điểm gọi trong mã gồm «RentalContractService.activateScheduledContracts».
     */
    @Query("""
            select c.id as contractId, r.roomId as roomId, c.ownerId as ownerId, p.propertyId as propertyId
            from RentalContract c
            join Room r on r.roomId = c.roomId
            join r.property p
            left join p.registration registration
            join RoomTenancy t on t.activeRoomId = r.roomId and t.ownerId = c.ownerId and t.contractId = c.id
            where c.status = 'SCHEDULED' and c.startDate <= :today and c.endDate >= :today
              and r.status in ('VACANT','DEPOSITED') and p.owner.userId = c.ownerId and p.status = 'ACTIVE'
              and (registration is null or registration.status = org.hlrcs.entity.enums.RegistrationStatus.APPROVED)
              and t.closedDate is null
            order by c.startDate, c.id
            """)
    List<ScheduledActivation> findDueActivations(LocalDate today, Pageable limit);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByRoomIdOrderByCreatedAtDesc».
     * Đầu vào gồm «roomId» · phòng cần xử lý (Integer).
     * Trả về «List<RentalContract>».
     * Điểm gọi trong mã gồm «DocumentBusinessValidator.validateContractFields».
     */
    List<RentalContract> findByRoomIdOrderByCreatedAtDesc(Integer roomId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc».
     * Đầu vào gồm «roomId» · phòng cần xử lý (Integer), «ownerId» · chủ sở hữu (Integer).
     * Trả về «List<RentalContract>».
     * Điểm gọi trong mã gồm «RentalContractService.list», «RoomTenancyService.profile», «RoomTenancyService.checkSheetHistory».
     */
    List<RentalContract> findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc(Integer roomId,Integer ownerId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByRoomIdAndOwnerIdAndStatus».
     * Đầu vào gồm «roomId» · phòng cần xử lý (Integer), «ownerId» · chủ sở hữu (Integer), «status» · trạng thái (String).
     * Trả về «List<RentalContract>».
     * Điểm gọi trong mã gồm «RentalContractService.exportToSheet», «RoomSheetSyncTests.exportsMappedContractFieldsOnWebOccupancyAndDoesNotImportItsOwnWrites».
     */
    List<RentalContract> findByRoomIdAndOwnerIdAndStatus(Integer roomId,Integer ownerId,String status);
    /*
     * Xử lý «existsByRoomIdAndOwnerIdAndStatus» trong phạm vi phòng.
     * Đầu vào gồm «roomId» · phòng cần xử lý (Integer), «ownerId» · chủ sở hữu (Integer), «status» · trạng thái (String).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «RoomDepositService.eligible».
     */
    boolean existsByRoomIdAndOwnerIdAndStatus(Integer roomId, Integer ownerId, String status);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByRoomIdAndOwnerIdAndStatusIn».
     * Đầu vào gồm «roomId» · phòng cần xử lý (Integer), «ownerId» · chủ sở hữu (Integer), «statuses» (Collection<String>).
     * Trả về «List<RentalContract>».
     * Điểm gọi trong mã gồm «RentalContractService.createExternal», «RentalContractService.validateDates», «RentalContractService.record».
     */
    List<RentalContract> findByRoomIdAndOwnerIdAndStatusIn(Integer roomId,Integer ownerId,Collection<String> statuses);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByOwnerIdAndRoomIdIn».
     * Đầu vào gồm «ownerId» · chủ sở hữu (Integer), «roomIds» (Collection<Integer>).
     * Trả về «List<RentalContract>».
     * Điểm gọi trong mã gồm «RoomUtilityService.scope», «UtilityModuleService.loadScope».
     */
    List<RentalContract> findByOwnerIdAndRoomIdIn(Integer ownerId, Collection<Integer> roomIds);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByOwnerIdAndRoomIdInAndStatusIn».
     * Đầu vào gồm «ownerId» · chủ sở hữu (Integer), «roomIds» (Collection<Integer>), «statuses» (Collection<String>).
     * Trả về «List<RentalContract>».
     * Điểm gọi trong mã gồm «IncidentReportService.getEligibleRoomsForTenant», «PropertyGroupLifecycleService.revokeMembershipIfNoRemainingActiveContract».
     */
    List<RentalContract> findByOwnerIdAndRoomIdInAndStatusIn(Integer ownerId, Collection<Integer> roomIds, Collection<String> statuses);
    /*
     * Xử lý «existsBySheetLeaseKey» trong phạm vi bảng tính.
     * Đầu vào gồm «sheetLeaseKey» (String).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «RentalContractService.alreadyImported».
     */
    boolean existsBySheetLeaseKey(String sheetLeaseKey);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findBySheetLeaseKeyAndOwnerIdAndStatus».
     * Đầu vào gồm «sheetLeaseKey» (String), «ownerId» · chủ sở hữu (Integer), «status» · trạng thái (String).
     * Trả về «Optional<RentalContract>».
     * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
     * Điểm gọi trong mã gồm «RentalContractService.fillMissingSheetIdentity».
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<RentalContract> findBySheetLeaseKeyAndOwnerIdAndStatus(String sheetLeaseKey, Integer ownerId, String status);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByIdAndOwnerId».
     * Đầu vào gồm «id» · định danh (Long), «ownerId» · chủ sở hữu (Integer).
     * Trả về «Optional<RentalContract>».
     * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
     * Điểm gọi trong mã gồm «PropertyGroupLifecycleService.getContractGroupStatus», «PropertyGroupLifecycleService.resendContractInvitation», «RentalContractService.activateScheduledContract».
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<RentalContract> findByIdAndOwnerId(Long id, Integer ownerId);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findDetailsJsonByIdAndOwnerId».
     * Đầu vào gồm «id» · định danh (Long), «ownerId» · chủ sở hữu (Integer).
     * Trả về «Optional<String>».
     * Truy vấn khai báo riêng ràng buộc «id», «ownerId».
     * Điểm gọi trong mã gồm «BillingNotificationService.contractTenantEmail».
     */
    @Query("select c.detailsJson from RentalContract c where c.id = :id and c.ownerId = :ownerId")
    Optional<String> findDetailsJsonByIdAndOwnerId(Long id, Integer ownerId);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findBySigningTokenHash».
     * Đầu vào gồm «signingTokenHash» (String).
     * Trả về «Optional<RentalContract>».
     * Điểm gọi trong mã gồm «RentalContractService.openAsTenant».
     */
    Optional<RentalContract> findBySigningTokenHash(String signingTokenHash);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findForUpdateBySigningTokenHash».
     * Đầu vào gồm «signingTokenHash» (String).
     * Trả về «Optional<RentalContract>».
     * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
     * Điểm gọi trong mã gồm «RentalContractService.sendTenantSigningOtp», «RentalContractService.signAsTenant».
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<RentalContract> findForUpdateBySigningTokenHash(String signingTokenHash);

    /*
     * Xử lý «lockActiveForRoom» trong phạm vi phòng.
     * Đầu vào gồm «roomId» · phòng cần xử lý (Integer), «ownerId» · chủ sở hữu (Integer).
     * Trả về «List<RentalContract>».
     * Truy vấn khai báo riêng ràng buộc «roomId», «ownerId».
     * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
     * Điểm gọi trong mã gồm «RentalContractService.close», «RoomTenancyService.lockLegacyContract».
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from RentalContract c where c.roomId = :roomId and c.ownerId = :ownerId and c.status in ('ACTIVE','SCHEDULED')")
    List<RentalContract> lockActiveForRoom(Integer roomId, Integer ownerId);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByStatusOrderByIdDesc».
     * Đầu vào gồm «status» · trạng thái (String).
     * Trả về «List<RentalContract>».
     * Điểm gọi trong mã gồm «PropertyGroupLifecycleService.syncForVerifiedUser», «PropertyGroupLifecycleService.findHostTenantContacts».
     */
    List<RentalContract> findByStatusOrderByIdDesc(String status);
}
