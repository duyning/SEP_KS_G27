package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "property_utility_configs",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_property_utility_config_effective",
                columnNames = {"property_id", "effective_from"}
        ),
        indexes = @Index(name = "ix_property_utility_config_prop_from", columnList = "property_id,effective_from")
)
@Getter
@Setter
public class PropertyUtilityConfig {

    public enum WaterCalculationMethod {
        METER_BASED,
        PER_PERSON,
        FIXED_PER_ROOM;

        public static WaterCalculationMethod fromContractUnit(String unit) {
            if (unit == null) return null;
            return switch (unit.strip().toLowerCase(java.util.Locale.ROOT)) {
                case "m³", "m3", "m^3", "khối" -> METER_BASED;
                case "người", "người/tháng" -> PER_PERSON;
                case "tháng", "phòng", "phòng/tháng", "cố định" -> FIXED_PER_ROOM;
                default -> null;
            };
        }

        public RoomUtilityReading.WaterMode toLegacyMode() {
            return switch (this) {
                case METER_BASED -> RoomUtilityReading.WaterMode.METER;
                case PER_PERSON -> RoomUtilityReading.WaterMode.PER_PERSON;
                case FIXED_PER_ROOM -> RoomUtilityReading.WaterMode.FIXED;
            };
        }

        public static WaterCalculationMethod fromLegacyMode(RoomUtilityReading.WaterMode mode) {
            if (mode == null) return null;
            return switch (mode) {
                case METER -> METER_BASED;
                case PER_PERSON -> PER_PERSON;
                case FIXED -> FIXED_PER_ROOM;
            };
        }
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "property_id", nullable = false)
    private Integer propertyId;

    @Column(name = "owner_id", nullable = false)
    private Integer ownerId;

    @Column(name = "electricity_unit_price", precision = 12, scale = 0)
    private BigDecimal electricityUnitPrice;

    @Enumerated(EnumType.STRING)
    @Column(name = "water_calculation_method", length = 20)
    private WaterCalculationMethod waterCalculationMethod;

    @Column(name = "water_unit_price", precision = 12, scale = 0)
    private BigDecimal waterUnitPrice;

    @Column(name = "water_minimum_cubic_meters", precision = 9, scale = 3)
    private BigDecimal waterMinimumCubicMeters;

    @Column(name = "effective_from", nullable = false)
    private LocalDate effectiveFrom;

    @Column(name = "effective_to")
    private LocalDate effectiveTo;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
