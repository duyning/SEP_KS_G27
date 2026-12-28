/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho nhà trọ · xác minh.
 * Phụ thuộc nội bộ gồm «Service.java», «PropertyRegistrationRepository.java», «PropertyRepository.java», «UserRepository.java», «AuthService.java».
 * Được tham chiếu từ «AutomaticVerificationAssignment.java», «DevelopmentVerificationAssignments.java», «StaffService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PropertyVerificationAccess», «eligibleAssignment», «actor», «list», «read», «reviewActor», «conflict».
 * PropertyVerificationAccess.java · F01818 · docs/modules/M05.md. Bảng liên quan gồm property_registrations, properties, users.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.*;
import org.hlrcs.exception.*;
import org.hlrcs.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import java.util.*;

/* Cung cấp «PropertyVerificationAccess» trong phạm vi nhà trọ · xác minh. */
/** Internal policy, not a public assignment endpoint. All callers use a transaction. */
@Service @RequiredArgsConstructor
public class PropertyVerificationAccess {
    private final AuthService auth;
    private final UserRepository users;
    private final PropertyRegistrationRepository registrations;
    private final PropertyRepository properties;
    private final jakarta.persistence.EntityManager entityManager;
    @org.springframework.beans.factory.annotation.Value("${app.verification.assignment-required:true}")
    private boolean assignmentRequired;

    /*
     * Thao tác chính đi qua «staff.getRole», «row.getAssignedStaff», «staff.getUserId».
     * Đầu vào gồm «row» (PropertyRegistration), «staff» (User).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «PropertyVerificationAccess.decision», «PropertyVerificationAccess.canReview».
     */
    private boolean eligibleAssignment(PropertyRegistration row, User staff) {
        return staff.getRole() == UserRole.ADMIN || !assignmentRequired || row.getAssignedStaff()!=null && row.getAssignedStaff().getUserId().equals(staff.getUserId());
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «actor.getStatus», «actor.getRole».
     * Trả về «User» với các giá trị trực tiếp như «actor».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(actor.getStatus() != UserStatus.ACTIVE || !Set.of(UserRole.STAFF, UserRole.ADMIN).contains(actor.getRole())) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «PropertyVerificationAccess.list», «PropertyVerificationAccess.read», «PropertyVerificationAccess.reviewActor».
     */
    public User actor() {
        var actor = auth.getCurrentUser();
        if (actor.getStatus() != UserStatus.ACTIVE || !Set.of(UserRole.STAFF, UserRole.ADMIN).contains(actor.getRole()))
            throw new AppException("Không có quyền truy cập nghiệp vụ xác minh.", HttpStatus.FORBIDDEN);
        return actor;
    }
    /*
     * Thao tác chính đi qua «actor», «actor.getRole», «registrations.findAllByOrderByCreatedAtDesc», «registrations.findAssigned», «actor.getUserId».
     * Trả về «List<PropertyRegistration>».
     * Điểm gọi trong mã gồm «StaffService.verifications», «StaffService.dashboard».
     * H08461 · property_registrations.
     */
    public List<PropertyRegistration> list() {
        var actor = actor();
        return actor.getRole() == UserRole.ADMIN ? registrations.findAllByOrderByCreatedAtDesc()
            : assignmentRequired ? registrations.findAssigned(actor.getUserId()) : registrations.findSharedQueue(actor.getUserId());
    }
    /*
     * Thao tác chính đi qua «actor», «actor.getRole», «registrations.findById», «registrations.findAssignedById», «actor.getUserId».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «PropertyRegistration».
     * Điểm gọi trong mã gồm «StaffService.detail», «StaffService.file», «StaffService.review».
     * H08462 · property_registrations.
     */
    public PropertyRegistration read(Integer id) {
        var actor = actor();
        return (actor.getRole() == UserRole.ADMIN ? registrations.findById(id)
            : assignmentRequired ? registrations.findAssignedById(id, actor.getUserId()) : registrations.findSharedQueueById(id,actor.getUserId()))
            .orElseThrow(this::missing);
    }
    /*
     * Thao tác chính đi qua «actor».
     * Trả về «User».
     * Điểm gọi trong mã gồm «PropertyVerificationAccess.decision», «StaffService.review».
     */
    /** Admin may review any eligible dossier; Staff keeps the assignment scope. */
    public User reviewActor() { return actor(); }
    /*
     * Thao tác chính đi qua «row.getUser», «properties.findByOwner_UserIdOrderByPropertyIdAsc», «p.getPropertyId», «row.getTargetPropertyId», «p.getRegistration».
     * Đầu vào gồm «row» (PropertyRegistration), «staffId» (Integer).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «AutomaticVerificationAssignment.assign», «DevelopmentVerificationAssignments.apply», «PropertyVerificationAccess.decision».
     * H08464 · properties.
     */
    public boolean conflict(PropertyRegistration row, Integer staffId) {
        return row.getUser().getUserId().equals(staffId) || properties.findByOwner_UserIdOrderByPropertyIdAsc(staffId).stream()
            .anyMatch(p -> Objects.equals(p.getPropertyId(), row.getTargetPropertyId()) || p.getRegistration() != null && Objects.equals(p.getRegistration().getRegistrationId(), row.getRegistrationId()));
    }
    /*
     * Thao tác chính đi qua «reviewActor», «users.findForRegistrationUpdate», «current.getUserId», «entityManager.refresh», «staff.getRole».
     * Đầu vào gồm «locked» (PropertyRegistration), «expectedVersion» (Long).
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(expectedVersion == null || expectedVersion != locked.getAssignmentVersion()) → dừng bằng ngoại lệ», «(property.getOwner() == null || property.getOwner().getUserId() == null) → dừng bằng ngoại lệ», «(property.getOwner().getUserId().equals(staff.getUserId())) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «StaffService.review».
     * H08465 · users, properties.
     */
    public void decision(PropertyRegistration locked, Long expectedVersion) {
        var current = reviewActor();
        // Lock fresh account state too: disabling/role changes cannot race the save.
        var staff = users.findForRegistrationUpdate(current.getUserId()).orElseThrow(this::missing);
        entityManager.refresh(staff, jakarta.persistence.LockModeType.PESSIMISTIC_WRITE);
        if (!Set.of(UserRole.STAFF, UserRole.ADMIN).contains(staff.getRole()) || staff.getStatus() != UserStatus.ACTIVE
                || !eligibleAssignment(locked,staff) || conflict(locked, staff.getUserId())) throw missing();
        if (expectedVersion == null || expectedVersion != locked.getAssignmentVersion())
            throw new AppException("Phân công hồ sơ đã thay đổi. Vui lòng tải lại trước khi xét duyệt.", HttpStatus.CONFLICT);
        // All outcomes, including rejection/supplement, need trustworthy current ownership.
        var linked = locked.getTargetPropertyId() == null ? properties.findByRegistration_RegistrationId(locked.getRegistrationId()).orElse(null) : null;
        Integer propertyId = locked.getTargetPropertyId() != null ? locked.getTargetPropertyId() : linked == null ? null : linked.getPropertyId();
        if (propertyId != null) {
            var property = properties.findForVerificationReview(propertyId).orElseThrow(this::uncertainOwnership);
            entityManager.refresh(property, jakarta.persistence.LockModeType.PESSIMISTIC_WRITE);
            if (property.getOwner() == null || property.getOwner().getUserId() == null) throw uncertainOwnership();
            if (property.getOwner().getUserId().equals(staff.getUserId())) throw missing();
            if (!property.getOwner().getUserId().equals(locked.getUser().getUserId())) throw uncertainOwnership();
            if (locked.getTargetPropertyId() != null && (locked.getBaseRegistrationId() == null || property.getRegistration() == null
                    || !Objects.equals(locked.getBaseRegistrationId(), property.getRegistration().getRegistrationId()))) throw uncertainOwnership();
        } else if (locked.getBaseRegistrationId() != null) throw uncertainOwnership();
    }
    /*
     * Thao tác chính đi qua «actor», «actor.getRole», «eligibleAssignment», «conflict», «actor.getUserId».
     * Đầu vào gồm «row» (PropertyRegistration).
     * Trả về «boolean» với các giá trị trực tiếp như «false».
     * Điểm dừng trong thân hàm gồm «(row.getTargetPropertyId() == null) → trả về sớm».
     * Điểm gọi trong mã gồm «StaffService.summary», «StaffService.detail».
     * H08466 · properties.
     */
    public boolean canReview(PropertyRegistration row) {
        var actor = actor();
        if (!Set.of(UserRole.STAFF, UserRole.ADMIN).contains(actor.getRole())
                || !eligibleAssignment(row,actor) || conflict(row, actor.getUserId())
                || !Set.of(RegistrationStatus.PENDING, RegistrationStatus.NEEDS_SUPPLEMENT).contains(row.getStatus())) return false;
        if (row.getTargetPropertyId() == null) return row.getBaseRegistrationId() == null && properties.findByRegistration_RegistrationId(row.getRegistrationId())
            .map(p -> p.getOwner() != null && p.getOwner().getUserId().equals(row.getUser().getUserId())).orElse(true);
        return properties.findById(row.getTargetPropertyId()).filter(p -> p.getOwner() != null && p.getRegistration() != null
            && p.getOwner().getUserId().equals(row.getUser().getUserId()) && Objects.equals(row.getBaseRegistrationId(),p.getRegistration().getRegistrationId())).isPresent();
    }
    /*
     * Xử lý «uncertainOwnership» trong phạm vi nhà trọ · xác minh.
     * Trả về «AppException».
     * Điểm gọi trong mã gồm «PropertyVerificationAccess.decision».
     */
    private AppException uncertainOwnership() { return new AppException("Không đủ dữ liệu sở hữu hoặc phiên bản nhà trọ đã thay đổi. Vui lòng kiểm tra lại hồ sơ trước khi xét duyệt.", HttpStatus.CONFLICT); }
    /*
     * Xử lý «missing» trong phạm vi nhà trọ · xác minh.
     * Trả về «ResourceNotFoundException».
     * Điểm gọi trong mã gồm «PropertyVerificationAccess.decision».
     */
    private ResourceNotFoundException missing() { return new ResourceNotFoundException("Không tìm thấy hồ sơ xác minh hoặc bạn không có quyền xử lý hồ sơ này."); }
}
