package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

/** Official group chat tied 1:1 to a Property. */
@Entity
@Table(name = "property_group_chats",
        uniqueConstraints = @UniqueConstraint(name = "uk_property_group_property", columnNames = "property_id"),
        indexes = @Index(name = "ix_property_group_owner", columnList = "owner_id,updated_at"))
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PropertyGroupChat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "property_id", nullable = false)
    private Integer propertyId;

    @Column(name = "owner_id", nullable = false)
    private Integer ownerId;

    @Column(name = "title", nullable = false, length = 180)
    private String title;

    @Column(name = "custom_title", nullable = false)
    @Builder.Default
    private boolean customTitle = false;

    @Column(name = "last_sequence", nullable = false)
    @Builder.Default
    private long lastSequence = 0L;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
