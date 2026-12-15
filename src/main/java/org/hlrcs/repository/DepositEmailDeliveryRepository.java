package org.hlrcs.repository;

import org.hlrcs.entity.DepositEmailDelivery;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.time.Instant;
import java.util.*;

public interface DepositEmailDeliveryRepository extends JpaRepository<DepositEmailDelivery,Long> {
    boolean existsByEventKey(String eventKey);
    List<DepositEmailDelivery> findTop20ByNextAttemptAtLessThanEqualOrderByIdAsc(Instant now);
    Optional<DepositEmailDelivery> findFirstByNextAttemptAtIsNotNullOrderByNextAttemptAtAscIdAsc();
    @Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @Query("select e from DepositEmailDelivery e where e.id=:id")
    Optional<DepositEmailDelivery> locked(@Param("id") Long id);
}
