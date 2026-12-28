/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho nhà trọ trong tầng repository.
 * Phụ thuộc nội bộ gồm «PropertyAssignmentEvent.java».
 * Được tham chiếu từ «AutomaticVerificationAssignment.java», «DevelopmentVerificationAssignments.java», «AutomaticVerificationAssignmentTests.java», «PropertyAssignmentSecurityTests.java», «SharedVerificationQueueTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PropertyAssignmentEventRepository», «lastAssignedAt», «findByRegistration_RegistrationIdOrderByAssignmentVersionAsc».
 * PropertyAssignmentEventRepository.java · F01660 · docs/modules/M05.md.
 */
package org.hlrcs.repository;
import org.hlrcs.entity.PropertyAssignmentEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
/* Cổng truy cập dữ liệu nhà trọ qua Spring Data. */
public interface PropertyAssignmentEventRepository extends JpaRepository<PropertyAssignmentEvent, Long> {
    /*
     * Xử lý «lastAssignedAt» trong phạm vi nhà trọ.
     * Đầu vào gồm «staffId» (Integer @org.springframework.data.repository.query.Param(…)).
     * Trả về «java.time.LocalDateTime».
     * Điểm gọi trong mã gồm «AutomaticVerificationAssignment.assign».
     */
    @org.springframework.data.jpa.repository.Query("select max(e.createdAt) from PropertyAssignmentEvent e where e.newStaffId=:staffId")
    java.time.LocalDateTime lastAssignedAt(@org.springframework.data.repository.query.Param("staffId") Integer staffId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByRegistration_RegistrationIdOrderByAssignmentVersionAsc».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «List<PropertyAssignmentEvent>».
     * Điểm gọi trong mã gồm «DevelopmentVerificationAssignments.apply», «AutomaticVerificationAssignmentTests.leastWorkloadIncludesSupplementButExcludesCompletedAndWritesAuditOnce», «PropertyAssignmentSecurityTests.provisioningRejectsConflictsAndStaleOverridesIsIdempotentAndDoesNotPublish».
     */
    List<PropertyAssignmentEvent> findByRegistration_RegistrationIdOrderByAssignmentVersionAsc(Integer id);
}
