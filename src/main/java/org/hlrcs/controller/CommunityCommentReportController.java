/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho cộng đồng · bình luận · báo cáo rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «CommunityReportRequest.java», «ApiResponse.java», «CommunityCommentReportAssistant.java», «CommunityCommentReportService.java», «CommunityCommentService.java».
 * Điểm đọc đầu tiên gồm «CommunityCommentReportController», «ai», «retryAi», «context», «Decision», «submit», «queue».
 * CommunityCommentReportController.java · F01352 · docs/modules/M08.md. Tra chính sách và kiểu dữ liệu từ A00045 đến A00053 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.CommunityReportRequest;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.CommunityCommentReportService;
import org.hlrcs.service.CommunityCommentReportService.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/* Tiếp nhận HTTP cho cộng đồng · bình luận · báo cáo và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController @RequiredArgsConstructor
public class CommunityCommentReportController {
    private final CommunityCommentReportService reports;
    private final org.hlrcs.service.CommunityCommentService comments;
    private final org.hlrcs.service.CommunityCommentReportAssistant assistant;
    /*
     * Xử lý GET /api/admin/community/comment-reports/{id}/ai.
     * Quy tắc HTTP theo SecurityConfig — ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ADMIN')").
     * Trả về «ApiResponse<org.hlrcs.service.CommunityCommentReportAssistant.View>».
     * Thao tác chính đi qua «ApiResponse.success», «assistant.view».
     * Lời gọi cùng phương thức và đường dẫn gồm «community-comment-reports.js · ai».
     * H06124 · A00045.
     */
    @GetMapping("/api/admin/community/comment-reports/{id}/ai") @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<org.hlrcs.service.CommunityCommentReportAssistant.View> ai(@PathVariable Integer id) {
        return ApiResponse.success(assistant.view(id));
    }
    /*
     * Xử lý POST /api/admin/community/comment-reports/{id}/ai/retry.
     * Quy tắc HTTP theo SecurityConfig — ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ADMIN')").
     * Trả về «ApiResponse<org.hlrcs.service.CommunityCommentReportAssistant.View>».
     * Thao tác chính đi qua «ApiResponse.success», «assistant.retry».
     * H06125 · A00046.
     */
    @PostMapping("/api/admin/community/comment-reports/{id}/ai/retry") @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<org.hlrcs.service.CommunityCommentReportAssistant.View> retryAi(@PathVariable Integer id) {
        return ApiResponse.success(assistant.retry(id));
    }
    /*
     * Xử lý GET /api/admin/community/comment-reports/context/{postId}/comments.
     * Quy tắc HTTP theo SecurityConfig — ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «postId» (Integer @PathVariable), «parentId» (Integer @RequestParam(required = false)), «page» · trang kết quả (int @RequestParam(defaultValue = …)), «size» · kích thước (int @RequestParam(defaultValue = …)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ADMIN')").
     * Trả về «ApiResponse<org.hlrcs.dto.response.CommunityCommentResponse.CommentPage>».
     * Thao tác chính đi qua «ApiResponse.success», «comments.reviewList».
     * Lời gọi cùng phương thức và đường dẫn gồm «community-comment-reports.js · comments», «community-comment-reports.js · replies».
     * H06126 · A00047.
     */
    @GetMapping("/api/admin/community/comment-reports/context/{postId}/comments") @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<org.hlrcs.dto.response.CommunityCommentResponse.CommentPage> context(@PathVariable Integer postId,
            @RequestParam(required=false) Integer parentId, @RequestParam(defaultValue="0") int page, @RequestParam(defaultValue="20") int size) {
        return ApiResponse.success(comments.reviewList(postId, parentId, page, size));
    }
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Decision». */
    public record Decision(@NotBlank String action, @NotBlank @Size(min=10,max=1000) String reason, @NotBlank String version) {}
    /*
     * Xử lý POST /api/community/posts/{postId}/comments/{commentId}/reports.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «postId» (Integer @PathVariable), «commentId» (Integer @PathVariable), «request» · yêu cầu (CommunityReportRequest @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ApiResponse<Receipt>».
     * Thao tác chính đi qua «ApiResponse.success», «reports.submit».
     * Lời gọi cùng phương thức và đường dẫn gồm «community-comment-reports.js · submit».
     * H06127 · A00048.
     */
    @PostMapping("/api/community/posts/{postId}/comments/{commentId}/reports")
    @ResponseStatus(HttpStatus.CREATED) @PreAuthorize("isAuthenticated()")
    public ApiResponse<Receipt> submit(@PathVariable Integer postId, @PathVariable Integer commentId, @Valid @RequestBody CommunityReportRequest request) {
        return ApiResponse.success("Đã gửi báo cáo thành công.", reports.submit(postId, commentId, request));
    }
    /*
     * Xử lý GET /api/admin/community/comment-reports.
     * Quy tắc HTTP theo SecurityConfig — ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «status» · trạng thái (String @RequestParam(defaultValue = …)), «page» · trang kết quả (int @RequestParam(defaultValue = …)), «postId» (Integer @RequestParam(required = false)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ADMIN')").
     * Trả về «ApiResponse<Queue>».
     * Thao tác chính đi qua «ApiResponse.success», «reports.queue».
     * Lời gọi cùng phương thức và đường dẫn gồm «community-comment-reports.js · queue».
     * H06128 · A00049.
     */
    @GetMapping("/api/admin/community/comment-reports") @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Queue> queue(@RequestParam(defaultValue="OPEN") String status, @RequestParam(defaultValue="0") int page,
            @RequestParam(required=false) Integer postId) {
        return ApiResponse.success(reports.queue(status, page, postId));
    }
    /*
     * Xử lý GET /api/admin/community/comment-reports/posts.
     * Quy tắc HTTP theo SecurityConfig — ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «status» · trạng thái (String @RequestParam(defaultValue = …)), «page» · trang kết quả (int @RequestParam(defaultValue = …)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ADMIN')").
     * Trả về «ApiResponse<PostQueue>».
     * Thao tác chính đi qua «ApiResponse.success», «reports.postQueue».
     * Lời gọi cùng phương thức và đường dẫn gồm «community-comment-reports.js · posts».
     * H06129 · A00050.
     */
    @GetMapping("/api/admin/community/comment-reports/posts") @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<PostQueue> posts(@RequestParam(defaultValue="OPEN") String status, @RequestParam(defaultValue="0") int page) {
        return ApiResponse.success(reports.postQueue(status, page));
    }
    /*
     * Xử lý GET /api/admin/community/comment-reports/stats.
     * Quy tắc HTTP theo SecurityConfig — ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ADMIN')").
     * Trả về «ApiResponse<java.util.Map<String, Count>>».
     * Thao tác chính đi qua «ApiResponse.success», «reports.stats».
     * Lời gọi cùng phương thức và đường dẫn gồm «community-comment-reports.js · stats».
     * H06130 · A00051.
     */
    @GetMapping("/api/admin/community/comment-reports/stats") @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<java.util.Map<String, Count>> stats() {return ApiResponse.success(reports.stats());}
    /*
     * Xử lý GET /api/admin/community/comment-reports/{id}.
     * Quy tắc HTTP theo SecurityConfig — ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ADMIN')").
     * Trả về «ApiResponse<Detail>».
     * Thao tác chính đi qua «ApiResponse.success», «reports.detail».
     * Lời gọi cùng phương thức và đường dẫn gồm «community-comment-reports.js · detail».
     * H06131 · A00052.
     */
    @GetMapping("/api/admin/community/comment-reports/{id}") @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Detail> detail(@PathVariable Integer id) {return ApiResponse.success(reports.detail(id));}
    /*
     * Xử lý POST /api/admin/community/comment-reports/{id}/decision.
     * Quy tắc HTTP theo SecurityConfig — ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «decision» (Decision @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ADMIN')").
     * Trả về «ApiResponse<Detail>».
     * Thao tác chính đi qua «ApiResponse.success», «reports.resolve», «decision.action», «decision.reason», «decision.version».
     * Lời gọi cùng phương thức và đường dẫn gồm «community-comment-reports.js · resolve».
     * H06132 · A00053.
     */
    @PostMapping("/api/admin/community/comment-reports/{id}/decision") @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Detail> resolve(@PathVariable Integer id, @Valid @RequestBody Decision decision) {
        return ApiResponse.success(reports.resolve(id, decision.action(), decision.reason(), decision.version()));
    }
}
