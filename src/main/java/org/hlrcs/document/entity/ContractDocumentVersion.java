package org.hlrcs.document.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "contract_document_versions",
        uniqueConstraints = @UniqueConstraint(name = "uk_contract_doc_ver", columnNames = {"contract_id", "version_number"}),
        indexes = @Index(name = "ix_contract_doc_ver_owner", columnList = "owner_user_id,contract_id")
)
@Getter
@Setter
@NoArgsConstructor
public class ContractDocumentVersion {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "contract_id", nullable = false)
    private Long contractId;

    @Column(name = "owner_user_id", nullable = false)
    private Integer ownerUserId;

    @Column(name = "version_number", nullable = false)
    private Integer versionNumber;

    @Column(name = "template_code", nullable = false, length = 80)
    private String templateCode;

    @Column(name = "template_version", nullable = false)
    private Integer templateVersion = 1;

    @Column(name = "docx_storage_key", nullable = false, length = 255)
    private String docxStorageKey;

    @Column(name = "pdf_storage_key", length = 255)
    private String pdfStorageKey;

    @Column(name = "docx_sha256", nullable = false, length = 64)
    private String docxSha256;

    @Column(name = "pdf_sha256", length = 64)
    private String pdfSha256;

    @Column(name = "pdf_renderer", length = 40)
    private String pdfRenderer;

    @Column(name = "immutable_signed", nullable = false)
    private Boolean immutableSigned = false;

    @Column(name = "created_by_user_id", nullable = false)
    private Integer createdByUserId;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
}
