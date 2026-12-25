/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho chủ trọ · định danh trong tầng repository.
 * Phụ thuộc nội bộ gồm «HostApplicationIdentity.java».
 * Được tham chiếu từ «HostApplicationService.java», «LandlordIdentityReader.java», «PropertyRegistrationService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostApplicationIdentityRepository», «existsByApplicationIdAndBackContentIsNotNull».
 * HostApplicationIdentityRepository.java · F01642 · docs/modules/M04.md.
 */
package org.hlrcs.repository;
import org.hlrcs.entity.HostApplicationIdentity;
import org.springframework.data.jpa.repository.JpaRepository;
/* Cổng truy cập dữ liệu chủ trọ · định danh qua Spring Data. */
public interface HostApplicationIdentityRepository extends JpaRepository<HostApplicationIdentity,Integer> {
 // Chỉ lấy hai cột của ảnh mặt trước khi lập hợp đồng.
 record FrontImage(String contentType, byte[] content) {}
 java.util.Optional<FrontImage> findFrontByApplicationId(Integer applicationId);

 /*
  * Xử lý «existsByApplicationIdAndBackContentIsNotNull» trong phạm vi chủ trọ · định danh.
  * Đầu vào gồm «applicationId» (Integer).
  * Trả về «boolean».
  * Điểm gọi trong mã gồm «HostApplicationService.view», «PropertyRegistrationService.eligibility».
  */
 boolean existsByApplicationIdAndBackContentIsNotNull(Integer applicationId);
}
