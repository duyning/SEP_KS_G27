package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

/**
 * Tenant payment confirmation submission ("Tôi đã thanh toán").
 * Remains PENDING until landlord manually reviews and CONFIRMS (APPROVED) or REJECTS it.
 */
@Entity
@Table(name = "room_bill_payment_proofs",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_bill_proof_idempotency", columnNames = {"bill_id", "idempotency_key"})
        },
        indexes = {
                @Index(name = "ix_bill_proof_bill", columnList = "bill_id,created_at"),
                @Index(name = "ix_bill_proof_tenant", columnList = "tenant_user_id,bill_id"),
                @Index(name = "ix_bill_proof_status_created", columnList = "status,created_at")
        })
@Getter
@Setter
public class RoomBillPaymentProof {
    public enum Status { PENDING, APPROVED, REJECTED }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "bill_id", nullable = false)
    private Long billId;

    @Column(name = "tenant_user_id", nullable = false)
    private Integer tenantUserId;

    @Column(name = "amount", nullable = false, precision = 20, scale = 0)
    private BigDecimal amount;

    @Column(name = "paid_on", nullable = false)
    private LocalDate paidOn;

    @Column(name = "reported_payment_at")
    private Instant reportedPaymentAt;

    @Column(name = "note", length = 400)
    private String note;

    @Column(name = "proof_image_data", columnDefinition = "MEDIUMTEXT")
    private String proofImageData;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 16)
    private Status status = Status.PENDING;

    @Column(name = "reviewed_by")
    private Integer reviewedBy;

    @Column(name = "review_note", length = 400)
    private String reviewNote;

    @Column(name = "reviewed_at")
    private Instant reviewedAt;

    @Column(name = "confirmed_amount", precision = 20, scale = 0)
    private BigDecimal confirmedAmount;

    @Column(name = "payment_transaction_id")
    private Long paymentTransactionId;

    @Column(name = "idempotency_key", length = 64)
    private String idempotencyKey;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    public String submissionStatusLabel() {
        return switch (this.status) {
            case PENDING -> "PENDING";
            case APPROVED -> "CONFIRMED";
            case REJECTED -> "REJECTED";
        };
    }
}
