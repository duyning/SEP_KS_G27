package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "property_group_messages",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_pg_message_seq", columnNames = {"group_id", "message_seq"}),
                @UniqueConstraint(name = "uk_pg_message_retry", columnNames = {"group_id", "sender_id", "client_message_id"})
        },
        indexes = {
                @Index(name = "ix_pg_message_group_seq", columnList = "group_id,message_seq"),
                @Index(name = "ix_pg_message_pinned", columnList = "group_id,pinned,pinned_at")
        })
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PropertyGroupMessage {

    public enum MessageType { TEXT, SYSTEM, ANNOUNCEMENT, INCIDENT_CARD }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "group_id", nullable = false)
    private PropertyGroupChat group;

    @Column(name = "sender_id")
    private Integer senderId;

    @Column(name = "message_seq", nullable = false)
    private long sequenceNumber;

    @Column(name = "client_message_id", length = 36)
    private String clientMessageId;

    @Enumerated(EnumType.STRING)
    @Column(name = "message_type", nullable = false, length = 24)
    @Builder.Default
    private MessageType messageType = MessageType.TEXT;

    @Column(name = "content", nullable = false, length = 2000)
    private String content;

    @Column(name = "pinned", nullable = false)
    @Builder.Default
    private boolean pinned = false;

    @Column(name = "pinned_by_id")
    private Integer pinnedById;

    @Column(name = "pinned_at")
    private Instant pinnedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reply_to_id")
    private PropertyGroupMessage replyTo;

    @Column(name = "incident_report_id")
    private Long incidentReportId;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
