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

@RestController
@RequiredArgsConstructor
public class InvoicePaymentController {

    private final InvoicePaymentService invoicePaymentService;
    private final TenantBillingService tenantBillingService;

    @PostMapping("/api/host/invoices/draft-payment-preview")
    @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")
    public ApiResponse<InvoicePaymentService.DraftPaymentPreviewResponse> draftPaymentPreview(
            @RequestBody InvoicePaymentService.DraftPaymentPreviewRequest request) {
        return ApiResponse.success(invoicePaymentService.previewDraftPayment(request));
    }

    @GetMapping("/api/host/invoices/{invoiceId}/payment-preview")
    @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")
    public ApiResponse<InvoicePaymentService.InvoicePaymentDetails> hostPreview(@PathVariable Long invoiceId) {
        return ApiResponse.success(invoicePaymentService.getHostPaymentPreview(invoiceId));
    }

    @GetMapping("/api/invoices/{invoiceId}/payment-details")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<InvoicePaymentService.InvoicePaymentDetails> paymentDetails(@PathVariable Long invoiceId) {
        return ApiResponse.success(invoicePaymentService.getPaymentDetails(invoiceId));
    }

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

    @GetMapping("/api/tenant/invoices/{invoiceId}")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<TenantBillingService.TenantBillDetail> tenantInvoiceDetail(@PathVariable Long invoiceId) {
        return ApiResponse.success(tenantBillingService.getMyBillDetail(invoiceId));
    }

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
