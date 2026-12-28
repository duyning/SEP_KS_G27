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

public interface RentalContractRepository extends JpaRepository<RentalContract,Long> {
    interface RosterImportRef {Long getId();String getRosterImportKey();}
    @Query("select c.id as id,c.rosterImportKey as rosterImportKey from RentalContract c where c.ownerId=:owner and c.rosterImportKey in :keys")
    List<RosterImportRef> rosterImports(Integer owner,Collection<String> keys);
    @Query("select distinct c.roomId from RentalContract c where c.ownerId=:owner and c.roomId in :rooms and c.status in ('ACTIVE','SCHEDULED')")
    List<Integer> openRosterRooms(Integer owner,Collection<Integer> rooms);
    @Query("select c.id from RentalContract c where c.id>:after and c.status='ACTIVE' and c.endDate>=:today order by c.id")
    List<Long> renewalCandidates(long after,LocalDate today,Pageable page);
    interface RoomSummary {
        Long getId(); Integer getRoomId(); String getStatus(); LocalDate getStartDate();
        org.hlrcs.entity.enums.ContractSource getSourceType();
    }
    @Query("select c.id as id, c.roomId as roomId, c.status as status, c.startDate as startDate, c.sourceType as sourceType from RentalContract c where c.ownerId=:owner and c.roomId in :rooms and c.status in ('ACTIVE','SCHEDULED')")
    List<RoomSummary> summariesForRooms(@org.springframework.data.repository.query.Param("owner") Integer owner,
            @org.springframework.data.repository.query.Param("rooms") Collection<Integer> rooms);
    interface ScheduledActivation {
        Long getContractId();
        Integer getRoomId();
        Integer getOwnerId();
        Integer getPropertyId();
    }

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

    List<RentalContract> findByRoomIdOrderByCreatedAtDesc(Integer roomId);
    List<RentalContract> findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc(Integer roomId,Integer ownerId);
    List<RentalContract> findByRoomIdAndOwnerIdAndStatus(Integer roomId,Integer ownerId,String status);
    boolean existsByRoomIdAndOwnerIdAndStatus(Integer roomId, Integer ownerId, String status);
    List<RentalContract> findByRoomIdAndOwnerIdAndStatusIn(Integer roomId,Integer ownerId,Collection<String> statuses);
    List<RentalContract> findByOwnerIdAndRoomIdIn(Integer ownerId, Collection<Integer> roomIds);
    List<RentalContract> findByOwnerIdAndRoomIdInAndStatusIn(Integer ownerId, Collection<Integer> roomIds, Collection<String> statuses);
    boolean existsBySheetLeaseKey(String sheetLeaseKey);
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<RentalContract> findBySheetLeaseKeyAndOwnerIdAndStatus(String sheetLeaseKey, Integer ownerId, String status);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<RentalContract> findByIdAndOwnerId(Long id, Integer ownerId);

    @Query("select c.detailsJson from RentalContract c where c.id = :id and c.ownerId = :ownerId")
    Optional<String> findDetailsJsonByIdAndOwnerId(Long id, Integer ownerId);

    Optional<RentalContract> findBySigningTokenHash(String signingTokenHash);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<RentalContract> findForUpdateBySigningTokenHash(String signingTokenHash);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from RentalContract c where c.roomId = :roomId and c.ownerId = :ownerId and c.status in ('ACTIVE','SCHEDULED')")
    List<RentalContract> lockActiveForRoom(Integer roomId, Integer ownerId);

    List<RentalContract> findByStatusOrderByIdDesc(String status);
}
