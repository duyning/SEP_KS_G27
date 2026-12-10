package org.hlrcs.repository;

import jakarta.persistence.LockModeType;
import org.hlrcs.entity.HostPlanPurchase;
import org.hlrcs.entity.HostPlanPurchase.Status;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface HostPlanPurchaseRepository extends JpaRepository<HostPlanPurchase, Long> {
    Optional<HostPlanPurchase> findByOrderCodeAndHostId(Long orderCode, Integer hostId);

    Optional<HostPlanPurchase> findFirstByHostIdAndPlanIdAndStatusOrderByCreatedAtDesc(
            Integer hostId, Long planId, Status status);

    List<HostPlanPurchase> findTop10ByStatusAndNextCheckAtLessThanEqualOrderByNextCheckAtAsc(
            Status status, Instant cutoff);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from HostPlanPurchase p where p.orderCode = :orderCode")
    Optional<HostPlanPurchase> lockByOrderCode(Long orderCode);
}
