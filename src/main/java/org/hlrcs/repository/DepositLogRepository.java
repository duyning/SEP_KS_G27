package org.hlrcs.repository;
import org.hlrcs.entity.DepositLog;
import org.springframework.data.jpa.repository.*;
import java.util.*;
public interface DepositLogRepository extends JpaRepository<DepositLog,Long> {
 interface RoomReservation {Integer getRoomId();String getStatus();java.time.Instant getExpiresAt();}
 @Query("select d.roomId as roomId,d.status as status,d.expiresAt as expiresAt from DepositLog d left join RoomTenancy t on t.activeRoomId=d.roomId where d.ownerId=:owner and d.activeRoomId in :ids and (d.status<>'PAID' or t.id is null or t.id=d.initialTenancyId)")
 List<RoomReservation> roomReservations(@org.springframework.data.repository.query.Param("owner") Integer owner,@org.springframework.data.repository.query.Param("ids") Collection<Integer> ids);
 @Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
 @Query("select d from DepositLog d where d.id = :id")
 Optional<DepositLog> lockForEmail(@org.springframework.data.repository.query.Param("id") Long id);
 List<DepositLog> findTop20ByCashRejectionEmailStatusAndNextEmailAttemptAtLessThanEqualOrderByIdAsc(String status,java.time.Instant time);
 boolean existsByActiveRoomId(Integer id);
 boolean existsByActiveRoomIdAndStatus(Integer id,String status);
 @Query("select d.roomId from DepositLog d left join RoomTenancy t on t.activeRoomId=d.roomId where d.ownerId=:owner and d.activeRoomId in :ids and d.status='PAID' and (t.id is null or t.id=d.initialTenancyId)")
 List<Integer> paidReservationRooms(@org.springframework.data.repository.query.Param("owner") Integer owner,@org.springframework.data.repository.query.Param("ids") Collection<Integer> ids);
 boolean existsByOwnerIdAndPaymentMethodInAndCreatedAtAfter(Integer ownerId,Collection<String> methods,java.time.Instant after);
 Optional<DepositLog> findByActiveRoomId(Integer id);
 List<DepositLog> findTop100ByStatusInAndExpiresAtBefore(Collection<String> states,java.time.Instant time);
 long countByTenantPhoneAndCreatedAtAfter(String phone,java.time.Instant time);
 Optional<DepositLog> findByOrderCode(String code);
 Optional<DepositLog> findByBankRefCode(String reference);
 List<DepositLog> findByOwnerIdOrderByIdDesc(Integer ownerId);
 boolean existsByOwnerIdAndStatusIn(Integer ownerId,Collection<String> states);
 long countByOwnerIdAndAccountNumberAndStatusIn(Integer ownerId,String accountNumber,Collection<String> states);
 boolean existsByOwnerIdAndAccountNumberAndStatusIn(Integer ownerId,String accountNumber,Collection<String> states);
}
