/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Ánh xạ «ContractDocumentVersion» tới bảng «contract_document_versions».
 * Được tham chiếu từ «ContractDocumentVersionRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ContractDocumentVersion».
 * ContractDocumentVersion.java · F01415 · docs/modules/M03.md. Bảng liên quan gồm contract_document_versions.
 */
package org.hlrcs.document.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/*
 * Biểu diễn bản ghi hợp đồng · tài liệu được JPA ánh xạ tới bảng «contract_document_versions».
 * Khai báo ràng buộc duy nhất qua @Table. Xem tập cột trong annotation.
 */
@Entity
@Table(
        name = "contract_document_versions",
        uniqueConstraints = @UniqueConstraint(name = "uk_contract_doc_ver", columnNames = {"contract_id", "version_number"}),
        indexes = @Index(name = "ix_contract_doc_ver_owner", columnList = "owner_user_id,contract_id")
)
@Getter
@Setter
@NoArgsConstructor
public class ContractDocumentVersion {
    /* Định danh bản ghi trong bảng «contract_document_versions». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /* Lưu hợp đồng trong cột «contract_id». Cột được khai báo không nhận NULL. */
    @Column(name = "contract_id", nullable = false)
    private Long contractId;

    /* Lưu tài khoản trong cột «owner_user_id». Cột được khai báo không nhận NULL. */
    @Column(name = "owner_user_id", nullable = false)
    private Integer ownerUserId;

    /* Lưu giá trị «versionNumber» trong cột «version_number». Cột được khai báo không nhận NULL. */
    @Column(name = "version_number", nullable = false)
    private Integer versionNumber;

    /* Lưu giá trị «templateCode» trong cột «template_code». Cột được khai báo không nhận NULL. */
    @Column(name = "template_code", nullable = false, length = 80)
    private String templateCode;

    /* Lưu giá trị «templateVersion» trong cột «template_version». Cột được khai báo không nhận NULL. */
    @Column(name = "template_version", nullable = false)
    private Integer templateVersion = 1;

    /* Lưu giá trị «docxStorageKey» trong cột «docx_storage_key». Cột được khai báo không nhận NULL. */
    @Column(name = "docx_storage_key", nullable = false, length = 255)
    private String docxStorageKey;

    /* Lưu giá trị «pdfStorageKey» trong cột «pdf_storage_key». */
    @Column(name = "pdf_storage_key", length = 255)
    private String pdfStorageKey;

    /* Lưu giá trị «docxSha256» trong cột «docx_sha256». Cột được khai báo không nhận NULL. */
    @Column(name = "docx_sha256", nullable = false, length = 64)
    private String docxSha256;

    /* Lưu giá trị «pdfSha256» trong cột «pdf_sha256». */
    @Column(name = "pdf_sha256", length = 64)
    private String pdfSha256;

    /* Lưu giá trị «pdfRenderer» trong cột «pdf_renderer». */
    @Column(name = "pdf_renderer", length = 40)
    private String pdfRenderer;

    /* Lưu giá trị «immutableSigned» trong cột «immutable_signed». Cột được khai báo không nhận NULL. */
    @Column(name = "immutable_signed", nullable = false)
    private Boolean immutableSigned = false;

    /* Lưu tài khoản trong cột «created_by_user_id». Cột được khai báo không nhận NULL. */
    @Column(name = "created_by_user_id", nullable = false)
    private Integer createdByUserId;

    /* Lưu thời điểm tạo trong cột «created_at». Cột được khai báo không nhận NULL. */
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
}
