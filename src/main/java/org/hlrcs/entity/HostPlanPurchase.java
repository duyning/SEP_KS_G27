package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Entity
@Getter
@Setter
@Table(name = "host_plan_purchases", indexes = {
        @Index(name = "ix_host_plan_purchase_owner", columnList = "host_id,plan_id,status"),
        @Index(name = "ix_host_plan_purchase_due", columnList = "status,next_check_at")
})
public class HostPlanPurchase {
    public enum Status { OPEN, PAID, CANCELLED, EXPIRED, REVIEW }

    @Id
    private Long orderCode;
    @Version
    private Long version;
    @Column(name = "host_id", nullable = false)
    private Integer hostId;
    @Column(name = "plan_id", nullable = false)
    private Long planId;
    @Column(nullable = false, length = 100)
    private String planName;
    @Column(nullable = false)
    private long amount;
    @Column(nullable = false)
    private int durationDays;
    private Integer maxProperties;
    private Integer maxRooms;
    private Integer maxImages;
    private boolean sheetSync;
    private boolean utilityBilling;
    private boolean eInvoice;
    private boolean roomDeposit;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 12)
    private Status status;
    @Column(length = 80, unique = true)
    private String paymentLinkId;
    @Column(length = 6)
    private String bankBin;
    @Column(length = 40)
    private String bankAccountNumber;
    @Column(length = 200)
    private String bankAccountName;
    @Column(length = 100)
    private String transferDescription;
    @Column(length = 2048)
    private String qrPayload;
    private Long receivedAmount;
    @Column(nullable = false)
    private Instant createdAt;
    @Column(nullable = false)
    private Instant expiresAt;
    @Column(name = "next_check_at", nullable = false)
    private Instant nextCheckAt;
    private Instant paidAt;
    private Instant startsAt;
    private Instant endsAt;
}
