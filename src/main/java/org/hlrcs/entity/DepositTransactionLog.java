package org.hlrcs.entity;
import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;
import java.math.BigDecimal;
@Entity @Table(name="deposit_transaction_logs") @Getter @Setter @NoArgsConstructor
public class DepositTransactionLog {
 @Id @Column(length=100) private String reference;
 private Integer ownerId;
 private String orderCode;
 private String accountNumber;
 @Column(precision=20,scale=2) private BigDecimal amount;
 private String outcome;
 private Instant receivedAt;
}
