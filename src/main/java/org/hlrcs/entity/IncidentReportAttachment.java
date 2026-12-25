/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Ánh xạ «IncidentReportAttachment» tới bảng «incident_report_attachments».
 * Được tham chiếu từ «IncidentReportAttachmentRepository.java», «IncidentReportService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «IncidentReportAttachment», «Stage».
 * IncidentReportAttachment.java · F01523 · docs/modules/M13.md. Bảng liên quan gồm incident_report_attachments.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

/* Biểu diễn bản ghi sự cố · báo cáo được JPA ánh xạ tới bảng «incident_report_attachments». */
@Entity
@Table(name = "incident_report_attachments",
        indexes = @Index(name = "ix_incident_attach_report", columnList = "report_id,stage"))
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class IncidentReportAttachment {

    /* Tập giá trị được dùng cho «Stage» trong các phép so sánh hoặc chuyển trạng thái. */
    /* Stage · REPORT — lúc báo sự cố · RESOLUTION — lúc báo kết quả xử lý. */
    public enum Stage { REPORT, RESOLUTION }

    /* Định danh bản ghi trong bảng «incident_report_attachments». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /* Liên kết «IncidentReport» bằng cột «report_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "report_id", nullable = false)
    private IncidentReport report;

    /* Lưu tài khoản trong cột «uploaded_by_user_id». Cột được khai báo không nhận NULL. */
    @Column(name = "uploaded_by_user_id", nullable = false)
    private Integer uploadedByUserId;

    /* Lưu giá trị «stage» trong cột «stage». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @Column(name = "stage", nullable = false, length = 16)
    @Builder.Default
    private Stage stage = Stage.REPORT;

    /* Lưu giá trị «fileName» trong cột «file_name». Cột được khai báo không nhận NULL. */
    @Column(name = "file_name", nullable = false, length = 200)
    private String fileName;

    /* Lưu loại trong cột «content_type». Cột được khai báo không nhận NULL. */
    @Column(name = "content_type", nullable = false, length = 100)
    private String contentType;

    /* Lưu giá trị «byteSize» trong cột «byte_size». Cột được khai báo không nhận NULL. */
    @Column(name = "byte_size", nullable = false)
    private long byteSize;

    /* Lưu giá trị «digest» trong cột «digest». Cột được khai báo không nhận NULL. */
    @Column(name = "digest", nullable = false, length = 64)
    private String digest;

    /* Lưu giá trị «content» trong cột «content». Cột được khai báo không nhận NULL. */
    @Lob
    @Column(name = "content", nullable = false, columnDefinition = "LONGBLOB")
    private byte[] content;

    /* Lưu thời điểm tạo trong cột «created_at». Cột được khai báo không nhận NULL. */
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;
}
