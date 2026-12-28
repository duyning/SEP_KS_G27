/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Ánh xạ «IncidentReport» tới bảng «incident_reports».
 * Được tham chiếu từ «IncidentReportRepository.java», «IncidentMessagingContextResolver.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «IncidentReport», «Category», «Priority», «Status», «Visibility».
 * IncidentReport.java · F01522 · docs/modules/M13.md. Bảng liên quan gồm incident_reports.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

/*
 * Biểu diễn bản ghi sự cố · báo cáo được JPA ánh xạ tới bảng «incident_reports».
 * Khai báo ràng buộc duy nhất qua @Table. Xem tập cột trong annotation.
 */
@Entity
@Table(name = "incident_reports",
        uniqueConstraints = @UniqueConstraint(name = "uk_incident_report_code", columnNames = "report_code"),
        indexes = {
                @Index(name = "ix_incident_landlord_status", columnList = "landlord_id,status,created_at"),
                @Index(name = "ix_incident_property_status", columnList = "property_id,status,created_at"),
                @Index(name = "ix_incident_reporter", columnList = "reporter_id,created_at")
        })
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class IncidentReport {

    /* Tập giá trị được dùng cho «Category» trong các phép so sánh hoặc chuyển trạng thái. */
    public enum Category {
        /* ELECTRICITY — điện · WATER — nước · INTERNET — kết nối mạng · EQUIPMENT — thiết bị · CLEANING — vệ sinh · SECURITY — an ninh · OTHER — nhóm khác. */
        ELECTRICITY, WATER, INTERNET, EQUIPMENT, CLEANING, SECURITY, OTHER
    }

    /* Tập giá trị được dùng cho «Priority» trong các phép so sánh hoặc chuyển trạng thái. */
    public enum Priority {
        /* LOW — ưu tiên thấp · MEDIUM — ưu tiên trung bình · HIGH — ưu tiên cao · URGENT — khẩn cấp. */
        LOW, MEDIUM, HIGH, URGENT
    }

    /* Tập giá trị được dùng cho «Status» trong các phép so sánh hoặc chuyển trạng thái. */
    public enum Status {
        /* PENDING — chờ xử lý. */
        PENDING,
        /* ACKNOWLEDGED — đã tiếp nhận. */
        ACKNOWLEDGED,
        /* IN_PROGRESS — đang xử lý. */
        IN_PROGRESS,
        /* WAITING_CONFIRMATION — chờ xác nhận kết quả. */
        WAITING_CONFIRMATION,
        /* RESOLVED — đã giải quyết. */
        RESOLVED,
        /* CANCELLED — đã hủy. */
        CANCELLED
    }

    /* Tập giá trị được dùng cho «Visibility» trong các phép so sánh hoặc chuyển trạng thái. */
    public enum Visibility {
        /* PRIVATE_LANDLORD — trao đổi riêng với chủ trọ. */
        PRIVATE_LANDLORD,
        /* SHARED_GROUP — chia sẻ trong nhóm. */
        SHARED_GROUP
    }

    /* Định danh bản ghi trong bảng «incident_reports». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /* Lưu báo cáo trong cột «report_code». Cột được khai báo không nhận NULL. */
    @Column(name = "report_code", nullable = false, length = 32)
    private String reportCode;

    /* Lưu nhà trọ trong cột «property_id». Cột được khai báo không nhận NULL. */
    @Column(name = "property_id", nullable = false)
    private Integer propertyId;

    /* Lưu phòng cần xử lý trong cột «room_id». Cột được khai báo không nhận NULL. */
    @Column(name = "room_id", nullable = false)
    private Integer roomId;

    /* Lưu phòng trong cột «room_number». Cột được khai báo không nhận NULL. */
    @Column(name = "room_number", nullable = false, length = 40)
    private String roomNumber;

    /* Lưu hợp đồng trong cột «contract_id». */
    @Column(name = "contract_id")
    private Long contractId;

    /* Lưu giá trị «reporterId» trong cột «reporter_id». Cột được khai báo không nhận NULL. */
    @Column(name = "reporter_id", nullable = false)
    private Integer reporterId;

    /* Lưu chủ trọ trong cột «landlord_id». Cột được khai báo không nhận NULL. */
    @Column(name = "landlord_id", nullable = false)
    private Integer landlordId;

    /* Lưu giá trị «category» trong cột «category». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @Column(name = "category", nullable = false, length = 24)
    private Category category;

    /* Lưu tiêu đề trong cột «title». Cột được khai báo không nhận NULL. */
    @Column(name = "title", nullable = false, length = 180)
    private String title;

    /* Lưu mô tả trong cột «description». Cột được khai báo không nhận NULL. */
    @Column(name = "description", nullable = false, length = 3000)
    private String description;

    /* Lưu giá trị «priority» trong cột «priority». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @Column(name = "priority", nullable = false, length = 16)
    @Builder.Default
    private Priority priority = Priority.MEDIUM;

    /* Lưu trạng thái trong cột «status». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 28)
    @Builder.Default
    private Status status = Status.PENDING;

    /* Lưu giá trị «visibility» trong cột «visibility». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @Column(name = "visibility", nullable = false, length = 24)
    @Builder.Default
    private Visibility visibility = Visibility.PRIVATE_LANDLORD;

    /* Lưu giá trị «resolutionNote» trong cột «resolution_note». */
    @Column(name = "resolution_note", length = 2000)
    private String resolutionNote;

    /* Lưu giá trị «estimatedCompletionAt» trong cột «estimated_completion_at». */
    @Column(name = "estimated_completion_at")
    private Instant estimatedCompletionAt;

    /* Lưu hội thoại trong cột «direct_conversation_id». */
    @Column(name = "direct_conversation_id")
    private Long directConversationId;

    /* Lưu nhóm trong cột «group_id». */
    @Column(name = "group_id")
    private Long groupId;

    /* Lưu thời điểm tạo trong cột «created_at». Cột được khai báo không nhận NULL. */
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    /* Lưu thời điểm cập nhật trong cột «updated_at». Cột được khai báo không nhận NULL. */
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    /* Lưu giá trị «resolvedAt» trong cột «resolved_at». */
    @Column(name = "resolved_at")
    private Instant resolvedAt;
}
