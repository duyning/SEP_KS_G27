/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho chủ trọ · hóa đơn · thanh toán · cấu hình rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «InvoicePaymentSettingsService.java».
 * Điểm đọc đầu tiên gồm «HostInvoicePaymentSettingsController», «get», «update», «reset».
 * HostInvoicePaymentSettingsController.java · F01365 · docs/modules/M02.md. Tra chính sách và kiểu dữ liệu từ A00131 đến A00133 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.InvoicePaymentSettingsService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/* Tiếp nhận HTTP cho chủ trọ · hóa đơn · thanh toán · cấu hình và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequestMapping("/api/host/invoice-payment-settings")
@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")
@RequiredArgsConstructor
public class HostInvoicePaymentSettingsController {

    private final InvoicePaymentSettingsService invoicePaymentSettings;

    /*
     * Xử lý GET /api/host/invoice-payment-settings.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<InvoicePaymentSettingsService.SettingsView>».
     * Thao tác chính đi qua «ApiResponse.success», «invoicePaymentSettings.getForCurrentLandlord».
     * Lời gọi cùng phương thức và đường dẫn gồm «payment-settings.js · get».
     * H06203 · A00131.
     */
    @GetMapping
    public ApiResponse<InvoicePaymentSettingsService.SettingsView> get() {
        return ApiResponse.success(invoicePaymentSettings.getForCurrentLandlord());
    }

    /*
     * Xử lý PUT /api/host/invoice-payment-settings.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (InvoicePaymentSettingsService.UpdateRequest @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<InvoicePaymentSettingsService.SettingsView>».
     * Thao tác chính đi qua «ApiResponse.success», «invoicePaymentSettings.updateForCurrentLandlord».
     * Lời gọi cùng phương thức và đường dẫn gồm «payment-settings.js · update».
     * H06204 · A00132.
     */
    @PutMapping
    public ApiResponse<InvoicePaymentSettingsService.SettingsView> update(
            @RequestBody InvoicePaymentSettingsService.UpdateRequest request) {
        return ApiResponse.success("Đã lưu thiết lập hiển thị hóa đơn.",
                invoicePaymentSettings.updateForCurrentLandlord(request));
    }

    /*
     * Xử lý POST /api/host/invoice-payment-settings/reset.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<InvoicePaymentSettingsService.SettingsView>».
     * Thao tác chính đi qua «ApiResponse.success», «invoicePaymentSettings.resetToDefault».
     * Lời gọi cùng phương thức và đường dẫn gồm «payment-settings.js · reset».
     * H06205 · A00133.
     */
    @PostMapping("/reset")
    public ApiResponse<InvoicePaymentSettingsService.SettingsView> reset() {
        return ApiResponse.success("Đã khôi phục thiết lập hóa đơn mặc định.",
                invoicePaymentSettings.resetToDefault());
    }
}
