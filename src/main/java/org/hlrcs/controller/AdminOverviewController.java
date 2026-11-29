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

@RestController @RequestMapping("/api/admin") @RequiredArgsConstructor @PreAuthorize("hasRole('ADMIN')")
public class AdminOverviewController {
    private final AdminOverviewService service;
    private final StaffAccountService staffAccounts;
    @GetMapping("/dashboard") public ApiResponse<AdminOverviewService.Overview> dashboard(){return ApiResponse.success(service.overview());}
    @GetMapping("/accounts") public ApiResponse<AdminOverviewService.Page<AdminOverviewService.Account>> accounts(@RequestParam(defaultValue="") String q,@RequestParam(defaultValue="ALL") String role,@RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="8") int size){return ApiResponse.success(service.accounts(q,role,page,size));}
    @PostMapping("/accounts/staff")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<StaffAccountService.Created> createStaff(
            @AuthenticationPrincipal CustomUserDetails principal,
            @Valid @RequestBody CreateStaffAccountRequest request) {
        return ApiResponse.success("Đã tạo tài khoản Staff.", staffAccounts.create(principal.getUser(), request));
    }
    @PatchMapping("/accounts/{userId}/status")
    public ApiResponse<AdminOverviewService.Account> changeAccountStatus(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable int userId,
            @Valid @RequestBody AccountStatusRequest request) {
        return ApiResponse.success(service.changeAccountStatus(principal.getUser(), userId, UserStatus.valueOf(request.status())));
    }
    @GetMapping("/assignments") public ApiResponse<AdminOverviewService.Page<PropertyRegistrationRepository.AssignmentOverview>> assignments(@RequestParam(defaultValue="") String q,@RequestParam(defaultValue="false") boolean unassigned,@RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="8") int size){return ApiResponse.success(service.assignments(q,unassigned,page,size));}
    @GetMapping("/activity") public ApiResponse<AdminOverviewService.Page<AdminOverviewService.Activity>> activity(@RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="8") int size){return ApiResponse.success(service.activities(page,size));}
}
