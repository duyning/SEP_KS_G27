/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Ánh xạ «PropertyRegistration» tới bảng «property_registrations».
 * Phụ thuộc nội bộ gồm «RegistrationStatus.java».
 * Được tham chiếu từ «PropertyRegistrationResponse.java», «PropertyRegistrationRepository.java», «AutomaticPropertyVerification.java», «HostPropertyService.java», «LandlordIdentityReader.java», «PropertyRegistrationService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PropertyRegistration».
 * PropertyRegistration.java · F01546 · docs/modules/M05.md. Bảng liên quan gồm property_registrations.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hlrcs.entity.enums.RegistrationStatus;

import java.time.LocalDateTime;

/* Biểu diễn bản ghi nhà trọ · đăng ký được JPA ánh xạ tới bảng «property_registrations». */
@Entity
@Table(name = "property_registrations", indexes = @Index(name = "idx_property_assignment_queue", columnList = "assigned_staff_id,created_at"))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PropertyRegistration {

    /* Định danh bản ghi trong bảng «property_registrations». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "registration_id")
    private Integer registrationId;

    /* Liên kết «User» bằng cột «user_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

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

    /* Lưu trạng thái trong cột «status». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @org.hibernate.annotations.JdbcTypeCode(org.hibernate.type.SqlTypes.VARCHAR)
    @Column(name = "status", nullable = false, length = 50)
    private RegistrationStatus status;

    // A change request references a published property without replacing its approved registration.
    /* Lưu nhà trọ trong cột «target_property_id». */
    private Integer targetPropertyId;
    /* Lưu đăng ký trong cột «base_registration_id». */
    private Integer baseRegistrationId;
    /* Lưu chủ trọ · đăng ký mới trong cột «host_onboarding». Cột được khai báo không nhận NULL. */
    @Builder.Default
    @Column(nullable = false, columnDefinition = "boolean default false")
    private boolean hostOnboarding = false;
    /* Lưu giá trị «reverificationReasonsJson» trong cột «reverification_reasons_json». */
    @Column(columnDefinition = "TEXT")
    private String reverificationReasonsJson;
    /* Lưu giá trị «requestedFieldsJson» trong cột «requested_fields_json». */
    @Column(columnDefinition = "TEXT")
    private String requestedFieldsJson;
    /* Lưu giá trị «fieldNotesJson» trong cột «field_notes_json». */
    @Column(columnDefinition = "TEXT")
    private String fieldNotesJson;
    /* Lưu giá trị «submittedAt» trong cột «submitted_at». */
    @Column(columnDefinition = "DATETIME(6)")
    private LocalDateTime submittedAt;

    /* Liên kết «User» bằng cột «reviewed_by». */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reviewed_by")
    private User reviewer;

    // Responsibility is independent of the actor who recorded the last decision.
    /* Liên kết «User» bằng cột «assigned_staff_id». */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_staff_id")
    private User assignedStaff;

    /* Lưu giá trị «assignmentVersion» trong cột «assignment_version». Cột được khai báo không nhận NULL. */
    @Builder.Default
    @Column(name = "assignment_version", nullable = false, columnDefinition = "BIGINT DEFAULT 0")
    private long assignmentVersion = 0;

    /* Lưu giá trị «reasonNote» trong cột «reason_note». */
    @Column(name = "reason_note", columnDefinition = "TEXT")
    private String reasonNote;

    /* Lưu đăng ký trong cột «registration_details». */
    @Column(name = "registration_details", columnDefinition = "TEXT")
    private String registrationDetails;

    /* Lưu giá trị «reviewedAt» trong cột «reviewed_at». */
    @Column(name = "reviewed_at")
    private LocalDateTime reviewedAt;

    /* Lưu xác minh trong cột «official_verification_reference». */
    @Column(name = "official_verification_reference", length = 128)
    private String officialVerificationReference;

    /* Lưu thời điểm tạo trong cột «created_at». */
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
