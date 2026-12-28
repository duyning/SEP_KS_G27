/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Khai báo dữ liệu và trạng thái liên quan loại.
 * Được tham chiếu từ «AccommodationController.java», «GoogleBrowserSignInController.java», «HostBankAccountController.java», «IncidentReportController.java», «InvoicePaymentController.java», «MessagingHubController.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «MediaType».
 * MediaType.java · F01596 · docs/modules/M04.md.
 */
package org.hlrcs.entity.enums;

/* Tập giá trị được dùng cho loại trong các phép so sánh hoặc chuyển trạng thái. */
public enum MediaType {
    /* IMAGE — ảnh. */
    IMAGE,
    /* VIDEO — video. */
    VIDEO
}
