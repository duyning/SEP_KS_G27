/*
 * Module Điện, nước và phí dịch vụ · Backend Spring Boot.
 * Ánh xạ «RoomUtilityMeterBaseline» tới bảng «room_utility_meter_baselines».
 * Được tham chiếu từ «UtilityModuleController.java», «RoomBillingRequest.java», «UtilityModuleRequest.java», «RoomBillRepository.java», «RoomUtilityMeterBaselineRepository.java», «BillingTestDataService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomUtilityMeterBaseline», «UtilityType», «Kind».
 * RoomUtilityMeterBaseline.java · F01570 · docs/modules/M01.md. Bảng liên quan gồm room_utility_meter_baselines.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/* Biểu diễn bản ghi phòng · điện nước được JPA ánh xạ tới bảng «room_utility_meter_baselines». */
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

    /* Tập giá trị được dùng cho điện nước · loại trong các phép so sánh hoặc chuyển trạng thái. */
    public enum UtilityType {
        /* ELECTRICITY — điện. */
        ELECTRICITY,
        /* WATER — nước. */
        WATER
    }

    /* Tập giá trị được dùng cho «Kind» trong các phép so sánh hoặc chuyển trạng thái. */
    public enum Kind {
        /* INITIAL — mốc ban đầu. */
        INITIAL,
        /* REPLACEMENT — thay thế. */
        REPLACEMENT,
        /* ADJUSTMENT — điều chỉnh. */
        ADJUSTMENT
    }

    /* Định danh bản ghi trong bảng «room_utility_meter_baselines». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /* Lưu nhà trọ trong cột «property_id». Cột được khai báo không nhận NULL. */
    @Column(name = "property_id", nullable = false)
    private Integer propertyId;

    /* Lưu phòng cần xử lý trong cột «room_id». Cột được khai báo không nhận NULL. */
    @Column(name = "room_id", nullable = false)
    private Integer roomId;

    /* Lưu chủ sở hữu trong cột «owner_id». Cột được khai báo không nhận NULL. */
    @Column(name = "owner_id", nullable = false)
    private Integer ownerId;

    /* Lưu đợt thuê trong cột «tenancy_id». */
    @Column(name = "tenancy_id")
    private Long tenancyId;

    /* Lưu hợp đồng trong cột «contract_id». */
    @Column(name = "contract_id")
    private Long contractId;

    /* Lưu điện nước · loại trong cột «utility_type». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @Column(name = "utility_type", nullable = false, length = 16)
    private UtilityType utilityType;

    /* Lưu giá trị «kind» trong cột «kind». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @Column(name = "kind", nullable = false, length = 16)
    private Kind kind;

    /* Lưu giá trị «effectiveDate» trong cột «effective_date». Cột được khai báo không nhận NULL. */
    @Column(name = "effective_date", nullable = false)
    private LocalDate effectiveDate;

    /* Lưu chỉ số trong cột «old_meter_final_reading». */
    @Column(name = "old_meter_final_reading", precision = 12, scale = 3)
    private BigDecimal oldMeterFinalReading;

    /* Lưu chỉ số trong cột «new_meter_start_reading». Cột được khai báo không nhận NULL. */
    @Column(name = "new_meter_start_reading", nullable = false, precision = 12, scale = 3)
    private BigDecimal newMeterStartReading;

    /* Lưu lý do trong cột «reason». */
    @Column(name = "reason", length = 300)
    private String reason;

    /* Lưu giá trị «recordedAt» trong cột «recorded_at». */
    @CreationTimestamp
    @Column(name = "recorded_at", updatable = false)
    private LocalDateTime recordedAt;
}
