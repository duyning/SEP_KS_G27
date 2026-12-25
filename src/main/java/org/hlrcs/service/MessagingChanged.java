/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho nhắn tin.
 * Được tham chiếu từ «MessagingTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «MessagingChanged», «visibleTo».
 * MessagingChanged.java · F01791 · docs/modules/M13.md.
 */
package org.hlrcs.service;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý nhắn tin. */
/** Private invalidation only; message content always comes from authorized REST APIs. */
public record MessagingChanged(Long conversationId,Integer firstUserId,Integer secondUserId) {
    /*
     * Thao tác chính đi qua «id.equals».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «boolean».
     */
    public boolean visibleTo(Integer id) { return id!=null && (id.equals(firstUserId)||id.equals(secondUserId)); }
}
