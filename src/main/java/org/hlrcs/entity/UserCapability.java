/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Ánh xạ «UserCapability» tới bảng «user_capabilities».
 * Được tham chiếu từ «DataInitializer.java», «UserCapabilityRepository.java», «CustomUserDetailsService.java», «ServiceReviewUnitTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «UserCapability».
 * UserCapability.java · F01586 · docs/modules/M04.md. Bảng liên quan gồm user_capabilities.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/* Biểu diễn bản ghi tài khoản được JPA ánh xạ tới bảng «user_capabilities». */
@Entity
@Table(name = "user_capabilities")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserCapability {

    /* Định danh bản ghi trong bảng «user_capabilities». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "user_capability_id")
    private Integer userCapabilityId;

    /* Liên kết «User» bằng cột «user_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    /* Liên kết «Capability» bằng cột «capability_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "capability_id", nullable = false)
    private Capability capability;

    /* Lưu trạng thái trong cột «status». */
    @Column(name = "status")
    private String status;

    /* Lưu giá trị «grantedAt» trong cột «granted_at». */
    @Column(name = "granted_at")
    private LocalDateTime grantedAt;
}
