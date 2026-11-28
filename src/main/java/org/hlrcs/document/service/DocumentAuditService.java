package org.hlrcs.document.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.document.entity.DocumentAuditLog;
import org.hlrcs.document.repository.DocumentAuditLogRepository;
import org.springframework.stereotype.Service;
import tools.jackson.databind.ObjectMapper;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class DocumentAuditService {
    private final DocumentAuditLogRepository auditRepo;
    private final ObjectMapper json;

    public void record(Integer actorUserId, Long documentId, Long jobId, Long contractId,
                       String action, String outcome, Map<String, Object> metadata) {
        if (actorUserId == null) return;
        DocumentAuditLog log = new DocumentAuditLog();
        log.setActorUserId(actorUserId);
        log.setDocumentId(documentId);
        log.setJobId(jobId);
        log.setContractId(contractId);
        log.setAction(action);
        log.setOutcome(outcome);
        try {
            Map<String, Object> safe = PiiMasker.sanitizeAuditMetadata(metadata);
            log.setMetadataJson(safe.isEmpty() ? null : json.writeValueAsString(safe));
        } catch (Exception ignored) {
            log.setMetadataJson(null);
        }
        auditRepo.save(log);
    }
}
