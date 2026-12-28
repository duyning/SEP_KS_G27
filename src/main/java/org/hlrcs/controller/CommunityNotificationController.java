/*
 * Module Thông báo và realtime · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho cộng đồng · thông báo rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «CommunityNotificationService.java».
 * Điểm đọc đầu tiên gồm «CommunityNotificationController», «inbox», «unread», «read», «readAll», «deleteRead», «destination».
 * CommunityNotificationController.java · F01355 · docs/modules/M10.md. Tra chính sách và kiểu dữ liệu từ A00073 đến A00078 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.CommunityNotificationService;
import org.springframework.web.bind.annotation.*;

/* Tiếp nhận HTTP cho cộng đồng · thông báo và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController @RequiredArgsConstructor
@RequestMapping("/api/community/notifications")
public class CommunityNotificationController {
    private final CommunityNotificationService notifications;
    /*
     * Xử lý GET /api/community/notifications.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «page» · trang kết quả (int @RequestParam(defaultValue = …)), «unread» (boolean @RequestParam(defaultValue = …)).
     * Trả về «ApiResponse<CommunityNotificationService.Inbox>».
     * Thao tác chính đi qua «ApiResponse.success», «notifications.inbox».
     * Lời gọi cùng phương thức và đường dẫn gồm «community-notifications.js · inbox».
     * H06153 · A00073.
     */
    @GetMapping
    public ApiResponse<CommunityNotificationService.Inbox> inbox(@RequestParam(defaultValue="0") int page,
                                                               @RequestParam(defaultValue="false") boolean unread) {
        return ApiResponse.success(notifications.inbox(page, unread));
    }
    /*
     * Xử lý GET /api/community/notifications/unread-count.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Trả về «ApiResponse<Long>».
     * Thao tác chính đi qua «ApiResponse.success», «notifications.unread».
     * Lời gọi cùng phương thức và đường dẫn gồm «community-notifications.js · count».
     * H06154 · A00074.
     */
    @GetMapping("/unread-count")
    public ApiResponse<Long> unread() { return ApiResponse.success(notifications.unread()); }
    /*
     * Xử lý PUT /api/community/notifications/{id}/read.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable).
     * Trả về «ApiResponse<String>».
     * Thao tác chính đi qua «notifications.read», «ApiResponse.success».
     * Lời gọi cùng phương thức và đường dẫn gồm «community-notifications.js · read».
     * H06155 · A00075.
     */
    @PutMapping("/{id}/read")
    public ApiResponse<String> read(@PathVariable Integer id) { notifications.read(id); return ApiResponse.success("Đã đọc."); }
    /*
     * Xử lý PUT /api/community/notifications/read-all.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Trả về «ApiResponse<String>».
     * Thao tác chính đi qua «notifications.readAll», «ApiResponse.success».
     * Lời gọi cùng phương thức và đường dẫn gồm «community-notifications.js · readAll».
     * H06156 · A00076.
     */
    @PutMapping("/read-all")
    public ApiResponse<String> readAll() { notifications.readAll(); return ApiResponse.success("Đã đọc tất cả."); }
    /*
     * Xử lý DELETE /api/community/notifications/read.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Trả về «ApiResponse<Integer>».
     * Thao tác chính đi qua «ApiResponse.success», «notifications.deleteRead».
     * Lời gọi cùng phương thức và đường dẫn gồm «community-notifications.js · deleteRead».
     * H06157 · A00077.
     */
    @DeleteMapping("/read")
    public ApiResponse<Integer> deleteRead() { return ApiResponse.success(notifications.deleteRead()); }
    /*
     * Xử lý GET /api/community/notifications/{id}/destination.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable).
     * Trả về «ApiResponse<String>».
     * Thao tác chính đi qua «ApiResponse.success», «notifications.destination».
     * Lời gọi cùng phương thức và đường dẫn gồm «community-notifications.js · destination».
     * H06158 · A00078.
     */
    @GetMapping("/{id}/destination")
    public ApiResponse<String> destination(@PathVariable Integer id) { return ApiResponse.success(notifications.destination(id)); }
}
