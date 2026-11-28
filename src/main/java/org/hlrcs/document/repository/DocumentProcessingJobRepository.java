package org.hlrcs.document.repository;

import org.hlrcs.document.entity.DocumentProcessingJob;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DocumentProcessingJobRepository extends JpaRepository<DocumentProcessingJob, Long> {
    Optional<DocumentProcessingJob> findByJobUuid(String jobUuid);
    Optional<DocumentProcessingJob> findFirstByDocumentIdOrderByCreatedAtDesc(Long documentId);
    Optional<DocumentProcessingJob> findFirstByOwnerUserIdAndIdempotencyKeyOrderByCreatedAtDesc(
            Integer ownerUserId, String idempotencyKey);
    List<DocumentProcessingJob> findByDocumentIdOrderByCreatedAtDesc(Long documentId);
}
