/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho người thuê · hóa đơn và công nợ rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «RoomBillingRequest.java», «ApiResponse.java», «TenantBillingService.java».
 * Điểm đọc đầu tiên gồm «TenantBillingController», «list», «summary», «paymentHistory», «detail», «submitProof».
 * TenantBillingController.java · F01403 · docs/modules/M02.md. Tra chính sách và kiểu dữ liệu từ A00389 đến A00393 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.RoomBillingRequest;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.TenantBillingService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/* Tiếp nhận HTTP cho người thuê · hóa đơn và công nợ và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequestMapping("/api/tenant/bills")
@PreAuthorize("isAuthenticated()")
@RequiredArgsConstructor
public class TenantBillingController {
    private final TenantBillingService tenantBilling;

    @GetMapping("/eligibility")
    public ApiResponse<Boolean> eligibility() {
        return ApiResponse.success(tenantBilling.hasActiveTenantContract());
    }

    /*
     * Xử lý GET /api/tenant/bills.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ApiResponse<List<TenantBillingService.TenantBillSummary>>».
     * Thao tác chính đi qua «ApiResponse.success», «tenantBilling.listMyBills».
     * Lời gọi cùng phương thức và đường dẫn gồm «room-billing.js · list».
     * H06472 · A00389.
     */
    @GetMapping
    public ApiResponse<List<TenantBillingService.TenantBillSummary>> list() {
        return ApiResponse.success(tenantBilling.listMyBills());
    }

    /*
     * Xử lý GET /api/tenant/bills/summary.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ApiResponse<TenantBillingService.TenantBalanceSummary>».
     * Thao tác chính đi qua «ApiResponse.success», «tenantBilling.getMyBalanceSummary».
     * Lời gọi cùng phương thức và đường dẫn gồm «room-billing.js · summary».
     * H06473 · A00390.
     */
    @GetMapping("/summary")
    public ApiResponse<TenantBillingService.TenantBalanceSummary> summary() {
        return ApiResponse.success(tenantBilling.getMyBalanceSummary());
    }

    /*
     * Xử lý GET /api/tenant/bills/payment-history.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ApiResponse<TenantBillingService.TenantPaymentHistoryView>».
     * Thao tác chính đi qua «ApiResponse.success», «tenantBilling.getMyPaymentHistory».
     * Lời gọi cùng phương thức và đường dẫn gồm «room-billing.js · paymentHistory».
     * H06474 · A00391.
     */
    @GetMapping("/payment-history")
    public ApiResponse<TenantBillingService.TenantPaymentHistoryView> paymentHistory() {
        return ApiResponse.success(tenantBilling.getMyPaymentHistory());
    }

    /*
     * Xử lý GET /api/tenant/bills/{id}.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ApiResponse<TenantBillingService.TenantBillDetail>».
     * Thao tác chính đi qua «ApiResponse.success», «tenantBilling.getMyBillDetail».
     * Lời gọi cùng phương thức và đường dẫn gồm «room-billing.js · detail».
     * H06475 · A00392.
     */
    @GetMapping("/{id}")
    public ApiResponse<TenantBillingService.TenantBillDetail> detail(@PathVariable Long id) {
        return ApiResponse.success(tenantBilling.getMyBillDetail(id));
    }

    /*
     * Xử lý POST /api/tenant/bills/{id}/proofs.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable), «request» · yêu cầu (RoomBillingRequest.ProofSubmit @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ApiResponse<TenantBillingService.TenantBillDetail>».
     * Thao tác chính đi qua «ApiResponse.success», «tenantBilling.submitPaymentProof».
     * Lời gọi cùng phương thức và đường dẫn gồm «room-billing.js · submitProof».
     * H06476 · A00393.
     */
    @PostMapping("/{id}/proofs")
    public ApiResponse<TenantBillingService.TenantBillDetail> submitProof(
            @PathVariable Long id,
            @Valid @RequestBody RoomBillingRequest.ProofSubmit request) {
        return ApiResponse.success(tenantBilling.submitPaymentProof(id, request));
    }
}
