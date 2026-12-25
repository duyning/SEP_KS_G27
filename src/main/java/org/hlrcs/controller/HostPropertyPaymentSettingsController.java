/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho chủ trọ · nhà trọ · thanh toán · cấu hình rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «PropertyPaymentSettingsService.java».
 * Điểm đọc đầu tiên gồm «HostPropertyPaymentSettingsController», «list», «updateSingle», «updateBulk», «getPaymentAccount», «updatePaymentAccount».
 * HostPropertyPaymentSettingsController.java · F01371 · docs/modules/M02.md. Tra chính sách và kiểu dữ liệu từ A00164 đến A00168 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.PropertyPaymentSettingsService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/* Tiếp nhận HTTP cho chủ trọ · nhà trọ · thanh toán · cấu hình và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequestMapping("/api/host/properties")
@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")
@RequiredArgsConstructor
public class HostPropertyPaymentSettingsController {

    private final PropertyPaymentSettingsService propertyPaymentSettings;

    /*
     * Xử lý GET /api/host/properties/payment-settings.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<PropertyPaymentSettingsService.OverviewResponse>».
     * Thao tác chính đi qua «ApiResponse.success», «propertyPaymentSettings.listForLandlord».
     * Lời gọi cùng phương thức và đường dẫn gồm «payment-settings.js · list».
     * H06236 · A00164.
     */
    @GetMapping("/payment-settings")
    public ApiResponse<PropertyPaymentSettingsService.OverviewResponse> list() {
        return ApiResponse.success(propertyPaymentSettings.listForLandlord());
    }

    /*
     * Xử lý PUT /api/host/properties/{propertyId}/payment-settings.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer @PathVariable), «request» · yêu cầu (PropertyPaymentSettingsService.UpdateSingleRequest @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<PropertyPaymentSettingsService.PropertyPaymentItem>».
     * Thao tác chính đi qua «ApiResponse.success», «propertyPaymentSettings.updateSingle».
     * Lời gọi cùng phương thức và đường dẫn gồm «payment-settings.js · updateSingle».
     * H06237 · A00165.
     */
    @PutMapping("/{propertyId}/payment-settings")
    public ApiResponse<PropertyPaymentSettingsService.PropertyPaymentItem> updateSingle(
            @PathVariable Integer propertyId,
            @RequestBody PropertyPaymentSettingsService.UpdateSingleRequest request) {
        return ApiResponse.success("Đã cập nhật tài khoản nhận tiền cho nhà trọ.",
                propertyPaymentSettings.updateSingle(propertyId, request));
    }

    /*
     * Xử lý PUT /api/host/properties/payment-settings/bulk.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (PropertyPaymentSettingsService.BulkUpdateRequest @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<PropertyPaymentSettingsService.OverviewResponse>».
     * Thao tác chính đi qua «ApiResponse.success», «propertyPaymentSettings.updateBulk».
     * Lời gọi cùng phương thức và đường dẫn gồm «payment-settings.js · updateBulk».
     * H06238 · A00166.
     */
    @PutMapping("/payment-settings/bulk")
    public ApiResponse<PropertyPaymentSettingsService.OverviewResponse> updateBulk(
            @RequestBody PropertyPaymentSettingsService.BulkUpdateRequest request) {
        return ApiResponse.success("Đã gán tài khoản nhận tiền hàng loạt cho các nhà trọ đã chọn.",
                propertyPaymentSettings.updateBulk(request));
    }

    /*
     * Xử lý GET /api/host/properties/{propertyId}/payment-account.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<PropertyPaymentSettingsService.PropertyPaymentItem>».
     * Thao tác chính đi qua «ApiResponse.success», «propertyPaymentSettings.getSingleForLandlord».
     * Lời gọi cùng phương thức và đường dẫn gồm «payment-settings.js · getSingle».
     * H06239 · A00167.
     */
    @GetMapping("/{propertyId}/payment-account")
    public ApiResponse<PropertyPaymentSettingsService.PropertyPaymentItem> getPaymentAccount(
            @PathVariable Integer propertyId) {
        return ApiResponse.success(propertyPaymentSettings.getSingleForLandlord(propertyId));
    }

    /*
     * Xử lý PUT /api/host/properties/{propertyId}/payment-account.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer @PathVariable), «request» · yêu cầu (PropertyPaymentSettingsService.UpdateSingleRequest @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<PropertyPaymentSettingsService.PropertyPaymentItem>».
     * Thao tác chính đi qua «ApiResponse.success», «propertyPaymentSettings.updateSingle».
     * H06240 · A00168.
     */
    @PutMapping("/{propertyId}/payment-account")
    public ApiResponse<PropertyPaymentSettingsService.PropertyPaymentItem> updatePaymentAccount(
            @PathVariable Integer propertyId,
            @RequestBody PropertyPaymentSettingsService.UpdateSingleRequest request) {
        return ApiResponse.success("Đã cập nhật tài khoản nhận tiền cho nhà trọ.",
                propertyPaymentSettings.updateSingle(propertyId, request));
    }
}
