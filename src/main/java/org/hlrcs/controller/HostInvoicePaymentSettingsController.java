package org.hlrcs.controller;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.InvoicePaymentSettingsService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/host/invoice-payment-settings")
@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")
@RequiredArgsConstructor
public class HostInvoicePaymentSettingsController {

    private final InvoicePaymentSettingsService invoicePaymentSettings;

    @GetMapping
    public ApiResponse<InvoicePaymentSettingsService.SettingsView> get() {
        return ApiResponse.success(invoicePaymentSettings.getForCurrentLandlord());
    }

    @PutMapping
    public ApiResponse<InvoicePaymentSettingsService.SettingsView> update(
            @RequestBody InvoicePaymentSettingsService.UpdateRequest request) {
        return ApiResponse.success("Đã lưu thiết lập hiển thị hóa đơn.",
                invoicePaymentSettings.updateForCurrentLandlord(request));
    }

    @PostMapping("/reset")
    public ApiResponse<InvoicePaymentSettingsService.SettingsView> reset() {
        return ApiResponse.success("Đã khôi phục thiết lập hóa đơn mặc định.",
                invoicePaymentSettings.resetToDefault());
    }
}
