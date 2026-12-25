/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho «TestAccessController» rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java».
 * Điểm đọc đầu tiên gồm «TestAccessController», «publicAccess», «userAccess», «hostAccess», «staffAccess», «adminAccess».
 * TestAccessController.java · F01404 · docs/modules/M04.md. Tra chính sách và kiểu dữ liệu từ A00394 đến A00398 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import org.hlrcs.dto.response.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/* Tiếp nhận HTTP cho «TestAccessController» và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequestMapping("/api/test")
public class TestAccessController {

    /*
     * Xử lý GET /api/test/public.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Trả về «ResponseEntity<ApiResponse<String>>».
     * Thao tác chính đi qua «ResponseEntity.ok», «ApiResponse.success».
     * H06477 · A00394.
     */
    @GetMapping("/public")
    public ResponseEntity<ApiResponse<String>> publicAccess() {
        return ResponseEntity.ok(ApiResponse.success("Nội dung công khai: Bất kỳ ai cũng có thể truy cập.", null));
    }

    /*
     * Xử lý GET /api/test/user.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('USER', 'ROOM_HOST', 'STAFF', 'ADMIN')").
     * Trả về «ResponseEntity<ApiResponse<String>>».
     * Thao tác chính đi qua «ResponseEntity.ok», «ApiResponse.success».
     * H06478 · A00395.
     */
    @GetMapping("/user")
    @PreAuthorize("hasAnyRole('USER', 'ROOM_HOST', 'STAFF', 'ADMIN')")
    public ResponseEntity<ApiResponse<String>> userAccess() {
        return ResponseEntity.ok(ApiResponse.success("Nội dung người dùng: Dành cho tất cả các tài khoản đã đăng nhập.", null));
    }

    /*
     * Xử lý GET /api/test/host.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')").
     * Trả về «ResponseEntity<ApiResponse<String>>».
     * Thao tác chính đi qua «ResponseEntity.ok», «ApiResponse.success».
     * H06479 · A00396.
     */
    @GetMapping("/host")
    @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")
    public ResponseEntity<ApiResponse<String>> hostAccess() {
        return ResponseEntity.ok(ApiResponse.success("Nội dung chủ trọ: Dành riêng cho ROOM_HOST hoặc ADMIN.", null));
    }

    /*
     * Xử lý GET /api/test/staff.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')").
     * Trả về «ResponseEntity<ApiResponse<String>>».
     * Thao tác chính đi qua «ResponseEntity.ok», «ApiResponse.success».
     * H06480 · A00397.
     */
    @GetMapping("/staff")
    @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
    public ResponseEntity<ApiResponse<String>> staffAccess() {
        return ResponseEntity.ok(ApiResponse.success("Nội dung kiểm duyệt: Dành riêng cho STAFF hoặc ADMIN.", null));
    }

    /*
     * Xử lý GET /api/test/admin.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ADMIN')").
     * Trả về «ResponseEntity<ApiResponse<String>>».
     * Thao tác chính đi qua «ResponseEntity.ok», «ApiResponse.success».
     * H06481 · A00398.
     */
    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> adminAccess() {
        return ResponseEntity.ok(ApiResponse.success("Nội dung quản trị viên: Dành riêng cho ADMIN.", null));
    }
}
