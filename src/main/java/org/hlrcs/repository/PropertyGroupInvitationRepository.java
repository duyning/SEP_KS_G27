/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho nhà trọ · nhóm · lời mời trong tầng repository.
 * Phụ thuộc nội bộ gồm «PropertyGroupInvitation.java», «VietmapLocationService.java».
 * Được tham chiếu từ «PropertyGroupLifecycleService.java», «PropertyGroupService.java», «PropertyGroupAndIncidentTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PropertyGroupInvitationRepository», «findByTokenHash», «lockByTokenHash», «findByContractIdOrderByCreatedAtDescIdDesc», «findFirstByContractIdAndStatusOrderByCreatedAtDescIdDesc», «findByEmailIgnoreCaseAndStatus», «findByGroup_IdAndStatusOrderByCreatedAtDesc».
 * PropertyGroupInvitationRepository.java · F01665 · docs/modules/M13.md.
 */
package org.hlrcs.repository;

import jakarta.persistence.LockModeType;
import org.hlrcs.entity.PropertyGroupInvitation;
import org.hlrcs.entity.PropertyGroupInvitation.Status;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

/* Cổng truy cập dữ liệu nhà trọ · nhóm · lời mời qua Spring Data. */
public interface PropertyGroupInvitationRepository extends JpaRepository<PropertyGroupInvitation, Long> {

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByTokenHash».
     * Đầu vào gồm «tokenHash» (String).
     * Trả về «Optional<PropertyGroupInvitation>».
     */
    Optional<PropertyGroupInvitation> findByTokenHash(String tokenHash);

    /*
     * Xử lý «lockByTokenHash» trong phạm vi token.
     * Đầu vào gồm «tokenHash» (String @Param(…)).
     * Trả về «Optional<PropertyGroupInvitation>».
     * Truy vấn khai báo riêng ràng buộc «tokenHash».
     * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
     * Điểm gọi trong mã gồm «PropertyGroupLifecycleService.acceptInvitation».
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select i from PropertyGroupInvitation i where i.tokenHash = :tokenHash")
    Optional<PropertyGroupInvitation> lockByTokenHash(@Param("tokenHash") String tokenHash);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByContractIdOrderByCreatedAtDescIdDesc».
     * Đầu vào gồm «contractId» · hợp đồng (Long).
     * Trả về «List<PropertyGroupInvitation>».
     * Điểm gọi trong mã gồm «PropertyGroupLifecycleService.syncContract», «PropertyGroupLifecycleService.grantOrRefreshTenantMembership», «PropertyGroupAndIncidentTests.unregisteredTenantReceivesInvitationRateLimitsAndAcceptsSingleUse».
     */
    List<PropertyGroupInvitation> findByContractIdOrderByCreatedAtDescIdDesc(Long contractId);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findFirstByContractIdAndStatusOrderByCreatedAtDescIdDesc».
     * Đầu vào gồm «contractId» · hợp đồng (Long), «status» · trạng thái (Status).
     * Trả về «Optional<PropertyGroupInvitation>».
     * Điểm gọi trong mã gồm «PropertyGroupLifecycleService.ensurePendingInvitation», «PropertyGroupLifecycleService.buildContractStatusView».
     */
    Optional<PropertyGroupInvitation> findFirstByContractIdAndStatusOrderByCreatedAtDescIdDesc(
            Long contractId, Status status);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByEmailIgnoreCaseAndStatus».
     * Đầu vào gồm «email» · địa chỉ thư điện tử (String), «status» · trạng thái (Status).
     * Trả về «List<PropertyGroupInvitation>».
     * Điểm gọi trong mã gồm «PropertyGroupLifecycleService.syncForVerifiedUser».
     */
    List<PropertyGroupInvitation> findByEmailIgnoreCaseAndStatus(String email, Status status);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByGroup_IdAndStatusOrderByCreatedAtDesc».
     * Đầu vào gồm «groupId» · nhóm (Long), «status» · trạng thái (Status).
     * Trả về «List<PropertyGroupInvitation>».
     * Điểm gọi trong mã gồm «PropertyGroupService.getGroupDetail».
     */
    List<PropertyGroupInvitation> findByGroup_IdAndStatusOrderByCreatedAtDesc(Long groupId, Status status);
}
