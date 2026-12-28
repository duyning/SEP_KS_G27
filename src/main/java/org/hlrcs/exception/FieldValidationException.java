/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho kiểm tra dữ liệu.
 * Được tham chiếu từ «CommunityImageService.java», «CommunityPostFormatting.java», «CommunityReportService.java», «CommunityVideoService.java», «PasswordResetService.java», «PasswordRules.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «FieldValidationException», «getFields».
 * FieldValidationException.java · F01608 · docs/modules/M04.md.
 */
package org.hlrcs.exception;

import java.util.Map;

/*
 * Cung cấp «FieldValidationException» trong phạm vi kiểm tra dữ liệu.
 * Kế thừa «RuntimeException».
 */
public class FieldValidationException extends RuntimeException {
    private final Map<String, String> fields;

    /*
     * Khởi tạo «FieldValidationException» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «field» (String), «message» (String).
     * Thao tác chính đi qua «super».
     */
    public FieldValidationException(String field, String message) {
        super(message);
        fields = Map.of(field, message);
    }

    /*
     * Đọc hoặc tra cứu «getFields» trong phạm vi kiểm tra dữ liệu.
     * Trả về «Map<String, String>» với các giá trị trực tiếp như «fields».
     */
    public Map<String, String> getFields() { return fields; }
}
