/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho điện thoại · xác minh rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «AuthService.java», «PhoneVerificationService.java».
 * Điểm đọc đầu tiên gồm «PhoneVerificationController», «SendRequest», «CheckRequest», «send», «verify», «confirm».
 * PhoneVerificationController.java · F01383 · docs/modules/M04.md. Tra chính sách và kiểu dữ liệu từ A00260 đến A00262 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.NotBlank;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/* Tiếp nhận HTTP cho điện thoại · xác minh và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequestMapping("/api/auth/profile/phone")
public class PhoneVerificationController {
    private final AuthService auth;
    private final PhoneVerificationService verification;
    /*
     * Khởi tạo «PhoneVerificationController» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «auth» (AuthService), «verification» (PhoneVerificationService).
     */
    public PhoneVerificationController(AuthService auth,PhoneVerificationService verification){this.auth=auth;this.verification=verification;}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «SendRequest». */
    public record SendRequest(@NotBlank @Pattern(regexp="^(0|\\+84)[35789][0-9]{8}$",message="Số điện thoại Việt Nam không hợp lệ.") String phoneNumber) { }
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «CheckRequest». */
    public record CheckRequest(@NotBlank @Pattern(regexp="^(0|\\+84)[35789][0-9]{8}$") String phoneNumber,
        /* Trường «code» · mã có ràng buộc «@NotBlank», «@Pattern» khi được kiểm tra bằng Bean Validation. */
        @NotBlank @Pattern(regexp="[0-9]{6}",message="Mã OTP gồm 6 chữ số.") String code) { }
    /*
     * Xử lý POST /api/auth/profile/phone/send-otp.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (SendRequest @Valid @RequestBody).
     * Trả về «ResponseEntity<?>».
     * Thao tác chính đi qua «ResponseEntity.ok», «ApiResponse.success», «verification.send», «auth.getProfile», «request.phoneNumber».
     * Lời gọi cùng phương thức và đường dẫn gồm «auth.js · sendPhoneOtp», «auth.ts · sendPhoneOtp».
     * H06335 · A00260.
     */
    @PostMapping("/send-otp")
    public ResponseEntity<?> send(@Valid @RequestBody SendRequest request){return ResponseEntity.ok(ApiResponse.success(verification.send(auth.getProfile().getUserId(),request.phoneNumber())));}
    /*
     * Xử lý POST /api/auth/profile/phone/verify-otp.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (CheckRequest @Valid @RequestBody).
     * Trả về «ResponseEntity<?>».
     * Thao tác chính đi qua «verification.verify», «auth.getProfile», «request.phoneNumber», «request.code», «Boolean.TRUE.equals».
     * Điểm dừng trong thân hàm gồm «(!Boolean.TRUE.equals(result.get(…))) → trả về sớm».
     * Lời gọi cùng phương thức và đường dẫn gồm «auth.js · verifyPhoneOtp», «auth.ts · verifyPhoneOtp».
     * H06336 · A00261.
     */
    @PostMapping("/verify-otp")
    public ResponseEntity<?> verify(@Valid @RequestBody CheckRequest request){
        var result=verification.verify(auth.getProfile().getUserId(),request.phoneNumber(),request.code());
        if(!Boolean.TRUE.equals(result.get("verified")))return ResponseEntity.badRequest().body(ApiResponse.error((String)result.get("message")));
        return ResponseEntity.ok(ApiResponse.success(result));
    }
    /*
     * Xử lý POST /api/auth/profile/phone/confirm.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (SendRequest @Valid @RequestBody).
     * Trả về «ResponseEntity<?>».
     * Thao tác chính đi qua «verification.saveVerifiedPhone», «auth.getProfile», «request.phoneNumber», «ResponseEntity.ok», «ApiResponse.success».
     * Lời gọi cùng phương thức và đường dẫn gồm «auth.js · confirmPhone».
     * H06337 · A00262.
     */
    @PostMapping("/confirm")
    public ResponseEntity<?> confirm(@Valid @RequestBody SendRequest request){
        verification.saveVerifiedPhone(auth.getProfile().getUserId(),request.phoneNumber());
        return ResponseEntity.ok(ApiResponse.success(auth.getProfile()));
    }
}
