package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "property_group_invitations",
        uniqueConstraints = @UniqueConstraint(name = "uk_pg_invite_token", columnNames = "token_hash"),
        indexes = {
                @Index(name = "ix_pg_invite_contract", columnList = "contract_id,status"),
                @Index(name = "ix_pg_invite_email", columnList = "email,status")
        })
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PropertyGroupInvitation {

    public enum Status { PENDING, ACCEPTED, EXPIRED, REVOKED }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "property_id", nullable = false)
    private Integer propertyId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "group_id", nullable = false)
    private PropertyGroupChat group;

    @Column(name = "contract_id", nullable = false)
    private Long contractId;

    @Column(name = "room_id", nullable = false)
    private Integer roomId;

    @Column(name = "room_number", length = 40)
    private String roomNumber;

    @Column(name = "email", nullable = false, length = 255)
    private String email;

    @Column(name = "token_hash", nullable = false, length = 64)
    private String tokenHash;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    @Builder.Default
    private Status status = Status.PENDING;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    @Column(name = "last_sent_at")
    private Instant lastSentAt;

    @Column(name = "send_count", nullable = false)
    @Builder.Default
    private int sendCount = 0;

    @Column(name = "delivery_error", length = 500)
    private String deliveryError;

    @Column(name = "accepted_by_user_id")
    private Integer acceptedByUserId;

    @Column(name = "accepted_at")
    private Instant acceptedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
