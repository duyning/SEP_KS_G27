package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "room_utility_meter_baselines",
        indexes = @Index(
                name = "ix_meter_baseline_room_type_date",
                columnList = "room_id,utility_type,effective_date"
        )
)
@Getter
@Setter
public class RoomUtilityMeterBaseline {

    public enum UtilityType {
        ELECTRICITY,
        WATER
    }

    public enum Kind {
        INITIAL,
        REPLACEMENT,
        ADJUSTMENT
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "property_id", nullable = false)
    private Integer propertyId;

    @Column(name = "room_id", nullable = false)
    private Integer roomId;

    @Column(name = "owner_id", nullable = false)
    private Integer ownerId;

    @Column(name = "tenancy_id")
    private Long tenancyId;

    @Column(name = "contract_id")
    private Long contractId;

    @Enumerated(EnumType.STRING)
    @Column(name = "utility_type", nullable = false, length = 16)
    private UtilityType utilityType;

    @Enumerated(EnumType.STRING)
    @Column(name = "kind", nullable = false, length = 16)
    private Kind kind;

    @Column(name = "effective_date", nullable = false)
    private LocalDate effectiveDate;

    @Column(name = "old_meter_final_reading", precision = 12, scale = 3)
    private BigDecimal oldMeterFinalReading;

    @Column(name = "new_meter_start_reading", nullable = false, precision = 12, scale = 3)
    private BigDecimal newMeterStartReading;

    @Column(name = "reason", length = 300)
    private String reason;

    @CreationTimestamp
    @Column(name = "recorded_at", updatable = false)
    private LocalDateTime recordedAt;
}
