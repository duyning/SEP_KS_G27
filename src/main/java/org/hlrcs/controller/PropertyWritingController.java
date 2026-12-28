/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho nhà trọ rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «PropertyDescriptionService.java».
 * Điểm đọc đầu tiên gồm «PropertyWritingController», «description», «roomTypeDescription».
 * PropertyWritingController.java · F01386 · docs/modules/M05.md. Tra chính sách và kiểu dữ liệu từ A00274 đến A00275 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.PropertyDescriptionService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
/* Tiếp nhận HTTP cho nhà trọ và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController @RequiredArgsConstructor @RequestMapping("/api/property-writing")
@PreAuthorize("hasAnyRole('USER','ROOM_HOST','ADMIN')")
public class PropertyWritingController {
    private final PropertyDescriptionService service;
    /*
     * Xử lý POST /api/property-writing/description.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «facts» (PropertyDescriptionService.Facts @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('USER','ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<PropertyDescriptionService.Suggestion>».
     * Thao tác chính đi qua «ApiResponse.success», «service.generate».
     * H06349 · A00274.
     */
    @PostMapping("/description") public ApiResponse<PropertyDescriptionService.Suggestion> description(@Valid @RequestBody PropertyDescriptionService.Facts facts){return ApiResponse.success(service.generate(facts));}
    /*
     * Xử lý POST /api/property-writing/room-type-description.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «facts» (PropertyDescriptionService.RoomTypeFacts @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('USER','ROOM_HOST','ADMIN')") + @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<PropertyDescriptionService.Suggestion>».
     * Thao tác chính đi qua «ApiResponse.success», «service.generateRoomType».
     * H06350 · A00275.
     */
    @PostMapping("/room-type-description")
    @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")
    public ApiResponse<PropertyDescriptionService.Suggestion> roomTypeDescription(
            @Valid @RequestBody PropertyDescriptionService.RoomTypeFacts facts) {
        return ApiResponse.success(service.generateRoomType(facts));
    }
}
