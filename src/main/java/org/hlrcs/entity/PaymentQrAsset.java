package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

/**
 * Stores validated landlord-uploaded payment QR images safely on the server.
 * Referenced by BankAccount (current QR) and InvoicePaymentSnapshot (immutable snapshot QR).
 * Assets referenced by any issued invoice snapshot are retained permanently even after replacement.
 */
@Entity
@Table(name = "payment_qr_assets",
        indexes = {
                @Index(name = "ix_pqa_landlord", columnList = "landlord_id,created_at")
        })
@Getter
@Setter
public class PaymentQrAsset {

    @Id
    @Column(name = "id", nullable = false, length = 64)
    private String id;

    @Column(name = "landlord_id", nullable = false)
    private Integer landlordId;

    @Column(name = "original_filename", length = 255)
    private String originalFilename;

    @Column(name = "content_type", nullable = false, length = 64)
    private String contentType;

    @Column(name = "size_bytes", nullable = false)
    private long sizeBytes;

    @Column(name = "sha256_hex", nullable = false, length = 64)
    private String sha256Hex;

    @Lob
    @Basic(fetch = FetchType.LAZY)
    @Column(name = "image_bytes", nullable = false, columnDefinition = "LONGBLOB")
    private byte[] imageBytes;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;
}
