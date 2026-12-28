package org.hlrcs.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.ViewingRequests.Create;
import org.hlrcs.dto.request.ViewingRequests.Cancel;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.dto.response.ViewingResponses.*;
import org.hlrcs.entity.enums.BookingStatus;
import org.hlrcs.service.ViewingService;
import org.hlrcs.service.ViewingUpdates;
import org.hlrcs.service.AuthService;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/viewings")
@RequiredArgsConstructor
public class ViewingController {
    private final ViewingService service;
    private final ViewingUpdates updates;
    private final AuthService auth;

    // Nhận phản hồi của người thuê cho đúng phiên bản đề xuất giờ mới của chủ trọ.
    @PostMapping("/{id}/offer-response")
    @PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')")
    public ApiResponse<Viewing> respondOffer(@PathVariable Integer id,
            @Valid @RequestBody org.hlrcs.dto.request.ViewingRequests.OfferResponse request) {
        return ApiResponse.success(service.respondOffer(id, request));
    }

    @GetMapping(value = "/updates", produces = "text/event-stream")
    public SseEmitter updates(HttpServletResponse response) {
        response.setHeader("Cache-Control", "no-cache, no-transform");
        response.setHeader("X-Accel-Buffering", "no");
        return updates.subscribe(auth.getCurrentUser().getUserId());
    }

    // Nhận POST từ biểu mẫu đặt lịch. Spring đọc và kiểm tra dữ liệu trước khi chuyển sang nghiệp vụ tạo lịch.
    @PostMapping
    @PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')")
    public ApiResponse<Viewing> create(@Valid @RequestBody Create request) {
        return ApiResponse.success(service.create(request));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')")
    public ApiResponse<ViewingPage> list(@RequestParam(required = false) BookingStatus status,
                                         @RequestParam(defaultValue = "0") int page,
                                         @RequestParam(defaultValue = "") String q,
                                         @RequestParam(defaultValue = "newest") String sort) {
        return ApiResponse.success(service.list(status, page, q, sort));
    }

    // Trang chi tiết tra lịch chờ của chính người thuê để chọn giữa gửi mới và chỉnh sửa.
    @GetMapping("/pending")
    @PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')")
    public ApiResponse<Viewing> pending(@RequestParam Integer propertyId, @RequestParam Integer roomTypeId) {
        return ApiResponse.success(service.pending(propertyId, roomTypeId));
    }

    // PUT mang mã lịch đang sửa, giúp cập nhật đúng yêu cầu chờ xác nhận.
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')")
    public ApiResponse<Viewing> update(@PathVariable Integer id, @Valid @RequestBody Create request) {
        return ApiResponse.success(service.update(id, request));
    }

    // Nhận yêu cầu rút lịch theo mã lịch rồi chuyển sang service kiểm tra người gửi và trạng thái.
    @PostMapping("/{id}/cancel")
    @PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')")
    public ApiResponse<Viewing> cancel(@PathVariable Integer id, @Valid @RequestBody Cancel request) {
        return ApiResponse.success(service.cancel(id, request));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')")
    public ApiResponse<Viewing> detail(@PathVariable Integer id) {
        return ApiResponse.success(service.detail(id));
    }

    // Hộp thông báo của tài khoản hiện tại cho phép xem tất cả hoặc chỉ các mục chưa đọc.
    @GetMapping("/notifications")
    public ApiResponse<Inbox> inbox(@RequestParam(defaultValue = "false") boolean unread,
                                    @RequestParam(defaultValue = "0") int page) {
        return ApiResponse.success(service.inbox(unread, page));
    }

    @PutMapping("/notifications/{id}/read")
    public ApiResponse<Notification> markRead(@PathVariable Integer id) {
        return ApiResponse.success(service.markRead(id));
    }
}
