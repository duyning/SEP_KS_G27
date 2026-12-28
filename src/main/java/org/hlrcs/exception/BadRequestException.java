/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho «BadRequestException».
 * Được tham chiếu từ «AccommodationController.java», «HostPropertyController.java», «HostRoomTypeController.java», «HostRoomsController.java», «InvoicePaymentController.java», «PublicServiceController.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «BadRequestException».
 * BadRequestException.java · F01607 · docs/modules/M04.md.
 */
package org.hlrcs.exception;

import org.springframework.http.HttpStatus;

/*
 * Cung cấp «BadRequestException» trong phạm vi «BadRequestException».
 * Kế thừa «AppException».
 */
public class BadRequestException extends AppException {
    /*
     * Khởi tạo «BadRequestException» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «message» (String).
     * Thao tác chính đi qua «super».
     */
    public BadRequestException(String message) {
        super(message, HttpStatus.BAD_REQUEST);
    }
}
