package org.hlrcs.repository;

import org.hlrcs.entity.PaymentAuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Collection;
import java.util.List;

public interface PaymentAuditLogRepository extends JpaRepository<PaymentAuditLog, Long> {
    List<PaymentAuditLog> findTop100ByLandlordIdOrderByCreatedAtDescIdDesc(Integer landlordId);

    @Query("""
            select distinct entry.entityId from PaymentAuditLog entry
            where entry.landlordId = :landlordId and entry.entityType = 'TENANCY'
                and entry.action = 'RENT_CYCLE_UPDATED' and entry.entityId in :tenancyIds
            """)
    List<String> findRentScheduleOverrides(Integer landlordId, Collection<String> tenancyIds);
}
