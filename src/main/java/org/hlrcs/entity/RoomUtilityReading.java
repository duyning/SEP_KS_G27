/*
 * Module Điện, nước và phí dịch vụ · Backend Spring Boot.
 * Ánh xạ «RoomUtilityReading» tới bảng «room_utility_readings».
 * Được tham chiếu từ «RoomUtilityRequest.java», «RoomUtilityReadingRepository.java», «BillingTestDataService.java», «BillingNotificationService.java», «PropertyUtilityConfigService.java», «RoomBillingService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomUtilityReading», «WaterMode», «ReadingStatus», «effectiveElectricityStatus», «effectiveWaterStatus», «effectiveElectricityReadOn», «effectiveWaterReadOn».
 * RoomUtilityReading.java · F01571 · docs/modules/M01.md. Bảng liên quan gồm room_utility_readings.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;

/*
 * Biểu diễn bản ghi phòng · điện nước · chỉ số được JPA ánh xạ tới bảng «room_utility_readings».
 * Khai báo ràng buộc duy nhất qua @Table. Xem tập cột trong annotation.
 */
@Entity
@Table(name = "room_utility_readings",
        uniqueConstraints = @UniqueConstraint(name = "uk_room_utility_tenancy_month", columnNames = {"tenancy_id", "billing_month"}),
        indexes = @Index(name = "ix_room_utility_room_month", columnList = "room_id,billing_month"))
@Getter
@Setter
public class RoomUtilityReading {
    /* Tập giá trị được dùng cho nước trong các phép so sánh hoặc chuyển trạng thái. */
    /* WaterMode · METER — tính chênh lệch chỉ số · PER_PERSON — theo số người · FIXED — số lượng tính tiền bằng một. */
    public enum WaterMode { METER, PER_PERSON, FIXED }
    /* Tập giá trị được dùng cho chỉ số trong các phép so sánh hoặc chuyển trạng thái. */
    /* ReadingStatus · UNRECORDED — chưa ghi chỉ số · SAVED — đã lưu · FINALIZED — đã chốt. */
    public enum ReadingStatus { UNRECORDED, SAVED, FINALIZED }

    /* Định danh bản ghi trong bảng «room_utility_readings». */
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    /* Lưu giá trị «revision» trong cột «revision». */
    @Version
    private Long revision;
    /* Lưu đợt thuê trong cột «tenancy_id». Cột được khai báo không nhận NULL. */
    @Column(name = "tenancy_id", nullable = false)
    private Long tenancyId;
    /* Lưu phòng cần xử lý trong cột «room_id». Cột được khai báo không nhận NULL. */
    @Column(name = "room_id", nullable = false)
    private Integer roomId;
    /* Lưu chủ sở hữu trong cột «owner_id». Cột được khai báo không nhận NULL. */
    @Column(nullable = false)
    private Integer ownerId;
    /* Lưu hóa đơn và công nợ trong cột «billing_month». Cột được khai báo không nhận NULL. */
    @Column(name = "billing_month", nullable = false)
    private LocalDate billingMonth;
    /* Lưu giá trị «periodStart» trong cột «period_start». Cột được khai báo không nhận NULL. */
    @Column(nullable = false)
    private LocalDate periodStart;
    /* Lưu giá trị «readOn» trong cột «read_on». Cột được khai báo không nhận NULL. */
    @Column(nullable = false)
    private LocalDate readOn;
    /* Lưu điện trong cột «electricity_start». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, precision = 12, scale = 3)
    private BigDecimal electricityStart;
    /* Lưu điện trong cột «electricity_end». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, precision = 12, scale = 3)
    private BigDecimal electricityEnd;
    /* Lưu điện trong cột «electricity_rate». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, precision = 9, scale = 0)
    private BigDecimal electricityRate;
    /* Lưu điện trong cột «electricity_amount». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, precision = 20, scale = 0)
    private BigDecimal electricityAmount;
    /* Lưu điện trong cột «electricity_status». */
    @Enumerated(EnumType.STRING)
    @Column(name = "electricity_status", length = 16)
    private ReadingStatus electricityStatus;
    /* Lưu điện trong cột «electricity_read_on». */
    @Column(name = "electricity_read_on")
    private LocalDate electricityReadOn;
    /* Lưu điện trong cột «electricity_consumption». */
    @Column(name = "electricity_consumption", precision = 12, scale = 3)
    private BigDecimal electricityConsumption;
    /* Lưu điện trong cột «electricity_finalized_at». */
    @Column(name = "electricity_finalized_at")
    private Instant electricityFinalizedAt;
    /* Lưu nước trong cột «water_mode». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 14)
    private WaterMode waterMode;
    /* Lưu nước trong cột «water_start». */
    @Column(precision = 12, scale = 3)
    private BigDecimal waterStart;
    /* Lưu nước trong cột «water_end». */
    @Column(precision = 12, scale = 3)
    private BigDecimal waterEnd;
    /* Lưu nước trong cột «water_rate». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, precision = 9, scale = 0)
    private BigDecimal waterRate;
    /* Lưu người ở trong cột «occupant_count». */
    private Integer occupantCount;
    /* Lưu nước trong cột «water_amount». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, precision = 20, scale = 0)
    private BigDecimal waterAmount;
    /* Lưu nước trong cột «water_status». */
    @Enumerated(EnumType.STRING)
    @Column(name = "water_status", length = 16)
    private ReadingStatus waterStatus;
    /* Lưu nước trong cột «water_read_on». */
    @Column(name = "water_read_on")
    private LocalDate waterReadOn;
    /* Lưu nước trong cột «water_consumption». */
    @Column(name = "water_consumption", precision = 12, scale = 3)
    private BigDecimal waterConsumption;
    /* Lưu nước trong cột «water_finalized_at». */
    @Column(name = "water_finalized_at")
    private Instant waterFinalizedAt;
    /* Lưu thời điểm cập nhật trong cột «updated_at». */
    @UpdateTimestamp
    private LocalDateTime updatedAt;

    /*
     * Điểm dừng trong thân hàm gồm «(electricityStatus != null) → trả về sớm».
     * Trả về «ReadingStatus» với các giá trị trực tiếp như «electricityStatus».
     */
    public ReadingStatus effectiveElectricityStatus() {
        if (electricityStatus != null) return electricityStatus;
        return electricityEnd != null ? ReadingStatus.FINALIZED : ReadingStatus.UNRECORDED;
    }

    /*
     * Điểm dừng trong thân hàm gồm «(waterStatus != null) → trả về sớm».
     * Trả về «ReadingStatus» với các giá trị trực tiếp như «waterStatus».
     */
    public ReadingStatus effectiveWaterStatus() {
        if (waterStatus != null) return waterStatus;
        return waterMode != null ? ReadingStatus.FINALIZED : ReadingStatus.UNRECORDED;
    }

    /*
     * Xử lý «effectiveElectricityReadOn» trong phạm vi điện.
     * Trả về «LocalDate».
     */
    public LocalDate effectiveElectricityReadOn() {
        return electricityReadOn != null ? electricityReadOn : readOn;
    }

    /*
     * Xử lý «effectiveWaterReadOn» trong phạm vi nước.
     * Trả về «LocalDate».
     */
    public LocalDate effectiveWaterReadOn() {
        return waterReadOn != null ? waterReadOn : readOn;
    }

    /*
     * Thao tác chính đi qua «electricityEnd.subtract».
     * Trả về «BigDecimal» với các giá trị trực tiếp như «electricityConsumption», «null».
     * Điểm dừng trong thân hàm gồm «(electricityConsumption != null) → trả về sớm», «(electricityStart != null && electricityEnd != null) → trả về sớm».
     */
    public BigDecimal effectiveElectricityConsumption() {
        if (electricityConsumption != null) return electricityConsumption;
        if (electricityStart != null && electricityEnd != null) return electricityEnd.subtract(electricityStart);
        return null;
    }

    /*
     * Thao tác chính đi qua «waterEnd.subtract».
     * Trả về «BigDecimal» với các giá trị trực tiếp như «waterConsumption», «null».
     * Điểm dừng trong thân hàm gồm «(waterConsumption != null) → trả về sớm», «(waterMode == WaterMode.METER && waterStart != null && waterEnd != null) → trả về sớm».
     */
    public BigDecimal effectiveWaterConsumption() {
        if (waterConsumption != null) return waterConsumption;
        if (waterMode == WaterMode.METER && waterStart != null && waterEnd != null) return waterEnd.subtract(waterStart);
        return null;
    }
}
