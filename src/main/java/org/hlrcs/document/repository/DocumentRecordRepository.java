package org.hlrcs.document.repository;

import org.hlrcs.document.entity.DocumentRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface DocumentRecordRepository extends JpaRepository<DocumentRecord, Long> {
    Optional<DocumentRecord> findByDocumentUuid(String documentUuid);
    Optional<DocumentRecord> findFirstByOwnerUserIdAndSha256ChecksumAndDocumentTypeOrderByCreatedAtDesc(
            Integer ownerUserId, String sha256Checksum, String documentType);
}
