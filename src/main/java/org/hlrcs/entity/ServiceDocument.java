/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Ánh xạ «ServiceDocument» tới bảng «service_documents».
 * Được tham chiếu từ «ServiceDocumentRepository.java», «ServiceIdentityPolicy.java», «ServiceRegistrationService.java», «ServiceReviewUnitTests.java», «ServiceUpdateUnitTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServiceDocument».
 * ServiceDocument.java · F01578 · docs/modules/M03.md. Bảng liên quan gồm service_documents.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;

/* Biểu diễn bản ghi dịch vụ · tài liệu được JPA ánh xạ tới bảng «service_documents». */
@Entity
@Table(name = "service_documents")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ServiceDocument {

    /* Định danh bản ghi trong bảng «service_documents». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "document_id")
    private Integer documentId;

    /* Liên kết «ServiceRegistration» bằng cột «registration_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "registration_id", nullable = false)
    private ServiceRegistration registration;

    /* Lưu tài liệu trong cột «document_name». */
    @Column(name = "document_name")
    private String documentName;

    // Null denotes a legacy/general document, never proof of either identity side.
    /* Lưu tài liệu · loại trong cột «document_type». */
    @Column(name = "document_type", length = 30)
    private String documentType;

    /* Lưu tài liệu trong cột «document_url». */
    @Column(name = "document_url")
    private String documentUrl;

    /* Lưu xác minh trong cột «verification_status». */
    @Column(name = "verification_status")
    private String verificationStatus;

    /* Lưu loại trong cột «content_type». */
    @Column(name = "content_type", length = 100)
    private String contentType;

    /* Lưu giá trị «fileContent» trong cột «file_content». Chỉ tham chiếu giá trị qua luồng xử lý được phép. */
    @Lob
    @Column(name = "file_content", columnDefinition = "LONGBLOB")
    private byte[] fileContent;
}
