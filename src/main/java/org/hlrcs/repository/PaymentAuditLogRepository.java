package org.hlrcs.repository;

import org.hlrcs.entity.PaymentAuditLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PaymentAuditLogRepository extends JpaRepository<PaymentAuditLog, Long> {
    List<PaymentAuditLog> findTop100ByLandlordIdOrderByCreatedAtDescIdDesc(Integer landlordId);
}
