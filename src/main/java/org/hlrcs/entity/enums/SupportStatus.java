/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Khai báo dữ liệu và trạng thái liên quan hỗ trợ.
 * Được tham chiếu từ «SupportRequest.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «SupportStatus».
 * SupportStatus.java · F01603 · docs/modules/M13.md.
 */
package org.hlrcs.entity.enums;

/* Tập giá trị được dùng cho hỗ trợ trong các phép so sánh hoặc chuyển trạng thái. */
public enum SupportStatus {
    /* PENDING — chờ xử lý. */
    PENDING,
    /* IN_PROGRESS — đang xử lý. */
    IN_PROGRESS,
    /* COMPLETED — đã hoàn tất. */
    COMPLETED
}
