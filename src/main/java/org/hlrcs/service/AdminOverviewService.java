/*
 * Module Gói chủ trọ và quản trị · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho quản trị · dịch vụ.
 * Phụ thuộc nội bộ gồm «ModerationLog.java», «Service.java», «User.java», «PropertyRegistrationRepository.java», «UserRepository.java», «AuthService.java», «RealtimeOutbox.java».
 * Được tham chiếu từ «AdminOverviewController.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «AdminOverviewService», «Account», «Page», «RoleCount», «Activity», «StaffLoad», «Overview».
 * AdminOverviewService.java · F01724 · docs/modules/M07.md. Bảng liên quan gồm users, property_registrations, properties, moderation_logs.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.ModerationLog;
import org.hlrcs.entity.User;
import org.hlrcs.entity.enums.*;
import org.hlrcs.exception.*;
import org.hlrcs.repository.*;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.*;

/* Cung cấp «AdminOverviewService» trong phạm vi quản trị · dịch vụ. */
@Service @RequiredArgsConstructor @Transactional(readOnly=true)
public class AdminOverviewService {
    @org.springframework.beans.factory.annotation.Autowired private RealtimeOutbox realtime;
    private final AuthService auth;
    private final UserRepository users;
    private final PropertyRegistrationRepository registrations;
    private final PropertyRepository properties;
    private final ModerationLogRepository logs;
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý tài khoản. */
    public record Account(Integer userId,String fullName,String email,String phoneNumber,String role,String status,LocalDateTime createdAt) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Page». */
    public record Page<T>(List<T> content,long totalElements,int totalPages,int number,int size) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «RoleCount». */
    public record RoleCount(String role,long count) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Activity». */
    public record Activity(Integer logId,String actor,String type,Integer targetId,String action,String note,LocalDateTime createdAt) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý vận hành. */
    public record StaffLoad(Integer userId,String name,String status,long assigned,long pending) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Overview». */
    public record Overview(long totalAccounts,long activeAccounts,long totalProperties,long pendingVerifications,long unassignedVerifications,
        List<RoleCount> roles,List<StaffLoad> staff,List<PropertyRegistrationRepository.AssignmentOverview> recentApplications,List<Activity> activities,LocalDateTime fetchedAt) {}
    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «actor.getRole», «actor.getStatus».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(actor.getRole() != UserRole.ADMIN || actor.getStatus() != UserStatus.ACTIVE) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «AdminOverviewService.overview», «AdminOverviewService.accounts», «AdminOverviewService.assignments».
     */
    private void requireAdmin() {
        var actor=auth.getCurrentUser();
        if(actor.getRole()!=UserRole.ADMIN || actor.getStatus()!=UserStatus.ACTIVE)throw new AppException("Chỉ Admin đang hoạt động được truy cập dữ liệu quản trị.",HttpStatus.FORBIDDEN);
    }
    /*
     * Thao tác chính đi qua «PageRequest.of».
     * Đầu vào gồm «page» · trang kết quả (int), «size» · kích thước (int).
     * Trả về «PageRequest».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(page < 0 || size < 1 || size > 100) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «AdminOverviewService.accounts», «AdminOverviewService.assignments», «AdminOverviewService.activities».
     */
    private PageRequest page(int page,int size) {
        if(page<0 || size<1 || size>100)throw new BadRequestException("Phân trang không hợp lệ.");
        return PageRequest.of(page,size);
    }
    /*
     * Thao tác chính đi qua «q.length».
     * Đầu vào gồm «q» (String).
     * Trả về «String».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(q != null && q.length() > 200) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «AdminOverviewService.accounts», «AdminOverviewService.assignments».
     */
    private String search(String q) {if(q!=null && q.length()>200)throw new BadRequestException("Từ khóa tối đa 200 ký tự.");return "%"+Objects.toString(q,"").trim().toLowerCase(Locale.ROOT)+"%";}
    /*
     * Thao tác chính đi qua «requireAdmin», «Arrays.stream», «UserRole.values», «role.name», «users.countByRole».
     * Trả về «Overview».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «AdminOverviewController.dashboard».
     * H07514 · users, property_registrations, properties.
     */
    public Overview overview() {
        requireAdmin();
        var roles=Arrays.stream(UserRole.values()).map(role->new RoleCount(role.name(),users.countByRole(role))).toList();
        var staff=new ArrayList<StaffLoad>();
        for(var status:UserStatus.values())for(var user:users.findByRoleAndStatusOrderByUserIdAsc(UserRole.STAFF,status))
            staff.add(new StaffLoad(user.getUserId(),user.getFullName(),status.name(),registrations.countByAssignedStaff_UserId(user.getUserId()),registrations.countByAssignedStaff_UserIdAndStatus(user.getUserId(),RegistrationStatus.PENDING)));
        return new Overview(users.count(),users.countByStatus(UserStatus.ACTIVE),properties.count(),registrations.countByStatus(RegistrationStatus.PENDING),registrations.countByAssignedStaffIsNullAndStatus(RegistrationStatus.PENDING),roles,staff,
            registrations.findAdminAssignments("%",false,PageRequest.of(0,6)).getContent(),activityRows(0,6).content(),LocalDateTime.now());
    }
    /*
     * Thao tác chính đi qua «requireAdmin», «role.isBlank», «role.equals», «UserRole.valueOf», «users.findAdminAccounts».
     * Đầu vào gồm «q» (String), «role» (String), «page» · trang kết quả (int), «size» · kích thước (int).
     * Trả về «Page<Account>».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «BadRequestException».
     * Điểm gọi trong mã gồm «AdminOverviewController.accounts».
     * H07515 · users.
     */
    public Page<Account> accounts(String q,String role,int page,int size) {
        requireAdmin();UserRole selected=null;
        if(role!=null && !role.isBlank() && !role.equals("ALL"))try{selected=UserRole.valueOf(role);}catch(IllegalArgumentException e){throw new BadRequestException("Vai trò không hợp lệ.");}
        var result=users.findAdminAccounts(selected,search(q),page(page,size));
        return new Page<>(result.stream().map(AdminOverviewService::account).toList(),result.getTotalElements(),result.getTotalPages(),page,size);
    }

    /*
     * Thao tác chính đi qua «principal.getUserId», «lockAccount», «actor.getRole», «actor.getStatus», «actor.getSessionVersion».
     * Đầu vào gồm «principal» (User), «userId» · tài khoản (int), «status» · trạng thái (UserStatus).
     * Trả về «Account».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «BadRequestException», «AppException».
     * Điểm dừng trong thân hàm gồm «(adminId == userId) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «AdminOverviewController.changeAccountStatus».
     * H07516 · moderation_logs.
     */
    @Transactional
    public Account changeAccountStatus(User principal, int userId, UserStatus status) {
        int adminId = principal.getUserId();
        if (adminId == userId) {
            throw new BadRequestException("Bạn không thể thay đổi trạng thái tài khoản của chính mình.");
        }

        // Lock in user ID order so simultaneous changes between two admins cannot deadlock.
        User first = lockAccount(Math.min(adminId, userId));
        User second = lockAccount(Math.max(adminId, userId));
        User actor = adminId < userId ? first : second;
        User target = adminId < userId ? second : first;
        if (actor.getRole() != UserRole.ADMIN || actor.getStatus() != UserStatus.ACTIVE
                || actor.getSessionVersion() != principal.getSessionVersion()) {
            throw new AppException("Phiên quản trị không còn hiệu lực.", HttpStatus.UNAUTHORIZED);
        }

        if (target.getStatus() != status) {
            target.setStatus(status);
            target.setSessionVersion(target.getSessionVersion() + 1);
            if(realtime!=null){realtime.record("room.catalog.changed","catalog",java.util.List.of("public"));realtime.record("service.catalog.changed","catalog",java.util.List.of("public"));}
            logs.save(ModerationLog.builder()
                    .staff(actor)
                    .targetType("USER_ACCOUNT")
                    .targetId(userId)
                    .action(status == UserStatus.ACTIVE ? "ACTIVATED" : "DEACTIVATED")
                    .build());
        }
        return account(target);
    }

    /*
     * Thao tác chính đi qua «users.findForRegistrationUpdate».
     * Đầu vào gồm «userId» · tài khoản (int).
     * Trả về «User».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «AdminOverviewService.changeAccountStatus».
     * H07517 · users.
     */
    private User lockAccount(int userId) {
        return users.findForRegistrationUpdate(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài khoản."));
    }

    /*
     * Thao tác chính đi qua «user.getUserId», «user.getFullName», «user.getEmail», «user.getPhoneNumber», «user.getRole».
     * Đầu vào gồm «user» (User).
     * Trả về «Account».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «AdminOverviewService.changeAccountStatus».
     */
    private static Account account(User user) {
        return new Account(user.getUserId(), user.getFullName(), user.getEmail(), user.getPhoneNumber(),
                user.getRole().name(), user.getStatus().name(), user.getCreatedAt());
    }
    /*
     * Thao tác chính đi qua «requireAdmin», «registrations.findAdminAssignments», «search», «page», «result.getContent».
     * Đầu vào gồm «q» (String), «unassigned» (boolean), «page» · trang kết quả (int), «size» · kích thước (int).
     * Trả về «Page<PropertyRegistrationRepository.AssignmentOverview>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «AdminOverviewController.assignments».
     * H07519 · property_registrations.
     */
    public Page<PropertyRegistrationRepository.AssignmentOverview> assignments(String q,boolean unassigned,int page,int size) {
        requireAdmin();var result=registrations.findAdminAssignments(search(q),unassigned,page(page,size));
        return new Page<>(result.getContent(),result.getTotalElements(),result.getTotalPages(),page,size);
    }
    /*
     * Thao tác chính đi qua «requireAdmin», «page», «activityRows».
     * Đầu vào gồm «page» · trang kết quả (int), «size» · kích thước (int).
     * Trả về «Page<Activity>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «AdminOverviewController.activity».
     */
    public Page<Activity> activities(int page,int size) {requireAdmin();page(page,size);return activityRows(page,size);}
    /*
     * Thao tác chính đi qua «logs.findAll», «PageRequest.of», «org.springframework.data.domain.Sort.by», «result.stream», «result.getTotalElements».
     * Đầu vào gồm «page» · trang kết quả (int), «size» · kích thước (int).
     * Trả về «Page<Activity>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «AdminOverviewService.overview», «AdminOverviewService.activities».
     * H07521 · moderation_logs.
     */
    private Page<Activity> activityRows(int page,int size) {
        var result=logs.findAll(PageRequest.of(page,size,org.springframework.data.domain.Sort.by("createdAt").descending().and(org.springframework.data.domain.Sort.by("logId").descending())));
        return new Page<>(result.stream().map(log->new Activity(log.getLogId(),log.getStaff().getFullName(),log.getTargetType(),log.getTargetId(),log.getAction(),log.getNote(),log.getCreatedAt())).toList(),result.getTotalElements(),result.getTotalPages(),page,size);
    }
}
