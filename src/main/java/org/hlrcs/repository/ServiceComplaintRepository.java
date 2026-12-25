/*
 * Module Dịch vụ và xét duyệt · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho dịch vụ · khiếu nại trong tầng repository.
 * Phụ thuộc nội bộ gồm «ServiceComplaint.java».
 * Được tham chiếu từ «ServiceComplaintService.java», «StaffService.java», «ServiceFeedbackUnitTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServiceComplaintRepository», «findAllByOrderByComplaintIdDesc», «findByService_Provider_UserIdOrderByComplaintIdDesc», «findByReporter_UserIdOrderByComplaintIdDesc», «existsByService_ServiceIdAndReporter_UserIdAndStatusIn», «findForReview».
 * ServiceComplaintRepository.java · F01697 · docs/modules/M12.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.ServiceComplaint;
import org.springframework.data.jpa.repository.*;
import jakarta.persistence.LockModeType;
import java.util.*;

/* Cổng truy cập dữ liệu dịch vụ · khiếu nại qua Spring Data. */
public interface ServiceComplaintRepository extends JpaRepository<ServiceComplaint, Integer> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findAllByOrderByComplaintIdDesc».
     * Trả về «List<ServiceComplaint>».
     * Điểm gọi trong mã gồm «ServiceComplaintService.list», «StaffService.dashboard».
     */
    List<ServiceComplaint> findAllByOrderByComplaintIdDesc();
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByService_Provider_UserIdOrderByComplaintIdDesc».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «List<ServiceComplaint>».
     * Điểm gọi trong mã gồm «ServiceComplaintService.list».
     */
    List<ServiceComplaint> findByService_Provider_UserIdOrderByComplaintIdDesc(Integer id);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByReporter_UserIdOrderByComplaintIdDesc».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «List<ServiceComplaint>».
     * Điểm gọi trong mã gồm «ServiceComplaintService.list».
     */
    List<ServiceComplaint> findByReporter_UserIdOrderByComplaintIdDesc(Integer id);
    /*
     * Xử lý «existsByService_ServiceIdAndReporter_UserIdAndStatusIn» trong phạm vi dịch vụ · tài khoản.
     * Đầu vào gồm «serviceId» (Integer), «reporterId» (Integer), «statuses» (List<String>).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «ServiceComplaintService.submit», «ServiceFeedbackUnitTests.rejectsComplaint».
     */
    boolean existsByService_ServiceIdAndReporter_UserIdAndStatusIn(Integer serviceId, Integer reporterId, List<String> statuses);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findForReview».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «Optional<ServiceComplaint>».
     * Truy vấn khai báo riêng ràng buộc «id».
     * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
     * Điểm gọi trong mã gồm «ServiceComplaintService.explain», «ServiceComplaintService.review».
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from ServiceComplaint c where c.complaintId = :id")
    Optional<ServiceComplaint> findForReview(Integer id);
}
