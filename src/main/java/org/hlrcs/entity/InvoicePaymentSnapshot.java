package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hlrcs.entity.BankAccount.SetupMethod;

import java.math.BigDecimal;
import java.time.Instant;

/**
 * Immutable payment recipient snapshot captured at invoice issuance.
 * Later edits to landlord payment accounts, uploaded QR images, or property settings
 * MUST NOT mutate historical snapshots.
 */
@Entity
@Table(name = "invoice_payment_snapshots",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_invoice_payment_snapshots_invoice", columnNames = {"invoice_id"}),
                @UniqueConstraint(name = "uk_invoice_payment_snapshots_code", columnNames = {"payment_code"})
        },
        indexes = {
                @Index(name = "ix_ipsnap_landlord", columnList = "landlord_id"),
                @Index(name = "ix_ipsnap_bank_account", columnList = "bank_account_id"),
                @Index(name = "ix_ipsnap_qr_image", columnList = "qr_image_id")
        })
@Getter
@Setter
public class InvoicePaymentSnapshot {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "invoice_id", nullable = false, updatable = false)
    private Long invoiceId;

    @Column(name = "landlord_id", nullable = false, updatable = false)
    private Integer landlordId;

    @Column(name = "bank_account_id", updatable = false)
    private Long bankAccountId;

    @Enumerated(EnumType.STRING)
    @Column(name = "setup_method", length = 24, updatable = false)
    private SetupMethod setupMethod = SetupMethod.MANUAL_ACCOUNT;

    @Column(name = "bank_bin", length = 10, updatable = false)
    private String bankBin;

    @Column(name = "bank_code", length = 20, updatable = false)
    private String bankCode;

    @Column(name = "bank_name", length = 200, updatable = false)
    private String bankName;

    @Column(name = "bank_short_name", length = 80, updatable = false)
    private String bankShortName;

    @Column(name = "bank_logo_url", length = 500, updatable = false)
    private String bankLogoUrl;

    @Column(name = "account_number", length = 32, updatable = false)
    private String accountNumber;

    @Column(name = "account_holder", length = 150, updatable = false)
    private String accountHolder;

    @Column(name = "qr_image_id", length = 64, updatable = false)
    private String qrImageId;

    @Column(name = "qr_image_url", length = 500, updatable = false)
    private String qrImageUrl;

    @Column(name = "payment_code", nullable = false, length = 40, updatable = false)
    private String paymentCode;

    @Column(name = "invoice_type", length = 32, updatable = false)
    private String invoiceType;

    @Column(name = "room_identifier", length = 64, updatable = false)
    private String roomIdentifier;

    @Column(name = "billing_period", length = 64, updatable = false)
    private String billingPeriod;

    @Column(name = "transfer_content", length = 64, updatable = false)
    private String transferContent;

    @Column(name = "currency", nullable = false, length = 8, updatable = false)
    private String currency = "VND";

    @Column(name = "original_invoice_amount", nullable = false, precision = 20, scale = 0, updatable = false)
    private BigDecimal originalInvoiceAmount;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public SetupMethod effectiveSetupMethod() {
        return this.setupMethod != null ? this.setupMethod : SetupMethod.MANUAL_ACCOUNT;
    }
}
