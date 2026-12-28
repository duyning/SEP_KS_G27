/*
 * Module Xem phòng và lịch hẹn · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho lịch xem phòng rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ViewingRequests.java», «ApiResponse.java», «BookingStatus.java», «AuthService.java», «ViewingService.java», «ViewingUpdates.java».
 * Điểm đọc đầu tiên gồm «ViewingController», «respondOffer», «updates», «create», «list», «pending», «update».
 * ViewingController.java · F01406 · docs/modules/M11.md. Tra chính sách và kiểu dữ liệu từ A00410 đến A00419 trong API_DOCUMENTATION.md.
 */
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

/* Tiếp nhận HTTP cho lịch xem phòng và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequestMapping("/api/viewings")
@RequiredArgsConstructor
public class ViewingController {
    private final ViewingService service;
    private final ViewingUpdates updates;
    private final AuthService auth;

    /*
     * Xử lý POST /api/viewings/{id}/offer-response.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «request» · yêu cầu (org.hlrcs.dto.request.ViewingRequests.OfferResponse @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')").
     * Trả về «ApiResponse<Viewing>».
     * Thao tác chính đi qua «ApiResponse.success», «service.respondOffer».
     * H06493 · A00410.
     */
    @PostMapping("/{id}/offer-response")
    @PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')")
    public ApiResponse<Viewing> respondOffer(@PathVariable Integer id,
            @Valid @RequestBody org.hlrcs.dto.request.ViewingRequests.OfferResponse request) {
        return ApiResponse.success(service.respondOffer(id, request));
    }

    /*
     * Xử lý GET /api/viewings/updates.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «response» · phản hồi (HttpServletResponse).
     * Trả về «SseEmitter».
     * Thao tác chính đi qua «response.setHeader», «updates.subscribe», «auth.getCurrentUser».
     * H06494 · A00411.
     */
    @GetMapping(value = "/updates", produces = "text/event-stream")
    public SseEmitter updates(HttpServletResponse response) {
        response.setHeader("Cache-Control", "no-cache, no-transform");
        response.setHeader("X-Accel-Buffering", "no");
        return updates.subscribe(auth.getCurrentUser().getUserId());
    }

    /*
     * Xử lý POST /api/viewings.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (Create @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')").
     * Trả về «ApiResponse<Viewing>».
     * Thao tác chính đi qua «ApiResponse.success», «service.create».
     * Lời gọi cùng phương thức và đường dẫn gồm «viewings.js · create».
     * H06495 · A00412.
     */
    @PostMapping
    @PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')")
    public ApiResponse<Viewing> create(@Valid @RequestBody Create request) {
        return ApiResponse.success(service.create(request));
    }

    /*
     * Xử lý GET /api/viewings.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «status» · trạng thái (BookingStatus @RequestParam(required = false)), «page» · trang kết quả (int @RequestParam(defaultValue = …)), «q» (String @RequestParam(defaultValue = …)), «sort» (String @RequestParam(defaultValue = …)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')").
     * Trả về «ApiResponse<ViewingPage>».
     * Thao tác chính đi qua «ApiResponse.success», «service.list».
     * H06496 · A00413.
     */
    @GetMapping
    @PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')")
    public ApiResponse<ViewingPage> list(@RequestParam(required = false) BookingStatus status,
                                         @RequestParam(defaultValue = "0") int page,
                                         @RequestParam(defaultValue = "") String q,
                                         @RequestParam(defaultValue = "newest") String sort) {
        return ApiResponse.success(service.list(status, page, q, sort));
    }

    /*
     * Xử lý GET /api/viewings/pending.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer @RequestParam), «roomTypeId» (Integer @RequestParam).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')").
     * Trả về «ApiResponse<Viewing>».
     * Thao tác chính đi qua «ApiResponse.success», «service.pending».
     * H06497 · A00414.
     */
    @GetMapping("/pending")
    @PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')")
    public ApiResponse<Viewing> pending(@RequestParam Integer propertyId, @RequestParam Integer roomTypeId) {
        return ApiResponse.success(service.pending(propertyId, roomTypeId));
    }

    /*
     * Xử lý PUT /api/viewings/{id}.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «request» · yêu cầu (Create @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')").
     * Trả về «ApiResponse<Viewing>».
     * Thao tác chính đi qua «ApiResponse.success», «service.update».
     * H06498 · A00415.
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')")
    public ApiResponse<Viewing> update(@PathVariable Integer id, @Valid @RequestBody Create request) {
        return ApiResponse.success(service.update(id, request));
    }

    /*
     * Xử lý POST /api/viewings/{id}/cancel.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «request» · yêu cầu (Cancel @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')").
     * Trả về «ApiResponse<Viewing>».
     * Thao tác chính đi qua «ApiResponse.success», «service.cancel».
     * H06499 · A00416.
     */
    @PostMapping("/{id}/cancel")
    @PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')")
    public ApiResponse<Viewing> cancel(@PathVariable Integer id, @Valid @RequestBody Cancel request) {
        return ApiResponse.success(service.cancel(id, request));
    }

    /*
     * Xử lý GET /api/viewings/{id}.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')").
     * Trả về «ApiResponse<Viewing>».
     * Thao tác chính đi qua «ApiResponse.success», «service.detail».
     * H06500 · A00417.
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')")
    public ApiResponse<Viewing> detail(@PathVariable Integer id) {
        return ApiResponse.success(service.detail(id));
    }

    /*
     * Xử lý GET /api/viewings/notifications.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «unread» (boolean @RequestParam(defaultValue = …)), «page» · trang kết quả (int @RequestParam(defaultValue = …)).
     * Trả về «ApiResponse<Inbox>».
     * Thao tác chính đi qua «ApiResponse.success», «service.inbox».
     * H06501 · A00418.
     */
    @GetMapping("/notifications")
    public ApiResponse<Inbox> inbox(@RequestParam(defaultValue = "false") boolean unread,
                                    @RequestParam(defaultValue = "0") int page) {
        return ApiResponse.success(service.inbox(unread, page));
    }

    /*
     * Xử lý PUT /api/viewings/notifications/{id}/read.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable).
     * Trả về «ApiResponse<Notification>».
     * Thao tác chính đi qua «ApiResponse.success», «service.markRead».
     * H06502 · A00419.
     */
    @PutMapping("/notifications/{id}/read")
    public ApiResponse<Notification> markRead(@PathVariable Integer id) {
        return ApiResponse.success(service.markRead(id));
    }
}
