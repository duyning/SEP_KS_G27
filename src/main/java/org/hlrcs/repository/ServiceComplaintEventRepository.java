/*
 * Module Dịch vụ và xét duyệt · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho dịch vụ · khiếu nại trong tầng repository.
 * Phụ thuộc nội bộ gồm «ServiceComplaintEvent.java».
 * Được tham chiếu từ «ServiceComplaintService.java», «ServiceFeedbackUnitTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServiceComplaintEventRepository», «findByComplaint_ComplaintIdOrderByEventIdAsc».
 * ServiceComplaintEventRepository.java · F01696 · docs/modules/M12.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.ServiceComplaintEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

/* Cổng truy cập dữ liệu dịch vụ · khiếu nại qua Spring Data. */
public interface ServiceComplaintEventRepository extends JpaRepository<ServiceComplaintEvent, Integer> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByComplaint_ComplaintIdOrderByEventIdAsc».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «List<ServiceComplaintEvent>».
     * Điểm gọi trong mã gồm «ServiceComplaintService.detail».
     */
    List<ServiceComplaintEvent> findByComplaint_ComplaintIdOrderByEventIdAsc(Integer id);
}
