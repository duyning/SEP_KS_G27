package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "bank_reconciliation_transactions",
        uniqueConstraints = @UniqueConstraint(name = "uk_bank_recon_tx", columnNames = {"property_id", "external_tx_id"}),
        indexes = {
                @Index(name = "ix_bank_recon_prop_status", columnList = "property_id,status,received_at"),
                @Index(name = "ix_bank_recon_bill", columnList = "bill_id")
        })
@Getter
@Setter
public class BankReconciliationTransaction {
    public enum Status { MATCHED, OVERPAID, UNMATCHED, IGNORED }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "property_id", nullable = false)
    private Integer propertyId;

    @Column(name = "owner_id", nullable = false)
    private Integer ownerId;

    @Column(name = "bill_id")
    private Long billId;

    @Column(name = "external_tx_id", nullable = false, length = 120)
    private String externalTxId;

    @Column(name = "provider", length = 40)
    private String provider;

    @Column(name = "account_number", length = 50)
    private String accountNumber;

    @Column(name = "amount", nullable = false, precision = 20, scale = 0)
    private BigDecimal amount;

    @Column(name = "applied_amount", nullable = false, precision = 20, scale = 0)
    private BigDecimal appliedAmount = BigDecimal.ZERO;

    @Column(name = "overpayment_amount", nullable = false, precision = 20, scale = 0)
    private BigDecimal overpaymentAmount = BigDecimal.ZERO;

    @Column(name = "transfer_content", length = 500)
    private String transferContent;

    @Column(name = "matched_payment_code", length = 60)
    private String matchedPaymentCode;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 16)
    private Status status;

    @Column(name = "transaction_date", nullable = false)
    private LocalDate transactionDate;

    @Column(name = "received_at", nullable = false)
    private Instant receivedAt;
}
