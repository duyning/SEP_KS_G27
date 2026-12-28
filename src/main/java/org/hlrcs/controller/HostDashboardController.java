/*
 * Module Gói chủ trọ và quản trị · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho chủ trọ · tổng quan rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «HostDashboardResponse.java», «HostPostTemplateProperty.java», «HostDashboardService.java».
 * Điểm đọc đầu tiên gồm «HostDashboardController», «dashboard», «postTemplates».
 * HostDashboardController.java · F01364 · docs/modules/M07.md. Tra chính sách và kiểu dữ liệu từ A00129 đến A00130 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.dto.response.HostDashboardResponse;
import org.hlrcs.dto.response.HostPostTemplateProperty;
import org.hlrcs.service.HostDashboardService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/* Tiếp nhận HTTP cho chủ trọ · tổng quan và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequestMapping("/api/host")
@RequiredArgsConstructor
public class HostDashboardController {
    private final HostDashboardService service;

    /*
     * Xử lý GET /api/host/dashboard.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')").
     * Trả về «ApiResponse<HostDashboardResponse>».
     * Thao tác chính đi qua «ApiResponse.success», «service.getDashboard».
     * Lời gọi cùng phương thức và đường dẫn gồm «check-global-loading.cjs · stubCommonApis», «check-host-dashboard.cjs · main», «check-onboarding-and-rebrand.cjs · stubCommonApis».
     * H06201 · A00129.
     */
    @GetMapping("/dashboard")
    @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")
    public ApiResponse<HostDashboardResponse> dashboard() {
        return ApiResponse.success(service.getDashboard());
    }

    /*
     * Xử lý GET /api/host/post-templates.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')").
     * Trả về «ApiResponse<List<HostPostTemplateProperty>>».
     * Thao tác chính đi qua «ApiResponse.success», «service.getPostTemplateProperties».
     * Lời gọi cùng phương thức và đường dẫn gồm «host.js · postTemplateProperties».
     * H06202 · A00130.
     */
    @GetMapping("/post-templates")
    @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")
    public ApiResponse<List<HostPostTemplateProperty>> postTemplates() {
        return ApiResponse.success(service.getPostTemplateProperties());
    }
}
