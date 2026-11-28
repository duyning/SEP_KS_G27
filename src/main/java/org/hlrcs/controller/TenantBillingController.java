package org.hlrcs.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.RoomBillingRequest;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.TenantBillingService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tenant/bills")
@PreAuthorize("isAuthenticated()")
@RequiredArgsConstructor
public class TenantBillingController {
    private final TenantBillingService tenantBilling;

    @GetMapping
    public ApiResponse<List<TenantBillingService.TenantBillSummary>> list() {
        return ApiResponse.success(tenantBilling.listMyBills());
    }

    @GetMapping("/summary")
    public ApiResponse<TenantBillingService.TenantBalanceSummary> summary() {
        return ApiResponse.success(tenantBilling.getMyBalanceSummary());
    }

    @GetMapping("/payment-history")
    public ApiResponse<TenantBillingService.TenantPaymentHistoryView> paymentHistory() {
        return ApiResponse.success(tenantBilling.getMyPaymentHistory());
    }

    @GetMapping("/{id}")
    public ApiResponse<TenantBillingService.TenantBillDetail> detail(@PathVariable Long id) {
        return ApiResponse.success(tenantBilling.getMyBillDetail(id));
    }

    @PostMapping("/{id}/proofs")
    public ApiResponse<TenantBillingService.TenantBillDetail> submitProof(
            @PathVariable Long id,
            @Valid @RequestBody RoomBillingRequest.ProofSubmit request) {
        return ApiResponse.success(tenantBilling.submitPaymentProof(id, request));
    }
}
