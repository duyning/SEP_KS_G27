/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho «GlobalExceptionHandler».
 * Phụ thuộc nội bộ gồm «ApiResponse.java».
 * Điểm đọc đầu tiên gồm «GlobalExceptionHandler», «disconnectedStream», «handleMissingResource», «handleInvalidParameter», «handleFieldValidation», «handleUploadSize», «handleMalformedSubmission».
 * GlobalExceptionHandler.java · F01609 · docs/modules/M04.md.
 */
package org.hlrcs.exception;

import org.hlrcs.dto.response.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.LockedException;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.HashMap;
import java.util.Map;

/* Tiếp nhận HTTP cho «GlobalExceptionHandler» và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestControllerAdvice
public class GlobalExceptionHandler {
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(GlobalExceptionHandler.class);
    // A disconnected SSE response is already unusable; do not attempt a JSON error body.
    /*
     * Xử lý «disconnectedStream» trong phạm vi «GlobalExceptionHandler».
     * Đầu vào gồm «ignored» (org.springframework.web.context.request.async.AsyncRequestNotUsableException).
     */
    @ExceptionHandler(org.springframework.web.context.request.async.AsyncRequestNotUsableException.class)
    public void disconnectedStream(org.springframework.web.context.request.async.AsyncRequestNotUsableException ignored) {}

    /*
     * Thao tác chính đi qua «ResponseEntity.status», «ApiResponse.error».
     * Đầu vào gồm «ex» (Exception).
     * Trả về «ResponseEntity<ApiResponse<Void>>».
     */
    @ExceptionHandler(org.springframework.web.servlet.resource.NoResourceFoundException.class)
    public ResponseEntity<ApiResponse<Void>> handleMissingResource(Exception ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error("Không tìm thấy tài nguyên."));
    }

    /*
     * Thao tác chính đi qua «ResponseEntity.badRequest», «ApiResponse.error».
     * Đầu vào gồm «ex» (Exception).
     * Trả về «ResponseEntity<ApiResponse<Void>>».
     */
    @ExceptionHandler(org.springframework.web.method.annotation.MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ApiResponse<Void>> handleInvalidParameter(Exception ex) {
        return ResponseEntity.badRequest().body(ApiResponse.error("Tham số không hợp lệ."));
    }

    /*
     * Thao tác chính đi qua «ResponseEntity.badRequest», «ApiResponse.builder», «ex.getFields».
     * Đầu vào gồm «ex» (FieldValidationException).
     * Trả về «ResponseEntity<ApiResponse<Map<String, String>>>».
     */
    @ExceptionHandler(FieldValidationException.class)
    public ResponseEntity<ApiResponse<Map<String, String>>> handleFieldValidation(FieldValidationException ex) {
        return ResponseEntity.badRequest().body(ApiResponse.<Map<String, String>>builder()
                .success(false).message("Dữ liệu gửi lên không hợp lệ").data(ex.getFields()).build());
    }

    /*
     * Thao tác chính đi qua «ResponseEntity.status», «ApiResponse.error».
     * Đầu vào gồm «ex» (Exception).
     * Trả về «ResponseEntity<ApiResponse<Void>>».
     */
    @ExceptionHandler(org.springframework.web.multipart.MaxUploadSizeExceededException.class)
    public ResponseEntity<ApiResponse<Void>> handleUploadSize(Exception ex) {
        return ResponseEntity.status(HttpStatus.PAYLOAD_TOO_LARGE).body(ApiResponse.error("Tệp quá lớn. Mỗi tệp tối đa 10 MB, tổng hồ sơ tối đa 85 MB."));
    }

    /*
     * Thao tác chính đi qua «ResponseEntity.badRequest», «ApiResponse.error».
     * Đầu vào gồm «ex» (Exception).
     * Trả về «ResponseEntity<ApiResponse<Void>>».
     */
    @ExceptionHandler({org.springframework.web.multipart.support.MissingServletRequestPartException.class,
            org.springframework.http.converter.HttpMessageNotReadableException.class})
    public ResponseEntity<ApiResponse<Void>> handleMalformedSubmission(Exception ex) {
        return ResponseEntity.badRequest().body(ApiResponse.error("Hồ sơ thiếu thông tin hoặc dữ liệu không hợp lệ."));
    }

    /*
     * Thao tác chính đi qua «ResponseEntity.status», «ex.getStatus», «ApiResponse.error», «ex.getMessage».
     * Đầu vào gồm «ex» (AppException).
     * Trả về «ResponseEntity<ApiResponse<Void>>».
     */
    @ExceptionHandler(AppException.class)
    public ResponseEntity<ApiResponse<Void>> handleAppException(AppException ex) {
        return ResponseEntity
                .status(ex.getStatus())
                .body(ApiResponse.error(ex.getMessage()));
    }

    /*
     * Thao tác chính đi qua «ResponseEntity.status», «ApiResponse.error».
     * Đầu vào gồm «ex» (BadCredentialsException).
     * Trả về «ResponseEntity<ApiResponse<Void>>».
     */
    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<ApiResponse<Void>> handleBadCredentialsException(BadCredentialsException ex) {
        return ResponseEntity
                .status(HttpStatus.UNAUTHORIZED)
                .body(ApiResponse.error("Email hoặc mật khẩu không chính xác"));
    }

    /*
     * Thao tác chính đi qua «ResponseEntity.status», «ApiResponse.error».
     * Trả về «ResponseEntity<ApiResponse<Void>>».
     */
    @ExceptionHandler({DisabledException.class, LockedException.class})
    public ResponseEntity<ApiResponse<Void>> handleInactiveAccount() {
        return ResponseEntity
                .status(HttpStatus.FORBIDDEN)
                .body(ApiResponse.error("Tài khoản của bạn đã bị khóa hoặc chưa kích hoạt"));
    }

    /*
     * Thao tác chính đi qua «ResponseEntity.status», «ApiResponse.error», «ex.getMessage».
     * Đầu vào gồm «ex» (UsernameNotFoundException).
     * Trả về «ResponseEntity<ApiResponse<Void>>».
     */
    @ExceptionHandler(UsernameNotFoundException.class)
    public ResponseEntity<ApiResponse<Void>> handleUsernameNotFoundException(UsernameNotFoundException ex) {
        return ResponseEntity
                .status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error(ex.getMessage()));
    }

    /*
     * Thao tác chính đi qua «ResponseEntity.status», «ApiResponse.error».
     * Đầu vào gồm «ex» (AccessDeniedException).
     * Trả về «ResponseEntity<ApiResponse<Void>>».
     */
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ApiResponse<Void>> handleAccessDeniedException(AccessDeniedException ex) {
        return ResponseEntity
                .status(HttpStatus.FORBIDDEN)
                .body(ApiResponse.error("Bạn không có quyền truy cập vào tài nguyên này"));
    }

    /*
     * Thao tác chính đi qua «ex.getBindingResult», «errors.put», «fieldError.getField», «fieldError.getDefaultMessage», «ApiResponse.builder».
     * Đầu vào gồm «ex» (MethodArgumentNotValidException).
     * Trả về «ResponseEntity<ApiResponse<Map<String, String>>>».
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Map<String, String>>> handleValidationException(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new HashMap<>();
        for (FieldError fieldError : ex.getBindingResult().getFieldErrors()) {
            errors.put(fieldError.getField(), fieldError.getDefaultMessage());
        }
        ApiResponse<Map<String, String>> response = ApiResponse.<Map<String, String>>builder()
                .success(false)
                .message("Dữ liệu gửi lên không hợp lệ")
                .data(errors)
                .build();
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

    /*
     * Thao tác chính đi qua «ResponseEntity.status», «ApiResponse.error», «ex.getMessage».
     * Đầu vào gồm «ex» (Exception).
     * Trả về «ResponseEntity<ApiResponse<Void>>».
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleGenericException(Exception ex) {
        log.error("Unhandled API exception", ex);
        return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiResponse.error("Lỗi hệ thống: " + ex.getMessage()));
    }
}
