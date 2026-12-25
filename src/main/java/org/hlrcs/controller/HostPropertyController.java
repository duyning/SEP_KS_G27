/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho chủ trọ · nhà trọ rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «HostPropertyResponse.java», «BadRequestException.java», «HostPropertyService.java».
 * Điểm đọc đầu tiên gồm «HostPropertyController», «getProperty», «photo».
 * HostPropertyController.java · F01370 · docs/modules/M05.md. Tra chính sách và kiểu dữ liệu từ A00162 đến A00163 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.dto.response.HostPropertyResponse;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.service.HostPropertyService;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/* Tiếp nhận HTTP cho chủ trọ · nhà trọ và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequestMapping("/api/host/property")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")
public class HostPropertyController {
    private final HostPropertyService service;
    /*
     * Xử lý GET /api/host/property.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (String @RequestParam(required = false)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')").
     * Trả về «ApiResponse<HostPropertyResponse>».
     * Thao tác chính đi qua «Integer.valueOf», «ApiResponse.success», «service.getProperties».
     * Có nhánh phát sinh «NumberFormatException», «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(selected < 1) → dừng bằng ngoại lệ».
     * H06234 · A00162.
     */
    @GetMapping
    public ApiResponse<HostPropertyResponse> getProperty(@RequestParam(required = false) String id) {
        Integer selected = null;
        if (id != null) try { selected = Integer.valueOf(id); if (selected < 1) throw new NumberFormatException(); }
        catch (NumberFormatException exception) { throw new BadRequestException("Mã nhà trọ không hợp lệ."); }
        return ApiResponse.success(service.getProperties(selected));
    }
    /*
     * Xử lý GET /api/host/property/photos/{id}.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')").
     * Trả về «ResponseEntity<byte[]>».
     * Thao tác chính đi qua «service.getPhoto», «ResponseEntity.ok», «MediaType.parseMediaType», «photo.contentType», «photo.content».
     * Lời gọi cùng phương thức và đường dẫn gồm «host.js · propertyPhoto».
     * H06235 · A00163.
     */
    @GetMapping("/photos/{id}")
    public ResponseEntity<byte[]> photo(@PathVariable Integer id) {
        var photo = service.getPhoto(id);
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(photo.contentType()))
                .header("X-Content-Type-Options", "nosniff").header(HttpHeaders.CACHE_CONTROL, "private, no-store")
                .body(photo.content());
    }
}
