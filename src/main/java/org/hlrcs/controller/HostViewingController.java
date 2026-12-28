/*
 * Module Xem phòng và lịch hẹn · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho chủ trọ · lịch xem phòng rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ViewingRequests.java», «ApiResponse.java», «HostViewingsResponse.java», «ViewingResponses.java», «HostApplicationService.java», «HostViewingService.java», «ViewingService.java».
 * Điểm đọc đầu tiên gồm «HostViewingController», «detail», «availability», «approveBatch», «decide», «getViewings».
 * HostViewingController.java · F01375 · docs/modules/M11.md. Tra chính sách và kiểu dữ liệu từ A00199 đến A00204 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.ViewingRequests.Decision;
import org.hlrcs.dto.request.ViewingRequests.BatchApproval;
import org.hlrcs.dto.response.ViewingResponses.Viewing;
import org.hlrcs.service.ViewingService;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.dto.response.HostViewingsResponse;
import org.hlrcs.service.HostViewingService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;

/* Tiếp nhận HTTP cho chủ trọ · lịch xem phòng và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequestMapping("/api/host/viewings")
@RequiredArgsConstructor
public class HostViewingController {
    private final HostViewingService service;
    private final ViewingService viewingService;
    /*
     * Xử lý GET /api/host/viewings/{id}.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<Viewing>».
     * Thao tác chính đi qua «ApiResponse.success», «service.detail».
     * Lời gọi cùng phương thức và đường dẫn gồm «host.js · viewing».
     * H06272 · A00199.
     */
    @GetMapping("/{id}") @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")
    public ApiResponse<Viewing> detail(@PathVariable Integer id){return ApiResponse.success(service.detail(id));}

    /*
     * Xử lý POST /api/host/viewings/availability.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (org.hlrcs.dto.request.ViewingRequests.Availability @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ROOM_HOST')").
     * Trả về «ApiResponse<List<Viewing>>».
     * Thao tác chính đi qua «ApiResponse.success», «viewingService.applyAvailability».
     * Lời gọi cùng phương thức và đường dẫn gồm «viewings.js · applyAvailability».
     * H06273 · A00200.
     */
    @PostMapping("/availability")
    @PreAuthorize("hasRole('ROOM_HOST')")
    public ApiResponse<List<Viewing>> availability(@Valid @RequestBody org.hlrcs.dto.request.ViewingRequests.Availability request) {
        return ApiResponse.success(viewingService.applyAvailability(request));
    }

    /*
     * Xử lý POST /api/host/viewings/batch-approval.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (BatchApproval @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ROOM_HOST')").
     * Trả về «ApiResponse<List<Viewing>>».
     * Thao tác chính đi qua «ApiResponse.success», «viewingService.approveBatch».
     * Lời gọi cùng phương thức và đường dẫn gồm «viewings.js · approveBatch».
     * H06274 · A00201.
     */
    @PostMapping("/batch-approval")
    @PreAuthorize("hasRole('ROOM_HOST')")
    public ApiResponse<List<Viewing>> approveBatch(@Valid @RequestBody BatchApproval request) {
        return ApiResponse.success(viewingService.approveBatch(request));
    }

    /*
     * Xử lý GET /api/host/viewings/{id}/availability.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')").
     * Trả về «ApiResponse<Long>».
     * Thao tác chính đi qua «ApiResponse.success», «service.availableRooms».
     * H06275 · A00202.
     */
    @GetMapping("/{id}/availability")
    @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")
    public ApiResponse<Long> availability(@PathVariable Integer id) {
        return ApiResponse.success(service.availableRooms(id));
    }

    /*
     * Xử lý POST /api/host/viewings/{id}/decision.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «request» · yêu cầu (Decision @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ROOM_HOST')").
     * Trả về «ApiResponse<Viewing>».
     * Thao tác chính đi qua «ApiResponse.success», «viewingService.decide».
     * H06276 · A00203.
     */
    @PostMapping("/{id}/decision")
    @PreAuthorize("hasRole('ROOM_HOST')")
    public ApiResponse<Viewing> decide(@PathVariable Integer id, @Valid @RequestBody Decision request) {
        return ApiResponse.success(viewingService.decide(id, request));
    }

    /*
     * Xử lý GET /api/host/viewings.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')").
     * Trả về «ApiResponse<HostViewingsResponse>».
     * Thao tác chính đi qua «ApiResponse.success», «service.getViewings».
     * Lời gọi cùng phương thức và đường dẫn gồm «check-host-viewings.cjs · main», «host.js · viewings».
     * H06277 · A00204.
     */
    @GetMapping
    @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")
    public ApiResponse<HostViewingsResponse> getViewings() {
        return ApiResponse.success(service.getViewings());
    }
}
