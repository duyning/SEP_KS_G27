package org.hlrcs.controller;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.PropertyBillingConfigService;
import org.springframework.web.bind.annotation.*;

/**
 * Bank reconciliation webhook receiver (SePay / Casso / custom provider).
 * Authenticated per-property via X-Webhook-Secret header verified against SHA-256 hash.
 */
@RestController
@RequestMapping("/api/webhooks/bank-reconciliation")
@RequiredArgsConstructor
public class BankWebhookController {
    private final PropertyBillingConfigService configService;

    @PostMapping("/{propertyId}")
    public ApiResponse<PropertyBillingConfigService.WebhookResult> receive(
            @PathVariable Integer propertyId,
            @RequestHeader(value = "X-Webhook-Secret", required = false) String webhookSecret,
            @RequestBody PropertyBillingConfigService.WebhookPayload payload) {
        return ApiResponse.success(configService.processWebhook(propertyId, webhookSecret, payload));
    }
}
