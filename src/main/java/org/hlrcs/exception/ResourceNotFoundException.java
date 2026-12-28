/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho «ResourceNotFoundException».
 * Được tham chiếu từ «PublicServiceController.java», «AccommodationService.java», «BankAccountService.java», «BillingNotificationService.java», «CommunityCommentService.java», «CommunityFeedService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ResourceNotFoundException».
 * ResourceNotFoundException.java · F01610 · docs/modules/M04.md.
 */
package org.hlrcs.exception;

import org.springframework.http.HttpStatus;

/*
 * Cung cấp «ResourceNotFoundException» trong phạm vi «ResourceNotFoundException».
 * Kế thừa «AppException».
 */
public class ResourceNotFoundException extends AppException {
    /*
     * Khởi tạo «ResourceNotFoundException» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «message» (String).
     * Thao tác chính đi qua «super».
     */
    public ResourceNotFoundException(String message) {
        super(message, HttpStatus.NOT_FOUND);
    }
}
