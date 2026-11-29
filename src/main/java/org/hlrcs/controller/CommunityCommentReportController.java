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

@RestController @RequiredArgsConstructor
public class CommunityCommentReportController {
    private final CommunityCommentReportService reports;
    private final org.hlrcs.service.CommunityCommentService comments;
    private final org.hlrcs.service.CommunityCommentReportAssistant assistant;
    @GetMapping("/api/admin/community/comment-reports/{id}/ai") @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<org.hlrcs.service.CommunityCommentReportAssistant.View> ai(@PathVariable Integer id) {
        return ApiResponse.success(assistant.view(id));
    }
    @PostMapping("/api/admin/community/comment-reports/{id}/ai/retry") @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<org.hlrcs.service.CommunityCommentReportAssistant.View> retryAi(@PathVariable Integer id) {
        return ApiResponse.success(assistant.retry(id));
    }
    @GetMapping("/api/admin/community/comment-reports/context/{postId}/comments") @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<org.hlrcs.dto.response.CommunityCommentResponse.CommentPage> context(@PathVariable Integer postId,
            @RequestParam(required=false) Integer parentId, @RequestParam(defaultValue="0") int page, @RequestParam(defaultValue="20") int size) {
        return ApiResponse.success(comments.reviewList(postId, parentId, page, size));
    }
    public record Decision(@NotBlank String action, @NotBlank @Size(min=10,max=1000) String reason, @NotBlank String version) {}
    @PostMapping("/api/community/posts/{postId}/comments/{commentId}/reports")
    @ResponseStatus(HttpStatus.CREATED) @PreAuthorize("isAuthenticated()")
    public ApiResponse<Receipt> submit(@PathVariable Integer postId, @PathVariable Integer commentId, @Valid @RequestBody CommunityReportRequest request) {
        return ApiResponse.success("Đã gửi báo cáo thành công.", reports.submit(postId, commentId, request));
    }
    @GetMapping("/api/admin/community/comment-reports") @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Queue> queue(@RequestParam(defaultValue="OPEN") String status, @RequestParam(defaultValue="0") int page,
            @RequestParam(required=false) Integer postId) {
        return ApiResponse.success(reports.queue(status, page, postId));
    }
    @GetMapping("/api/admin/community/comment-reports/posts") @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<PostQueue> posts(@RequestParam(defaultValue="OPEN") String status, @RequestParam(defaultValue="0") int page) {
        return ApiResponse.success(reports.postQueue(status, page));
    }
    @GetMapping("/api/admin/community/comment-reports/stats") @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<java.util.Map<String, Count>> stats() {return ApiResponse.success(reports.stats());}
    @GetMapping("/api/admin/community/comment-reports/{id}") @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Detail> detail(@PathVariable Integer id) {return ApiResponse.success(reports.detail(id));}
    @PostMapping("/api/admin/community/comment-reports/{id}/decision") @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Detail> resolve(@PathVariable Integer id, @Valid @RequestBody Decision decision) {
        return ApiResponse.success(reports.resolve(id, decision.action(), decision.reason(), decision.version()));
    }
}
