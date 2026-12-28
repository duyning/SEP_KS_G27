/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho «CapabilityRepository» trong tầng repository.
 * Phụ thuộc nội bộ gồm «Capability.java».
 * Được tham chiếu từ «DataInitializer.java», «ServiceReviewService.java», «ServiceRegistrationTests.java», «ServiceReviewUnitTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CapabilityRepository», «findByCode», «existsByCode».
 * CapabilityRepository.java · F01625 · docs/modules/M04.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.Capability;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/* Cổng truy cập dữ liệu «CapabilityRepository» qua Spring Data. */
@Repository
public interface CapabilityRepository extends JpaRepository<Capability, Integer> {

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByCode».
     * Đầu vào gồm «code» · mã (String).
     * Trả về «Optional<Capability>».
     * Điểm gọi trong mã gồm «ServiceReviewService.review», «ServiceRegistrationTests.existingCapabilityAllowsMoreServicesWhileSupplementBlocksUnapprovedApplicant», «ServiceReviewUnitTests.setUp».
     */
    Optional<Capability> findByCode(String code);

    /*
     * Xử lý «existsByCode» trong phạm vi «CapabilityRepository».
     * Đầu vào gồm «code» · mã (String).
     * Trả về «boolean».
     */
    boolean existsByCode(String code);
}
