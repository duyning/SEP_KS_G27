/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho hóa đơn · thanh toán rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «RoomBillingRequest.java», «ApiResponse.java», «MediaType.java», «BadRequestException.java», «InvoicePaymentService.java», «TenantBillingService.java».
 * Điểm đọc đầu tiên gồm «InvoicePaymentController», «draftPaymentPreview», «hostPreview», «paymentDetails», «paymentQr», «tenantInvoiceDetail», «submitPaymentConfirmation».
 * InvoicePaymentController.java · F01377 · docs/modules/M02.md. Tra chính sách và kiểu dữ liệu từ A00216 đến A00220 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.RoomBillingRequest;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.service.InvoicePaymentService;
import org.hlrcs.service.TenantBillingService;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.Map;

/* Tiếp nhận HTTP cho hóa đơn · thanh toán và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequiredArgsConstructor
public class InvoicePaymentController {

    private final InvoicePaymentService invoicePaymentService;
    private final TenantBillingService tenantBillingService;

    /*
     * Xử lý POST /api/host/invoices/draft-payment-preview.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (InvoicePaymentService.DraftPaymentPreviewRequest @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<InvoicePaymentService.DraftPaymentPreviewResponse>».
     * Thao tác chính đi qua «ApiResponse.success», «invoicePaymentService.previewDraftPayment».
     * Lời gọi cùng phương thức và đường dẫn gồm «payment-settings.js · draftPaymentPreview».
     * H06289 · A00216.
     */
    @PostMapping("/api/host/invoices/draft-payment-preview")
    @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")
    public ApiResponse<InvoicePaymentService.DraftPaymentPreviewResponse> draftPaymentPreview(
            @RequestBody InvoicePaymentService.DraftPaymentPreviewRequest request) {
        return ApiResponse.success(invoicePaymentService.previewDraftPayment(request));
    }

    /*
     * Xử lý GET /api/host/invoices/{invoiceId}/payment-preview.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «invoiceId» · hóa đơn (Long @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<InvoicePaymentService.InvoicePaymentDetails>».
     * Thao tác chính đi qua «ApiResponse.success», «invoicePaymentService.getHostPaymentPreview».
     * Lời gọi cùng phương thức và đường dẫn gồm «payment-settings.js · hostPreview».
     * H06290 · A00217.
     */
    @GetMapping("/api/host/invoices/{invoiceId}/payment-preview")
    @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")
    public ApiResponse<InvoicePaymentService.InvoicePaymentDetails> hostPreview(@PathVariable Long invoiceId) {
        return ApiResponse.success(invoicePaymentService.getHostPaymentPreview(invoiceId));
    }

    /*
     * Xử lý GET /api/invoices/{invoiceId}/payment-details.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «invoiceId» · hóa đơn (Long @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ApiResponse<InvoicePaymentService.InvoicePaymentDetails>».
     * Thao tác chính đi qua «ApiResponse.success», «invoicePaymentService.getPaymentDetails».
     * Lời gọi cùng phương thức và đường dẫn gồm «payment-settings.js · details».
     * H06291 · A00218.
     */
    @GetMapping("/api/invoices/{invoiceId}/payment-details")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<InvoicePaymentService.InvoicePaymentDetails> paymentDetails(@PathVariable Long invoiceId) {
        return ApiResponse.success(invoicePaymentService.getPaymentDetails(invoiceId));
    }

    /*
     * Xử lý GET /api/invoices/{invoiceId}/payment-qr.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «invoiceId» · hóa đơn (Long @PathVariable), «format» (String @RequestParam(defaultValue = …)), «size» · kích thước (int @RequestParam(defaultValue = …)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ResponseEntity<?>».
     * Thao tác chính đi qua «invoicePaymentService.getInvoicePaymentQr», «format.trim», «qr.svg», «ResponseEntity.ok», «CacheControl.noStore».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(qr.svg() == null) → dừng bằng ngoại lệ».
     * Lời gọi cùng phương thức và đường dẫn gồm «payment-settings.js · qrJson», «payment-settings.js · qrPngBlob».
     * H06292 · A00219.
     */
    @GetMapping("/api/invoices/{invoiceId}/payment-qr")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> paymentQr(
            @PathVariable Long invoiceId,
            @RequestParam(defaultValue = "png") String format,
            @RequestParam(defaultValue = "320") int size) {
        var qr = invoicePaymentService.getInvoicePaymentQr(invoiceId, size);
        String fmt = format == null ? "png" : format.trim().toLowerCase();
        if ("svg".equals(fmt)) {
            if (qr.svg() == null) {
                throw new BadRequestException("Ảnh mã QR do chủ trọ tải lên không hỗ trợ định dạng SVG.");
            }
            return ResponseEntity.ok()
                    .cacheControl(CacheControl.noStore())
                    .contentType(MediaType.parseMediaType("image/svg+xml;charset=UTF-8"))
                    .body(qr.svg());
        }
        if ("json".equals(fmt)) {
            Map<String, Object> body = new LinkedHashMap<>();
            body.put("setupMethod", qr.setupMethod());
            body.put("qrImageUrl", qr.qrImageUrl());
            body.put("qrPayload", qr.qrPayload());
            body.put("qrPngDataUrl", qr.qrPngDataUrl());
            body.put("bankBin", qr.bankBin());
            body.put("bankName", qr.bankName());
            body.put("accountNumber", qr.accountNumber());
            body.put("accountHolder", qr.accountHolder());
            body.put("amount", qr.amount());
            body.put("transferContent", qr.transferContent());
            return ResponseEntity.ok()
                    .cacheControl(CacheControl.noStore())
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(ApiResponse.success(body));
        }
        String contentType = qr.contentType() != null ? qr.contentType() : MediaType.IMAGE_PNG_VALUE;
        String ext = switch (contentType) {
            case "image/jpeg" -> ".jpg";
            case "image/webp" -> ".webp";
            default -> ".png";
        };
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .contentType(MediaType.parseMediaType(contentType))
                .header("Content-Disposition", "inline; filename=\"payment-qr-invoice-" + invoiceId + ext + "\"")
                .body(qr.pngBytes());
    }

    /*
     * Xử lý GET /api/tenant/invoices/{invoiceId}.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «invoiceId» · hóa đơn (Long @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ApiResponse<TenantBillingService.TenantBillDetail>».
     * Thao tác chính đi qua «ApiResponse.success», «tenantBillingService.getMyBillDetail».
     * H06293 · A00220.
     */
    @GetMapping("/api/tenant/invoices/{invoiceId}")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<TenantBillingService.TenantBillDetail> tenantInvoiceDetail(@PathVariable Long invoiceId) {
        return ApiResponse.success(tenantBillingService.getMyBillDetail(invoiceId));
    }

    /*
     * Thao tác chính đi qua «ApiResponse.success», «invoicePaymentService.submitTenantPaymentConfirmation».
     * Đầu vào gồm «invoiceId» · hóa đơn (Long @PathVariable), «request» · yêu cầu (RoomBillingRequest.ProofSubmit @Valid @RequestBody).
     * Trả về «ApiResponse<TenantBillingService.TenantBillDetail>».
     */
    @PostMapping({
            "/api/tenant/invoices/{invoiceId}/payment-confirmation",
            "/api/tenant/invoices/{invoiceId}/payment-submissions"
    })
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<TenantBillingService.TenantBillDetail> submitPaymentConfirmation(
            @PathVariable Long invoiceId,
            @Valid @RequestBody RoomBillingRequest.ProofSubmit request) {
        return ApiResponse.success(
                "Đã gửi yêu cầu xác nhận thanh toán. Chủ trọ sẽ kiểm tra và xác nhận.",
                invoicePaymentService.submitTenantPaymentConfirmation(invoiceId, request));
    }
}
