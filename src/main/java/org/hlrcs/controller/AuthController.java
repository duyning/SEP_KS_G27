/*
 * Module Tài khoản và phân quyền · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho tài khoản và xác thực rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ChangePasswordRequest.java», «GoogleLoginRequest.java», «LoginRequest.java», «RegisterRequest.java», «RegistrationOtpRequest.java», «UpdateProfileRequest.java», «ApiResponse.java».
 * Điểm đọc đầu tiên gồm «AuthController», «sendRegistrationOtp», «verifyRegistrationOtp», «register», «login», «googleLogin», «logout».
 * AuthController.java · F01346 · docs/modules/M06.md. Tra chính sách và kiểu dữ liệu từ A00016 đến A00024 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.hlrcs.dto.request.ChangePasswordRequest;
import org.hlrcs.dto.request.GoogleLoginRequest;
import org.hlrcs.dto.request.LoginRequest;
import org.hlrcs.dto.request.RegisterRequest;
import org.hlrcs.dto.request.RegistrationOtpRequest;
import org.hlrcs.dto.request.UpdateProfileRequest;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.dto.response.AuthResponse;
import org.hlrcs.dto.response.UserProfileResponse;
import org.hlrcs.service.AuthService;
import org.hlrcs.service.RegistrationOtpService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/* Tiếp nhận HTTP cho tài khoản và xác thực và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final RegistrationOtpService registrationOtp;

    /*
     * Khởi tạo «AuthController» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «authService» (AuthService), «registrationOtp» (RegistrationOtpService).
     */
    public AuthController(AuthService authService, RegistrationOtpService registrationOtp) {
        this.authService = authService;
        this.registrationOtp = registrationOtp;
    }

    /*
     * Xử lý POST /api/auth/register/otp/send.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (RegistrationOtpRequest.Send @Valid @RequestBody).
     * Trả về «ApiResponse<RegistrationOtpService.Sent>».
     * Thao tác chính đi qua «ApiResponse.success», «registrationOtp.send», «request.identifier».
     * Lời gọi cùng phương thức và đường dẫn gồm «auth.js · sendRegistrationOtp», «auth.ts · sendRegistrationOtp».
     * H06092 · A00016.
     */
    @PostMapping("/register/otp/send")
    public ApiResponse<RegistrationOtpService.Sent> sendRegistrationOtp(@Valid @RequestBody RegistrationOtpRequest.Send request) {
        return ApiResponse.success(registrationOtp.send(request.identifier()));
    }

    /*
     * Xử lý POST /api/auth/register/otp/verify.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (RegistrationOtpRequest.Verify @Valid @RequestBody).
     * Trả về «ApiResponse<RegistrationOtpService.Verification>».
     * Thao tác chính đi qua «ApiResponse.success», «registrationOtp.verify», «request.identifier», «request.code».
     * Lời gọi cùng phương thức và đường dẫn gồm «auth.js · verifyRegistrationOtp», «auth.ts · verifyRegistrationOtp».
     * H06093 · A00017.
     */
    @PostMapping("/register/otp/verify")
    public ApiResponse<RegistrationOtpService.Verification> verifyRegistrationOtp(@Valid @RequestBody RegistrationOtpRequest.Verify request) {
        return ApiResponse.success(registrationOtp.verify(request.identifier(), request.code()));
    }

    /*
     * Xử lý POST /api/auth/register.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (RegisterRequest @Valid @RequestBody).
     * Trả về «ResponseEntity<ApiResponse<AuthResponse>>».
     * Thao tác chính đi qua «authService.register», «ResponseEntity.status», «ApiResponse.success».
     * Lời gọi cùng phương thức và đường dẫn gồm «auth.js · register», «auth.ts · register».
     * H06094 · A00018.
     */
    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(@Valid @RequestBody RegisterRequest request) {
        AuthResponse response = authService.register(request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Đăng ký tài khoản thành công", response));
    }

    /*
     * Xử lý POST /api/auth/login.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (LoginRequest @Valid @RequestBody).
     * Trả về «ResponseEntity<ApiResponse<AuthResponse>>».
     * Thao tác chính đi qua «authService.login», «ResponseEntity.ok», «ApiResponse.success».
     * Lời gọi cùng phương thức và đường dẫn gồm «auth.js · login», «auth.ts · login».
     * H06095 · A00019.
     */
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody LoginRequest request) {
        AuthResponse response = authService.login(request);
        return ResponseEntity.ok(ApiResponse.success("Đăng nhập thành công", response));
    }

    /*
     * Xử lý POST /api/auth/google.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (GoogleLoginRequest @Valid @RequestBody).
     * Trả về «ResponseEntity<ApiResponse<AuthResponse>>».
     * Thao tác chính đi qua «authService.loginWithGoogle», «ResponseEntity.ok», «ApiResponse.success».
     * Lời gọi cùng phương thức và đường dẫn gồm «auth.js · googleLogin», «auth.ts · googleLogin».
     * H06096 · A00020.
     */
    @PostMapping("/google")
    public ResponseEntity<ApiResponse<AuthResponse>> googleLogin(@Valid @RequestBody GoogleLoginRequest request) {
        AuthResponse response = authService.loginWithGoogle(request);
        return ResponseEntity.ok(ApiResponse.success("Đăng nhập bằng Google thành công", response));
    }

    /*
     * Xử lý POST /api/auth/logout.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (HttpServletRequest), «response» · phản hồi (HttpServletResponse).
     * Trả về «ResponseEntity<ApiResponse<Void>>».
     * Thao tác chính đi qua «authService.logout», «ResponseEntity.ok», «ApiResponse.success».
     * Lời gọi cùng phương thức và đường dẫn gồm «auth.js · logout», «auth.ts · logout».
     * H06097 · A00021.
     */
    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(HttpServletRequest request, HttpServletResponse response) {
        authService.logout(request, response);
        return ResponseEntity.ok(ApiResponse.success("Đăng xuất thành công", null));
    }

    /*
     * Xử lý GET /api/auth/me.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Trả về «ResponseEntity<ApiResponse<UserProfileResponse>>».
     * Thao tác chính đi qua «authService.getProfile», «ResponseEntity.ok», «ApiResponse.success».
     * Lời gọi cùng phương thức và đường dẫn gồm «check-browser.cjs · main», «check-global-loading.cjs · stubCommonApis», «check-onboarding-and-rebrand.cjs · stubCommonApis».
     * H06098 · A00022.
     */
    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserProfileResponse>> getCurrentUser() {
        UserProfileResponse response = authService.getProfile();
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    /*
     * Xử lý PUT /api/auth/profile.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (UpdateProfileRequest @Valid @RequestBody).
     * Trả về «ResponseEntity<ApiResponse<UserProfileResponse>>».
     * Thao tác chính đi qua «authService.updateProfile», «ResponseEntity.ok», «ApiResponse.success».
     * Lời gọi cùng phương thức và đường dẫn gồm «auth.js · updateProfile», «auth.ts · updateProfile».
     * H06099 · A00023.
     */
    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<UserProfileResponse>> updateProfile(@Valid @RequestBody UpdateProfileRequest request) {
        UserProfileResponse response = authService.updateProfile(request);
        return ResponseEntity.ok(ApiResponse.success("Cập nhật thông tin thành công", response));
    }

    /*
     * Xử lý PUT /api/auth/change-password.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (ChangePasswordRequest @Valid @RequestBody).
     * Trả về «ResponseEntity<ApiResponse<Void>>».
     * Thao tác chính đi qua «authService.changePassword», «ResponseEntity.ok», «ApiResponse.success».
     * Lời gọi cùng phương thức và đường dẫn gồm «auth.js · changePassword», «auth.ts · changePassword».
     * H06100 · A00024.
     */
    @PutMapping("/change-password")
    public ResponseEntity<ApiResponse<Void>> changePassword(@Valid @RequestBody ChangePasswordRequest request) {
        authService.changePassword(request);
        return ResponseEntity.ok(ApiResponse.success("Đổi mật khẩu thành công", null));
    }
}
