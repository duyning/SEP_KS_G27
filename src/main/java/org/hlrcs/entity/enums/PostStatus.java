/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Khai báo dữ liệu và trạng thái liên quan bài đăng.
 * Được tham chiếu từ «CommunityScan.java», «Post.java», «PostRepository.java», «CommunityAutoModeration.java», «CommunityCommentHistoryService.java», «CommunityCommentService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PostStatus».
 * PostStatus.java · F01597 · docs/modules/M08.md.
 */
package org.hlrcs.entity.enums;

/* Tập giá trị được dùng cho bài đăng trong các phép so sánh hoặc chuyển trạng thái. */
public enum PostStatus {
    /* PENDING — chờ xử lý. */
    PENDING,
    /* NEED_CHANGES — chờ tác giả sửa. */
    NEED_CHANGES,
    /* APPROVED — đã duyệt. */
    APPROVED,
    /* REJECTED — đã từ chối. */
    REJECTED,
    /* HIDDEN — bị ẩn. */
    HIDDEN
}
