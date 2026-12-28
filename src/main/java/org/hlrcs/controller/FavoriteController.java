/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho yêu thích rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «FavoriteResponse.java», «FavoriteService.java».
 * Điểm đọc đầu tiên gồm «FavoriteController», «SaveRequest», «response», «list», «state», «get», «save».
 * FavoriteController.java · F01359 · docs/modules/M05.md. Tra chính sách và kiểu dữ liệu từ A00089 đến A00093 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.dto.response.FavoriteResponse;
import org.hlrcs.service.FavoriteService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

/* Tiếp nhận HTTP cho yêu thích và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequestMapping("/api/favorites")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')")
public class FavoriteController {
    private final FavoriteService service;
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «SaveRequest». */
    public record SaveRequest(@NotNull @Positive Integer roomTypeId) { }
    /*
     * Thao tác chính đi qua «ResponseEntity.ok», «ApiResponse.success».
     * Đầu vào gồm «data» (T).
     * Trả về «ResponseEntity<ApiResponse<T>>».
     * Điểm gọi trong mã gồm «FavoriteController.list», «FavoriteController.state», «FavoriteController.get».
     */
    private <T> ResponseEntity<ApiResponse<T>> response(T data) {
        return ResponseEntity.ok().header("Cache-Control", "private, no-store").body(ApiResponse.success(data));
    }
    /*
     * Xử lý GET /api/favorites.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «page» · trang kết quả (int @RequestParam(defaultValue = …)), «size» · kích thước (int @RequestParam(defaultValue = …)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')").
     * Trả về «ResponseEntity<ApiResponse<FavoriteResponse.Page>>».
     * Thao tác chính đi qua «response», «service.list».
     * Lời gọi cùng phương thức và đường dẫn gồm «check-favorites.cjs · mocked», «check-global-loading.cjs · stubCommonApis», «check-host-registration-banner.cjs · setup».
     * H06170 · A00089.
     */
    @GetMapping
    public ResponseEntity<ApiResponse<FavoriteResponse.Page>> list(@RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "6") int size) {
        return response(service.list(page, size));
    }
    /*
     * Xử lý GET /api/favorites/state.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «roomTypeIds» (List<Integer> @RequestParam(required = false)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')").
     * Trả về «ResponseEntity<ApiResponse<FavoriteResponse.State>>».
     * Thao tác chính đi qua «response», «service.state».
     * H06171 · A00090.
     */
    @GetMapping("/state")
    public ResponseEntity<ApiResponse<FavoriteResponse.State>> state(@RequestParam(required = false) List<Integer> roomTypeIds) {
        return response(service.state(roomTypeIds == null ? List.of() : roomTypeIds));
    }
    /*
     * Xử lý GET /api/favorites/{id}.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')").
     * Trả về «ResponseEntity<ApiResponse<FavoriteResponse>>».
     * Thao tác chính đi qua «response», «service.get».
     * H06172 · A00091.
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<FavoriteResponse>> get(@PathVariable Integer id) { return response(service.get(id)); }
    /*
     * Xử lý POST /api/favorites.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (SaveRequest @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')").
     * Trả về «ResponseEntity<ApiResponse<FavoriteResponse>>».
     * Thao tác chính đi qua «response», «service.save», «request.roomTypeId».
     * H06173 · A00092.
     */
    @PostMapping
    public ResponseEntity<ApiResponse<FavoriteResponse>> save(@Valid @RequestBody SaveRequest request) { return response(service.save(request.roomTypeId())); }
    /*
     * Xử lý DELETE /api/favorites/{id}.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')").
     * Trả về «ResponseEntity<ApiResponse<Void>>».
     * Thao tác chính đi qua «service.remove», «response».
     * H06174 · A00093.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> remove(@PathVariable Integer id) { service.remove(id); return response(null); }
}
