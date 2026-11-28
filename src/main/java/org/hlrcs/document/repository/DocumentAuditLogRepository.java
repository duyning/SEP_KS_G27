package org.hlrcs.document.repository;

import org.hlrcs.document.entity.DocumentAuditLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DocumentAuditLogRepository extends JpaRepository<DocumentAuditLog, Long> {
    List<DocumentAuditLog> findTop50ByDocumentIdOrderByCreatedAtDesc(Long documentId);
}
