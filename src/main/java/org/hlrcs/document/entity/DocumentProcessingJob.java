package org.hlrcs.document.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import org.hlrcs.document.dto.DocumentDtos.DocumentJobStatus;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "document_processing_jobs",
        indexes = {
                @Index(name = "ix_doc_jobs_document", columnList = "document_id,created_at"),
                @Index(name = "ix_doc_jobs_owner_status", columnList = "owner_user_id,status"),
                @Index(name = "ix_doc_jobs_idempotency", columnList = "owner_user_id,idempotency_key")
        }
)
@Getter
@Setter
@NoArgsConstructor
public class DocumentProcessingJob {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "job_uuid", nullable = false, unique = true, length = 36)
    private String jobUuid;

    @Column(name = "document_id", nullable = false)
    private Long documentId;

    @Column(name = "owner_user_id", nullable = false)
    private Integer ownerUserId;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 40)
    private DocumentJobStatus status = DocumentJobStatus.UPLOADED;

    @Column(name = "pipeline_mode", nullable = false, length = 30)
    private String pipelineMode = "HYBRID";

    @Column(name = "idempotency_key", length = 120)
    private String idempotencyKey;

    @Column(name = "retry_count", nullable = false)
    private Integer retryCount = 0;

    @Column(name = "max_retries", nullable = false)
    private Integer maxRetries = 2;

    @Column(name = "quality_json", columnDefinition = "MEDIUMTEXT")
    private String qualityJson;

    @Column(name = "ocr_raw_json", columnDefinition = "MEDIUMTEXT")
    private String ocrRawJson;

    @Column(name = "extraction_json", columnDefinition = "MEDIUMTEXT")
    private String extractionJson;

    @Column(name = "validation_json", columnDefinition = "MEDIUMTEXT")
    private String validationJson;

    @Column(name = "confirmed_json", columnDefinition = "MEDIUMTEXT")
    private String confirmedJson;

    @Column(name = "error_message", length = 1000)
    private String errorMessage;

    @Column(name = "processing_ms")
    private Long processingMs;

    @Column(name = "started_at")
    private LocalDateTime startedAt;

    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    @Column(name = "confirmed_at")
    private LocalDateTime confirmedAt;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
}
