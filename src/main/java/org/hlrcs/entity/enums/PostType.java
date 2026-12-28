/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Khai báo dữ liệu và trạng thái liên quan bài đăng · loại.
 * Được tham chiếu từ «Post.java», «CommunityFeedService.java», «CommunityAutoBacklogTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PostType».
 * PostType.java · F01598 · docs/modules/M08.md.
 */
package org.hlrcs.entity.enums;

/* Tập giá trị được dùng cho bài đăng · loại trong các phép so sánh hoặc chuyển trạng thái. */
public enum PostType {
    /* ROOMMATE — tìm người ở cùng. */
    ROOMMATE,
    /* PASS_ROOM — nhượng phòng. */
    PASS_ROOM,
    /* PASS_ITEM — nhượng đồ. */
    PASS_ITEM
}
