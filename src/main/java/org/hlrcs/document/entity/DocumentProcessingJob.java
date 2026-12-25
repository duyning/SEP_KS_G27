/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Ánh xạ «DocumentProcessingJob» tới bảng «document_processing_jobs».
 * Phụ thuộc nội bộ gồm «DocumentDtos.java».
 * Được tham chiếu từ «DocumentProcessingJobRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «DocumentProcessingJob».
 * DocumentProcessingJob.java · F01419 · docs/modules/M03.md. Bảng liên quan gồm document_processing_jobs.
 */
package org.hlrcs.document.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import org.hlrcs.document.dto.DocumentDtos.DocumentJobStatus;

import java.time.LocalDateTime;

/* Biểu diễn bản ghi tài liệu được JPA ánh xạ tới bảng «document_processing_jobs». */
@Entity
@Table(
        name = "document_processing_jobs",
        indexes = {
                @Index(name = "ix_doc_jobs_document", columnList = "document_id,created_at"),
                @Index(name = "ix_doc_jobs_owner_status", columnList = "owner_user_id,status"),
                @Index(name = "ix_doc_jobs_idempotency", columnList = "owner_user_id,idempotency_key")
        }
)
@Getter
@Setter
@NoArgsConstructor
public class DocumentProcessingJob {
    /* Định danh bản ghi trong bảng «document_processing_jobs». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /* Lưu giá trị «jobUuid» trong cột «job_uuid». Cột được khai báo không nhận NULL. */
    @Column(name = "job_uuid", nullable = false, unique = true, length = 36)
    private String jobUuid;

    /* Lưu tài liệu trong cột «document_id». Cột được khai báo không nhận NULL. */
    @Column(name = "document_id", nullable = false)
    private Long documentId;

    /* Lưu tài khoản trong cột «owner_user_id». Cột được khai báo không nhận NULL. */
    @Column(name = "owner_user_id", nullable = false)
    private Integer ownerUserId;

    /* Lưu trạng thái trong cột «status». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 40)
    private DocumentJobStatus status = DocumentJobStatus.UPLOADED;

    /* Lưu giá trị «pipelineMode» trong cột «pipeline_mode». Cột được khai báo không nhận NULL. */
    @Column(name = "pipeline_mode", nullable = false, length = 30)
    private String pipelineMode = "HYBRID";

    /* Lưu giá trị «idempotencyKey» trong cột «idempotency_key». */
    @Column(name = "idempotency_key", length = 120)
    private String idempotencyKey;

    /* Lưu giá trị «retryCount» trong cột «retry_count». Cột được khai báo không nhận NULL. */
    @Column(name = "retry_count", nullable = false)
    private Integer retryCount = 0;

    /* Lưu giá trị «maxRetries» trong cột «max_retries». Cột được khai báo không nhận NULL. */
    @Column(name = "max_retries", nullable = false)
    private Integer maxRetries = 2;

    /* Lưu giá trị «qualityJson» trong cột «quality_json». */
    @Column(name = "quality_json", columnDefinition = "MEDIUMTEXT")
    private String qualityJson;

    /* Lưu nhận dạng ký tự trong cột «ocr_raw_json». */
    @Column(name = "ocr_raw_json", columnDefinition = "MEDIUMTEXT")
    private String ocrRawJson;

    /* Lưu giá trị «extractionJson» trong cột «extraction_json». */
    @Column(name = "extraction_json", columnDefinition = "MEDIUMTEXT")
    private String extractionJson;

    /* Lưu kiểm tra dữ liệu trong cột «validation_json». */
    @Column(name = "validation_json", columnDefinition = "MEDIUMTEXT")
    private String validationJson;

    /* Lưu giá trị «confirmedJson» trong cột «confirmed_json». */
    @Column(name = "confirmed_json", columnDefinition = "MEDIUMTEXT")
    private String confirmedJson;

    /* Lưu tin nhắn trong cột «error_message». */
    @Column(name = "error_message", length = 1000)
    private String errorMessage;

    /* Lưu giá trị «processingMs» trong cột «processing_ms». */
    @Column(name = "processing_ms")
    private Long processingMs;

    /* Lưu giá trị «startedAt» trong cột «started_at». */
    @Column(name = "started_at")
    private LocalDateTime startedAt;

    /* Lưu giá trị «completedAt» trong cột «completed_at». */
    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    /* Lưu giá trị «confirmedAt» trong cột «confirmed_at». */
    @Column(name = "confirmed_at")
    private LocalDateTime confirmedAt;

    /* Lưu thời điểm tạo trong cột «created_at». Cột được khai báo không nhận NULL. */
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    /* Lưu thời điểm cập nhật trong cột «updated_at». Cột được khai báo không nhận NULL. */
    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
}
