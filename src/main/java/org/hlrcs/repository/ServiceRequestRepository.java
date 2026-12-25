/*
 * Module Dịch vụ và xét duyệt · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho dịch vụ trong tầng repository.
 * Phụ thuộc nội bộ gồm «ServiceRequest.java».
 * Được tham chiếu từ «ServiceRequestService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServiceRequestRepository», «findByCustomer_UserIdOrderByRequestIdDesc», «findByService_Provider_UserIdOrderByRequestIdDesc», «findForResponse».
 * ServiceRequestRepository.java · F01702 · docs/modules/M12.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.ServiceRequest;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;
import java.util.*;

/* Cổng truy cập dữ liệu dịch vụ qua Spring Data. */
public interface ServiceRequestRepository extends JpaRepository<ServiceRequest, Integer> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByCustomer_UserIdOrderByRequestIdDesc».
     * Đầu vào gồm «userId» · tài khoản (Integer).
     * Trả về «List<ServiceRequest>».
     * Điểm gọi trong mã gồm «ServiceRequestService.mine».
     */
    List<ServiceRequest> findByCustomer_UserIdOrderByRequestIdDesc(Integer userId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByService_Provider_UserIdOrderByRequestIdDesc».
     * Đầu vào gồm «userId» · tài khoản (Integer).
     * Trả về «List<ServiceRequest>».
     * Điểm gọi trong mã gồm «ServiceRequestService.incoming».
     */
    List<ServiceRequest> findByService_Provider_UserIdOrderByRequestIdDesc(Integer userId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findForResponse».
     * Đầu vào gồm «id» · định danh (Integer @Param(…)).
     * Trả về «Optional<ServiceRequest>».
     * Truy vấn khai báo riêng ràng buộc «id».
     * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
     * Điểm gọi trong mã gồm «ServiceRequestService.respond».
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from ServiceRequest r where r.requestId = :id")
    Optional<ServiceRequest> findForResponse(@Param("id") Integer id);
}
