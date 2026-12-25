/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho chủ trọ · hóa đơn và công nợ · cấu hình rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «PropertyBillingConfigService.java».
 * Điểm đọc đầu tiên gồm «HostBillingSettingsController», «get», «save», «assignTransaction».
 * HostBillingSettingsController.java · F01363 · docs/modules/M02.md. Tra chính sách và kiểu dữ liệu từ A00126 đến A00128 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.PropertyBillingConfigService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/* Tiếp nhận HTTP cho chủ trọ · hóa đơn và công nợ · cấu hình và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequestMapping("/api/host/billing-settings")
@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")
@RequiredArgsConstructor
public class HostBillingSettingsController {
    private final PropertyBillingConfigService configService;

    /*
     * Xử lý GET /api/host/billing-settings.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer @RequestParam).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<PropertyBillingConfigService.SettingsView>».
     * Thao tác chính đi qua «ApiResponse.success», «configService.getSettings».
     * Lời gọi cùng phương thức và đường dẫn gồm «room-billing.js · get».
     * H06198 · A00126.
     */
    @GetMapping
    public ApiResponse<PropertyBillingConfigService.SettingsView> get(@RequestParam Integer propertyId) {
        return ApiResponse.success(configService.getSettings(propertyId));
    }

    /*
     * Xử lý PUT /api/host/billing-settings.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (PropertyBillingConfigService.SaveRequest @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<PropertyBillingConfigService.SaveResponse>».
     * Thao tác chính đi qua «ApiResponse.success», «configService.saveSettings».
     * Lời gọi cùng phương thức và đường dẫn gồm «room-billing.js · save».
     * H06199 · A00127.
     */
    @PutMapping
    public ApiResponse<PropertyBillingConfigService.SaveResponse> save(
            @RequestBody PropertyBillingConfigService.SaveRequest request) {
        return ApiResponse.success(configService.saveSettings(request));
    }

    /*
     * Xử lý POST /api/host/billing-settings/transactions/{txId}/assign.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «txId» (Long @PathVariable), «body» · nội dung gửi (Map<String, Long> @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<PropertyBillingConfigService.WebhookResult>».
     * Thao tác chính đi qua «body.get», «ApiResponse.success», «configService.assignUnmatchedTransaction».
     * Có nhánh phát sinh «org.hlrcs.exception.BadRequestException».
     * Điểm dừng trong thân hàm gồm «(billId == null || billId <= 0) → dừng bằng ngoại lệ».
     * Lời gọi cùng phương thức và đường dẫn gồm «room-billing.js · assignTransaction».
     * H06200 · A00128.
     */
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
