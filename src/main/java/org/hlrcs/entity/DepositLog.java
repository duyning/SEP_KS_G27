package org.hlrcs.entity;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.Instant;
@Entity @Table(name="deposit_logs",indexes=@Index(name="ix_deposit_owner",columnList="ownerId,createdAt")) @Getter @Setter @NoArgsConstructor
public class DepositLog {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(unique=true,nullable=false,length=40) private String orderCode;
 @Column(unique=true) private Integer activeRoomId;
 @Column(nullable=false) private Integer houseId;
 @Column(nullable=false) private Integer roomId;
 @Column(nullable=false) private Integer ownerId;
 @Column(nullable=false,length=120) private String tenantName;
 @Column(nullable=false,length=20) private String tenantPhone;
 @Column(nullable=false,precision=14,scale=0) private BigDecimal amount;
 @Column(nullable=false,length=30) private String paymentMethod;
 @Column(nullable=false,length=30) private String status;
 @Column(unique=true,length=100) private String bankRefCode;
 @Column(length=100) private String accountNumber;
 private String bankCode;
 @Column(length=64,nullable=false) private String receiptHash;
 private Integer confirmedBy;
 private Instant createdAt;
 private Instant confirmedAt;
 private Instant expiresAt;
 private Long initialTenancyId;
}
