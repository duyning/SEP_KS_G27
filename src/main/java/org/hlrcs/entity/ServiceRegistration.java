/*
 * Module Dịch vụ và xét duyệt · Backend Spring Boot.
 * Ánh xạ «ServiceRegistration» tới bảng «service_registrations».
 * Phụ thuộc nội bộ gồm «RegistrationStatus.java».
 * Được tham chiếu từ «ServiceRegistrationRepository.java», «ServiceRegistrationService.java», «ServicePublicationIsPublicUnitTest.java», «ServiceReviewUnitTests.java», «ServiceUpdateUnitTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServiceRegistration», «imageCount», «imageAt».
 * ServiceRegistration.java · F01581 · docs/modules/M12.md. Bảng liên quan gồm service_registrations.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hlrcs.entity.enums.RegistrationStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/* Biểu diễn bản ghi dịch vụ · đăng ký được JPA ánh xạ tới bảng «service_registrations». */
@Entity
@Table(name = "service_registrations")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ServiceRegistration {

    /* Định danh bản ghi trong bảng «service_registrations». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "registration_id")
    private Integer registrationId;

    /* Liên kết «User» bằng cột «user_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    /* Liên kết «ServiceCategory» bằng cột «category_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", nullable = false)
    private ServiceCategory category;

    /* Lưu dịch vụ trong cột «service_name». Cột được khai báo không nhận NULL. */
    @Column(name = "service_name", nullable = false)
    private String serviceName;

    /* Lưu giá trị «contactInfo» trong cột «contact_info». */
    @Column(name = "contact_info")
    private String contactInfo;

    /* Lưu giá trị «applicantName» trong cột «applicant_name». */
    @Column(name = "applicant_name", length = 100)
    private String applicantName;

    /* Lưu email trong cột «contact_email». */
    @Column(name = "contact_email")
    private String contactEmail;

    /* Lưu loại trong cột «pricing_type». */
    @Column(name = "pricing_type", length = 20)
    private String pricingType;

    /* Lưu dịch vụ trong cột «service_area». */
    @Column(name = "service_area", length = 500)
    private String serviceArea;

    /* Lưu dịch vụ trong cột «custom_service_areas». */
    @Column(name = "custom_service_areas", length = 600)
    private String customServiceAreas;

    /* Lưu đơn giá trong cột «price». */
    @Column(name = "price", precision = 12, scale = 2)
    private BigDecimal price;

    /* Lưu giá trị «priceUnit» trong cột «price_unit». */
    @Column(name = "price_unit", length = 20)
    private String priceUnit;

    /* Lưu mô tả trong cột «description». */
    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    /* Lưu trạng thái trong cột «status». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private RegistrationStatus status;

    /* Liên kết «User» bằng cột «reviewed_by». */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reviewed_by")
    private User reviewer;

    /* Liên kết «User» bằng cột «assigned_staff_id». */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_staff_id")
    private User assignedStaff;

    /* Lưu giá trị «assignedAt» trong cột «assigned_at». */
    @Column(name = "assigned_at")
    private LocalDateTime assignedAt;

    /* Lưu giá trị «capabilityDecision» trong cột «capability_decision». */
    @Column(name = "capability_decision", length = 20)
    private String capabilityDecision;

    /* Lưu giá trị «listingDecision» trong cột «listing_decision». */
    @Column(name = "listing_decision", length = 20)
    private String listingDecision;

    /* Lưu giá trị «reasonNote» trong cột «reason_note». */
    @Column(name = "reason_note", columnDefinition = "TEXT")
    private String reasonNote;

    /* Lưu thời điểm tạo trong cột «created_at». */
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    /* Lưu giá trị «reviewedAt» trong cột «reviewed_at». */
    @Column(name = "reviewed_at")
    private LocalDateTime reviewedAt;

    /* Lưu giá trị «revision» trong cột «revision». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, columnDefinition = "integer default 0")
    @Builder.Default
    private int revision = 0;

    /* Lưu giá trị «requestedChanges» trong cột «requested_changes». */
    @Column(columnDefinition = "TEXT")
    private String requestedChanges;

    /* Lưu giá trị «supplementRequestedAt» trong cột «supplement_requested_at». */
    private LocalDateTime supplementRequestedAt;
    /* Lưu giá trị «resubmittedAt» trong cột «resubmitted_at». */
    private LocalDateTime resubmittedAt;

    /* Lưu giá trị «resubmissionNote» trong cột «resubmission_note». */
    @Column(length = 2000)
    private String resubmissionNote;

    /* Liên kết «Service» bằng cột «target_service_id». */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "target_service_id")
    private Service targetService;

    /* Lưu giá trị «operation» trong cột «operation». */
    @Builder.Default
    @Column(length = 20)
    private String operation = "CREATE";

    /* Lưu dịch vụ trong cột «service_revision». */
    private Integer serviceRevision;

    /* Lưu giá trị «imageContent» trong cột «image_content». */
    @Lob
    @Column(columnDefinition = "LONGBLOB")
    private byte[] imageContent;

    /* Lưu loại trong cột «image_content_type». */
    @Column(length = 100)
    private String imageContentType;

    /* Lưu giá trị «additionalImages» trong cột «additional_images». */
    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(name = "service_registration_images", joinColumns = @JoinColumn(name = "registration_id"))
    @OrderColumn(name = "image_position")
    @Builder.Default
    private java.util.List<ServiceImage> additionalImages = new java.util.ArrayList<>();

    /*
     * Thao tác chính đi qua «additionalImages.size».
     * Trả về «int».
     * Điểm gọi trong mã gồm «ServiceRegistration.imageAt».
     */
    public int imageCount() { return imageContent == null ? 0 : 1 + additionalImages.size(); }

    /*
     * Thao tác chính đi qua «imageCount», «additionalImages.get».
     * Đầu vào gồm «index» (int).
     * Trả về «ServiceImage».
     * Có nhánh phát sinh «org.hlrcs.exception.ResourceNotFoundException».
     * Điểm dừng trong thân hàm gồm «(index < 0 || index >= imageCount()) → dừng bằng ngoại lệ».
     */
    public ServiceImage imageAt(int index) {
        if (index < 0 || index >= imageCount()) throw new org.hlrcs.exception.ResourceNotFoundException("Không tìm thấy ảnh dịch vụ.");
        return index == 0 ? new ServiceImage(imageContent, imageContentType) : additionalImages.get(index - 1);
    }
}
