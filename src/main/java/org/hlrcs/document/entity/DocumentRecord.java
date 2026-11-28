package org.hlrcs.document.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "document_records",
        indexes = {
                @Index(name = "ix_document_records_owner", columnList = "owner_user_id,created_at"),
                @Index(name = "ix_document_records_checksum", columnList = "owner_user_id,sha256_checksum"),
                @Index(name = "ix_document_records_contract", columnList = "contract_id")
        }
)
@Getter
@Setter
@NoArgsConstructor
public class DocumentRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "document_uuid", nullable = false, unique = true, length = 36)
    private String documentUuid;

    @Column(name = "owner_user_id", nullable = false)
    private Integer ownerUserId;

    @Column(name = "room_id")
    private Integer roomId;

    @Column(name = "contract_id")
    private Long contractId;

    @Column(name = "document_type", nullable = false, length = 40)
    private String documentType;

    @Column(name = "original_filename", nullable = false, length = 255)
    private String originalFilename;

    @Column(name = "mime_type", nullable = false, length = 120)
    private String mimeType;

    @Column(name = "file_size_bytes", nullable = false)
    private Long fileSizeBytes;

    @Column(name = "page_count", nullable = false)
    private Integer pageCount = 1;

    @Column(name = "sha256_checksum", nullable = false, length = 64)
    private String sha256Checksum;

    @Column(name = "storage_provider", nullable = false, length = 30)
    private String storageProvider = "local";

    @Column(name = "storage_key", nullable = false, length = 255)
    private String storageKey;

    @Column(name = "retention_until")
    private LocalDateTime retentionUntil;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
}
