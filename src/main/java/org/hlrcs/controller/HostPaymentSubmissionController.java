package org.hlrcs.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.RoomBillingRequest;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.RoomBillingService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Landlord payment submission confirmation queue and manual invoice payment recording endpoints.
 */
@RestController
@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")
@RequiredArgsConstructor
public class HostPaymentSubmissionController {

    private final RoomBillingService billing;

    @GetMapping("/api/host/payment-submissions")
    public ApiResponse<RoomBillingService.SubmissionListResponse> listSubmissions(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Integer propertyId,
            @RequestParam(required = false) String invoiceType) {
        return ApiResponse.success(billing.listSubmissions(status, propertyId, invoiceType));
    }

    @GetMapping("/api/host/payment-submissions/{id}")
    public ApiResponse<RoomBillingService.SubmissionItem> getSubmission(@PathVariable Long id) {
        return ApiResponse.success(billing.getSubmissionDetail(id));
    }

    @PostMapping("/api/host/payment-submissions/{id}/confirm")
    public ApiResponse<RoomBillingService.Detail> confirmSubmission(
            @PathVariable Long id,
            @Valid @RequestBody(required = false) RoomBillingRequest.ProofReview request) {
        return ApiResponse.success("Đã xác nhận thanh toán và cập nhật công nợ hóa đơn.",
                billing.confirmSubmission(id, request));
    }

    @PostMapping("/api/host/payment-submissions/{id}/reject")
    public ApiResponse<RoomBillingService.Detail> rejectSubmission(
            @PathVariable Long id,
            @Valid @RequestBody RoomBillingRequest.ProofReview request) {
        return ApiResponse.success("Đã từ chối yêu cầu xác nhận thanh toán.",
                billing.rejectSubmission(id, request));
    }

    @PostMapping("/api/host/invoices/{id}/payments")
    public ApiResponse<RoomBillingService.Detail> recordManualPayment(
            @PathVariable Long id,
            @Valid @RequestBody RoomBillingRequest.Payment request) {
        return ApiResponse.success("Đã ghi nhận thanh toán cho hóa đơn.", billing.pay(id, request));
    }

    @GetMapping("/api/host/invoices/{id}/payments")
    public ApiResponse<List<RoomBillingService.Payment>> listInvoicePayments(@PathVariable Long id) {
        return ApiResponse.success(billing.listPaymentsForBill(id));
    }
}
