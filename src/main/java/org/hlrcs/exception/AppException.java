/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho «AppException».
 * Được tham chiếu từ «CommunityRealtimeController.java», «ContractPdfExportService.java», «DocumentProcessingOrchestrator.java», «LocalPrivateObjectStorage.java», «PayOsClient.java», «GoogleTokenVerifier.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «AppException», «getStatus».
 * AppException.java · F01606 · docs/modules/M04.md.
 */
package org.hlrcs.exception;

import org.springframework.http.HttpStatus;

/*
 * Cung cấp «AppException» trong phạm vi «AppException».
 * Kế thừa «RuntimeException».
 */
public class AppException extends RuntimeException {

    private final HttpStatus status;

    /*
     * Khởi tạo «AppException» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «message» (String).
     * Thao tác chính đi qua «super».
     */
    public AppException(String message) {
        super(message);
        this.status = HttpStatus.BAD_REQUEST;
    }

    /*
     * Khởi tạo «AppException» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «message» (String), «status» · trạng thái (HttpStatus).
     * Thao tác chính đi qua «super».
     */
    public AppException(String message, HttpStatus status) {
        super(message);
        this.status = status;
    }

    /*
     * Đọc hoặc tra cứu «getStatus» trong phạm vi «AppException».
     * Trả về «HttpStatus» với các giá trị trực tiếp như «status».
     */
    public HttpStatus getStatus() {
        return status;
    }
}
