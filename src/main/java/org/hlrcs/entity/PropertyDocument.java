/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Ánh xạ «PropertyDocument» tới bảng «property_documents».
 * Được tham chiếu từ «PropertyDocumentRepository.java», «PropertyRegistrationService.java», «AutomaticPropertyVerificationTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PropertyDocument», «fillFileSize».
 * PropertyDocument.java · F01539 · docs/modules/M03.md. Bảng liên quan gồm property_documents.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;

/* Biểu diễn bản ghi nhà trọ · tài liệu được JPA ánh xạ tới bảng «property_documents». */
@Entity
@Table(name = "property_documents")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PropertyDocument {

    /* Định danh bản ghi trong bảng «property_documents». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "document_id")
    private Integer documentId;

    /* Liên kết «PropertyRegistration» bằng cột «registration_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "registration_id", nullable = false)
    private PropertyRegistration registration;

    /* Lưu tài liệu · loại trong cột «document_type». */
    @Column(name = "document_type")
    private String documentType;

    /* Lưu tài liệu trong cột «document_url». */
    @Column(name = "document_url")
    private String documentUrl;

    /* Lưu xác minh trong cột «verification_status». */
    @Column(name = "verification_status")
    private String verificationStatus;

    /* Lưu giá trị «fileName» trong cột «file_name». */
    @Column(name = "file_name")
    private String fileName;

    /* Lưu loại trong cột «content_type». */
    @Column(name = "content_type")
    private String contentType;

    /* Lưu giá trị «fileSize» trong cột «file_size». */
    @Column(name = "file_size")
    private Long fileSize;

    /* Lưu giá trị «archivedAt» trong cột «archived_at». */
    @Column(columnDefinition = "DATETIME(6)")
    private java.time.LocalDateTime archivedAt;

    /* Lưu giá trị «uploadedAt» trong cột «uploaded_at». */
    @org.hibernate.annotations.CreationTimestamp
    @Column(name = "uploaded_at", updatable = false, columnDefinition = "DATETIME(6)")
    private java.time.LocalDateTime uploadedAt;

    /* Xử lý «fillFileSize» trong phạm vi nhà trọ · tài liệu. */
    @PrePersist
    void fillFileSize() {
        if (fileSize == null && fileContent != null) fileSize = (long) fileContent.length;
    }

    /* Lưu giá trị «fileContent» trong cột «file_content». Chỉ tham chiếu giá trị qua luồng xử lý được phép. */
    @Lob
    @Basic(fetch = FetchType.LAZY)
    @Column(name = "file_content", columnDefinition = "LONGBLOB")
    private byte[] fileContent;
}
