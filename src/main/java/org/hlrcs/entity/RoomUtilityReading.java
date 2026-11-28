package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "room_utility_readings",
        uniqueConstraints = @UniqueConstraint(name = "uk_room_utility_tenancy_month", columnNames = {"tenancy_id", "billing_month"}),
        indexes = @Index(name = "ix_room_utility_room_month", columnList = "room_id,billing_month"))
@Getter
@Setter
public class RoomUtilityReading {
    public enum WaterMode { METER, PER_PERSON, FIXED }
    public enum ReadingStatus { UNRECORDED, SAVED, FINALIZED }

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Version
    private Long revision;
    @Column(name = "tenancy_id", nullable = false)
    private Long tenancyId;
    @Column(name = "room_id", nullable = false)
    private Integer roomId;
    @Column(nullable = false)
    private Integer ownerId;
    @Column(name = "billing_month", nullable = false)
    private LocalDate billingMonth;
    @Column(nullable = false)
    private LocalDate periodStart;
    @Column(nullable = false)
    private LocalDate readOn;
    @Column(nullable = false, precision = 12, scale = 3)
    private BigDecimal electricityStart;
    @Column(nullable = false, precision = 12, scale = 3)
    private BigDecimal electricityEnd;
    @Column(nullable = false, precision = 9, scale = 0)
    private BigDecimal electricityRate;
    @Column(nullable = false, precision = 20, scale = 0)
    private BigDecimal electricityAmount;
    @Enumerated(EnumType.STRING)
    @Column(name = "electricity_status", length = 16)
    private ReadingStatus electricityStatus;
    @Column(name = "electricity_read_on")
    private LocalDate electricityReadOn;
    @Column(name = "electricity_consumption", precision = 12, scale = 3)
    private BigDecimal electricityConsumption;
    @Column(name = "electricity_finalized_at")
    private Instant electricityFinalizedAt;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 14)
    private WaterMode waterMode;
    @Column(precision = 12, scale = 3)
    private BigDecimal waterStart;
    @Column(precision = 12, scale = 3)
    private BigDecimal waterEnd;
    @Column(nullable = false, precision = 9, scale = 0)
    private BigDecimal waterRate;
    private Integer occupantCount;
    @Column(nullable = false, precision = 20, scale = 0)
    private BigDecimal waterAmount;
    @Enumerated(EnumType.STRING)
    @Column(name = "water_status", length = 16)
    private ReadingStatus waterStatus;
    @Column(name = "water_read_on")
    private LocalDate waterReadOn;
    @Column(name = "water_consumption", precision = 12, scale = 3)
    private BigDecimal waterConsumption;
    @Column(name = "water_finalized_at")
    private Instant waterFinalizedAt;
    @UpdateTimestamp
    private LocalDateTime updatedAt;

    public ReadingStatus effectiveElectricityStatus() {
        if (electricityStatus != null) return electricityStatus;
        return electricityEnd != null ? ReadingStatus.FINALIZED : ReadingStatus.UNRECORDED;
    }

    public ReadingStatus effectiveWaterStatus() {
        if (waterStatus != null) return waterStatus;
        return waterMode != null ? ReadingStatus.FINALIZED : ReadingStatus.UNRECORDED;
    }

    public LocalDate effectiveElectricityReadOn() {
        return electricityReadOn != null ? electricityReadOn : readOn;
    }

    public LocalDate effectiveWaterReadOn() {
        return waterReadOn != null ? waterReadOn : readOn;
    }

    public BigDecimal effectiveElectricityConsumption() {
        if (electricityConsumption != null) return electricityConsumption;
        if (electricityStart != null && electricityEnd != null) return electricityEnd.subtract(electricityStart);
        return null;
    }

    public BigDecimal effectiveWaterConsumption() {
        if (waterConsumption != null) return waterConsumption;
        if (waterMode == WaterMode.METER && waterStart != null && waterEnd != null) return waterEnd.subtract(waterStart);
        return null;
    }
}
