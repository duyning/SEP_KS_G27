package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

/** Private, immutable message snapshot; one delivery per deposit outcome/event. */
@Entity @Getter @Setter @NoArgsConstructor
@Table(name="deposit_email_deliveries",indexes={@Index(name="ix_deposit_mail_due",columnList="nextAttemptAt,id")})
public class DepositEmailDelivery {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(nullable=false,unique=true,length=160) private String eventKey;
    @Column(nullable=false) private Long depositId;
    @Column(nullable=false,length=40) private String kind;
    @Column(length=254) private String recipient;
    @Column(nullable=false,length=255) private String subject;
    @Column(nullable=false,columnDefinition="TEXT") private String body;
    @Column(nullable=false,length=20) private String status;
    private int attempts;
    private Instant nextAttemptAt;
    @Column(length=36) private String claimToken;
    private Instant createdAt;
    private Instant sentAt;
}
