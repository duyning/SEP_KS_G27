package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.*;

/** Private renewal invitation, bound to a particular contract/tenant/end date snapshot. */
@Entity
@Table(name="contract_renewals", indexes={
    @Index(name="ix_renewal_due",columnList="next_due_at,contract_id"),
    @Index(name="ix_renewal_room",columnList="room_id,owner_id"),
    @Index(name="ux_renewal_token",columnList="token_hash",unique=true)})
@Getter @Setter @NoArgsConstructor
public class ContractRenewal {
    @Id @Column(name="contract_id") private Long contractId;
    @Column(name="room_id",nullable=false) private Integer roomId;
    @Column(name="owner_id",nullable=false) private Integer ownerId;
    @Column(name="tenancy_id",nullable=false) private Long tenancyId;
    @Column(name="contract_end",nullable=false) private LocalDate contractEnd;
    @Column(name="reminder_on",nullable=false) private LocalDate reminderOn;
    @Column(name="tenant_email",length=255) private String tenantEmail;
    @Column(nullable=false,length=24) private String status;
    @Column(nullable=false,length=36) private String nonce;
    @Column(name="token_hash",nullable=false,length=64) private String tokenHash;
    @Column(name="next_due_at") private Instant nextDueAt;
    @Column(name="sent_at") private Instant sentAt;
    @Column(name="reply_deadline") private Instant replyDeadline;
    @Column(name="responded_at") private Instant respondedAt;
    @Column(name="claim_id",length=36) private String claimId;
    @Column(nullable=false) private int attempts;
}
