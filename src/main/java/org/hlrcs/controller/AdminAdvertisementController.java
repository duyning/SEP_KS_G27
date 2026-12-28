/*
 * Module Quảng cáo và Đẩy nổi bật · Backend Spring Boot.
 * Controller Quản trị Quảng cáo dành riêng cho Admin Portal (/api/admin/advertisements/**).
 * Phân quyền: CHỈ ADMIN (hasRole('ADMIN')).
 * Cung cấp đầy đủ nghiệp vụ: Tổng quan doanh thu & CTR, Quản lý gói giá động, Quản lý chiến dịch,
 * Quản lý vị trí hiển thị, Giao dịch & đối soát hoàn tiền, Chính sách thanh toán quảng cáo và Nhật ký kiểm toán.
 */
package org.hlrcs.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.advertisement.AdvertisementDtos.*;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.entity.enums.AdCampaignStatus;
import org.hlrcs.entity.enums.AdPaymentStatus;
import org.hlrcs.entity.enums.AdTargetType;
import org.hlrcs.service.AdvertisementService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/advertisements")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminAdvertisementController {

    private final AdvertisementService advertisementService;

    @GetMapping("/overview")
    public ApiResponse<AdminOverviewView> overview(@RequestParam(defaultValue = "14") int days) {
        return ApiResponse.success(advertisementService.getAdminOverview(days));
    }

    @GetMapping("/packages")
    public ApiResponse<List<PackageView>> packages() {
        return ApiResponse.success(advertisementService.listAllPackagesForAdmin());
    }

    @PostMapping("/packages")
    public ApiResponse<PackageView> createPackage(@Valid @RequestBody PackageUpsertRequest req) {
        return ApiResponse.success("Đã tạo gói quảng cáo mới.", advertisementService.createPackage(req));
    }

    @PutMapping("/packages/{id}")
    public ApiResponse<PackageView> updatePackage(
            @PathVariable Long id,
            @Valid @RequestBody PackageUpsertRequest req) {
        return ApiResponse.success("Đã cập nhật gói quảng cáo.", advertisementService.updatePackage(id, req));
    }

    @PatchMapping("/packages/{id}/active")
    public ApiResponse<PackageView> togglePackage(
            @PathVariable Long id,
            @RequestBody Map<String, Boolean> body) {
        boolean active = Boolean.TRUE.equals(body.get("active"));
        return ApiResponse.success(advertisementService.togglePackageActive(id, active));
    }

    @GetMapping("/campaigns")
    public ApiResponse<List<CampaignSummaryView>> campaigns(
            @RequestParam(required = false) AdTargetType targetType,
            @RequestParam(required = false) AdCampaignStatus status) {
        return ApiResponse.success(advertisementService.listAllCampaignsForAdmin(targetType, status));
    }

    @GetMapping("/campaigns/{id}")
    public ApiResponse<CampaignDetailView> campaignDetail(@PathVariable Long id) {
        return ApiResponse.success(advertisementService.getAdminCampaignDetail(id));
    }

    @PostMapping("/campaigns/{id}/suspend")
    public ApiResponse<CampaignDetailView> suspendCampaign(
            @PathVariable Long id,
            @Valid @RequestBody ModerationDecisionRequest req) {
        return ApiResponse.success("Đã đình chỉ chiến dịch.", advertisementService.suspendCampaign(id, req));
    }

    @GetMapping("/placements")
    public ApiResponse<List<PlacementView>> placements() {
        return ApiResponse.success(advertisementService.listPlacements());
    }

    @PutMapping("/placements/{id}")
    public ApiResponse<PlacementView> updatePlacement(
            @PathVariable Long id,
            @Valid @RequestBody PlacementUpdateRequest req) {
        return ApiResponse.success("Đã cập nhật vị trí hiển thị.", advertisementService.updatePlacement(id, req));
    }

    @GetMapping("/transactions")
    public ApiResponse<List<OrderPaymentView>> transactions(
            @RequestParam(required = false) AdPaymentStatus status) {
        return ApiResponse.success(advertisementService.listAllOrdersForAdmin(status));
    }

    @PostMapping("/transactions/{orderId}/confirm-refund")
    public ApiResponse<OrderPaymentView> confirmRefund(
            @PathVariable Long orderId,
            @Valid @RequestBody ConfirmRefundRequest req) {
        return ApiResponse.success("Đã xác nhận hoàn tiền thực tế.", advertisementService.adminConfirmRefund(orderId, req));
    }

    @GetMapping("/settings")
    public ApiResponse<PlatformSettingView> getSettings() {
        return ApiResponse.success(advertisementService.getPlatformSettingForAdmin());
    }

    @PutMapping("/settings")
    public ApiResponse<PlatformSettingView> updateSettings(@Valid @RequestBody PlatformSettingUpdateRequest req) {
        return ApiResponse.success("Đã lưu chính sách thanh toán quảng cáo.", advertisementService.updatePlatformSetting(req));
    }

    @GetMapping("/audit-logs")
    public ApiResponse<List<AuditLogView>> auditLogs() {
        return ApiResponse.success(advertisementService.listRecentAuditLogs());
    }
}
