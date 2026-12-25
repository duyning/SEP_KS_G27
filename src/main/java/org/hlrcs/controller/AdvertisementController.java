/*
 * Module Quảng cáo và Đẩy nổi bật · Backend Spring Boot.
 * Controller công khai & người dùng đã đăng nhập (Host / Chủ dịch vụ / Tác giả bài cộng đồng):
 *   - GET  /api/advertisements/packages              (Công khai: lấy bảng giá gói động từ DB)
 *   - GET  /api/advertisements/active                (Công khai: lấy quảng cáo đang hoạt động theo vị trí hiển thị)
 *   - POST /api/advertisements/events                (Công khai / có rate-limit & dedup: ghi nhận impression/click/contact/booking)
 *   - GET  /api/advertisements/my/eligible-targets   (Đã đăng nhập: danh sách đối tượng của tôi đủ điều kiện quảng cáo)
 *   - GET  /api/advertisements/my/campaigns          (Đã đăng nhập: danh sách chiến dịch của tôi)
 *   - GET  /api/advertisements/my/campaigns/{id}     (Đã đăng nhập: chi tiết chiến dịch + thống kê + lịch sử đơn)
 *   - POST /api/advertisements/checkouts              Tạo mã QR mua mới hoặc gia hạn
 *   - POST /api/advertisements/checkouts/{code}/status Đối soát trạng thái thanh toán
 *   - POST /api/advertisements/campaigns/{id}/pause  (Đã đăng nhập: tạm dừng chiến dịch)
 *   - POST /api/advertisements/campaigns/{id}/resume (Đã đăng nhập: tiếp tục chiến dịch)
 *   - POST /api/advertisements/campaigns/{id}/cancel (Đã đăng nhập: hủy chiến dịch / đề nghị hoàn tiền theo chính sách)
 *   - GET  /api/advertisements/my/orders             (Đã đăng nhập: lịch sử giao dịch quảng cáo của tôi)
 *   - GET  /api/advertisements/orders/{orderCode}    (Đã đăng nhập: kiểm tra trạng thái đơn thanh toán theo mã ADS)
 */
package org.hlrcs.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.advertisement.AdvertisementDtos.*;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.entity.enums.AdTargetType;
import org.hlrcs.security.CustomUserDetails;
import org.hlrcs.service.AdvertisementDeliveryService;
import org.hlrcs.service.AdvertisementService;
import org.hlrcs.service.AdvertisementPayOsService;
import org.hlrcs.service.AdvertisementCheckoutService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/advertisements")
@RequiredArgsConstructor
public class AdvertisementController {

    private final AdvertisementService advertisementService;
    private final AdvertisementPayOsService checkout;
    private final AdvertisementCheckoutService payments;
    private final AdvertisementDeliveryService deliveryService;

    @GetMapping("/packages")
    public ApiResponse<List<PackageView>> listPackages(@RequestParam(required = false) AdTargetType targetType) {
        return ApiResponse.success(advertisementService.listActivePackages(targetType));
    }

    @GetMapping("/active")
    public ApiResponse<List<ActiveSponsoredItem>> listActive(
            @RequestParam AdTargetType targetType,
            @RequestParam(defaultValue = "HOME_PROPERTY") String placementCode) {
        return ApiResponse.success(deliveryService.listActiveSponsored(targetType, placementCode));
    }

    @PostMapping("/events")
    public ApiResponse<Map<String, Object>> trackEvent(
            @Valid @RequestBody TrackEventRequest req,
            HttpServletRequest httpRequest) {
        Integer viewerId = resolveCurrentUserIdOrNull();
        String clientIp = httpRequest.getRemoteAddr();
        boolean recorded = deliveryService.recordEvent(req, viewerId, clientIp);
        return ApiResponse.success(Map.of("recorded", recorded));
    }

    @GetMapping("/my/eligible-targets")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<List<EligibleTargetView>> myEligibleTargets(
            @RequestParam(required = false) AdTargetType targetType) {
        return ApiResponse.success(advertisementService.listMyEligibleTargets(targetType));
    }

    @GetMapping("/my/campaigns")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<List<CampaignSummaryView>> myCampaigns(
            @RequestParam(required = false) AdTargetType targetType) {
        return ApiResponse.success(advertisementService.listMyCampaigns(targetType));
    }

    @GetMapping("/my/campaigns/{id}")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<CampaignDetailView> myCampaignDetail(@PathVariable Long id) {
        return ApiResponse.success(advertisementService.getMyCampaignDetail(id));
    }

    @PostMapping("/checkouts")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<OrderPaymentView> startCheckout(@Valid @RequestBody AdCheckoutRequest request) {
        return ApiResponse.success(payments.start(request));
    }

    // Keep previously opened service clients and their QR references working.
    @PostMapping("/service-checkouts")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<OrderPaymentView> serviceCheckout(@Valid @RequestBody ServiceCheckoutRequest request) {
        return startCheckout(new AdCheckoutRequest(AdTargetType.SERVICE_POST, request.serviceId(), null,
                request.packageId(), request.durationDays(), request.renewalId()));
    }

    @PostMapping({"/checkouts/{code}/status", "/service-checkouts/{code}/status"})
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<AdPaymentStatusView> paymentStatus(@PathVariable String code) {
        return ApiResponse.success(payments.check(code));
    }

    @PostMapping("/campaigns/{id}/pause")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<CampaignSummaryView> pauseCampaign(
            @PathVariable Long id,
            @RequestBody(required = false) CancelOrPauseRequest req) {
        return ApiResponse.success("Đã tạm dừng chiến dịch quảng cáo.", advertisementService.pauseCampaign(id, req));
    }

    @PostMapping("/campaigns/{id}/resume")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<CampaignSummaryView> resumeCampaign(@PathVariable Long id) {
        return ApiResponse.success("Đã tiếp tục chạy chiến dịch quảng cáo.", advertisementService.resumeCampaign(id));
    }

    @PostMapping("/campaigns/{id}/cancel")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<CampaignSummaryView> cancelCampaign(
            @PathVariable Long id,
            @RequestBody(required = false) CancelOrPauseRequest req) {
        return ApiResponse.success("Đã cập nhật hủy chiến dịch quảng cáo.", advertisementService.cancelCampaign(id, req));
    }

    @GetMapping("/my/orders")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<List<OrderPaymentView>> myOrders() {
        return ApiResponse.success(advertisementService.listMyOrders());
    }

    @PostMapping("/orders/{orderCode}/checkout")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<OrderPaymentView> checkout(@PathVariable String orderCode) {
        checkout.openOrRefresh(orderCode);
        return ApiResponse.success(advertisementService.getMyOrderByCode(orderCode));
    }

    @GetMapping("/orders/{orderCode}")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<OrderPaymentView> orderByCode(@PathVariable String orderCode) {
        return ApiResponse.success(advertisementService.getMyOrderByCode(orderCode));
    }

    private static Integer resolveCurrentUserIdOrNull() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && auth.getPrincipal() instanceof CustomUserDetails details) {
            return details.getUser() != null ? details.getUser().getUserId() : null;
        }
        return null;
    }
}
