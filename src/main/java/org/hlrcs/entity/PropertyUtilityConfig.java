/*
 * Module Điện, nước và phí dịch vụ · Backend Spring Boot.
 * Ánh xạ «PropertyUtilityConfig» tới bảng «property_utility_configs».
 * Được tham chiếu từ «RoomTypeRequest.java», «UtilityModuleRequest.java», «AccommodationSummary.java», «HostRoomTypesResponse.java», «PropertyUtilityConfigRepository.java», «PropertyUtilityConfigService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PropertyUtilityConfig», «WaterCalculationMethod», «fromContractUnit», «toLegacyMode», «fromLegacyMode».
 * PropertyUtilityConfig.java · F01548 · docs/modules/M01.md. Bảng liên quan gồm property_utility_configs.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/*
 * Biểu diễn bản ghi nhà trọ · điện nước được JPA ánh xạ tới bảng «property_utility_configs».
 * Khai báo ràng buộc duy nhất qua @Table. Xem tập cột trong annotation.
 */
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

    /* Tập giá trị được dùng cho nước trong các phép so sánh hoặc chuyển trạng thái. */
    public enum WaterCalculationMethod {
        /* METER_BASED — theo chênh lệch đồng hồ. */
        METER_BASED,
        /* PER_PERSON — theo số người. */
        PER_PERSON,
        /* FIXED_PER_ROOM — một mức cố định cho phòng. */
        FIXED_PER_ROOM;

        /*
         * Thao tác chính đi qua «unit.strip».
         * Đầu vào gồm «unit» (String).
         * Trả về «WaterCalculationMethod» với các giá trị trực tiếp như «null».
         * Điểm dừng trong thân hàm gồm «(unit == null) → trả về sớm».
         * Điểm gọi trong mã gồm «UtilityModuleService.resolveWaterTerms».
         */
        public static WaterCalculationMethod fromContractUnit(String unit) {
            if (unit == null) return null;
            return switch (unit.strip().toLowerCase(java.util.Locale.ROOT)) {
                case "m³", "m3", "m^3", "khối" -> METER_BASED;
                case "người", "người/tháng" -> PER_PERSON;
                case "tháng", "phòng", "phòng/tháng", "cố định" -> FIXED_PER_ROOM;
                default -> null;
            };
        }

        /*
         * Chuẩn hóa hoặc chuyển đổi «toLegacyMode» trong phạm vi nước.
         * Trả về «RoomUtilityReading.WaterMode».
         * Điểm gọi trong mã gồm «UtilityModuleService.saveWater», «UtilityModuleService.buildWaterRow».
         */
        public RoomUtilityReading.WaterMode toLegacyMode() {
            return switch (this) {
                case METER_BASED -> RoomUtilityReading.WaterMode.METER;
                case PER_PERSON -> RoomUtilityReading.WaterMode.PER_PERSON;
                case FIXED_PER_ROOM -> RoomUtilityReading.WaterMode.FIXED;
            };
        }

        /*
         * Điểm dừng trong thân hàm gồm «(mode == null) → trả về sớm».
         * Đầu vào gồm «mode» (RoomUtilityReading.WaterMode).
         * Trả về «WaterCalculationMethod» với các giá trị trực tiếp như «null».
         * Điểm gọi trong mã gồm «UtilityModuleService.history», «UtilityModuleService.buildWaterRow».
         */
        public static WaterCalculationMethod fromLegacyMode(RoomUtilityReading.WaterMode mode) {
            if (mode == null) return null;
            return switch (mode) {
                case METER -> METER_BASED;
                case PER_PERSON -> PER_PERSON;
                case FIXED -> FIXED_PER_ROOM;
            };
        }
    }

    /* Định danh bản ghi trong bảng «property_utility_configs». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /* Lưu nhà trọ trong cột «property_id». Cột được khai báo không nhận NULL. */
    @Column(name = "property_id", nullable = false)
    private Integer propertyId;

    /* Lưu chủ sở hữu trong cột «owner_id». Cột được khai báo không nhận NULL. */
    @Column(name = "owner_id", nullable = false)
    private Integer ownerId;

    /* Lưu điện trong cột «electricity_unit_price». */
    @Column(name = "electricity_unit_price", precision = 12, scale = 0)
    private BigDecimal electricityUnitPrice;

    /* Lưu nước trong cột «water_calculation_method». */
    @Enumerated(EnumType.STRING)
    @Column(name = "water_calculation_method", length = 20)
    private WaterCalculationMethod waterCalculationMethod;

    /* Lưu nước trong cột «water_unit_price». */
    @Column(name = "water_unit_price", precision = 12, scale = 0)
    private BigDecimal waterUnitPrice;

    /* Lưu nước trong cột «water_minimum_cubic_meters». */
    @Column(name = "water_minimum_cubic_meters", precision = 9, scale = 3)
    private BigDecimal waterMinimumCubicMeters;

    /* Lưu giá trị «effectiveFrom» trong cột «effective_from». Cột được khai báo không nhận NULL. */
    @Column(name = "effective_from", nullable = false)
    private LocalDate effectiveFrom;

    /* Lưu giá trị «effectiveTo» trong cột «effective_to». */
    @Column(name = "effective_to")
    private LocalDate effectiveTo;

    /* Lưu thời điểm tạo trong cột «created_at». */
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    /* Lưu thời điểm cập nhật trong cột «updated_at». */
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
