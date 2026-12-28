/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Ánh xạ «PropertyAssignmentEvent» tới bảng «property_assignment_events».
 * Được tham chiếu từ «PropertyAssignmentEventRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PropertyAssignmentEvent».
 * PropertyAssignmentEvent.java · F01537 · docs/modules/M05.md. Bảng liên quan gồm property_assignment_events.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;

/*
 * Biểu diễn bản ghi nhà trọ được JPA ánh xạ tới bảng «property_assignment_events».
 * Khai báo ràng buộc duy nhất qua @Table. Xem tập cột trong annotation.
 */
@Entity
@Table(name = "property_assignment_events", uniqueConstraints = @UniqueConstraint(columnNames = {"registration_id", "assignment_version"}))
@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
public class PropertyAssignmentEvent {
    /* Định danh bản ghi trong bảng «property_assignment_events». */
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long eventId;
    /* Liên kết «PropertyRegistration» bằng cột «registration_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "registration_id", nullable = false)
    private PropertyRegistration registration;
    /* Lưu giá trị «assignmentVersion» trong cột «assignment_version». Cột được khai báo không nhận NULL. */
    @Column(name = "assignment_version", nullable = false)
    private long assignmentVersion;
    /* Lưu vận hành trong cột «previous_staff_id». */
    private Integer previousStaffId;
    /* Lưu vận hành trong cột «new_staff_id». */
    private Integer newStaffId;
    /* Lưu giá trị «actor» trong cột «actor». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, length = 100)
    private String actor;
    /* Lưu giá trị «action» trong cột «action». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, length = 20)
    private String action;
    /* Lưu thời điểm tạo trong cột «created_at». Cột được khai báo không nhận NULL. */
    @CreationTimestamp @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;
}
