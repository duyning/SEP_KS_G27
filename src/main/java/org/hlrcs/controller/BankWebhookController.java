/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho ngân hàng · webhook rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «PropertyBillingConfigService.java».
 * Điểm đọc đầu tiên gồm «BankWebhookController», «receive».
 * BankWebhookController.java · F01348 · docs/modules/M02.md. Tra chính sách và kiểu dữ liệu từ A00027 đến A00027 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.PropertyBillingConfigService;
import org.springframework.web.bind.annotation.*;

/* Tiếp nhận HTTP cho ngân hàng · webhook và chuyển dữ liệu sang lớp nghiệp vụ. */
/**
 * Bank reconciliation webhook receiver (SePay / Casso / custom provider).
 * Authenticated per-property via X-Webhook-Secret header verified against SHA-256 hash.
 */
@RestController
@RequestMapping("/api/webhooks/bank-reconciliation")
@RequiredArgsConstructor
public class BankWebhookController {
    private final PropertyBillingConfigService configService;

    /*
     * Xử lý POST /api/webhooks/bank-reconciliation/{propertyId}.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer @PathVariable), «webhookSecret» (String @RequestHeader(value = …, required = false)), «payload» (PropertyBillingConfigService.WebhookPayload @RequestBody).
     * Trả về «ApiResponse<PropertyBillingConfigService.WebhookResult>».
     * Thao tác chính đi qua «ApiResponse.success», «configService.processWebhook».
     * H06103 · A00027.
     */
    @PostMapping("/{propertyId}")
    public ApiResponse<PropertyBillingConfigService.WebhookResult> receive(
            @PathVariable Integer propertyId,
            @RequestHeader(value = "X-Webhook-Secret", required = false) String webhookSecret,
            @RequestBody PropertyBillingConfigService.WebhookPayload payload) {
        return ApiResponse.success(configService.processWebhook(propertyId, webhookSecret, payload));
    }
}
