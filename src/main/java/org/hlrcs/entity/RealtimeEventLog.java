package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

/** Outbox + bounded replay log. Deliberately has no free-form payload column. */
@Entity @Getter @Setter @NoArgsConstructor @org.hibernate.annotations.DynamicUpdate
@Table(name="realtime_event_log",uniqueConstraints=@UniqueConstraint(name="uq_live_scope_sequence",columnNames={"scope_key","scope_sequence"}),indexes={
    @Index(name="ix_live_dispatch_due",columnList="dispatchAt,id"),
    @Index(name="ix_live_push_due",columnList="nextPushAt,id"),
    @Index(name="ix_live_retention",columnList="occurredAt")})
public class RealtimeEventLog {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(name="scope_key",nullable=false,length=80) private String scopeKey;
    @Column(name="scope_sequence",nullable=false) private long scopeSequence;
    @Column(nullable=false,length=36) private String eventId;
    @Column(nullable=false,length=64) private String type;
    @Column(nullable=false,length=64) private String resourceId;
    @Column(nullable=false) private Instant occurredAt;
    private Instant dispatchAt;
    private Instant nextPushAt;
    private Integer pushAttempts;
}
