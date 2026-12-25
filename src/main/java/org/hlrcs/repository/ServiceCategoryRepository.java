/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho dịch vụ trong tầng repository.
 * Phụ thuộc nội bộ gồm «ServiceCategory.java».
 * Được tham chiếu từ «ServiceCategoryInitializer.java», «ServiceRegistrationController.java», «ServiceUpdateUnitTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServiceCategoryRepository», «existsByName».
 * ServiceCategoryRepository.java · F01695 · docs/modules/M04.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.ServiceCategory;
import org.springframework.data.jpa.repository.JpaRepository;

/* Cổng truy cập dữ liệu dịch vụ qua Spring Data. */
public interface ServiceCategoryRepository extends JpaRepository<ServiceCategory, Integer> {
    /*
     * Xử lý «existsByName» trong phạm vi dịch vụ.
     * Đầu vào gồm «name» · tên (String).
     * Trả về «boolean».
     */
    boolean existsByName(String name);
}
