package org.hlrcs.document.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "contract_template_assets",
        indexes = @Index(name = "ix_contract_template_owner", columnList = "owner_user_id")
)
@Getter
@Setter
@NoArgsConstructor
public class ContractTemplateAsset {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "template_code", nullable = false, unique = true, length = 80)
    private String templateCode;

    @Column(name = "owner_user_id")
    private Integer ownerUserId;

    @Column(name = "name", nullable = false, length = 180)
    private String name;

    @Column(name = "description", length = 500)
    private String description;

    @Column(name = "is_system_default", nullable = false)
    private Boolean systemDefault = false;

    @Column(name = "active_version_number", nullable = false)
    private Integer activeVersionNumber = 1;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
}
