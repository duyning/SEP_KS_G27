/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho cộng đồng · báo cáo rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «CommunityReportDecision.java», «CommunityReportRequest.java», «ApiResponse.java», «CommunityReportService.java».
 * Điểm đọc đầu tiên gồm «CommunityReportController», «submit», «mine», «queue», «detail», «stats», «resolve».
 * CommunityReportController.java · F01358 · docs/modules/M08.md. Tra chính sách và kiểu dữ liệu từ A00082 đến A00088 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.CommunityReportDecision;
import org.hlrcs.dto.request.CommunityReportRequest;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.CommunityReportService;
import org.hlrcs.service.CommunityReportService.*;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

/* Tiếp nhận HTTP cho cộng đồng · báo cáo và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequiredArgsConstructor
public class CommunityReportController {
    private final CommunityReportService reports;

    /*
     * Xử lý POST /api/community/posts/{postId}/reports.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «postId» (Integer @PathVariable), «request» · yêu cầu (CommunityReportRequest @Valid @RequestPart(…)), «evidence» (List<MultipartFile> @RequestPart(value = …, required = false)).
     * Trả về «ApiResponse<Receipt>».
     * Thao tác chính đi qua «ApiResponse.success», «reports.submit».
     * Lời gọi cùng phương thức và đường dẫn gồm «community-reports.js · submit».
     * H06162 · A00082.
     */
    @PostMapping(value = "/api/community/posts/{postId}/reports", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<Receipt> submit(@PathVariable Integer postId, @Valid @RequestPart("report") CommunityReportRequest request,
                                       @RequestPart(value = "evidence", required = false) List<MultipartFile> evidence) {
        return ApiResponse.success("Đã gửi báo cáo thành công.", reports.submit(postId, request, evidence == null ? List.of() : evidence));
    }

    /*
     * Xử lý GET /api/community/reports/mine.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «page» · trang kết quả (int @RequestParam(defaultValue = …)).
     * Trả về «ApiResponse<Page<Receipt>>».
     * Thao tác chính đi qua «ApiResponse.success», «reports.mine».
     * Lời gọi cùng phương thức và đường dẫn gồm «community-reports.js · mine».
     * H06163 · A00083.
     */
    @GetMapping("/api/community/reports/mine")
    public ApiResponse<Page<Receipt>> mine(@RequestParam(defaultValue = "0") int page) {
        return ApiResponse.success(reports.mine(page));
    }

    /*
     * Xử lý GET /api/admin/community/reports.
     * Quy tắc HTTP theo SecurityConfig — ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «status» · trạng thái (String @RequestParam(defaultValue = …)), «page» · trang kết quả (int @RequestParam(defaultValue = …)).
     * Trả về «ApiResponse<Page<PostGroup>>».
     * Thao tác chính đi qua «ApiResponse.success», «reports.queue».
     * Lời gọi cùng phương thức và đường dẫn gồm «community-reports.js · queue».
     * H06164 · A00084.
     */
    @GetMapping("/api/admin/community/reports")
    public ApiResponse<Page<PostGroup>> queue(@RequestParam(defaultValue = "OPEN") String status,
                                           @RequestParam(defaultValue = "0") int page) {
        return ApiResponse.success(reports.queue(status, page));
    }

    /*
     * Xử lý GET /api/admin/community/reports/{id}.
     * Quy tắc HTTP theo SecurityConfig — ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable).
     * Trả về «ApiResponse<Detail>».
     * Thao tác chính đi qua «ApiResponse.success», «reports.detail».
     * Lời gọi cùng phương thức và đường dẫn gồm «community-reports.js · detail».
     * H06165 · A00085.
     */
    @GetMapping("/api/admin/community/reports/{id}")
    public ApiResponse<Detail> detail(@PathVariable Integer id) {
        return ApiResponse.success(reports.detail(id));
    }

    /*
     * Xử lý GET /api/admin/community/reports/stats.
     * Quy tắc HTTP theo SecurityConfig — ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Trả về «ApiResponse<java.util.Map<String, CommunityReportService.FilterCount>>».
     * Thao tác chính đi qua «ApiResponse.success», «reports.stats».
     * Lời gọi cùng phương thức và đường dẫn gồm «community-reports.js · stats».
     * H06166 · A00086.
     */
    @GetMapping("/api/admin/community/reports/stats")
    public ApiResponse<java.util.Map<String, CommunityReportService.FilterCount>> stats() {
        return ApiResponse.success(reports.stats());
    }

    /*
     * Xử lý POST /api/admin/community/reports/{id}/decision.
     * Quy tắc HTTP theo SecurityConfig — ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «decision» (CommunityReportDecision @Valid @RequestBody).
     * Trả về «ApiResponse<Detail>».
     * Thao tác chính đi qua «ApiResponse.success», «reports.resolve».
     * Lời gọi cùng phương thức và đường dẫn gồm «community-reports.js · resolve».
     * H06167 · A00087.
     */
    @PostMapping("/api/admin/community/reports/{id}/decision")
    public ApiResponse<Detail> resolve(@PathVariable Integer id, @Valid @RequestBody CommunityReportDecision decision) {
        return ApiResponse.success(reports.resolve(id, decision));
    }

    /*
     * Xử lý GET /api/admin/community/reports/{id}/evidence.
     * Quy tắc HTTP theo SecurityConfig — ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable).
     * Trả về «ResponseEntity<byte[]>».
     * Thao tác chính đi qua «reports.evidence», «ResponseEntity.ok», «MediaType.parseMediaType», «image.getContentType», «CacheControl.noStore».
     * Lời gọi cùng phương thức và đường dẫn gồm «community-reports.js · evidence».
     * H06168 · A00088.
     */
    @GetMapping("/api/admin/community/reports/{id}/evidence")
    public ResponseEntity<byte[]> evidence(@PathVariable Integer id) {
        var image = reports.evidence(id);
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(image.getContentType()))
                .cacheControl(CacheControl.noStore()).header("X-Content-Type-Options", "nosniff").body(image.getFileContent());
    }
}
