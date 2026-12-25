/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho cộng đồng · báo cáo · AI rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «CommunityReportAssistant.java».
 * Điểm đọc đầu tiên gồm «CommunityReportAiController», «view», «request».
 * CommunityReportAiController.java · F01357 · docs/modules/M08.md. Tra chính sách và kiểu dữ liệu từ A00080 đến A00081 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.CommunityReportAssistant;
import org.springframework.web.bind.annotation.*;

/* Tiếp nhận HTTP cho cộng đồng · báo cáo · AI và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController @RequiredArgsConstructor
@RequestMapping("/api/admin/community/reports")
public class CommunityReportAiController {
    private final CommunityReportAssistant assistant;
    /*
     * Xử lý GET /api/admin/community/reports/{id}/ai.
     * Quy tắc HTTP theo SecurityConfig — ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable).
     * Trả về «ApiResponse<CommunityReportAssistant.View>».
     * Thao tác chính đi qua «ApiResponse.success», «assistant.view».
     * Lời gọi cùng phương thức và đường dẫn gồm «community-reports.js · ai».
     * H06160 · A00080.
     */
    @GetMapping("/{id}/ai")
    public ApiResponse<CommunityReportAssistant.View> view(@PathVariable Integer id) { return ApiResponse.success(assistant.view(id)); }
    /*
     * Xử lý POST /api/admin/community/reports/{id}/ai.
     * Quy tắc HTTP theo SecurityConfig — ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable).
     * Trả về «ApiResponse<CommunityReportAssistant.View>».
     * Thao tác chính đi qua «ApiResponse.success», «assistant.request».
     * Lời gọi cùng phương thức và đường dẫn gồm «community-reports.js · analyze».
     * H06161 · A00081.
     */
    @PostMapping("/{id}/ai")
    public ApiResponse<CommunityReportAssistant.View> request(@PathVariable Integer id) { return ApiResponse.success(assistant.request(id)); }
}
