/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho chủ trọ · thanh toán rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «RoomBillingRequest.java», «ApiResponse.java», «RoomBillingService.java».
 * Điểm đọc đầu tiên gồm «HostPaymentSubmissionController», «listSubmissions», «getSubmission», «confirmSubmission», «rejectSubmission», «recordManualPayment», «listInvoicePayments».
 * HostPaymentSubmissionController.java · F01367 · docs/modules/M02.md. Tra chính sách và kiểu dữ liệu từ A00141 đến A00146 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.RoomBillingRequest;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.RoomBillingService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/* Tiếp nhận HTTP cho chủ trọ · thanh toán và chuyển dữ liệu sang lớp nghiệp vụ. */
/**
 * Landlord payment submission confirmation queue and manual invoice payment recording endpoints.
 */
@RestController
@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")
@RequiredArgsConstructor
public class HostPaymentSubmissionController {

    private final RoomBillingService billing;

    /*
     * Xử lý GET /api/host/payment-submissions.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «status» · trạng thái (String @RequestParam(required = false)), «propertyId» · nhà trọ (Integer @RequestParam(required = false)), «invoiceType» (String @RequestParam(required = false)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<RoomBillingService.SubmissionListResponse>».
     * Thao tác chính đi qua «ApiResponse.success», «billing.listSubmissions».
     * H06213 · A00141.
     */
    @GetMapping("/api/host/payment-submissions")
    public ApiResponse<RoomBillingService.SubmissionListResponse> listSubmissions(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Integer propertyId,
            @RequestParam(required = false) String invoiceType) {
        return ApiResponse.success(billing.listSubmissions(status, propertyId, invoiceType));
    }

    /*
     * Xử lý GET /api/host/payment-submissions/{id}.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<RoomBillingService.SubmissionItem>».
     * Thao tác chính đi qua «ApiResponse.success», «billing.getSubmissionDetail».
     * Lời gọi cùng phương thức và đường dẫn gồm «payment-settings.js · detail».
     * H06214 · A00142.
     */
    @GetMapping("/api/host/payment-submissions/{id}")
    public ApiResponse<RoomBillingService.SubmissionItem> getSubmission(@PathVariable Long id) {
        return ApiResponse.success(billing.getSubmissionDetail(id));
    }

    /*
     * Xử lý POST /api/host/payment-submissions/{id}/confirm.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable), «request» · yêu cầu (RoomBillingRequest.ProofReview @Valid @RequestBody(required = false)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<RoomBillingService.Detail>».
     * Thao tác chính đi qua «ApiResponse.success», «billing.confirmSubmission».
     * Lời gọi cùng phương thức và đường dẫn gồm «payment-settings.js · confirm».
     * H06215 · A00143.
     */
    @PostMapping("/api/host/payment-submissions/{id}/confirm")
    public ApiResponse<RoomBillingService.Detail> confirmSubmission(
            @PathVariable Long id,
            @Valid @RequestBody(required = false) RoomBillingRequest.ProofReview request) {
        return ApiResponse.success("Đã xác nhận thanh toán và cập nhật công nợ hóa đơn.",
                billing.confirmSubmission(id, request));
    }

    /*
     * Xử lý POST /api/host/payment-submissions/{id}/reject.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable), «request» · yêu cầu (RoomBillingRequest.ProofReview @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<RoomBillingService.Detail>».
     * Thao tác chính đi qua «ApiResponse.success», «billing.rejectSubmission».
     * Lời gọi cùng phương thức và đường dẫn gồm «payment-settings.js · reject».
     * H06216 · A00144.
     */
    @PostMapping("/api/host/payment-submissions/{id}/reject")
    public ApiResponse<RoomBillingService.Detail> rejectSubmission(
            @PathVariable Long id,
            @Valid @RequestBody RoomBillingRequest.ProofReview request) {
        return ApiResponse.success("Đã từ chối yêu cầu xác nhận thanh toán.",
                billing.rejectSubmission(id, request));
    }

    /*
     * Xử lý POST /api/host/invoices/{id}/payments.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable), «request» · yêu cầu (RoomBillingRequest.Payment @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<RoomBillingService.Detail>».
     * Thao tác chính đi qua «ApiResponse.success», «billing.pay».
     * Lời gọi cùng phương thức và đường dẫn gồm «payment-settings.js · record».
     * H06217 · A00145.
     */
    @PostMapping("/api/host/invoices/{id}/payments")
    public ApiResponse<RoomBillingService.Detail> recordManualPayment(
            @PathVariable Long id,
            @Valid @RequestBody RoomBillingRequest.Payment request) {
        return ApiResponse.success("Đã ghi nhận thanh toán cho hóa đơn.", billing.pay(id, request));
    }

    /*
     * Xử lý GET /api/host/invoices/{id}/payments.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<List<RoomBillingService.Payment>>».
     * Thao tác chính đi qua «ApiResponse.success», «billing.listPaymentsForBill».
     * Lời gọi cùng phương thức và đường dẫn gồm «payment-settings.js · list».
     * H06218 · A00146.
     */
    @GetMapping("/api/host/invoices/{id}/payments")
    public ApiResponse<List<RoomBillingService.Payment>> listInvoicePayments(@PathVariable Long id) {
        return ApiResponse.success(billing.listPaymentsForBill(id));
    }
}
