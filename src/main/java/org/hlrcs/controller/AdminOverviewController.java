/*
 * Module Gói chủ trọ và quản trị · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho quản trị rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «AccountStatusRequest.java», «CreateStaffAccountRequest.java», «ApiResponse.java», «UserStatus.java», «PropertyRegistrationRepository.java», «CustomUserDetails.java», «AdminOverviewService.java».
 * Điểm đọc đầu tiên gồm «AdminOverviewController», «dashboard», «accounts», «createStaff», «changeAccountStatus», «assignments», «activity».
 * AdminOverviewController.java · F01345 · docs/modules/M07.md. Tra chính sách và kiểu dữ liệu từ A00010 đến A00015 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.AccountStatusRequest;
import org.hlrcs.dto.request.CreateStaffAccountRequest;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.entity.enums.UserStatus;
import org.hlrcs.security.CustomUserDetails;
import org.hlrcs.service.AdminOverviewService;
import org.hlrcs.service.StaffAccountService;
import org.hlrcs.repository.PropertyRegistrationRepository;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

/* Tiếp nhận HTTP cho quản trị và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController @RequestMapping("/api/admin") @RequiredArgsConstructor @PreAuthorize("hasRole('ADMIN')")
public class AdminOverviewController {
    private final AdminOverviewService service;
    private final StaffAccountService staffAccounts;
    /*
     * Xử lý GET /api/admin/dashboard.
     * Quy tắc HTTP theo SecurityConfig — ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ADMIN')").
     * Trả về «ApiResponse<AdminOverviewService.Overview>».
     * Thao tác chính đi qua «ApiResponse.success», «service.overview».
     * Lời gọi cùng phương thức và đường dẫn gồm «admin.js · dashboard».
     * H06085 · A00010.
     */
    @GetMapping("/dashboard") public ApiResponse<AdminOverviewService.Overview> dashboard(){return ApiResponse.success(service.overview());}
    /*
     * Xử lý GET /api/admin/accounts.
     * Quy tắc HTTP theo SecurityConfig — ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «q» (String @RequestParam(defaultValue = …)), «role» (String @RequestParam(defaultValue = …)), «page» · trang kết quả (int @RequestParam(defaultValue = …)), «size» · kích thước (int @RequestParam(defaultValue = …)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ADMIN')").
     * Trả về «ApiResponse<AdminOverviewService.Page<AdminOverviewService.Account>>».
     * Thao tác chính đi qua «ApiResponse.success», «service.accounts».
     * H06086 · A00011.
     */
    @GetMapping("/accounts") public ApiResponse<AdminOverviewService.Page<AdminOverviewService.Account>> accounts(@RequestParam(defaultValue="") String q,@RequestParam(defaultValue="ALL") String role,@RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="8") int size){return ApiResponse.success(service.accounts(q,role,page,size));}
    /*
     * Xử lý POST /api/admin/accounts/staff.
     * Quy tắc HTTP theo SecurityConfig — ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «principal» (CustomUserDetails @AuthenticationPrincipal), «request» · yêu cầu (CreateStaffAccountRequest @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ADMIN')").
     * Trả về «ApiResponse<StaffAccountService.Created>».
     * Thao tác chính đi qua «ApiResponse.success», «staffAccounts.create», «principal.getUser».
     * Lời gọi cùng phương thức và đường dẫn gồm «admin.js · createStaff».
     * H06087 · A00012.
     */
    @PostMapping("/accounts/staff")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<StaffAccountService.Created> createStaff(
            @AuthenticationPrincipal CustomUserDetails principal,
            @Valid @RequestBody CreateStaffAccountRequest request) {
        return ApiResponse.success("Đã tạo tài khoản Staff.", staffAccounts.create(principal.getUser(), request));
    }
    /*
     * Xử lý PATCH /api/admin/accounts/{userId}/status.
     * Quy tắc HTTP theo SecurityConfig — ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «principal» (CustomUserDetails @AuthenticationPrincipal), «userId» · tài khoản (int @PathVariable), «request» · yêu cầu (AccountStatusRequest @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ADMIN')").
     * Trả về «ApiResponse<AdminOverviewService.Account>».
     * Thao tác chính đi qua «ApiResponse.success», «service.changeAccountStatus», «principal.getUser», «UserStatus.valueOf», «request.status».
     * Lời gọi cùng phương thức và đường dẫn gồm «admin.js · changeAccountStatus».
     * H06088 · A00013.
     */
    @PatchMapping("/accounts/{userId}/status")
    public ApiResponse<AdminOverviewService.Account> changeAccountStatus(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable int userId,
            @Valid @RequestBody AccountStatusRequest request) {
        return ApiResponse.success(service.changeAccountStatus(principal.getUser(), userId, UserStatus.valueOf(request.status())));
    }
    /*
     * Xử lý GET /api/admin/assignments.
     * Quy tắc HTTP theo SecurityConfig — ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «q» (String @RequestParam(defaultValue = …)), «unassigned» (boolean @RequestParam(defaultValue = …)), «page» · trang kết quả (int @RequestParam(defaultValue = …)), «size» · kích thước (int @RequestParam(defaultValue = …)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ADMIN')").
     * Trả về «ApiResponse<AdminOverviewService.Page<PropertyRegistrationRepository.AssignmentOverview>>».
     * Thao tác chính đi qua «ApiResponse.success», «service.assignments».
     * H06089 · A00014.
     */
    @GetMapping("/assignments") public ApiResponse<AdminOverviewService.Page<PropertyRegistrationRepository.AssignmentOverview>> assignments(@RequestParam(defaultValue="") String q,@RequestParam(defaultValue="false") boolean unassigned,@RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="8") int size){return ApiResponse.success(service.assignments(q,unassigned,page,size));}
    /*
     * Xử lý GET /api/admin/activity.
     * Quy tắc HTTP theo SecurityConfig — ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «page» · trang kết quả (int @RequestParam(defaultValue = …)), «size» · kích thước (int @RequestParam(defaultValue = …)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ADMIN')").
     * Trả về «ApiResponse<AdminOverviewService.Page<AdminOverviewService.Activity>>».
     * Thao tác chính đi qua «ApiResponse.success», «service.activities».
     * H06090 · A00015.
     */
    @GetMapping("/activity") public ApiResponse<AdminOverviewService.Page<AdminOverviewService.Activity>> activity(@RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="8") int size){return ApiResponse.success(service.activities(page,size));}
}
