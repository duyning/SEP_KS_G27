package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.Instant;

@Entity
@Table(name = "room_bills", uniqueConstraints = @UniqueConstraint(name = "uk_room_bill_period_kind",
        columnNames = {"tenancy_id", "billing_month", "kind"}),
        indexes = @Index(name = "ix_room_bill_property_period", columnList = "owner_id,property_id,billing_month"))
@Getter
@Setter
public class RoomBill {
    public enum Kind { MAIN, UTILITIES }
    public enum InvoiceType { RENT_AND_SERVICE, UTILITIES, LEGACY_COMBINED }
    public enum DispatchStatus { NOT_SENT, QUEUED, SENT, FAILED }
    public enum EmailStatus { NOT_SENT, PENDING, SENT, FAILED }
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Version
    private Long revision;
    @Column(name = "owner_id", nullable = false)
    private Integer ownerId;
    @Column(name = "property_id", nullable = false)
    private Integer propertyId;
    @Column(nullable = false)
    private Integer roomId;
    @Column(name = "tenancy_id", nullable = false)
    private Long tenancyId;
    @Column(name = "contract_id")
    private Long contractId;
    @Column(name = "tenant_user_id")
    private Integer tenantUserId;
    @Column(nullable = false, length = 30)
    private String roomNumber;
    @Column(nullable = false, length = 150)
    private String tenantName;
    @Column(name = "billing_month", nullable = false)
    private LocalDate billingMonth;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 12)
    private Kind kind;
    @Enumerated(EnumType.STRING)
    @Column(name = "invoice_type", length = 24)
    private InvoiceType invoiceType;
    @Column(nullable = false)
    private LocalDate dueDate;
    private LocalDate rentFrom;
    private LocalDate rentThrough;
    @Column(nullable = false, precision = 20, scale = 0)
    private BigDecimal rentAmount;
    @Column(unique = true)
    private Long utilityReadingId;
    private Long utilityRevision;
    @Column(name = "includes_electricity")
    private Boolean includesElectricity;
    @Column(name = "includes_water")
    private Boolean includesWater;
    @Column(name = "electricity_reading_id")
    private Long electricityReadingId;
    @Column(name = "water_reading_id")
    private Long waterReadingId;
    @Column(nullable = false, precision = 20, scale = 0)
    private BigDecimal electricityAmount;
    @Column(nullable = false, precision = 20, scale = 0)
    private BigDecimal waterAmount;

    public boolean effectiveIncludesElectricity() {
        return includesElectricity != null ? includesElectricity : utilityReadingId != null;
    }

    public boolean effectiveIncludesWater() {
        return includesWater != null ? includesWater : utilityReadingId != null;
    }
    @Column(nullable = false, columnDefinition = "TEXT")
    private String chargesJson;
    @Column(nullable = false, precision = 20, scale = 0)
    private BigDecimal totalAmount;
    @Column(nullable = false, precision = 20, scale = 0)
    private BigDecimal paidAmount = BigDecimal.ZERO;
    @Column(name = "overpaid_amount", precision = 20, scale = 0)
    private BigDecimal overpaidAmount = BigDecimal.ZERO;
    @Column(name = "payment_code", length = 40, unique = true)
    private String paymentCode;
    private Instant issuedAt;
    @Enumerated(EnumType.STRING)
    @Column(name = "dispatch_status", length = 16)
    private DispatchStatus dispatchStatus = DispatchStatus.NOT_SENT;
    @Column(name = "last_sent_at")
    private Instant lastSentAt;
    @Column(name = "viewed_at")
    private Instant viewedAt;
    @Column(name = "send_count")
    private Integer sendCount = 0;
    @Column(name = "utility_snapshot_json", columnDefinition = "TEXT")
    private String utilitySnapshotJson;

    @Column(name = "cancelled_at")
    private Instant cancelledAt;

    @Enumerated(EnumType.STRING)
    @Column(name = "email_status", length = 16)
    private EmailStatus emailStatus = EmailStatus.NOT_SENT;

    @Column(name = "email_recipient", length = 255)
    private String emailRecipient;

    @Column(name = "email_sent_at")
    private Instant emailSentAt;

    @Column(name = "email_send_count")
    private Integer emailSendCount = 0;

    @Column(name = "email_last_error", length = 500)
    private String emailLastError;

    public boolean isCancelled() {
        return this.cancelledAt != null;
    }

    public InvoiceType effectiveInvoiceType() {
        if (this.invoiceType != null) {
            return this.invoiceType;
        }
        boolean hasUtilities = effectiveIncludesElectricity() || effectiveIncludesWater()
                || (electricityAmount != null && electricityAmount.signum() > 0)
                || (waterAmount != null && waterAmount.signum() > 0);
        boolean hasRentOrServices = (rentAmount != null && rentAmount.signum() > 0)
                || (chargesJson != null && !chargesJson.isBlank() && !"[]".equals(chargesJson.trim()));
        if (hasUtilities && hasRentOrServices) {
            return InvoiceType.LEGACY_COMBINED;
        }
        if (kind == Kind.UTILITIES || hasUtilities) {
            return InvoiceType.UTILITIES;
        }
        return InvoiceType.RENT_AND_SERVICE;
    }

    public EmailStatus effectiveEmailStatus() {
        return emailStatus != null ? emailStatus : EmailStatus.NOT_SENT;
    }

    public int effectiveEmailSendCount() {
        return emailSendCount != null ? emailSendCount : 0;
    }

    public DispatchStatus effectiveDispatchStatus() {
        return dispatchStatus != null ? dispatchStatus : DispatchStatus.NOT_SENT;
    }

    public int effectiveSendCount() {
        return sendCount != null ? sendCount : 0;
    }

    public BigDecimal effectiveOverpaidAmount() {
        return overpaidAmount != null ? overpaidAmount : BigDecimal.ZERO;
    }
}
