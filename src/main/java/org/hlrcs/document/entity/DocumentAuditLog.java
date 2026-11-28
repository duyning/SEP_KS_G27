package org.hlrcs.document.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "document_audit_logs",
        indexes = {
                @Index(name = "ix_doc_audit_actor", columnList = "actor_user_id,created_at"),
                @Index(name = "ix_doc_audit_document", columnList = "document_id,created_at")
        }
)
@Getter
@Setter
@NoArgsConstructor
public class DocumentAuditLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "actor_user_id", nullable = false)
    private Integer actorUserId;

    @Column(name = "document_id")
    private Long documentId;

    @Column(name = "job_id")
    private Long jobId;

    @Column(name = "contract_id")
    private Long contractId;

    @Column(name = "action", nullable = false, length = 60)
    private String action;

    @Column(name = "outcome", nullable = false, length = 30)
    private String outcome;

    @Column(name = "metadata_json", columnDefinition = "TEXT")
    private String metadataJson;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
}
