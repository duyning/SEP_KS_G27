/*
 * Module Tài khoản và phân quyền · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho Google · token.
 * Phụ thuộc nội bộ gồm «AppException.java».
 * Được tham chiếu từ «GoogleBrowserSignIn.java», «AuthServiceImpl.java», «GoogleAuthTests.java», «GoogleBrowserSignInTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «GoogleTokenVerifier», «verifyToken».
 * GoogleTokenVerifier.java · F01715 · docs/modules/M06.md.
 */
package org.hlrcs.security;

import org.hlrcs.exception.AppException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.time.Duration;
import java.time.Instant;

/* Cung cấp «GoogleTokenVerifier» trong phạm vi Google · token. */
@Component
public class GoogleTokenVerifier {

    private final String clientId;
    private final JwtDecoder decoder;

    /*
     * Khởi tạo «GoogleTokenVerifier» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «clientId» (String @Value(…)).
     * Thao tác chính đi qua «clientId.trim», «requestFactory.setConnectTimeout», «Duration.ofSeconds», «requestFactory.setReadTimeout», «NimbusJwtDecoder.withJwkSetUri».
     */
    public GoogleTokenVerifier(@Value("${app.google.client-id:}") String clientId) {
        this.clientId = clientId.trim();
        var requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(Duration.ofSeconds(5));
        requestFactory.setReadTimeout(Duration.ofSeconds(5));
        this.decoder = NimbusJwtDecoder.withJwkSetUri("https://www.googleapis.com/oauth2/v3/certs")
                .restOperations(new RestTemplate(requestFactory))
                .build();
    }

    /*
     * Thao tác chính đi qua «verifyToken».
     * Đầu vào gồm «idToken» (String).
     * Trả về «GoogleUserInfo».
     * Điểm gọi trong mã gồm «GoogleTokenVerifier.verifyToken», «GoogleBrowserSignIn.complete», «AuthServiceImpl.loginWithGoogle».
     */
    public GoogleUserInfo verifyToken(String idToken) {
        return verifyToken(idToken, null);
    }

    /*
     * Thao tác chính đi qua «clientId.isEmpty», «decoder.decode», «jwt.getClaimAsString», «jwt.getSubject», «jwt.getAudience».
     * Đầu vào gồm «idToken» (String), «expectedNonce» (String).
     * Trả về «GoogleUserInfo».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(clientId.isEmpty()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «GoogleTokenVerifier.verifyToken», «GoogleBrowserSignIn.complete», «AuthServiceImpl.loginWithGoogle».
     */
    public GoogleUserInfo verifyToken(String idToken, String expectedNonce) {
        if (clientId.isEmpty()) {
            throw new AppException("Đăng nhập Google chưa được cấu hình.", HttpStatus.SERVICE_UNAVAILABLE);
        }

        try {
            Jwt jwt = decoder.decode(idToken);
            String issuer = jwt.getClaimAsString("iss");
            String email = jwt.getClaimAsString("email");
            String subject = jwt.getSubject();

            if (("https://accounts.google.com".equals(issuer) || "accounts.google.com".equals(issuer))
                    && jwt.getAudience() != null && jwt.getAudience().contains(clientId)
                    && (jwt.getAudience().size() == 1 || clientId.equals(jwt.getClaimAsString("azp")))
                    && jwt.getExpiresAt() != null && jwt.getExpiresAt().isAfter(Instant.now())
                    && (expectedNonce == null || expectedNonce.equals(jwt.getClaimAsString("nonce")))
                    && Boolean.TRUE.equals(jwt.getClaimAsBoolean("email_verified"))
                    && email != null && email.contains("@") && email.length() <= 255
                    && subject != null && !subject.isBlank() && subject.length() <= 255) {
                return new GoogleUserInfo(subject, email, jwt.getClaimAsString("name"), jwt.getClaimAsString("picture"));
            }
        } catch (JwtException | IllegalArgumentException ex) {
            // Reject invalid credentials without logging token contents.
        }
        throw new AppException("Thông tin xác thực Google không hợp lệ hoặc đã hết hạn.", HttpStatus.UNAUTHORIZED);
    }
}
