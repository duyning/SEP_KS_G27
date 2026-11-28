package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/** Private immutable archive of original uploaded external contract pages/PDFs. */
@Entity
@Table(
        name = "rental_contract_documents",
        indexes = {
                @Index(name = "ix_rc_doc_contract_order", columnList = "contract_id,page_order"),
                @Index(name = "ix_rc_doc_owner", columnList = "owner_id")
        }
)
@Getter
@Setter
@NoArgsConstructor
public class RentalContractDocument {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "contract_id", nullable = false)
    private Long contractId;

    @Column(name = "owner_id", nullable = false)
    private Integer ownerId;

    @Column(name = "room_id", nullable = false)
    private Integer roomId;

    @Column(name = "page_order", nullable = false)
    private int pageOrder;

    @Column(name = "file_name", nullable = false, length = 200)
    private String fileName;

    @Column(name = "content_type", nullable = false, length = 100)
    private String contentType;

    @Column(name = "file_size", nullable = false)
    private long fileSize;

    @Column(name = "sha256_hash", nullable = false, length = 64)
    private String sha256Hash;

    @Column(name = "uploaded_by_user_id", nullable = false)
    private Integer uploadedByUserId;

    @CreationTimestamp
    @Column(name = "uploaded_at", updatable = false)
    private LocalDateTime uploadedAt;

    @Lob
    @Basic(fetch = FetchType.LAZY)
    @Column(name = "file_content", nullable = false, columnDefinition = "LONGBLOB")
    private byte[] fileContent;
}
