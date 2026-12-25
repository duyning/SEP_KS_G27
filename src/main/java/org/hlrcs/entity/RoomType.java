/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Ánh xạ «RoomType» tới bảng «room_types».
 * Được tham chiếu từ «RoomTypeRepository.java», «AccommodationService.java», «HostDashboardService.java», «HostRoomTypeService.java», «PropertyUtilityConfigService.java», «PublicAccommodationPolicy.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomType».
 * RoomType.java · F01565 · docs/modules/M05.md. Bảng liên quan gồm room_types.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/* Biểu diễn bản ghi phòng · loại được JPA ánh xạ tới bảng «room_types». */
@Entity
@Table(name = "room_types")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RoomType {

    /* Định danh bản ghi trong bảng «room_types». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "room_type_id")
    private Integer roomTypeId;

    /* Liên kết «Property» bằng cột «property_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "property_id", nullable = false)
    private Property property;

    /* Lưu phòng · loại trong cột «room_type». Cột được khai báo không nhận NULL. */
    @Column(name = "room_type", nullable = false)
    private String roomType;

    /* Lưu đơn giá trong cột «price». */
    @Column(name = "price", precision = 12, scale = 2)
    private BigDecimal price;

    /* Lưu giá trị «areaSqm» trong cột «area_sqm». */
    @Column(name = "area_sqm")
    private Float areaSqm;

    /* Lưu dịch vụ trong cột «service_price». */
    @Column(name = "service_price", precision = 12, scale = 2)
    private BigDecimal servicePrice;

    /* Lưu mô tả trong cột «description». */
    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    /* Lưu giá trị «capacity» trong cột «capacity». */
    private Integer capacity;

    // Null for legacy/unconfirmed inventory. Never inferred from updatedAt.
    /* Lưu giá trị «availabilityConfirmedAt» trong cột «availability_confirmed_at». */
    private java.time.Instant availabilityConfirmedAt;

    /* Liên kết «User» bằng cột «availability_confirmed_by». */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "availability_confirmed_by")
    private User availabilityConfirmedBy;

    /* Lưu đặt cọc trong cột «deposit». */
    @Column(precision = 12, scale = 2)
    private BigDecimal deposit;

    /* Lưu giá trị «imageUrl» trong cột «image_url». */
    @Column(length = 1000)
    private String imageUrl;

    /* Lưu giá trị «amenitiesJson» trong cột «amenities_json». */
    @Column(columnDefinition = "TEXT")
    private String amenitiesJson;

    /* Lưu điện trong cột «electricity_price». */
    @Column(precision = 12, scale = 2)
    private BigDecimal electricityPrice;

    /* Lưu nước trong cột «water_price». */
    @Column(precision = 12, scale = 2)
    private BigDecimal waterPrice;

    /* Lưu nước trong cột «water_calculation_method». */
    @Enumerated(EnumType.STRING)
    @org.hibernate.annotations.JdbcTypeCode(org.hibernate.type.SqlTypes.VARCHAR)
    @Column(name = "water_calculation_method", length = 20)
    private PropertyUtilityConfig.WaterCalculationMethod waterCalculationMethod;

    /* Lưu giá trị «internetPrice» trong cột «internet_price». */
    @Column(precision = 12, scale = 2)
    private BigDecimal internetPrice;

    /* Lưu thời điểm tạo trong cột «created_at». */
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    /* Lưu thời điểm cập nhật trong cột «updated_at». */
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
