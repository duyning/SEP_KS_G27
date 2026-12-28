/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho nhà trọ · nhóm trong tầng repository.
 * Phụ thuộc nội bộ gồm «PropertyGroupMember.java».
 * Được tham chiếu từ «IncidentReportService.java», «PropertyGroupLifecycleService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PropertyGroupMemberRepository», «findByGroup_IdAndUserId», «findByGroup_IdAndUserIdAndMembershipStatus», «findByGroup_IdAndMembershipStatusOrderByRoleAscJoinedAtAsc», «findByUserIdAndMembershipStatusOrderByGroup_UpdatedAtDesc», «countByGroup_IdAndMembershipStatus», «findActiveMembershipsWithGroup».
 * PropertyGroupMemberRepository.java · F01666 · docs/modules/M13.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.PropertyGroupMember;
import org.hlrcs.entity.PropertyGroupMember.MembershipStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

/* Cổng truy cập dữ liệu nhà trọ · nhóm qua Spring Data. */
public interface PropertyGroupMemberRepository extends JpaRepository<PropertyGroupMember, Long> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByGroup_IdAndUserId».
     * Đầu vào gồm «groupId» · nhóm (Long), «userId» · tài khoản (Integer).
     * Trả về «Optional<PropertyGroupMember>».
     * Điểm gọi trong mã gồm «PropertyGroupLifecycleService.ensureOwnerMember», «PropertyGroupLifecycleService.grantOrRefreshTenantMembership», «PropertyGroupLifecycleService.revokeMembershipIfNoRemainingActiveContract».
     */
    Optional<PropertyGroupMember> findByGroup_IdAndUserId(Long groupId, Integer userId);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByGroup_IdAndUserIdAndMembershipStatus».
     * Đầu vào gồm «groupId» · nhóm (Long), «userId» · tài khoản (Integer), «status» · trạng thái (MembershipStatus).
     * Trả về «Optional<PropertyGroupMember>».
     * Điểm gọi trong mã gồm «IncidentReportService.listForGroup», «IncidentReportService.verifyReadAccess», «PropertyGroupLifecycleService.buildContractStatusView».
     */
    Optional<PropertyGroupMember> findByGroup_IdAndUserIdAndMembershipStatus(
            Long groupId, Integer userId, MembershipStatus status);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByGroup_IdAndMembershipStatusOrderByRoleAscJoinedAtAsc».
     * Đầu vào gồm «groupId» · nhóm (Long), «status» · trạng thái (MembershipStatus).
     * Trả về «List<PropertyGroupMember>».
     * Điểm gọi trong mã gồm «PropertyGroupLifecycleService.syncContract», «PropertyGroupLifecycleService.findHostTenantContacts».
     */
    List<PropertyGroupMember> findByGroup_IdAndMembershipStatusOrderByRoleAscJoinedAtAsc(
            Long groupId, MembershipStatus status);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByUserIdAndMembershipStatusOrderByGroup_UpdatedAtDesc».
     * Đầu vào gồm «userId» · tài khoản (Integer), «status» · trạng thái (MembershipStatus).
     * Trả về «List<PropertyGroupMember>».
     */
    List<PropertyGroupMember> findByUserIdAndMembershipStatusOrderByGroup_UpdatedAtDesc(
            Integer userId, MembershipStatus status);

    /*
     * Xử lý «countByGroup_IdAndMembershipStatus» trong phạm vi nhóm.
     * Đầu vào gồm «groupId» · nhóm (Long), «status» · trạng thái (MembershipStatus).
     * Trả về «long».
     */
    long countByGroup_IdAndMembershipStatus(Long groupId, MembershipStatus status);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findActiveMembershipsWithGroup».
     * Đầu vào gồm «userId» · tài khoản (Integer @Param(…)).
     * Trả về «List<PropertyGroupMember>».
     * Truy vấn khai báo riêng ràng buộc «userId» với thứ tự do truy vấn xác định.
     * Điểm gọi trong mã gồm «IncidentReportService.getEligibleRoomsForTenant», «PropertyGroupLifecycleService.findTenantLandlordContacts».
     */
    @Query("""
            select m from PropertyGroupMember m
            join fetch m.group g
            where m.userId = :userId and m.membershipStatus = org.hlrcs.entity.PropertyGroupMember$MembershipStatus.ACTIVE
            order by g.updatedAt desc, g.id desc
            """)
    List<PropertyGroupMember> findActiveMembershipsWithGroup(@Param("userId") Integer userId);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findActiveUserIds».
     * Đầu vào gồm «groupId» · nhóm (Long @Param(…)).
     * Trả về «List<Integer>».
     * Truy vấn khai báo riêng ràng buộc «groupId».
     * Điểm gọi trong mã gồm «IncidentReportService.emitIncidentRealtime», «PropertyGroupLifecycleService.broadcastGroupUpdate».
     */
    @Query("""
            select m.userId from PropertyGroupMember m
            where m.group.id = :groupId and m.membershipStatus = org.hlrcs.entity.PropertyGroupMember$MembershipStatus.ACTIVE
            """)
    List<Integer> findActiveUserIds(@Param("groupId") Long groupId);
}
