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

@RestController
@RequestMapping("/api/notifications/push-tokens")
@PreAuthorize("isAuthenticated()")
@RequiredArgsConstructor
public class PushTokenController {
    private final AuthService auth;
    private final PushNotificationService pushService;

    public record RegisterRequest(
            @NotBlank @Size(max = 255) String token,
            @Size(max = 20) String platform,
            @Size(max = 120) String deviceName) {}

    public record UnregisterRequest(@NotBlank @Size(max = 255) String token) {}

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

    @DeleteMapping
    public ApiResponse<Void> unregister(@RequestParam(required = false) String token,
                                        @RequestBody(required = false) UnregisterRequest body) {
        var user = auth.getCurrentUser();
        String target = token != null && !token.isBlank() ? token : (body != null ? body.token() : null);
        pushService.deactivateToken(user.getUserId(), target);
        return ApiResponse.success(null);
    }
}
