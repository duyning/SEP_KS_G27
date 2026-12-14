package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;

/** Locked until commit: sequence order is commit order within this scope. */
@Entity @Table(name="realtime_scopes") @Getter @Setter @NoArgsConstructor
public class RealtimeScope {
    @Id @Column(length=80) private String scopeKey;
    @Column(nullable=false) private long lastSequence;
}
