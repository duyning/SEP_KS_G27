/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho nhà trọ rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «PublicPropertyService.java».
 * Điểm đọc đầu tiên gồm «PublicPropertyController», «list», «photo», «roomImage», «response».
 * PublicPropertyController.java · F01387 · docs/modules/M05.md. Tra chính sách và kiểu dữ liệu từ A00276 đến A00278 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.PublicPropertyService;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.List;

/* Tiếp nhận HTTP cho nhà trọ và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequestMapping("/api/public/properties")
@RequiredArgsConstructor
public class PublicPropertyController {
    private final PublicPropertyService service;
    /*
     * Xử lý GET /api/public/properties.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Trả về «ApiResponse<List<PublicPropertyService.Listing>>».
     * Thao tác chính đi qua «ApiResponse.success», «service.list».
     * Lời gọi cùng phương thức và đường dẫn gồm «public-properties.js · fetchPublicProperties».
     * H06351 · A00276.
     */
    @GetMapping
    public ApiResponse<List<PublicPropertyService.Listing>> list(){return ApiResponse.success(service.list());}
    /*
     * Xử lý GET /api/public/properties/photos/{id}.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable).
     * Trả về «ResponseEntity<byte[]>».
     * Thao tác chính đi qua «response», «service.photo».
     * H06352 · A00277.
     */
    @GetMapping("/photos/{id}")
    public ResponseEntity<byte[]> photo(@PathVariable Integer id){return response(service.photo(id));}
    /*
     * Xử lý GET /api/public/properties/room-images/{id}.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable).
     * Trả về «ResponseEntity<byte[]>».
     * Thao tác chính đi qua «response», «service.roomImage».
     * H06353 · A00278.
     */
    @GetMapping("/room-images/{id}")
    public ResponseEntity<byte[]> roomImage(@PathVariable Integer id){return response(service.roomImage(id));}
    /*
     * Thao tác chính đi qua «ResponseEntity.ok», «MediaType.parseMediaType», «image.contentType», «image.bytes».
     * Đầu vào gồm «image» (PublicPropertyService.Image).
     * Trả về «ResponseEntity<byte[]>».
     * Điểm gọi trong mã gồm «PublicPropertyController.photo», «PublicPropertyController.roomImage».
     */
    private ResponseEntity<byte[]> response(PublicPropertyService.Image image){
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(image.contentType()))
            .header("X-Content-Type-Options","nosniff").header(HttpHeaders.CACHE_CONTROL,"no-store").body(image.bytes());
    }
}
