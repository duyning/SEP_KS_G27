/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Ánh xạ «Capability» tới bảng «capabilities».
 * Được tham chiếu từ «DataInitializer.java», «CapabilityRepository.java», «ServiceReviewUnitTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «Capability».
 * Capability.java · F01500 · docs/modules/M04.md. Bảng liên quan gồm capabilities.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;

/* Biểu diễn bản ghi «Capability» được JPA ánh xạ tới bảng «capabilities». */
@Entity
@Table(name = "capabilities")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Capability {

    /* Định danh bản ghi trong bảng «capabilities». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "capability_id")
    private Integer capabilityId;

    /* Lưu tên trong cột «name». Cột được khai báo không nhận NULL. */
    @Column(name = "name", nullable = false)
    private String name;

    /* Lưu mã trong cột «code». Cột được khai báo không nhận NULL. */
    @Column(name = "code", nullable = false, unique = true)
    private String code;
}
