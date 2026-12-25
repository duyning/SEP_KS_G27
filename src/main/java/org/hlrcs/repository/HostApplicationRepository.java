/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho chủ trọ trong tầng repository.
 * Phụ thuộc nội bộ gồm «HostApplication.java».
 * Được tham chiếu từ «HostApplicationService.java», «HostOnboardingService.java», «HostPlanService.java», «LandlordIdentityReader.java», «PropertyRegistrationService.java», «HostDashboardTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostApplicationRepository», «countByStatus», «findByUser_UserId», «findForReview», «findByStatus».
 * HostApplicationRepository.java · F01643 · docs/modules/M04.md.
 */
package org.hlrcs.repository;
import jakarta.persistence.LockModeType;
import org.hlrcs.entity.HostApplication;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.data.domain.*;
import java.util.Optional;
/* Cổng truy cập dữ liệu chủ trọ qua Spring Data. */
public interface HostApplicationRepository extends JpaRepository<HostApplication,Integer>, JpaSpecificationExecutor<HostApplication> {
 /*
  * Xử lý «countByStatus» trong phạm vi chủ trọ.
  * Đầu vào gồm «status» · trạng thái (String).
  * Trả về «long».
  * Điểm gọi trong mã gồm «HostApplicationService.queue».
  */
 long countByStatus(String status);
 /*
  * Tra cứu qua Spring Data theo điều kiện của «findByUser_UserId».
  * Đầu vào gồm «userId» · tài khoản (Integer).
  * Trả về «Optional<HostApplication>».
  * Điểm gọi trong mã gồm «HostApplicationService.current», «HostApplicationService.submit», «HostOnboardingService.applicantNote».
  */
 Optional<HostApplication> findByUser_UserId(Integer userId);
 /*
  * Tra cứu qua Spring Data theo điều kiện của «findForReview».
  * Đầu vào gồm «id» · định danh (Integer @Param(…)).
  * Trả về «Optional<HostApplication>».
  * Truy vấn khai báo riêng ràng buộc «id».
  * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
  * Điểm gọi trong mã gồm «HostApplicationService.review».
  */
 @Lock(LockModeType.PESSIMISTIC_WRITE) @Query("select a from HostApplication a where a.id=:id")
 Optional<HostApplication> findForReview(@Param("id") Integer id);
 /*
  * Tra cứu qua Spring Data theo điều kiện của «findByStatus».
  * Đầu vào gồm «status» · trạng thái (String), «pageable» (Pageable).
  * Trả về «Page<HostApplication>».
  */
 Page<HostApplication> findByStatus(String status,Pageable pageable);
}
