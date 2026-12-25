/*
 * Module Quảng cáo và Đẩy nổi bật · Backend Spring Boot.
 * Webhook endpoint chuyên biệt tiếp nhận thông báo biến động số dư SePay về tài khoản ngân hàng của NestHub:
 *   POST /api/webhooks/sepay/advertisements
 * Xác thực qua Authorization: Apikey <secret> hoặc header X-Webhook-Secret.
 */
package org.hlrcs.controller;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.advertisement.AdvertisementDtos.WebhookProcessResult;
import org.hlrcs.service.AdvertisementPaymentWebhookService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tools.jackson.databind.JsonNode;

import java.util.Map;

@RestController
@RequestMapping("/api/webhooks/sepay/advertisements")
@RequiredArgsConstructor
public class AdvertisementWebhookController {

    private final AdvertisementPaymentWebhookService webhookService;

    @PostMapping
    public ResponseEntity<Map<String, Object>> receiveSepayAdvertisementWebhook(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestHeader(value = "X-Webhook-Secret", required = false) String webhookSecret,
            @RequestBody JsonNode payload) {
        WebhookProcessResult result = webhookService.handleSepayWebhook(authorization, webhookSecret, payload);
        return ResponseEntity.status(200).body(Map.of(
                "success", result.received(),
                "outcome", result.outcome(),
                "orderCode", result.orderCode() == null ? "" : result.orderCode(),
                "message", result.message()
        ));
    }
}
