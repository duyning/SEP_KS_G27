package org.hlrcs.entity;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
@Entity @Getter @Setter @NoArgsConstructor @Table(name="host_plans")
public class HostPlan {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(nullable=false,length=100) private String name;
 @Column(unique=true,length=30) private String code;
 @Column(nullable=false,length=10) private String type;
 @Column(nullable=false,precision=14,scale=0) private BigDecimal price;
 private int durationDays;
 @Column(length=1000) private String description;
 private boolean active;
 private Integer maxProperties;
 private Integer maxRooms;
 private Integer maxImages;
 private boolean sheetSync;
 private boolean utilityBilling;
 @Column(name="e_invoice") private boolean eInvoice;
 private boolean roomDeposit;
 @Version private Long revision;
}
