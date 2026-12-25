/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho cộng đồng · bình luận rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «CommunityCommentHistoryService.java».
 * Điểm đọc đầu tiên gồm «CommunityCommentHistoryController», «history».
 * CommunityCommentHistoryController.java · F01351 · docs/modules/M08.md. Tra chính sách và kiểu dữ liệu từ A00044 đến A00044 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.CommunityCommentHistoryService;
import org.springframework.web.bind.annotation.*;
/* Tiếp nhận HTTP cho cộng đồng · bình luận và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController @RequiredArgsConstructor
public class CommunityCommentHistoryController {
    private final CommunityCommentHistoryService service;
    /*
     * Xử lý GET /api/community/posts/{postId}/comments/{commentId}/history.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «postId» (Integer @PathVariable), «commentId» (Integer @PathVariable), «page» · trang kết quả (int @RequestParam(defaultValue = …)).
     * Trả về «ApiResponse<CommunityCommentHistoryService.History>».
     * Thao tác chính đi qua «ApiResponse.success», «service.history».
     * Lời gọi cùng phương thức và đường dẫn gồm «CommunityCommentHistoryDialog.jsx · CommunityCommentHistoryDialog».
     * H06123 · A00044.
     */
    @GetMapping("/api/community/posts/{postId}/comments/{commentId}/history")
    public ApiResponse<CommunityCommentHistoryService.History> history(@PathVariable Integer postId,@PathVariable Integer commentId,
            @RequestParam(defaultValue="0") int page){return ApiResponse.success(service.history(postId,commentId,page));}
}
