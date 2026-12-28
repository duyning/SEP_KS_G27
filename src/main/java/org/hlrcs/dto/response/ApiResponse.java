/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho «ApiResponse».
 * Được tham chiếu từ «HostPlanConflictAdvice.java», «AdminOverviewController.java», «AuthController.java», «BankDirectoryController.java», «BankWebhookController.java», «CollectedPostController.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ApiResponse», «success», «error».
 * ApiResponse.java · F01480 · docs/modules/M04.md.
 */
package org.hlrcs.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/* Cung cấp «ApiResponse» trong phạm vi «ApiResponse». */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApiResponse<T> {

    private boolean success;
    private String message;
    private T data;
    @Builder.Default
    private LocalDateTime timestamp = LocalDateTime.now();

    /*
     * Thao tác chính đi qua «ApiResponse.builder».
     * Đầu vào gồm «data» (T).
     * Trả về «ApiResponse<T>».
     * Điểm gọi trong mã gồm «AdminOverviewController.dashboard», «AdminOverviewController.accounts», «AdminOverviewController.createStaff».
     */
    public static <T> ApiResponse<T> success(T data) {
        return ApiResponse.<T>builder()
                .success(true)
                .message("Thành công")
                .data(data)
                .build();
    }

    /*
     * Thao tác chính đi qua «ApiResponse.builder».
     * Đầu vào gồm «message» (String), «data» (T).
     * Trả về «ApiResponse<T>».
     * Điểm gọi trong mã gồm «AdminOverviewController.dashboard», «AdminOverviewController.accounts», «AdminOverviewController.createStaff».
     */
    public static <T> ApiResponse<T> success(String message, T data) {
        return ApiResponse.<T>builder()
                .success(true)
                .message(message)
                .data(data)
                .build();
    }

    /*
     * Thao tác chính đi qua «ApiResponse.builder».
     * Đầu vào gồm «message» (String).
     * Trả về «ApiResponse<T>».
     * Điểm gọi trong mã gồm «HostPlanConflictAdvice.conflict», «CollectedPostController.concurrentImport», «CollectedPostController.invalidCursor».
     */
    public static <T> ApiResponse<T> error(String message) {
        return ApiResponse.<T>builder()
                .success(false)
                .message(message)
                .data(null)
                .build();
    }
}
