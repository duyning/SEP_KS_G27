/*
 * Module Thông báo và realtime · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho thông báo đẩy · token rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «AuthService.java», «PushNotificationService.java».
 * Điểm đọc đầu tiên gồm «PushTokenController», «RegisterRequest», «UnregisterRequest», «register», «unregister».
 * PushTokenController.java · F01389 · docs/modules/M10.md. Tra chính sách và kiểu dữ liệu từ A00283 đến A00284 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.AuthService;
import org.hlrcs.service.PushNotificationService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/* Tiếp nhận HTTP cho thông báo đẩy · token và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequestMapping("/api/notifications/push-tokens")
@PreAuthorize("isAuthenticated()")
@RequiredArgsConstructor
public class PushTokenController {
    private final AuthService auth;
    private final PushNotificationService pushService;

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «RegisterRequest». */
    public record RegisterRequest(
            /* Trường «token» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
            @NotBlank @Size(max = 255) String token,
            /* Trường «platform» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
            @Size(max = 20) String platform,
            /* Trường «deviceName» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
            @Size(max = 120) String deviceName) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «UnregisterRequest». */
    public record UnregisterRequest(@NotBlank @Size(max = 255) String token) {}

    /*
     * Xử lý POST /api/notifications/push-tokens.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (RegisterRequest @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ApiResponse<Map<String, Object>>».
     * Thao tác chính đi qua «auth.getCurrentUser», «pushService.registerToken», «user.getUserId», «request.token», «request.platform».
     * H06362 · A00283.
     */
    @PostMapping
    public ApiResponse<Map<String, Object>> register(@Valid @RequestBody RegisterRequest request) {
        var user = auth.getCurrentUser();
        var saved = pushService.registerToken(user.getUserId(), request.token(), request.platform(), request.deviceName());
        return ApiResponse.success(Map.of(
                "id", saved.getId(),
                "platform", saved.getPlatform(),
                "active", saved.isActive()
        ));
    }

    /*
     * Xử lý DELETE /api/notifications/push-tokens.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «token» (String @RequestParam(required = false)), «body» · nội dung gửi (UnregisterRequest @RequestBody(required = false)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ApiResponse<Void>».
     * Thao tác chính đi qua «auth.getCurrentUser», «token.isBlank», «body.token», «pushService.deactivateToken», «user.getUserId».
     * H06363 · A00284.
     */
    @DeleteMapping
    public ApiResponse<Void> unregister(@RequestParam(required = false) String token,
                                        @RequestBody(required = false) UnregisterRequest body) {
        var user = auth.getCurrentUser();
        String target = token != null && !token.isBlank() ? token : (body != null ? body.token() : null);
        pushService.deactivateToken(user.getUserId(), target);
        return ApiResponse.success(null);
    }
}
