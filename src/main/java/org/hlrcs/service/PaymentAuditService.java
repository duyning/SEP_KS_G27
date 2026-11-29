package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.PaymentAuditLog;
import org.hlrcs.repository.PaymentAuditLogRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class PaymentAuditService {
    private static final Logger log = LoggerFactory.getLogger(PaymentAuditService.class);

    private final PaymentAuditLogRepository auditLogs;

    public record AuditEntryView(Long id, String action, String entityType, String entityId,
                                 String summary, Integer actorUserId, Instant createdAt) {}

    @Transactional(readOnly = true)
    public Set<String> rentScheduleOverrides(Integer landlordId, Collection<Long> tenancyIds) {
        if (tenancyIds.isEmpty()) return Set.of();
        return Set.copyOf(auditLogs.findRentScheduleOverrides(landlordId,
                tenancyIds.stream().map(String::valueOf).toList()));
    }

    @Transactional(propagation = Propagation.REQUIRED)
    public void record(Integer landlordId, Integer actorUserId, String action,
                       String entityType, String entityId, String safeMaskedSummary) {
        String cleanSummary = safeMaskedSummary == null ? action : safeMaskedSummary.trim();
        if (cleanSummary.length() > 500) {
            cleanSummary = cleanSummary.substring(0, 500);
        }
        var entry = new PaymentAuditLog();
        entry.setLandlordId(landlordId);
        entry.setActorUserId(actorUserId != null ? actorUserId : landlordId);
        entry.setAction(action);
        entry.setEntityType(entityType);
        entry.setEntityId(entityId);
        entry.setSummary(cleanSummary);
        entry.setCreatedAt(Instant.now());
        auditLogs.save(entry);
        // Log only masked summary — never raw bank account numbers
        log.info("payment_audit landlordId={} actorId={} action={} entity={}:{} summary={}",
                landlordId, actorUserId, action, entityType, entityId, cleanSummary);
    }

    @Transactional(readOnly = true)
    public List<AuditEntryView> recentForLandlord(Integer landlordId) {
        return auditLogs.findTop100ByLandlordIdOrderByCreatedAtDescIdDesc(landlordId).stream()
                .map(e -> new AuditEntryView(e.getId(), e.getAction(), e.getEntityType(),
                        e.getEntityId(), e.getSummary(), e.getActorUserId(), e.getCreatedAt()))
                .toList();
    }
}
