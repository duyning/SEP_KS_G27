package org.hlrcs.repository;
import org.hlrcs.entity.DepositLog;
import org.springframework.data.jpa.repository.*;
import java.util.*;
public interface DepositLogRepository extends JpaRepository<DepositLog,Long> {
 boolean existsByActiveRoomId(Integer id);
 boolean existsByOwnerIdAndPaymentMethodAndCreatedAtAfter(Integer ownerId,String method,java.time.Instant after);
 Optional<DepositLog> findByActiveRoomId(Integer id);
 List<DepositLog> findTop100ByStatusInAndExpiresAtBefore(Collection<String> states,java.time.Instant time);
 long countByTenantPhoneAndCreatedAtAfter(String phone,java.time.Instant time);
 Optional<DepositLog> findByOrderCode(String code);
 Optional<DepositLog> findByBankRefCode(String reference);
 List<DepositLog> findByOwnerIdOrderByIdDesc(Integer ownerId);
 boolean existsByOwnerIdAndStatusIn(Integer ownerId,Collection<String> states);
}
