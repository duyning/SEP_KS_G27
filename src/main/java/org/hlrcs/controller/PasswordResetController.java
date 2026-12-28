/*
 * Module Tài khoản và phân quyền · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho mật khẩu rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «AuthService.java», «PasswordResetService.java».
 * Điểm đọc đầu tiên gồm «PasswordResetController», «send», «verify», «confirm», «sendMine», «verifyMine», «confirmMine».
 * PasswordResetController.java · F01381 · docs/modules/M06.md. Tra chính sách và kiểu dữ liệu từ A00253 đến A00258 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.PasswordResetRequests.*;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.AuthService;
import org.hlrcs.service.PasswordResetService;
import org.springframework.web.bind.annotation.*;

/* Tiếp nhận HTTP cho mật khẩu và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController @RequestMapping("/api/auth") @RequiredArgsConstructor
public class PasswordResetController {
    private final PasswordResetService service;
    private final AuthService auth;
    /*
     * Xử lý POST /api/auth/password-reset/send-otp.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «body» · nội dung gửi (Send @Valid @RequestBody).
     * Trả về «ApiResponse<PasswordResetService.Sent>».
     * Thao tác chính đi qua «ApiResponse.success», «service.send», «body.identifier».
     * H06327 · A00253.
     */
    @PostMapping("/password-reset/send-otp")
    public ApiResponse<PasswordResetService.Sent> send(@Valid @RequestBody Send body) {
        return ApiResponse.success(service.send(body.identifier(), null));
    }
    /*
     * Xử lý POST /api/auth/password-reset/verify-otp.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «body» · nội dung gửi (Verify @Valid @RequestBody).
     * Trả về «ApiResponse<PasswordResetService.Verified>».
     * Thao tác chính đi qua «ApiResponse.success», «service.verify», «body.identifier», «body.code».
     * H06328 · A00254.
     */
    @PostMapping("/password-reset/verify-otp")
    public ApiResponse<PasswordResetService.Verified> verify(@Valid @RequestBody Verify body) {
        return ApiResponse.success(service.verify(body.identifier(), body.code(), null));
    }
    /*
     * Xử lý POST /api/auth/password-reset/confirm.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «body» · nội dung gửi (Confirm @Valid @RequestBody).
     * Trả về «ApiResponse<Void>».
     * Thao tác chính đi qua «service.confirm», «body.identifier», «body.verificationToken», «body.newPassword», «ApiResponse.success».
     * H06329 · A00255.
     */
    @PostMapping("/password-reset/confirm")
    public ApiResponse<Void> confirm(@Valid @RequestBody Confirm body) {
        service.confirm(body.identifier(), body.verificationToken(), body.newPassword(), null);
        return ApiResponse.success("Đã đặt lại mật khẩu. Vui lòng đăng nhập lại.", null);
    }
    /*
     * Xử lý POST /api/auth/profile/password-reset/send-otp.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «body» · nội dung gửi (Send @Valid @RequestBody).
     * Trả về «ApiResponse<PasswordResetService.Sent>».
     * Thao tác chính đi qua «ApiResponse.success», «service.send», «body.identifier», «auth.getCurrentUser».
     * H06330 · A00256.
     */
    @PostMapping("/profile/password-reset/send-otp")
    public ApiResponse<PasswordResetService.Sent> sendMine(@Valid @RequestBody Send body) {
        return ApiResponse.success(service.send(body.identifier(), auth.getCurrentUser().getUserId()));
    }
    /*
     * Xử lý POST /api/auth/profile/password-reset/verify-otp.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «body» · nội dung gửi (Verify @Valid @RequestBody).
     * Trả về «ApiResponse<PasswordResetService.Verified>».
     * Thao tác chính đi qua «ApiResponse.success», «service.verify», «body.identifier», «body.code», «auth.getCurrentUser».
     * H06331 · A00257.
     */
    @PostMapping("/profile/password-reset/verify-otp")
    public ApiResponse<PasswordResetService.Verified> verifyMine(@Valid @RequestBody Verify body) {
        return ApiResponse.success(service.verify(body.identifier(), body.code(), auth.getCurrentUser().getUserId()));
    }
    /*
     * Xử lý POST /api/auth/profile/password-reset/confirm.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «body» · nội dung gửi (Confirm @Valid @RequestBody).
     * Trả về «ApiResponse<Void>».
     * Thao tác chính đi qua «service.confirm», «body.identifier», «body.verificationToken», «body.newPassword», «auth.getCurrentUser».
     * H06332 · A00258.
     */
    @PostMapping("/profile/password-reset/confirm")
    public ApiResponse<Void> confirmMine(@Valid @RequestBody Confirm body) {
        service.confirm(body.identifier(), body.verificationToken(), body.newPassword(), auth.getCurrentUser().getUserId());
        return ApiResponse.success("Đã đổi mật khẩu. Vui lòng đăng nhập lại.", null);
    }
}
