package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "payment_audit_logs", indexes = {
        @Index(name = "ix_payment_audit_landlord", columnList = "landlord_id,created_at"),
        @Index(name = "ix_payment_audit_entity", columnList = "entity_type,entity_id")
})
@Getter
@Setter
public class PaymentAuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "landlord_id", nullable = false)
    private Integer landlordId;

    @Column(name = "actor_user_id", nullable = false)
    private Integer actorUserId;

    @Column(name = "action", nullable = false, length = 64)
    private String action;

    @Column(name = "entity_type", nullable = false, length = 48)
    private String entityType;

    @Column(name = "entity_id", length = 64)
    private String entityId;

    @Column(name = "summary", nullable = false, length = 500)
    private String summary;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;
}
