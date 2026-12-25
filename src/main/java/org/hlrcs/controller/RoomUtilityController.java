/*
 * Module Điện, nước và phí dịch vụ · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho phòng · điện nước rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «RoomUtilityRequest.java», «ApiResponse.java», «RoomUtilityService.java».
 * Điểm đọc đầu tiên gồm «RoomUtilityController», «list», «save».
 * RoomUtilityController.java · F01396 · docs/modules/M01.md. Tra chính sách và kiểu dữ liệu từ A00348 đến A00349 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.RoomUtilityRequest;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.RoomUtilityService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/* Tiếp nhận HTTP cho phòng · điện nước và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequestMapping("/api/host/room-utilities")
@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")
@RequiredArgsConstructor
public class RoomUtilityController {
    private final RoomUtilityService utilities;

    /*
     * Xử lý GET /api/host/room-utilities.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer @RequestParam), «month» · kỳ tháng (String @RequestParam).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<RoomUtilityService.Ledger>».
     * Thao tác chính đi qua «ApiResponse.success», «utilities.list».
     * Lời gọi cùng phương thức và đường dẫn gồm «room-utilities.js · list».
     * H06430 · A00348.
     */
    @GetMapping
    public ApiResponse<RoomUtilityService.Ledger> list(@RequestParam Integer propertyId, @RequestParam String month) {
        return ApiResponse.success(utilities.list(propertyId, month));
    }

    /*
     * Xử lý POST /api/host/room-utilities.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (RoomUtilityRequest @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<RoomUtilityService.Ledger>».
     * Thao tác chính đi qua «ApiResponse.success», «utilities.save».
     * Lời gọi cùng phương thức và đường dẫn gồm «room-utilities.js · save».
     * H06431 · A00349.
     */
    @PostMapping
    public ApiResponse<RoomUtilityService.Ledger> save(@Valid @RequestBody RoomUtilityRequest request) {
        return ApiResponse.success(utilities.save(request));
    }
}
