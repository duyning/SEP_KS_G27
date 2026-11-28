package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "property_payment_settings",
        uniqueConstraints = @UniqueConstraint(name = "uk_property_payment_settings_property", columnNames = {"property_id"}),
        indexes = {
                @Index(name = "ix_pps_landlord", columnList = "landlord_id"),
                @Index(name = "ix_pps_bank_account", columnList = "bank_account_id")
        })
@Getter
@Setter
public class PropertyPaymentSetting {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "property_id", nullable = false)
    private Integer propertyId;

    @Column(name = "landlord_id", nullable = false)
    private Integer landlordId;

    @Column(name = "bank_account_id")
    private Long bankAccountId;

    @Column(name = "use_default_account", nullable = false)
    private boolean useDefaultAccount = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
