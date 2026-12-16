package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "property_group_members",
        uniqueConstraints = @UniqueConstraint(name = "uk_property_group_member", columnNames = {"group_id", "user_id"}),
        indexes = {
                @Index(name = "ix_pg_member_user_status", columnList = "user_id,membership_status"),
                @Index(name = "ix_pg_member_group_status", columnList = "group_id,membership_status")
        })
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PropertyGroupMember {

    public enum Role { OWNER, TENANT }

    public enum MembershipStatus { ACTIVE, REVOKED }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "group_id", nullable = false)
    private PropertyGroupChat group;

    @Column(name = "user_id", nullable = false)
    private Integer userId;

    @Enumerated(EnumType.STRING)
    @Column(name = "role", nullable = false, length = 20)
    private Role role;

    @Enumerated(EnumType.STRING)
    @Column(name = "membership_status", nullable = false, length = 20)
    @Builder.Default
    private MembershipStatus membershipStatus = MembershipStatus.ACTIVE;

    @Column(name = "room_id")
    private Integer roomId;

    @Column(name = "room_number", length = 40)
    private String roomNumber;

    @Column(name = "contract_id")
    private Long contractId;

    @Column(name = "last_read_sequence", nullable = false)
    @Builder.Default
    private long lastReadSequence = 0L;

    @Column(name = "joined_at", nullable = false)
    private Instant joinedAt;

    @Column(name = "left_at")
    private Instant leftAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public boolean isActive() {
        return this.membershipStatus == MembershipStatus.ACTIVE;
    }
}
