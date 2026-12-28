package org.hlrcs.entity;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.Instant;
@Entity @Table(name="deposit_logs",indexes={@Index(name="ix_deposit_owner",columnList="ownerId,createdAt"),@Index(name="ix_deposit_email_queue",columnList="cashRejectionEmailStatus,nextEmailAttemptAt"),@Index(name="ix_deposit_expiry_due",columnList="status,expiresAt,id")}) @Getter @Setter @NoArgsConstructor
@org.hibernate.annotations.DynamicUpdate
public class DepositLog {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(unique=true,nullable=false,length=40) private String orderCode;
 @Column(unique=true) private Integer activeRoomId;
 @Column(nullable=false) private Integer houseId;
 @Column(nullable=false) private Integer roomId;
 @Column(nullable=false) private Integer ownerId;
 @Column(nullable=false,length=120) private String tenantName;
 @Column(nullable=false,length=20) private String tenantPhone;
 // Nullable for deposits created before email collection was introduced.
 @Column(length=254) private String tenantEmail;
 @Column(length=30) private String cancellationReason;
 private Integer cancelledBy;
 private Instant cancelledAt;
 @Column(length=20) private String cashRejectionEmailStatus;
 private Integer cashRejectionEmailAttempts;
 private Instant nextEmailAttemptAt;
 private Instant emailSentAt;
 @Column(length=160) private String notificationEmailKey;
 @Column(length=20) private String notificationEmailStatus;
 @Column(nullable=false,precision=14,scale=0) private BigDecimal amount;
 @Column(precision=14,scale=0) private BigDecimal cashAmount;
 private Instant cashConfirmedAt;

 public BigDecimal transferAmount() {
  return switch (paymentMethod) {
   case "SEPAY_TRANSFER" -> amount;
   case "MIXED" -> cashAmount == null ? null : amount.subtract(cashAmount);
   default -> null;
  };
 }
 @Column(nullable=false,length=30) private String paymentMethod;
 @Column(nullable=false,length=30) private String status;
 @Column(unique=true,length=100) private String bankRefCode;
 private Long bankAccountId;
 @Column(length=100) private String accountNumber;
 private String bankCode;
 @Column(length=64,nullable=false) private String receiptHash;
 private Integer confirmedBy;
 private Instant createdAt;
 private Instant confirmedAt;
 private Instant expiresAt;
 private Long initialTenancyId;
}
