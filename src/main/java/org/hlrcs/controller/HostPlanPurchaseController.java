package org.hlrcs.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.HostPlanPurchaseService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import tools.jackson.databind.JsonNode;

@RestController
@RequiredArgsConstructor
public class HostPlanPurchaseController {
    private final HostPlanPurchaseService purchases;

    public record StartRequest(@NotNull @Positive Long planId, @NotNull Long revision) {}

    @GetMapping("/api/host/plan-purchases/checkout")
    @PreAuthorize("hasRole('ROOM_HOST')")
    public ApiResponse<HostPlanPurchaseService.Checkout> checkout() {
        return ApiResponse.success(purchases.checkout());
    }

    @PostMapping("/api/host/plan-purchases")
    @PreAuthorize("hasRole('ROOM_HOST')")
    public ApiResponse<HostPlanPurchaseService.Order> start(@Valid @RequestBody StartRequest input) {
        return ApiResponse.success(purchases.start(input.planId(), input.revision()));
    }

    @GetMapping("/api/host/plan-purchases/{orderCode}")
    @PreAuthorize("hasRole('ROOM_HOST')")
    public ApiResponse<HostPlanPurchaseService.Order> status(@PathVariable long orderCode) {
        return ApiResponse.success(purchases.status(orderCode));
    }

    @PostMapping("/api/webhooks/payos/host-plans")
    public ResponseEntity<Void> webhook(@RequestBody JsonNode payload) {
        purchases.webhook(payload);
        return ResponseEntity.ok().build();
    }
}
