/*
 * Module Dịch vụ và xét duyệt · Backend Spring Boot.
 * Ánh xạ «ServiceRequest» tới bảng «service_requests».
 * Được tham chiếu từ «ServiceRequestRepository.java», «ServiceRequestService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServiceRequest».
 * ServiceRequest.java · F01582 · docs/modules/M12.md. Bảng liên quan gồm service_requests.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

/* Biểu diễn bản ghi dịch vụ được JPA ánh xạ tới bảng «service_requests». */
@Entity
@Table(name = "service_requests", indexes = {
        @Index(name = "idx_service_request_customer", columnList = "customer_id,request_id"),
        @Index(name = "idx_service_request_service", columnList = "service_id,request_id")})
@Getter @Setter @NoArgsConstructor
public class ServiceRequest {
    /* Định danh bản ghi trong bảng «service_requests». */
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer requestId;
    /* Liên kết «Service» bằng cột «service_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "service_id", nullable = false)
    private Service service;
    /* Liên kết «User» bằng cột «customer_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "customer_id", nullable = false)
    private User customer;
    /* Lưu giá trị «contactName» trong cột «contact_name». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, length = 100) private String contactName;
    /* Lưu điện thoại trong cột «contact_phone». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, length = 20) private String contactPhone;
    /* Lưu mô tả trong cột «description». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, length = 2000) private String description;
    /* Lưu địa chỉ trong cột «address». */
    @Column(length = 500) private String address;
    /* Lưu giá trị «scheduledAt» trong cột «scheduled_at». Cột được khai báo không nhận NULL. */
    @Column(nullable = false) private Instant scheduledAt;
    /* Lưu trạng thái trong cột «status». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, length = 20) private String status;
    /* Lưu thời điểm tạo trong cột «created_at». Cột được khai báo không nhận NULL. */
    @Column(nullable = false) private Instant createdAt;
    /* Liên kết «User» bằng cột «handled_by». */
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "handled_by")
    private User handledBy;
    /* Lưu giá trị «handledAt» trong cột «handled_at». */
    private Instant handledAt;
    /* Lưu giá trị «responseReason» trong cột «response_reason». */
    @Column(length = 2000) private String responseReason;
    /* Lưu giá trị «revision» trong cột «revision». */
    @Version private int revision;
}
