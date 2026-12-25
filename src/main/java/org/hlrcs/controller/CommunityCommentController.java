/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho cộng đồng · bình luận rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «CommunityCommentRequest.java», «ApiResponse.java», «CommunityCommentResponse.java», «CommunityCommentService.java».
 * Điểm đọc đầu tiên gồm «CommunityCommentController», «invalidParameter», «list», «create», «replies», «reply», «update».
 * CommunityCommentController.java · F01350 · docs/modules/M08.md. Tra chính sách và kiểu dữ liệu từ A00037 đến A00043 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.CommunityCommentRequest;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.dto.response.CommunityCommentResponse;
import org.hlrcs.dto.response.CommunityCommentResponse.CommentPage;
import org.hlrcs.service.CommunityCommentService;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/* Tiếp nhận HTTP cho cộng đồng · bình luận và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/community/posts/{postId}/comments")
public class CommunityCommentController {
    private final CommunityCommentService service;

    /*
     * Thao tác chính đi qua «org.springframework.http.ResponseEntity.badRequest», «ApiResponse.error».
     * Trả về «org.springframework.http.ResponseEntity<ApiResponse<Void>>».
     */
    @ExceptionHandler(org.springframework.web.method.annotation.MethodArgumentTypeMismatchException.class)
    public org.springframework.http.ResponseEntity<ApiResponse<Void>> invalidParameter() {
        return org.springframework.http.ResponseEntity.badRequest().body(ApiResponse.error("Mã bài viết, mã bình luận và tham số phân trang phải là số nguyên hợp lệ."));
    }

    /*
     * Xử lý GET /api/community/posts/{postId}/comments.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «postId» (Integer @PathVariable), «page» · trang kết quả (int @RequestParam(defaultValue = …)), «size» · kích thước (int @RequestParam(defaultValue = …)).
     * Trả về «ApiResponse<CommentPage>».
     * Thao tác chính đi qua «ApiResponse.success», «service.list».
     * Lời gọi cùng phương thức và đường dẫn gồm «community.js · comments».
     * H06116 · A00037.
     */
    @GetMapping
    public ApiResponse<CommentPage> list(@PathVariable Integer postId,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.success(service.list(postId, page, size));
    }

    /*
     * Xử lý POST /api/community/posts/{postId}/comments.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «postId» (Integer @PathVariable), «request» · yêu cầu (CommunityCommentRequest @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ApiResponse<CommunityCommentResponse>».
     * Thao tác chính đi qua «ApiResponse.success», «service.create».
     * Lời gọi cùng phương thức và đường dẫn gồm «community.js · addComment».
     * H06117 · A00038.
     */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<CommunityCommentResponse> create(@PathVariable Integer postId,
            @Valid @RequestBody CommunityCommentRequest request) {
        return ApiResponse.success("Đã đăng bình luận.", service.create(postId, request));
    }

    /*
     * Xử lý GET /api/community/posts/{postId}/comments/{commentId}/replies.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «postId» (Integer @PathVariable), «commentId» (Integer @PathVariable), «page» · trang kết quả (int @RequestParam(defaultValue = …)), «size» · kích thước (int @RequestParam(defaultValue = …)).
     * Trả về «ApiResponse<CommentPage>».
     * Thao tác chính đi qua «ApiResponse.success», «service.replies».
     * Lời gọi cùng phương thức và đường dẫn gồm «community.js · replies».
     * H06118 · A00039.
     */
    @GetMapping("/{commentId}/replies")
    public ApiResponse<CommentPage> replies(@PathVariable Integer postId, @PathVariable Integer commentId,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.success(service.replies(postId, commentId, page, size));
    }

    /*
     * Xử lý POST /api/community/posts/{postId}/comments/{commentId}/replies.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «postId» (Integer @PathVariable), «commentId» (Integer @PathVariable), «request» · yêu cầu (CommunityCommentRequest @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ApiResponse<CommunityCommentResponse>».
     * Thao tác chính đi qua «ApiResponse.success», «service.reply».
     * Lời gọi cùng phương thức và đường dẫn gồm «community.js · reply».
     * H06119 · A00040.
     */
    @PostMapping("/{commentId}/replies")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<CommunityCommentResponse> reply(@PathVariable Integer postId, @PathVariable Integer commentId,
            @Valid @RequestBody CommunityCommentRequest request) {
        return ApiResponse.success("Đã gửi phản hồi.", service.reply(postId, commentId, request));
    }

    /*
     * Xử lý PUT /api/community/posts/{postId}/comments/{commentId}.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «postId» (Integer @PathVariable), «commentId» (Integer @PathVariable), «request» · yêu cầu (CommunityCommentRequest @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ApiResponse<CommunityCommentResponse>».
     * Thao tác chính đi qua «ApiResponse.success», «service.update».
     * Lời gọi cùng phương thức và đường dẫn gồm «community.js · updateComment».
     * H06120 · A00041.
     */
    @PutMapping("/{commentId}")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<CommunityCommentResponse> update(@PathVariable Integer postId, @PathVariable Integer commentId,
            @Valid @RequestBody CommunityCommentRequest request) {
        return ApiResponse.success("Đã cập nhật bình luận.", service.update(postId, commentId, request));
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý bình luận. */
    public record HideCommentRequest(boolean hidden) {}

    /*
     * Xử lý PUT /api/community/posts/{postId}/comments/{commentId}/hidden.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «postId» (Integer @PathVariable), «commentId» (Integer @PathVariable), «request» · yêu cầu (HideCommentRequest @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ApiResponse<CommunityCommentResponse>».
     * Thao tác chính đi qua «ApiResponse.success», «request.hidden», «service.setHiddenByPostAuthor».
     * Lời gọi cùng phương thức và đường dẫn gồm «community.js · setCommentHidden».
     * H06121 · A00042.
     */
    @PutMapping("/{commentId}/hidden")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<CommunityCommentResponse> setHidden(@PathVariable Integer postId, @PathVariable Integer commentId,
            @RequestBody HideCommentRequest request) {
        return ApiResponse.success(request.hidden() ? "Đã ẩn bình luận." : "Đã hiện lại bình luận.",
                service.setHiddenByPostAuthor(postId, commentId, request.hidden()));
    }

    /*
     * Xử lý DELETE /api/community/posts/{postId}/comments/{commentId}.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «postId» (Integer @PathVariable), «commentId» (Integer @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ApiResponse<Void>».
     * Thao tác chính đi qua «service.delete», «ApiResponse.success».
     * Lời gọi cùng phương thức và đường dẫn gồm «community.js · deleteComment».
     * H06122 · A00043.
     */
    @DeleteMapping("/{commentId}")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<Void> delete(@PathVariable Integer postId, @PathVariable Integer commentId) {
        service.delete(postId, commentId);
        return ApiResponse.success("Đã xóa bình luận.", null);
    }
}
