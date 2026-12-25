/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Ánh xạ «VerificationAssignmentQueue» tới bảng «verification_assignment_queue».
 * Được tham chiếu từ «VerificationAssignmentQueueRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «VerificationAssignmentQueue».
 * VerificationAssignmentQueue.java · F01589 · docs/modules/M04.md. Bảng liên quan gồm verification_assignment_queue.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;

/* Biểu diễn bản ghi xác minh được JPA ánh xạ tới bảng «verification_assignment_queue». */
/** One database row serializes automatic selection across application instances. */
@Entity @Table(name = "verification_assignment_queue")
@Getter @Setter @NoArgsConstructor
public class VerificationAssignmentQueue {
    /* Định danh bản ghi trong bảng «verification_assignment_queue». */
    @Id private Integer id;
    /*
     * Khởi tạo «VerificationAssignmentQueue» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «id» · định danh (Integer).
     */
    public VerificationAssignmentQueue(Integer id) { this.id = id; }
}
