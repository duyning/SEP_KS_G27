/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Ánh xạ «ContractTemplateVersion» tới bảng «contract_template_versions».
 * Được tham chiếu từ «ContractTemplateVersionRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ContractTemplateVersion».
 * ContractTemplateVersion.java · F01417 · docs/modules/M03.md. Bảng liên quan gồm contract_template_versions.
 */
package org.hlrcs.document.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/*
 * Biểu diễn bản ghi hợp đồng được JPA ánh xạ tới bảng «contract_template_versions».
 * Khai báo ràng buộc duy nhất qua @Table. Xem tập cột trong annotation.
 */
@Entity
@Table(
        name = "contract_template_versions",
        uniqueConstraints = @UniqueConstraint(name = "uk_contract_template_ver", columnNames = {"template_id", "version_number"})
)
@Getter
@Setter
@NoArgsConstructor
public class ContractTemplateVersion {
    /* Định danh bản ghi trong bảng «contract_template_versions». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /* Lưu giá trị «templateId» trong cột «template_id». Cột được khai báo không nhận NULL. */
    @Column(name = "template_id", nullable = false)
    private Long templateId;

    /* Lưu giá trị «versionNumber» trong cột «version_number». Cột được khai báo không nhận NULL. */
    @Column(name = "version_number", nullable = false)
    private Integer versionNumber;

    /* Lưu giá trị «originalFilename» trong cột «original_filename». Cột được khai báo không nhận NULL. */
    @Column(name = "original_filename", nullable = false, length = 255)
    private String originalFilename;

    /* Lưu giá trị «storageKey» trong cột «storage_key». Cột được khai báo không nhận NULL. */
    @Column(name = "storage_key", nullable = false, length = 255)
    private String storageKey;

    /* Lưu giá trị «sha256Checksum» trong cột «sha256_checksum». Cột được khai báo không nhận NULL. */
    @Column(name = "sha256_checksum", nullable = false, length = 64)
    private String sha256Checksum;

    /* Lưu giá trị «placeholdersJson» trong cột «placeholders_json». */
    @Column(name = "placeholders_json", columnDefinition = "TEXT")
    private String placeholdersJson;

    /* Lưu tài khoản trong cột «created_by_user_id». */
    @Column(name = "created_by_user_id")
    private Integer createdByUserId;

    /* Lưu thời điểm tạo trong cột «created_at». Cột được khai báo không nhận NULL. */
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
}
