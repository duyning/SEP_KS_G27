/*
 * Module Dịch vụ và xét duyệt · Backend Spring Boot.
 * Ánh xạ «ServiceComplaint» tới bảng «service_complaints».
 * Được tham chiếu từ «ServiceComplaintRepository.java», «ServiceComplaintCompatibilityTests.java», «ServiceFeedbackUnitTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServiceComplaint», «workflowStatus», «resolution», «awaitingResponse».
 * ServiceComplaint.java · F01576 · docs/modules/M12.md. Bảng liên quan gồm service_complaints.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;
import java.util.*;

/* Biểu diễn bản ghi dịch vụ · khiếu nại được JPA ánh xạ tới bảng «service_complaints». */
@Entity @Table(name = "service_complaints")
@Getter @Setter @NoArgsConstructor
public class ServiceComplaint {
    /* Định danh bản ghi trong bảng «service_complaints». */
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer complaintId;
    /* Liên kết «Service» bằng cột «service_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "service_id", nullable = false)
    private Service service;
    /* Liên kết «User» bằng cột «reporter_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "reporter_id", nullable = false)
    private User reporter;
    /* Lưu giá trị «content» trong cột «content». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, length = 3000) private String content;
    /* Lưu trạng thái trong cột «status». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, length = 30) private String status;
    /* Lưu giá trị «outcome» trong cột «outcome». */
    @Column(length = 20) private String outcome;
    /* Lưu giá trị «responseRequested» trong cột «response_requested». */
    private Boolean responseRequested;
    // Legacy rows remain readable before the optional data migration is run.
    /*
     * Xử lý «workflowStatus» trong phạm vi dịch vụ · khiếu nại.
     * Trả về «String».
     * Điểm gọi trong mã gồm «ServiceComplaint.awaitingResponse».
     */
    public String workflowStatus() { return Set.of("DISMISSED", "REMOVED", "RESOLVED").contains(status) ? "RESOLVED" : "PENDING"; }
    /*
     * Xử lý «resolution» trong phạm vi dịch vụ · khiếu nại.
     * Trả về «String».
     */
    public String resolution() { return outcome != null ? outcome : "DISMISSED".equals(status) ? "DISMISS" : "REMOVED".equals(status) ? "REMOVE" : null; }
    /*
     * Thao tác chính đi qua «workflowStatus».
     * Trả về «boolean».
     */
    public boolean awaitingResponse() { return "PENDING".equals(workflowStatus()) && (responseRequested != null ? responseRequested : "NEEDS_EXPLANATION".equals(status)); }
    /* Lưu thời điểm tạo trong cột «created_at». Cột được khai báo không nhận NULL. */
    @Column(nullable = false) private Instant createdAt;
    /* Lưu giá trị «revision» trong cột «revision». Cột được khai báo không nhận NULL. */
    @Column(nullable = false) private int revision;
    /* Lưu giá trị «images» trong cột «images». */
    @ElementCollection @CollectionTable(name = "service_complaint_images", joinColumns = @JoinColumn(name = "complaint_id"))
    @OrderColumn(name = "image_position")
    private List<ServiceImage> images = new ArrayList<>();
}
