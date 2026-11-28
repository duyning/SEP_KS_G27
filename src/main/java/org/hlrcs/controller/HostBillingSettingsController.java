package org.hlrcs.controller;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.PropertyBillingConfigService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/host/billing-settings")
@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")
@RequiredArgsConstructor
public class HostBillingSettingsController {
    private final PropertyBillingConfigService configService;

    @GetMapping
    public ApiResponse<PropertyBillingConfigService.SettingsView> get(@RequestParam Integer propertyId) {
        return ApiResponse.success(configService.getSettings(propertyId));
    }

    @PutMapping
    public ApiResponse<PropertyBillingConfigService.SaveResponse> save(
            @RequestBody PropertyBillingConfigService.SaveRequest request) {
        return ApiResponse.success(configService.saveSettings(request));
    }

    @PostMapping("/transactions/{txId}/assign")
    public ApiResponse<PropertyBillingConfigService.WebhookResult> assignTransaction(
            @PathVariable Long txId,
            @RequestBody Map<String, Long> body) {
        Long billId = body != null ? body.get("billId") : null;
        if (billId == null || billId <= 0) {
            throw new org.hlrcs.exception.BadRequestException("Chọn mã phiếu thu hợp lệ để gắn giao dịch.");
        }
        return ApiResponse.success(configService.assignUnmatchedTransaction(txId, billId));
    }
}
