/*
 * Module Dịch vụ và xét duyệt · Backend Spring Boot.
 * Ánh xạ «ServiceComplaintEvent» tới bảng «service_complaint_events».
 * Được tham chiếu từ «ServiceComplaintEventRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServiceComplaintEvent».
 * ServiceComplaintEvent.java · F01577 · docs/modules/M12.md. Bảng liên quan gồm service_complaint_events.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;
import java.util.*;

/* Biểu diễn bản ghi dịch vụ · khiếu nại được JPA ánh xạ tới bảng «service_complaint_events». */
@Entity @Table(name = "service_complaint_events")
@Getter @Setter @NoArgsConstructor
public class ServiceComplaintEvent {
    /* Định danh bản ghi trong bảng «service_complaint_events». */
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer eventId;
    /* Liên kết «ServiceComplaint» bằng cột «complaint_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "complaint_id", nullable = false)
    private ServiceComplaint complaint;
    /* Liên kết «User» bằng cột «actor_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "actor_id", nullable = false)
    private User actor;
    /* Lưu giá trị «action» trong cột «action». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, length = 30) private String action;
    /* Lưu giá trị «content» trong cột «content». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, length = 3000) private String content;
    /* Lưu thời điểm tạo trong cột «created_at». Cột được khai báo không nhận NULL. */
    @Column(nullable = false) private Instant createdAt;
    /* Lưu giá trị «images» trong cột «images». */
    @ElementCollection @CollectionTable(name = "service_complaint_event_images", joinColumns = @JoinColumn(name = "event_id"))
    @OrderColumn(name = "image_position")
    private List<ServiceImage> images = new ArrayList<>();
}
