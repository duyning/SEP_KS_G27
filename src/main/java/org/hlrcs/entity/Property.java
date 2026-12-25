/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Ánh xạ «Property» tới bảng «properties».
 * Được tham chiếu từ «PropertyRepository.java», «AccommodationService.java», «HostPropertyService.java», «HostRoomTypeService.java», «IncidentMessagingContextResolver.java», «InvoiceTransferContentService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «Property».
 * Property.java · F01536 · docs/modules/M05.md. Bảng liên quan gồm properties.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

/* Biểu diễn bản ghi nhà trọ được JPA ánh xạ tới bảng «properties». */
@Entity
@Table(name = "properties")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Property {

    /* Định danh bản ghi trong bảng «properties». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "property_id")
    private Integer propertyId;

    /* Liên kết «User» bằng cột «owner_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;

    /* Liên kết «PropertyRegistration» bằng cột «registration_id». */
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "registration_id")
    private PropertyRegistration registration;

    /* Lưu tên trong cột «name». Cột được khai báo không nhận NULL. */
    @Column(name = "name", nullable = false)
    private String name;

    /* Lưu địa chỉ trong cột «address». */
    @Column(name = "address")
    private String address;

    /* Lưu giá trị «contactInfo» trong cột «contact_info». */
    @Column(name = "contact_info")
    private String contactInfo;

    /* Lưu Google · bản đồ trong cột «google_map_link». */
    @Column(name = "google_map_link")
    private String googleMapLink;

    /* Lưu mô tả trong cột «description». */
    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    /* Lưu trạng thái trong cột «status». */
    @Column(name = "status")
    private String status;

    /* Lưu giá trị «reverificationRequired» trong cột «reverification_required». Cột được khai báo không nhận NULL. */
    @Builder.Default
    @Column(nullable = false, columnDefinition = "BOOLEAN DEFAULT FALSE")
    private boolean reverificationRequired = false;

    /* Lưu giá trị «reverificationReasonsJson» trong cột «reverification_reasons_json». */
    @Column(columnDefinition = "TEXT")
    private String reverificationReasonsJson;

    /* Lưu thời điểm tạo trong cột «created_at». */
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    /* Lưu thời điểm cập nhật trong cột «updated_at». */
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
