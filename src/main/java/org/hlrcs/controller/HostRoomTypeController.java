/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho chủ trọ · phòng · loại rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «HostRoomTypesResponse.java», «BadRequestException.java», «HostRoomTypeService.java».
 * Điểm đọc đầu tiên gồm «HostRoomTypeController», «confirmAvailability», «createWithRooms», «create», «createWithImages», «update», «detail».
 * HostRoomTypeController.java · F01373 · docs/modules/M05.md. Tra chính sách và kiểu dữ liệu từ A00176 đến A00184 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.dto.response.HostRoomTypesResponse;
import org.hlrcs.service.HostRoomTypeService;
import org.hlrcs.exception.BadRequestException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/* Tiếp nhận HTTP cho chủ trọ · phòng · loại và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequestMapping("/api/host/room-types")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")
public class HostRoomTypeController {
    private final HostRoomTypeService service;

    /*
     * Xử lý POST /api/host/room-types/{id}/availability-confirmation.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')").
     * Trả về «ApiResponse<HostRoomTypesResponse.RoomTypeSummary>».
     * Thao tác chính đi qua «ApiResponse.success», «service.confirmAvailability».
     * Lời gọi cùng phương thức và đường dẫn gồm «host.js · confirmAvailability».
     * H06248 · A00176.
     */
    @PostMapping("/{id}/availability-confirmation")
    public ApiResponse<HostRoomTypesResponse.RoomTypeSummary> confirmAvailability(@PathVariable Integer id) {
        return ApiResponse.success(service.confirmAvailability(id));
    }

    /*
     * Xử lý POST /api/host/room-types/with-rooms.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «details» (org.hlrcs.dto.request.RoomTypeRequest @jakarta.validation.Valid @RequestPart), «layout» (org.hlrcs.dto.request.RoomBatchRequest @jakarta.validation.Valid @RequestPart), «photos» (kiểu khai báo).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')").
     * Trả về «ApiResponse<HostRoomTypesResponse.RoomTypeSummary>».
     * Thao tác chính đi qua «ApiResponse.success», «service.createWithRooms».
     * Lời gọi cùng phương thức và đường dẫn gồm «host.js · createRoomTypeWithRooms».
     * H06249 · A00177.
     */
    @PostMapping(value="/with-rooms",consumes="multipart/form-data")
    public ApiResponse<HostRoomTypesResponse.RoomTypeSummary> createWithRooms(
            @jakarta.validation.Valid @RequestPart org.hlrcs.dto.request.RoomTypeRequest details,
            @jakarta.validation.Valid @RequestPart org.hlrcs.dto.request.RoomBatchRequest layout,
            @RequestPart(required=false) java.util.List<org.springframework.web.multipart.MultipartFile> photos) {
        return ApiResponse.success(service.createWithRooms(details,layout,photos));
    }

    /*
     * Xử lý POST /api/host/room-types.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (org.hlrcs.dto.request.RoomTypeRequest @jakarta.validation.Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')") + @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')").
     * Trả về «ApiResponse<HostRoomTypesResponse.RoomTypeSummary>».
     * Thao tác chính đi qua «ApiResponse.success», «service.create».
     * H06250 · A00178.
     */
    @PostMapping(consumes = "application/json")
    @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")
    public ApiResponse<HostRoomTypesResponse.RoomTypeSummary> create(@jakarta.validation.Valid @RequestBody org.hlrcs.dto.request.RoomTypeRequest request) {
        return ApiResponse.success(service.create(request));
    }

    /*
     * Xử lý POST /api/host/room-types.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «details» (org.hlrcs.dto.request.RoomTypeRequest @jakarta.validation.Valid @RequestPart), «photos» (kiểu khai báo).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')").
     * Trả về «ApiResponse<HostRoomTypesResponse.RoomTypeSummary>».
     * Thao tác chính đi qua «ApiResponse.success», «service.save».
     * H06251 · A00179.
     */
    @PostMapping(consumes = "multipart/form-data")
    public ApiResponse<HostRoomTypesResponse.RoomTypeSummary> createWithImages(@jakarta.validation.Valid @RequestPart org.hlrcs.dto.request.RoomTypeRequest details,
            @RequestPart(required=false) java.util.List<org.springframework.web.multipart.MultipartFile> photos) {
        return ApiResponse.success(service.save(details,null,photos));
    }
    /*
     * Xử lý PUT /api/host/room-types/{id}.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «details» (org.hlrcs.dto.request.RoomTypeRequest @jakarta.validation.Valid @RequestPart), «photos» (kiểu khai báo).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')").
     * Trả về «ApiResponse<HostRoomTypesResponse.RoomTypeSummary>».
     * Thao tác chính đi qua «ApiResponse.success», «service.save».
     * H06252 · A00180.
     */
    @PutMapping(value="/{id}",consumes="multipart/form-data")
    public ApiResponse<HostRoomTypesResponse.RoomTypeSummary> update(@PathVariable Integer id, @jakarta.validation.Valid @RequestPart org.hlrcs.dto.request.RoomTypeRequest details,
            @RequestPart(required=false) java.util.List<org.springframework.web.multipart.MultipartFile> photos) {
        return ApiResponse.success(service.save(details,id,photos));
    }
    /*
     * Xử lý GET /api/host/room-types/{id}.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')").
     * Trả về «ApiResponse<HostRoomTypesResponse.RoomTypeSummary>».
     * Thao tác chính đi qua «ApiResponse.success», «service.detail».
     * Lời gọi cùng phương thức và đường dẫn gồm «host.js · roomTypeDetail».
     * H06253 · A00181.
     */
    @GetMapping("/{id}")
    public ApiResponse<HostRoomTypesResponse.RoomTypeSummary> detail(@PathVariable Integer id) { return ApiResponse.success(service.detail(id)); }
    /*
     * Xử lý DELETE /api/host/room-types/{id}.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')").
     * Trả về «ApiResponse<Void>».
     * Thao tác chính đi qua «service.delete», «ApiResponse.success».
     * Lời gọi cùng phương thức và đường dẫn gồm «host.js · deleteRoomType».
     * H06254 · A00182.
     */
    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Integer id) { service.delete(id);return ApiResponse.success(null); }
    /*
     * Xử lý GET /api/host/room-types/{id}/images/{imageId}.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «imageId» (Integer @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')").
     * Trả về «org.springframework.http.ResponseEntity<byte[]>».
     * Thao tác chính đi qua «service.image», «org.springframework.http.ResponseEntity.ok», «org.springframework.http.MediaType.parseMediaType», «file.contentType», «file.bytes».
     * Lời gọi cùng phương thức và đường dẫn gồm «host.js · roomTypeImage».
     * H06255 · A00183.
     */
    @GetMapping("/{id}/images/{imageId}")
    public org.springframework.http.ResponseEntity<byte[]> image(@PathVariable Integer id,@PathVariable Integer imageId) {
        var file=service.image(id,imageId);
        return org.springframework.http.ResponseEntity.ok().contentType(org.springframework.http.MediaType.parseMediaType(file.contentType()))
                .header("Cache-Control","private, no-store").header("X-Content-Type-Options","nosniff").body(file.bytes());
    }

    /*
     * Xử lý GET /api/host/room-types.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «propertyId» · nhà trọ (String @RequestParam(required = false)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')") + @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')").
     * Trả về «ApiResponse<HostRoomTypesResponse>».
     * Thao tác chính đi qua «Integer.valueOf», «ApiResponse.success», «service.getRoomTypes».
     * Có nhánh phát sinh «NumberFormatException», «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(selectedId < 1) → dừng bằng ngoại lệ».
     * H06256 · A00184.
     */
    @GetMapping
    @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")
    public ApiResponse<HostRoomTypesResponse> getRoomTypes(@RequestParam(required = false) String propertyId) {
        Integer selectedId = null;
        if (propertyId != null) {
            try {
                selectedId = Integer.valueOf(propertyId);
                if (selectedId < 1) throw new NumberFormatException();
            } catch (NumberFormatException exception) {
                throw new BadRequestException("Mã nhà trọ không hợp lệ");
            }
        }
        return ApiResponse.success(service.getRoomTypes(selectedId));
    }
}
