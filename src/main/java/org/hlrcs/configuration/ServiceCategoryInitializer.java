/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho dịch vụ.
 * Phụ thuộc nội bộ gồm «ServiceCategory.java», «ServiceCategoryRepository.java».
 * Điểm đọc đầu tiên gồm «ServiceCategoryInitializer», «serviceCategories».
 * ServiceCategoryInitializer.java · F01340 · docs/modules/M04.md.
 */
package org.hlrcs.configuration;

import org.hlrcs.entity.ServiceCategory;
import org.hlrcs.repository.ServiceCategoryRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import java.util.List;

/*
 * Cung cấp «ServiceCategoryInitializer» trong phạm vi dịch vụ.
 * Spring đọc cấu hình này khi dựng application context.
 */
@Configuration
public class ServiceCategoryInitializer {
    /*
     * Thao tác chính đi qua «categories.existsByName», «categories.save», «ServiceCategory.builder».
     * Đầu vào gồm «categories» (ServiceCategoryRepository).
     * Trả về «CommandLineRunner».
     */
    @Bean
    CommandLineRunner serviceCategories(ServiceCategoryRepository categories) {
        return args -> {
            for (String name : List.of("Chuyển phòng trọ", "Giặt là sinh viên", "Dọn dẹp & Vệ sinh", "Sửa chữa điện nước, khóa cổng", "Dịch vụ khác")) {
                if (!categories.existsByName(name)) categories.save(ServiceCategory.builder().name(name).build());
            }
        };
    }
}
