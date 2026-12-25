/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho cộng đồng · bình luận.
 * Được tham chiếu từ «CommunityCommentController.java», «CommunityCommentService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityCommentResponse», «CommentPage».
 * CommunityCommentResponse.java · F01482 · docs/modules/M08.md.
 */
package org.hlrcs.dto.response;

import java.time.LocalDateTime;
import java.util.List;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý cộng đồng · bình luận. */
public record CommunityCommentResponse(Integer id, Integer postId, Integer authorId,
                                       String authorName, String content, LocalDateTime createdAt,
                                       /* updatedAt — mốc cập nhật bản ghi. */
                                       LocalDateTime updatedAt, Integer parentId, Integer replyToId,
                                       String replyToAuthorName, long replyCount, boolean hidden,
                                       boolean hiddenByPostAuthor, boolean reportedByMe) {
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý bình luận. */
    public record CommentPage(List<CommunityCommentResponse> content, int page, int size,
                              long totalElements, int totalPages, long commentCount) {}
}
