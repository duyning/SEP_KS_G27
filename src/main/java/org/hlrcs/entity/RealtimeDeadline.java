package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

@Entity @Getter @Setter @NoArgsConstructor
@Table(name="realtime_deadlines",indexes=@Index(name="ix_live_deadline_due",columnList="dueAt,taskKey"))
public class RealtimeDeadline {
    @Id @Column(length=100) private String taskKey;
    @Column(nullable=false) private Integer ownerId;
    @Column(nullable=false) private Long subscriptionId;
    private Instant dueAt;
}
