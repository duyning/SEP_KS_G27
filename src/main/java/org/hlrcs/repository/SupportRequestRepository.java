/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho hỗ trợ trong tầng repository.
 * Phụ thuộc nội bộ gồm «SupportRequest.java».
 * Được tham chiếu từ «StaffService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «SupportRequestRepository», «findAllByOrderByCreatedAtAsc».
 * SupportRequestRepository.java · F01703 · docs/modules/M13.md.
 */
package org.hlrcs.repository;
import org.hlrcs.entity.SupportRequest;
import org.springframework.data.jpa.repository.*;
import java.util.List;
/* Cổng truy cập dữ liệu hỗ trợ qua Spring Data. */
public interface SupportRequestRepository extends JpaRepository<SupportRequest, Integer> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findAllByOrderByCreatedAtAsc».
     * Trả về «List<SupportRequest>».
     * Điểm gọi trong mã gồm «StaffService.dashboard».
     */
    @EntityGraph(attributePaths = {"requester", "targetProperty"})
    List<SupportRequest> findAllByOrderByCreatedAtAsc();
}
