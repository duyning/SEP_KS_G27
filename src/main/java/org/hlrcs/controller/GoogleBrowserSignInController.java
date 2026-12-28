/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho Google rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «AuthResponse.java», «MediaType.java», «AuthService.java», «GoogleBrowserSignIn.java».
 * Điểm đọc đầu tiên gồm «GoogleBrowserSignInController», «BrowserRequest», «Credential», «Code», «begin», «redeem», «browser».
 * GoogleBrowserSignInController.java · F01360 · docs/modules/M04.md. Tra chính sách và kiểu dữ liệu từ A00094 đến A00099 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.dto.response.AuthResponse;
import org.hlrcs.service.AuthService;
import org.hlrcs.service.GoogleBrowserSignIn;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/* Tiếp nhận HTTP cho Google và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/auth/google/mobile")
public class GoogleBrowserSignInController {
    private static final String TOKEN = "[A-Za-z0-9_-]{43}";
    private static final String CSP = "default-src 'none'; script-src 'self' https://accounts.google.com/gsi/client; "
            + "style-src 'unsafe-inline' https://accounts.google.com/gsi/style; "
            + "connect-src 'self' https://accounts.google.com; frame-src https://accounts.google.com; "
            + "base-uri 'none'; frame-ancestors 'none'; form-action 'none'";
    private final GoogleBrowserSignIn signIn;
    private final AuthService auth;

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «BrowserRequest». */
    public record BrowserRequest(@NotBlank @Pattern(regexp = TOKEN) String id) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Credential». */
    public record Credential(@NotBlank @Pattern(regexp = TOKEN) String id,
                             /* Trường «idToken» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
                             @NotBlank @Size(max = 8192) String idToken) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Code». */
    public record Code(@NotBlank @Pattern(regexp = TOKEN) String id,
                       /* Trường «proof» có ràng buộc «@NotBlank», «@Pattern» khi được kiểm tra bằng Bean Validation. */
                       @NotBlank @Pattern(regexp = TOKEN) String proof,
                       /* Trường «code» · mã có ràng buộc «@NotBlank», «@Pattern» khi được kiểm tra bằng Bean Validation. */
                       @NotBlank @Pattern(regexp = "[0-9]{8}") String code) {}

    /*
     * Xử lý POST /api/auth/google/mobile/start.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Trả về «ResponseEntity<ApiResponse<GoogleBrowserSignIn.Attempt>>».
     * Thao tác chính đi qua «uncached», «signIn.begin».
     * Lời gọi cùng phương thức và đường dẫn gồm «auth.ts · startGoogleBrowser».
     * H06175 · A00094.
     */
    @PostMapping("/start")
    public ResponseEntity<ApiResponse<GoogleBrowserSignIn.Attempt>> begin() {
        return uncached(signIn.begin());
    }

    /*
     * Xử lý POST /api/auth/google/mobile/redeem.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «input» (Code @Valid @RequestBody).
     * Trả về «ResponseEntity<ApiResponse<AuthResponse>>».
     * Thao tác chính đi qua «uncached», «auth.loginWithVerifiedGoogleUser», «signIn.redeem», «input.id», «input.proof».
     * Lời gọi cùng phương thức và đường dẫn gồm «auth.ts · redeemGoogleBrowser».
     * H06176 · A00095.
     */
    @PostMapping("/redeem")
    public ResponseEntity<ApiResponse<AuthResponse>> redeem(@Valid @RequestBody Code input) {
        return uncached(auth.loginWithVerifiedGoogleUser(signIn.redeem(input.id(), input.proof(), input.code())));
    }

    /*
     * Xử lý GET /api/auth/google/mobile/browser.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Trả về «ResponseEntity<Resource>».
     * Thao tác chính đi qua «ResponseEntity.ok», «CacheControl.noStore».
     * H06177 · A00096.
     */
    @GetMapping(value = "/browser", produces = MediaType.TEXT_HTML_VALUE)
    public ResponseEntity<Resource> browser() {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .header("Content-Security-Policy", CSP)
                .header("Cross-Origin-Opener-Policy", "same-origin-allow-popups")
                .header("Referrer-Policy", "strict-origin-when-cross-origin")
                .body(new ClassPathResource("google-mobile/sign-in.html"));
    }

    /*
     * Xử lý GET /api/auth/google/mobile/browser/script.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Trả về «ResponseEntity<Resource>».
     * Thao tác chính đi qua «ResponseEntity.ok», «CacheControl.noStore».
     * H06178 · A00097.
     */
    @GetMapping(value = "/browser/script", produces = "text/javascript")
    public ResponseEntity<Resource> script() {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(new ClassPathResource("google-mobile/sign-in.js"));
    }

    /*
     * Xử lý POST /api/auth/google/mobile/browser/options.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «origin» (String @RequestHeader(…)), «input» (BrowserRequest @Valid @RequestBody).
     * Trả về «ResponseEntity<ApiResponse<GoogleBrowserSignIn.BrowserOptions>>».
     * Thao tác chính đi qua «uncached», «signIn.options», «input.id».
     * H06179 · A00098.
     */
    @PostMapping("/browser/options")
    public ResponseEntity<ApiResponse<GoogleBrowserSignIn.BrowserOptions>> options(
            @RequestHeader("Origin") String origin, @Valid @RequestBody BrowserRequest input) {
        return uncached(signIn.options(origin, input.id()));
    }

    /*
     * Xử lý POST /api/auth/google/mobile/browser/complete.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «origin» (String @RequestHeader(…)), «input» (Credential @Valid @RequestBody).
     * Trả về «ResponseEntity<ApiResponse<GoogleBrowserSignIn.Confirmation>>».
     * Thao tác chính đi qua «uncached», «signIn.complete», «input.id», «input.idToken».
     * H06180 · A00099.
     */
    @PostMapping("/browser/complete")
    public ResponseEntity<ApiResponse<GoogleBrowserSignIn.Confirmation>> complete(
            @RequestHeader("Origin") String origin, @Valid @RequestBody Credential input) {
        return uncached(signIn.complete(origin, input.id(), input.idToken()));
    }

    /*
     * Thao tác chính đi qua «ResponseEntity.ok», «CacheControl.noStore», «ApiResponse.success».
     * Đầu vào gồm «data» (T).
     * Trả về «ResponseEntity<ApiResponse<T>>».
     * Điểm gọi trong mã gồm «GoogleBrowserSignInController.begin», «GoogleBrowserSignInController.redeem», «GoogleBrowserSignInController.options».
     */
    private static <T> ResponseEntity<ApiResponse<T>> uncached(T data) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(ApiResponse.success(data));
    }
}
