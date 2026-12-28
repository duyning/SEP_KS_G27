/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Ánh xạ «SupportRequest» tới bảng «support_requests».
 * Phụ thuộc nội bộ gồm «SupportStatus.java».
 * Được tham chiếu từ «SupportRequestRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «SupportRequest».
 * SupportRequest.java · F01584 · docs/modules/M13.md. Bảng liên quan gồm support_requests.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hlrcs.entity.enums.SupportStatus;

import java.time.LocalDateTime;

/* Biểu diễn bản ghi hỗ trợ được JPA ánh xạ tới bảng «support_requests». */
@Entity
@Table(name = "support_requests")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SupportRequest {

    /* Định danh bản ghi trong bảng «support_requests». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "request_id")
    private Integer requestId;

    /* Liên kết «User» bằng cột «requester_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "requester_id", nullable = false)
    private User requester;

    /* Liên kết «Property» bằng cột «target_property_id». */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "target_property_id")
    private Property targetProperty;

    /* Lưu loại trong cột «request_type». Cột được khai báo không nhận NULL. */
    @Column(name = "request_type", nullable = false)
    private String requestType;

    /* Lưu mô tả trong cột «description». */
    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    /* Lưu trạng thái trong cột «status». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private SupportStatus status;

    /* Lưu thời điểm tạo trong cột «created_at». */
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    /* Lưu giá trị «completedAt» trong cột «completed_at». */
    @Column(name = "completed_at")
    private LocalDateTime completedAt;
}
