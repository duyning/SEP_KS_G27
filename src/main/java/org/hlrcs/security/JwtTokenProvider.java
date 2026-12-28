/*
 * Module Tài khoản và phân quyền · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho token.
 * Phụ thuộc nội bộ gồm «User.java».
 * Được tham chiếu từ «JwtAuthenticationFilter.java», «CommunityRealtimeService.java», «AuthServiceImpl.java», «AccommodationTests.java», «AdminOverviewTests.java», «AvailabilityConfirmationTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «JwtTokenProvider», «getSigningKey», «generateToken», «generateTokenFromUser», «getUsernameFromJWT», «isCurrentSession», «readClaims».
 * JwtTokenProvider.java · F01719 · docs/modules/M06.md.
 */
package org.hlrcs.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.hlrcs.entity.User;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

/* Cung cấp «JwtTokenProvider» trong phạm vi token. */
@Component
public class JwtTokenProvider {

    @Value("${app.jwt.secret}")
    private String jwtSecret;

    @Value("${app.jwt.expiration-ms:86400000}")
    private long jwtExpirationInMs;

    /*
     * Thao tác chính đi qua «Keys.hmacShaKeyFor», «jwtSecret.getBytes».
     * Trả về «SecretKey».
     * Điểm gọi trong mã gồm «JwtTokenProvider.generateTokenFromUser», «JwtTokenProvider.readClaims».
     */
    private SecretKey getSigningKey() {
        return Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8));
    }

    /*
     * Thao tác chính đi qua «authentication.getPrincipal», «generateTokenFromUser», «userDetails.getUser».
     * Đầu vào gồm «authentication» (Authentication).
     * Trả về «String».
     * Điểm gọi trong mã gồm «AuthServiceImpl.login».
     */
    public String generateToken(Authentication authentication) {
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        return generateTokenFromUser(userDetails.getUser());
    }

    /*
     * Thao tác chính đi qua «now.getTime», «Jwts.builder», «user.getEmail», «user.getUserId», «user.getRole».
     * Đầu vào gồm «user» (User).
     * Trả về «String».
     * Điểm gọi trong mã gồm «JwtTokenProvider.generateToken», «AuthServiceImpl.register», «AuthServiceImpl.loginWithVerifiedGoogleUser».
     */
    public String generateTokenFromUser(User user) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + jwtExpirationInMs);

        return Jwts.builder()
                .subject(user.getEmail())
                .claim("userId", user.getUserId())
                .claim("role", user.getRole() != null ? user.getRole().name() : null)
                .claim("sessionVersion", user.getSessionVersion())
                .issuedAt(now)
                .expiration(expiryDate)
                .signWith(getSigningKey())
                .compact();
    }

    /*
     * Thao tác chính đi qua «readClaims».
     * Đầu vào gồm «token» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «HostDashboardTests.assignFixture», «HostDashboardTests.supplementEditingIsScopedOwnedAndReentersPendingWithDocumentHistory».
     */
    public String getUsernameFromJWT(String token) {
        return readClaims(token).getSubject();
    }

    /*
     * Thao tác chính đi qua «readClaims», «user.getEmail», «claims.getSubject», «isCurrentSession».
     * Đầu vào gồm «token» (String), «user» (User).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «JwtAuthenticationFilter.doFilterInternal», «JwtTokenProvider.isCurrentSession», «CommunityRealtimeService.valid».
     */
    public boolean isCurrentSession(String token, User user) {
        var claims = readClaims(token);
        return user.getEmail().equals(claims.getSubject()) && isCurrentSession(claims, user);
    }

    /*
     * Thao tác chính đi qua «claims.get», «user.getSessionVersion».
     * Đầu vào gồm «claims» (Claims), «user» (User).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «JwtAuthenticationFilter.doFilterInternal», «JwtTokenProvider.isCurrentSession», «CommunityRealtimeService.valid».
     */
    boolean isCurrentSession(Claims claims, User user) {
        Long sessionVersion = claims.get("sessionVersion", Long.class);
        return user.getSessionVersion() == (sessionVersion == null ? 0L : sessionVersion);
    }

    /*
     * Thao tác chính đi qua «Jwts.parser», «getSigningKey».
     * Đầu vào gồm «token» (String).
     * Trả về «Claims».
     * Điểm gọi trong mã gồm «JwtAuthenticationFilter.doFilterInternal», «JwtTokenProvider.getUsernameFromJWT», «JwtTokenProvider.isCurrentSession».
     */
    Claims readClaims(String token) {
        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
