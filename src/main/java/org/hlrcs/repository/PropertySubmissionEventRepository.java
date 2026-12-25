/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho nhà trọ trong tầng repository.
 * Phụ thuộc nội bộ gồm «PropertySubmissionEvent.java».
 * Được tham chiếu từ «StaffService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PropertySubmissionEventRepository», «findByRegistration_RegistrationIdOrderByCreatedAtAsc».
 * PropertySubmissionEventRepository.java · F01671 · docs/modules/M05.md.
 */
package org.hlrcs.repository;
import org.hlrcs.entity.PropertySubmissionEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
/* Cổng truy cập dữ liệu nhà trọ qua Spring Data. */
public interface PropertySubmissionEventRepository extends JpaRepository<PropertySubmissionEvent,Integer> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByRegistration_RegistrationIdOrderByCreatedAtAsc».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «List<PropertySubmissionEvent>».
     * Điểm gọi trong mã gồm «StaffService.detail».
     */
    List<PropertySubmissionEvent> findByRegistration_RegistrationIdOrderByCreatedAtAsc(Integer id);
}
