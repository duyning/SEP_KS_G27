/*
 * Module Bản đồ và địa chỉ · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho nhà trọ · vị trí rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «VietmapLocationService.java».
 * Điểm đọc đầu tiên gồm «PropertyLocationController», «Search», «Place», «Pin», «status», «autocomplete», «place».
 * PropertyLocationController.java · F01384 · docs/modules/M09.md. Tra chính sách và kiểu dữ liệu từ A00263 đến A00266 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

/* Tiếp nhận HTTP cho nhà trọ · vị trí và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController @RequiredArgsConstructor
@RequestMapping("/api/property-location")
@PreAuthorize("hasAnyRole('USER','ROOM_HOST','ADMIN')")
public class PropertyLocationController {
    private final VietmapLocationService service;
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý tìm kiếm. */
    public record Search(@NotBlank @Size(max=200) String text,Double latitude,Double longitude) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Place». */
    public record Place(@NotBlank @Size(max=4096) String refId) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Pin». */
    public record Pin(@NotNull Double latitude,@NotNull Double longitude) {}
    /*
     * Xử lý GET /api/property-location/status.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('USER','ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<VietmapLocationService.Status>».
     * Thao tác chính đi qua «ApiResponse.success», «service.status».
     * H06338 · A00263.
     */
    @GetMapping("/status") public ApiResponse<VietmapLocationService.Status> status(){return ApiResponse.success(service.status());}
    /*
     * Xử lý POST /api/property-location/autocomplete.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «input» (Search @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('USER','ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<List<VietmapLocationService.Suggestion>>».
     * Thao tác chính đi qua «ApiResponse.success», «service.autocomplete», «input.text», «input.latitude», «input.longitude».
     * H06339 · A00264.
     */
    @PostMapping("/autocomplete") public ApiResponse<List<VietmapLocationService.Suggestion>> autocomplete(@Valid @RequestBody Search input){return ApiResponse.success(service.autocomplete(input.text(),input.latitude(),input.longitude()));}
    /*
     * Xử lý POST /api/property-location/place.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «input» (Place @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('USER','ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<PropertyLocationService.Location>».
     * Thao tác chính đi qua «ApiResponse.success», «service.place», «input.refId».
     * H06340 · A00265.
     */
    @PostMapping("/place") public ApiResponse<PropertyLocationService.Location> place(@Valid @RequestBody Place input){return ApiResponse.success(service.place(input.refId()));}
    /*
     * Xử lý POST /api/property-location/reverse.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «input» (Pin @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('USER','ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<PropertyLocationService.Location>».
     * Thao tác chính đi qua «ApiResponse.success», «service.reverse», «input.latitude», «input.longitude».
     * H06341 · A00266.
     */
    @PostMapping("/reverse") public ApiResponse<PropertyLocationService.Location> reverse(@Valid @RequestBody Pin input){return ApiResponse.success(service.reverse(input.latitude(),input.longitude()));}
}
