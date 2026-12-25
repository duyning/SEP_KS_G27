/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho chủ trọ · phòng · bảng tính rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «RoomSheetData.java», «RoomSheetSyncService.java».
 * Điểm đọc đầu tiên gồm «HostRoomSheetController», «Source», «SyncRequest», «state», «prepare», «inspect», «preview».
 * HostRoomSheetController.java · F01372 · docs/modules/M05.md. Tra chính sách và kiểu dữ liệu từ A00169 đến A00175 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.RoomSheetData.Mapping;
import org.hlrcs.service.RoomSheetSyncService;
import org.hlrcs.service.RoomSheetSyncService.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/* Tiếp nhận HTTP cho chủ trọ · phòng · bảng tính và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")
@RequestMapping("/api/host/room-sheet/{propertyId}")
public class HostRoomSheetController {
    private final RoomSheetSyncService service;

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Source». */
    public record Source(@NotBlank @Size(max = 300) String spreadsheetUrl) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «SyncRequest». */
    public record SyncRequest(@Size(max = 40) Map<@Positive Integer,
            @NotBlank @Pattern(regexp = "[a-f0-9]{64}:[0-9-]{10}:[0-9-]{10}") String> confirmedLeases) {}

    /*
     * Xử lý GET /api/host/room-sheet/{propertyId}.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')").
     * Trả về «ApiResponse<State>».
     * Thao tác chính đi qua «ApiResponse.success», «service.state».
     * H06241 · A00169.
     */
    @GetMapping
    public ApiResponse<State> state(@PathVariable Integer propertyId) {
        return ApiResponse.success(service.state(propertyId));
    }

    /*
     * Xử lý POST /api/host/room-sheet/{propertyId}/prepare.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer @PathVariable), «request» · yêu cầu (Source @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')").
     * Trả về «ApiResponse<State>».
     * Thao tác chính đi qua «ApiResponse.success», «service.prepare», «request.spreadsheetUrl».
     * H06242 · A00170.
     */
    @PostMapping("/prepare")
    public ApiResponse<State> prepare(@PathVariable Integer propertyId, @Valid @RequestBody Source request) {
        return ApiResponse.success(service.prepare(propertyId, request.spreadsheetUrl()));
    }

    /*
     * Xử lý GET /api/host/room-sheet/{propertyId}/columns.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer @PathVariable), «tabId» (Integer @RequestParam(required = false)), «headerRow» (int @RequestParam(defaultValue = …)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')").
     * Trả về «ApiResponse<Inspection>».
     * Thao tác chính đi qua «ApiResponse.success», «service.inspect».
     * H06243 · A00171.
     */
    @GetMapping("/columns")
    public ApiResponse<Inspection> inspect(@PathVariable Integer propertyId,
            @RequestParam(required = false) Integer tabId, @RequestParam(defaultValue = "1") int headerRow) {
        return ApiResponse.success(service.inspect(propertyId, tabId, headerRow));
    }

    /*
     * Xử lý POST /api/host/room-sheet/{propertyId}/preview.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer @PathVariable), «mapping» (Mapping @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')").
     * Trả về «ApiResponse<Summary>».
     * Thao tác chính đi qua «ApiResponse.success», «service.preview».
     * H06244 · A00172.
     */
    @PostMapping("/preview")
    public ApiResponse<Summary> preview(@PathVariable Integer propertyId, @Valid @RequestBody Mapping mapping) {
        return ApiResponse.success(service.preview(propertyId, mapping));
    }

    /*
     * Xử lý PUT /api/host/room-sheet/{propertyId}.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer @PathVariable), «mapping» (Mapping @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')").
     * Trả về «ApiResponse<State>».
     * Thao tác chính đi qua «ApiResponse.success», «service.activate».
     * H06245 · A00173.
     */
    @PutMapping
    public ApiResponse<State> activate(@PathVariable Integer propertyId, @Valid @RequestBody Mapping mapping) {
        return ApiResponse.success(service.activate(propertyId, mapping));
    }

    /*
     * Xử lý POST /api/host/room-sheet/{propertyId}/sync.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer @PathVariable), «request» · yêu cầu (SyncRequest @Valid @RequestBody(required = false)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')").
     * Trả về «ApiResponse<State>».
     * Thao tác chính đi qua «request.confirmedLeases», «ApiResponse.success», «service.syncNow».
     * H06246 · A00174.
     */
    @PostMapping("/sync")
    public ApiResponse<State> sync(@PathVariable Integer propertyId, @Valid @RequestBody(required = false) SyncRequest request) {
        var confirmed = request == null || request.confirmedLeases() == null ? Map.<Integer, String>of() : request.confirmedLeases();
        return ApiResponse.success(service.syncNow(propertyId, confirmed));
    }

    /*
     * Xử lý DELETE /api/host/room-sheet/{propertyId}.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')").
     * Trả về «ApiResponse<Void>».
     * Thao tác chính đi qua «service.disconnect», «ApiResponse.success».
     * H06247 · A00175.
     */
    @DeleteMapping
    public ApiResponse<Void> disconnect(@PathVariable Integer propertyId) {
        service.disconnect(propertyId);
        return ApiResponse.success(null);
    }
}
