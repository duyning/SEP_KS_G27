/*
 * Module Gói chủ trọ và quản trị · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho chủ trọ · gói sử dụng trong tầng repository.
 * Phụ thuộc nội bộ gồm «HostPlan.java».
 * Được tham chiếu từ «HostPlanPurchaseService.java», «HostPlanService.java», «HostPlanPayOsTests.java», «HostPlanTransitionTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostPlanRepository», «findByCode».
 * HostPlanRepository.java · F01645 · docs/modules/M07.md.
 */
package org.hlrcs.repository;
import org.hlrcs.entity.HostPlan;
/* Cổng truy cập dữ liệu chủ trọ · gói sử dụng qua Spring Data. H06980 được tham chiếu từ HostPlanService.freeAccess, HostPlanService.ensureFree. */
public interface HostPlanRepository extends org.springframework.data.jpa.repository.JpaRepository<HostPlan,Long>{ /* Tra cứu qua Spring Data theo điều kiện của «findByCode». Đầu vào gồm «code» · mã (String). Trả về «java.util.Optional<HostPlan>». Điểm gọi trong mã gồm «HostPlanService.freeAccess», «HostPlanService.ensureFree». */ java.util.Optional<HostPlan> findByCode(String code); }
