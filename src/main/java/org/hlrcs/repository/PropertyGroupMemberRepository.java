package org.hlrcs.repository;

import org.hlrcs.entity.PropertyGroupMember;
import org.hlrcs.entity.PropertyGroupMember.MembershipStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface PropertyGroupMemberRepository extends JpaRepository<PropertyGroupMember, Long> {
    Optional<PropertyGroupMember> findByGroup_IdAndUserId(Long groupId, Integer userId);

    Optional<PropertyGroupMember> findByGroup_IdAndUserIdAndMembershipStatus(
            Long groupId, Integer userId, MembershipStatus status);

    List<PropertyGroupMember> findByGroup_IdAndMembershipStatusOrderByRoleAscJoinedAtAsc(
            Long groupId, MembershipStatus status);

    List<PropertyGroupMember> findByUserIdAndMembershipStatusOrderByGroup_UpdatedAtDesc(
            Integer userId, MembershipStatus status);

    long countByGroup_IdAndMembershipStatus(Long groupId, MembershipStatus status);

    @Query("""
            select m from PropertyGroupMember m
            join fetch m.group g
            where m.userId = :userId and m.membershipStatus = org.hlrcs.entity.PropertyGroupMember$MembershipStatus.ACTIVE
            order by g.updatedAt desc, g.id desc
            """)
    List<PropertyGroupMember> findActiveMembershipsWithGroup(@Param("userId") Integer userId);

    @Query("""
            select m.userId from PropertyGroupMember m
            where m.group.id = :groupId and m.membershipStatus = org.hlrcs.entity.PropertyGroupMember$MembershipStatus.ACTIVE
            """)
    List<Integer> findActiveUserIds(@Param("groupId") Long groupId);
}
