/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Ánh xạ «DocumentRecord» tới bảng «document_records».
 * Được tham chiếu từ «DocumentRecordRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «DocumentRecord».
 * DocumentRecord.java · F01420 · docs/modules/M03.md. Bảng liên quan gồm document_records.
 */
package org.hlrcs.document.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/* Biểu diễn bản ghi tài liệu được JPA ánh xạ tới bảng «document_records». */
@Entity
@Table(
        name = "document_records",
        indexes = {
                @Index(name = "ix_document_records_owner", columnList = "owner_user_id,created_at"),
                @Index(name = "ix_document_records_checksum", columnList = "owner_user_id,sha256_checksum"),
                @Index(name = "ix_document_records_contract", columnList = "contract_id")
        }
)
@Getter
@Setter
@NoArgsConstructor
public class DocumentRecord {
    /* Định danh bản ghi trong bảng «document_records». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /* Lưu tài liệu trong cột «document_uuid». Cột được khai báo không nhận NULL. */
    @Column(name = "document_uuid", nullable = false, unique = true, length = 36)
    private String documentUuid;

    /* Lưu tài khoản trong cột «owner_user_id». Cột được khai báo không nhận NULL. */
    @Column(name = "owner_user_id", nullable = false)
    private Integer ownerUserId;

    /* Lưu phòng cần xử lý trong cột «room_id». */
    @Column(name = "room_id")
    private Integer roomId;

    /* Lưu hợp đồng trong cột «contract_id». */
    @Column(name = "contract_id")
    private Long contractId;

    /* Lưu tài liệu · loại trong cột «document_type». Cột được khai báo không nhận NULL. */
    @Column(name = "document_type", nullable = false, length = 40)
    private String documentType;

    /* Lưu giá trị «originalFilename» trong cột «original_filename». Cột được khai báo không nhận NULL. */
    @Column(name = "original_filename", nullable = false, length = 255)
    private String originalFilename;

    /* Lưu loại trong cột «mime_type». Cột được khai báo không nhận NULL. */
    @Column(name = "mime_type", nullable = false, length = 120)
    private String mimeType;

    /* Lưu giá trị «fileSizeBytes» trong cột «file_size_bytes». Cột được khai báo không nhận NULL. */
    @Column(name = "file_size_bytes", nullable = false)
    private Long fileSizeBytes;

    /* Lưu giá trị «pageCount» trong cột «page_count». Cột được khai báo không nhận NULL. */
    @Column(name = "page_count", nullable = false)
    private Integer pageCount = 1;

    /* Lưu giá trị «sha256Checksum» trong cột «sha256_checksum». Cột được khai báo không nhận NULL. */
    @Column(name = "sha256_checksum", nullable = false, length = 64)
    private String sha256Checksum;

    /* Lưu giá trị «storageProvider» trong cột «storage_provider». Cột được khai báo không nhận NULL. */
    @Column(name = "storage_provider", nullable = false, length = 30)
    private String storageProvider = "local";

    /* Lưu giá trị «storageKey» trong cột «storage_key». Cột được khai báo không nhận NULL. */
    @Column(name = "storage_key", nullable = false, length = 255)
    private String storageKey;

    /* Lưu giá trị «retentionUntil» trong cột «retention_until». */
    @Column(name = "retention_until")
    private LocalDateTime retentionUntil;

    /* Lưu thời điểm tạo trong cột «created_at». Cột được khai báo không nhận NULL. */
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
}
