/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho tài liệu · dịch vụ.
 * Phụ thuộc nội bộ gồm «DocumentAuditLog.java», «DocumentAuditLogRepository.java», «Service.java».
 * Được tham chiếu từ «DocumentProcessingOrchestrator.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «DocumentAuditService», «record».
 * DocumentAuditService.java · F01434 · docs/modules/M03.md. Bảng liên quan gồm document_audit_logs.
 */
package org.hlrcs.document.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.document.entity.DocumentAuditLog;
import org.hlrcs.document.repository.DocumentAuditLogRepository;
import org.springframework.stereotype.Service;
import tools.jackson.databind.ObjectMapper;

import java.util.Map;

/* Cung cấp «DocumentAuditService» trong phạm vi tài liệu · dịch vụ. */
@Service
@RequiredArgsConstructor
public class DocumentAuditService {
    private final DocumentAuditLogRepository auditRepo;
    private final ObjectMapper json;

    /*
     * Thao tác chính đi qua «PiiMasker.sanitizeAuditMetadata», «safe.isEmpty», «json.writeValueAsString», «auditRepo.save».
     * Đầu vào gồm «actorUserId» (Integer), «documentId» (Long), «jobId» (Long), «contractId» · hợp đồng (Long), «action» (String), «outcome» (String), «metadata» (Map<String, Object>).
     * Điểm dừng trong thân hàm gồm «(actorUserId == null) → trả về sớm».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.uploadDocument», «DocumentProcessingOrchestrator.reprocessDocument», «DocumentProcessingOrchestrator.confirmExtraction».
     * H06626 · document_audit_logs.
     */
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
