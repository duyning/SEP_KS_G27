/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Ánh xạ «DocumentAuditLog» tới bảng «document_audit_logs».
 * Được tham chiếu từ «DocumentAuditLogRepository.java», «DocumentAuditService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «DocumentAuditLog».
 * DocumentAuditLog.java · F01418 · docs/modules/M03.md. Bảng liên quan gồm document_audit_logs.
 */
package org.hlrcs.document.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/* Biểu diễn bản ghi tài liệu được JPA ánh xạ tới bảng «document_audit_logs». */
@Entity
@Table(
        name = "document_audit_logs",
        indexes = {
                @Index(name = "ix_doc_audit_actor", columnList = "actor_user_id,created_at"),
                @Index(name = "ix_doc_audit_document", columnList = "document_id,created_at")
        }
)
@Getter
@Setter
@NoArgsConstructor
public class DocumentAuditLog {
    /* Định danh bản ghi trong bảng «document_audit_logs». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /* Lưu tài khoản trong cột «actor_user_id». Cột được khai báo không nhận NULL. */
    @Column(name = "actor_user_id", nullable = false)
    private Integer actorUserId;

    /* Lưu tài liệu trong cột «document_id». */
    @Column(name = "document_id")
    private Long documentId;

    /* Lưu giá trị «jobId» trong cột «job_id». */
    @Column(name = "job_id")
    private Long jobId;

    /* Lưu hợp đồng trong cột «contract_id». */
    @Column(name = "contract_id")
    private Long contractId;

    /* Lưu giá trị «action» trong cột «action». Cột được khai báo không nhận NULL. */
    @Column(name = "action", nullable = false, length = 60)
    private String action;

    /* Lưu giá trị «outcome» trong cột «outcome». Cột được khai báo không nhận NULL. */
    @Column(name = "outcome", nullable = false, length = 30)
    private String outcome;

    /* Lưu giá trị «metadataJson» trong cột «metadata_json». */
    @Column(name = "metadata_json", columnDefinition = "TEXT")
    private String metadataJson;

    /* Lưu thời điểm tạo trong cột «created_at». Cột được khai báo không nhận NULL. */
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
}
