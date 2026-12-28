/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Ánh xạ «ServiceCategory» tới bảng «service_categories».
 * Được tham chiếu từ «ServiceCategoryInitializer.java», «ServiceCategoryRepository.java», «ServiceUpdateUnitTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServiceCategory».
 * ServiceCategory.java · F01575 · docs/modules/M04.md. Bảng liên quan gồm service_categories.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;

/* Biểu diễn bản ghi dịch vụ được JPA ánh xạ tới bảng «service_categories». */
@Entity
@Table(name = "service_categories")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ServiceCategory {

    /* Định danh bản ghi trong bảng «service_categories». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "category_id")
    private Integer categoryId;

    /* Lưu tên trong cột «name». Cột được khai báo không nhận NULL. */
    @Column(name = "name", nullable = false)
    private String name;

    /* Lưu mô tả trong cột «description». */
    @Column(name = "description", columnDefinition = "TEXT")
    private String description;
}
