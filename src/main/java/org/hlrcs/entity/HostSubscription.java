package org.hlrcs.entity;
import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;
import java.math.BigDecimal;
@Entity @Getter @Setter @NoArgsConstructor @Table(name="host_subscriptions")
public class HostSubscription {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 private Integer hostId;
 @Column(unique=true) private Integer activeHostId;
 private Long planId;
 @Column(length=100) private String planName;
 private String planType;
 @Column(precision=14,scale=0) private BigDecimal price;
 private Integer maxProperties;
 private Integer maxRooms;
 private Integer maxImages;
 private boolean sheetSync;
 private boolean utilityBilling;
 @Column(name="e_invoice") private boolean eInvoice;
 private boolean roomDeposit;
 private Instant startsAt;
 private Instant expiresAt;
 private Instant revokedAt;
 private Instant supersededAt;
 private Integer grantedBy;
 private Integer revokedBy;
 @Column(length=500) private String note;
}
