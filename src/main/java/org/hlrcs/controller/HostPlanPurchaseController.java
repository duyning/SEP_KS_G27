/*
 * Module Gói chủ trọ và quản trị · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho chủ trọ · gói sử dụng rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «HostPlanPurchaseService.java».
 * Điểm đọc đầu tiên gồm «HostPlanPurchaseController», «StartRequest», «checkout», «start», «status», «webhook».
 * HostPlanPurchaseController.java · F01369 · docs/modules/M07.md. Tra chính sách và kiểu dữ liệu từ A00158 đến A00161 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.HostPlanPurchaseService;
import org.hlrcs.service.AdvertisementPayOsService;
import org.hlrcs.service.AdvertisementCheckoutService;
import org.hlrcs.entity.AdCheckout;
import org.hlrcs.payment.provider.PayOsClient;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import tools.jackson.databind.JsonNode;

/* Tiếp nhận HTTP cho chủ trọ · gói sử dụng và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequiredArgsConstructor
public class HostPlanPurchaseController {
    private final HostPlanPurchaseService purchases;
    private final PayOsClient payOs;
    private final AdvertisementPayOsService advertisements;
    private final AdvertisementCheckoutService adCheckouts;

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «StartRequest». */
    public record StartRequest(@NotNull @Positive Long planId, @NotNull Long revision) {}

    /*
     * Xử lý GET /api/host/plan-purchases/checkout.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ROOM_HOST')").
     * Trả về «ApiResponse<HostPlanPurchaseService.Checkout>».
     * Thao tác chính đi qua «ApiResponse.success», «purchases.checkout».
     * Lời gọi cùng phương thức và đường dẫn gồm «HostPlanCheckout.jsx · useHostPlanCheckout».
     * H06230 · A00158.
     */
    @GetMapping("/api/host/plan-purchases/checkout")
    @PreAuthorize("hasRole('ROOM_HOST')")
    public ApiResponse<HostPlanPurchaseService.Checkout> checkout() {
        return ApiResponse.success(purchases.checkout());
    }

    /*
     * Xử lý POST /api/host/plan-purchases.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «input» (StartRequest @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ROOM_HOST')").
     * Trả về «ApiResponse<HostPlanPurchaseService.Order>».
     * Thao tác chính đi qua «ApiResponse.success», «purchases.start», «input.planId», «input.revision».
     * Lời gọi cùng phương thức và đường dẫn gồm «HostPlanCheckout.jsx · useHostPlanCheckout», «HostPlanCheckout.jsx · confirmAndPay».
     * H06231 · A00159.
     */
    @PostMapping("/api/host/plan-purchases")
    @PreAuthorize("hasRole('ROOM_HOST')")
    public ApiResponse<HostPlanPurchaseService.Order> start(@Valid @RequestBody StartRequest input) {
        return ApiResponse.success(purchases.start(input.planId(), input.revision()));
    }

    /*
     * Xử lý GET /api/host/plan-purchases/{orderCode}.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «orderCode» (long @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ROOM_HOST')").
     * Trả về «ApiResponse<HostPlanPurchaseService.Order>».
     * Thao tác chính đi qua «ApiResponse.success», «purchases.status».
     * Lời gọi cùng phương thức và đường dẫn gồm «HostPlanCheckout.jsx · useHostPlanCheckout», «HostPlanCheckout.jsx · readOrder», «HostPlanCheckout.jsx · checkStatusNow».
     * H06232 · A00160.
     */
    @GetMapping("/api/host/plan-purchases/{orderCode}")
    @PreAuthorize("hasRole('ROOM_HOST')")
    public ApiResponse<HostPlanPurchaseService.Order> status(@PathVariable long orderCode) {
        return ApiResponse.success(purchases.status(orderCode));
    }

    /*
     * Xử lý POST /api/webhooks/payos/host-plans.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «payload» (JsonNode @RequestBody).
     * Trả về «ResponseEntity<Void>».
     * Xác minh chữ ký trước khi phân luồng đơn Gói chủ trọ và Quảng cáo.
     * H06233 · A00161.
     */
    @PostMapping("/api/webhooks/payos/host-plans")
    public ResponseEntity<Void> webhook(@RequestBody JsonNode payload) {
        long code = payOs.verifyWebhook(payload);
        if (code > AdCheckout.OFFSET) {
            adCheckouts.webhook(code);
        } else if (AdvertisementPayOsService.isAdvertisementCode(code)) {
            advertisements.reconcileWebhook(code);
        } else {
            purchases.reconcileWebhook(code);
        }
        return ResponseEntity.ok().build();
    }
}
