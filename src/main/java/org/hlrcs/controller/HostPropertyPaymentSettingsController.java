package org.hlrcs.controller;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.PropertyPaymentSettingsService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/host/properties")
@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")
@RequiredArgsConstructor
public class HostPropertyPaymentSettingsController {

    private final PropertyPaymentSettingsService propertyPaymentSettings;

    @GetMapping("/payment-settings")
    public ApiResponse<PropertyPaymentSettingsService.OverviewResponse> list() {
        return ApiResponse.success(propertyPaymentSettings.listForLandlord());
    }

    @PutMapping("/{propertyId}/payment-settings")
    public ApiResponse<PropertyPaymentSettingsService.PropertyPaymentItem> updateSingle(
            @PathVariable Integer propertyId,
            @RequestBody PropertyPaymentSettingsService.UpdateSingleRequest request) {
        return ApiResponse.success("Đã cập nhật tài khoản nhận tiền cho nhà trọ.",
                propertyPaymentSettings.updateSingle(propertyId, request));
    }

    @PutMapping("/payment-settings/bulk")
    public ApiResponse<PropertyPaymentSettingsService.OverviewResponse> updateBulk(
            @RequestBody PropertyPaymentSettingsService.BulkUpdateRequest request) {
        return ApiResponse.success("Đã gán tài khoản nhận tiền hàng loạt cho các nhà trọ đã chọn.",
                propertyPaymentSettings.updateBulk(request));
    }

    @GetMapping("/{propertyId}/payment-account")
    public ApiResponse<PropertyPaymentSettingsService.PropertyPaymentItem> getPaymentAccount(
            @PathVariable Integer propertyId) {
        return ApiResponse.success(propertyPaymentSettings.getSingleForLandlord(propertyId));
    }

    @PutMapping("/{propertyId}/payment-account")
    public ApiResponse<PropertyPaymentSettingsService.PropertyPaymentItem> updatePaymentAccount(
            @PathVariable Integer propertyId,
            @RequestBody PropertyPaymentSettingsService.UpdateSingleRequest request) {
        return ApiResponse.success("Đã cập nhật tài khoản nhận tiền cho nhà trọ.",
                propertyPaymentSettings.updateSingle(propertyId, request));
    }
}
