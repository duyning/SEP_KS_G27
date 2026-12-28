/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho kiểm duyệt trong tầng repository.
 * Phụ thuộc nội bộ gồm «ModerationLog.java».
 * Được tham chiếu từ «CommunityService.java», «HostApplicationService.java», «ServiceReviewService.java», «StaffAccountService.java», «StaffService.java», «AdminOverviewTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ModerationLogRepository», «findVisibleForVerificationStaff», «findAllByOrderByCreatedAtDesc», «findByTargetTypeAndTargetIdOrderByCreatedAtDesc».
 * ModerationLogRepository.java · F01652 · docs/modules/M08.md.
 */
package org.hlrcs.repository;
import org.hlrcs.entity.ModerationLog;
import org.springframework.data.jpa.repository.*;
import java.util.List;
/* Cổng truy cập dữ liệu kiểm duyệt qua Spring Data. */
public interface ModerationLogRepository extends JpaRepository<ModerationLog, Integer> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findVisibleForVerificationStaff».
     * Đầu vào gồm «staffId» (Integer @org.springframework.data.repository.query.Param(…)).
     * Trả về «List<ModerationLog>».
     * Truy vấn khai báo riêng với thứ tự do truy vấn xác định.
     * Điểm gọi trong mã gồm «StaffService.dashboard», «AdminOverviewTests.deactivationRevokesSessionsAndReactivationRequiresANewLogin».
     */
    @EntityGraph(attributePaths = "staff")
    @Query("select l from ModerationLog l where l.targetType <> 'USER_ACCOUNT' and (l.targetType <> 'PROPERTY_REGISTRATION' or exists (select r.registrationId from PropertyRegistration r where r.registrationId = l.targetId and " + PropertyRegistrationRepository.ASSIGNED_SCOPE + ")) order by l.createdAt desc")
    List<ModerationLog> findVisibleForVerificationStaff(@org.springframework.data.repository.query.Param("staffId") Integer staffId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findAllByOrderByCreatedAtDesc».
     * Trả về «List<ModerationLog>».
     * Điểm gọi trong mã gồm «StaffService.dashboard».
     */
    @EntityGraph(attributePaths = "staff")
    List<ModerationLog> findAllByOrderByCreatedAtDesc();
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByTargetTypeAndTargetIdOrderByCreatedAtDesc».
     * Đầu vào gồm «type» · loại (String), «id» · định danh (Integer).
     * Trả về «List<ModerationLog>».
     * Điểm gọi trong mã gồm «CommunityService.detail», «HostApplicationService.detail», «ServiceReviewService.detail».
     */
    @EntityGraph(attributePaths = "staff")
    List<ModerationLog> findByTargetTypeAndTargetIdOrderByCreatedAtDesc(String type, Integer id);
}
