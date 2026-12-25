/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho Google.
 * Phụ thuộc nội bộ gồm «Service.java», «AppException.java», «GoogleTokenVerifier.java», «GoogleUserInfo.java».
 * Được tham chiếu từ «GoogleBrowserSignInController.java», «GoogleBrowserSignInTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «GoogleBrowserSignIn», «Attempt», «BrowserOptions», «Confirmation», «Pending», «begin», «options».
 * GoogleBrowserSignIn.java · F01772 · docs/modules/M04.md.
 */
package org.hlrcs.service;

import org.hlrcs.exception.AppException;
import org.hlrcs.security.GoogleTokenVerifier;
import org.hlrcs.security.GoogleUserInfo;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/* Cung cấp «GoogleBrowserSignIn» trong phạm vi Google. */
@Service
public class GoogleBrowserSignIn {
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Attempt». */
    public record Attempt(String id, String proof) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «BrowserOptions». */
    public record BrowserOptions(String clientId) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Confirmation». */
    public record Confirmation(String code) {}

    private static final Duration LIFETIME = Duration.ofMinutes(5);
    private static final int CAPACITY = 256;
    private static final int MAX_TRIES = 5;
    private final Map<String, Pending> attempts = new HashMap<>();
    private final SecureRandom random = new SecureRandom();
    private final GoogleTokenVerifier verifier;
    private final String origin;
    private final String clientId;

    /* Cung cấp «Pending» trong phạm vi «Pending». */
    private static final class Pending {
        final String proof;
        final Instant expiresAt = Instant.now().plus(LIFETIME);
        int checks;
        int codeChecks;
        String code;
        GoogleUserInfo user;

        /*
         * Khởi tạo «Pending» và nhận cấu hình hoặc phụ thuộc qua tham số.
         * Đầu vào gồm «proof» (String).
         */
        Pending(String proof) { this.proof = proof; }
    }

    /*
     * Khởi tạo «GoogleBrowserSignIn» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «verifier» (GoogleTokenVerifier), «origin» (String @Value(…)), «clientId» (String @Value(…)).
     * Thao tác chính đi qua «origin.trim», «clientId.trim».
     */
    public GoogleBrowserSignIn(GoogleTokenVerifier verifier,
                               @Value("${app.google.mobile-browser-origin:}") String origin,
                               @Value("${app.google.client-id:}") String clientId) {
        this.verifier = verifier;
        this.origin = origin.trim().replaceFirst("/$", "");
        this.clientId = clientId.trim();
    }

    /*
     * Thao tác chính đi qua «isHttpsOrigin», «clientId.isEmpty», «attempts.values», «attempt.expiresAt.isAfter», «Instant.now».
     * Trả về «Attempt».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(!isHttpsOrigin(origin) || clientId.isEmpty()) → dừng bằng ngoại lệ», «(attempts.size() >= CAPACITY) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «GoogleBrowserSignInController.begin», «GoogleBrowserSignInTests.verifiesGoogleNonceAndRequiresBothProofAndCodeToRedeemExactlyOnce», «GoogleBrowserSignInTests.rejectsUnregisteredOriginAndMissingHttpsBeforeTokenVerification».
     */
    public synchronized Attempt begin() {
        if (!isHttpsOrigin(origin) || clientId.isEmpty()) {
            throw new AppException("Chưa cấu hình địa chỉ HTTPS cho đăng nhập Google trên Expo Go.", HttpStatus.SERVICE_UNAVAILABLE);
        }
        attempts.values().removeIf(attempt -> !attempt.expiresAt.isAfter(Instant.now()));
        if (attempts.size() >= CAPACITY) {
            throw new AppException("Đăng nhập Google đang bận. Vui lòng thử lại sau.", HttpStatus.TOO_MANY_REQUESTS);
        }
        String id = randomToken();
        String proof = randomToken();
        attempts.put(id, new Pending(proof));
        return new Attempt(id, proof);
    }

    /*
     * Thao tác chính đi qua «requireBrowserOrigin», «active».
     * Đầu vào gồm «browserOrigin» (String), «id» · định danh (String).
     * Trả về «BrowserOptions».
     * Điểm gọi trong mã gồm «GoogleBrowserSignInController.options», «GoogleBrowserSignInTests.verifiesGoogleNonceAndRequiresBothProofAndCodeToRedeemExactlyOnce».
     */
    public synchronized BrowserOptions options(String browserOrigin, String id) {
        requireBrowserOrigin(browserOrigin);
        active(id);
        return new BrowserOptions(clientId);
    }

    /*
     * Thao tác chính đi qua «requireBrowserOrigin», «active», «expired», «verifier.verifyToken», «random.nextInt».
     * Đầu vào gồm «browserOrigin» (String), «id» · định danh (String), «token» (String).
     * Trả về «Confirmation».
     * Điểm dừng trong thân hàm gồm «(pending.user != null || pending.checks >= MAX_TRIES) → dừng bằng ngoại lệ», «(active(id) != pending || pending.user != null) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «GoogleBrowserSignInController.complete», «GoogleBrowserSignInTests.verifiesGoogleNonceAndRequiresBothProofAndCodeToRedeemExactlyOnce», «GoogleBrowserSignInTests.rejectsUnregisteredOriginAndMissingHttpsBeforeTokenVerification».
     */
    public Confirmation complete(String browserOrigin, String id, String token) {
        requireBrowserOrigin(browserOrigin);
        final Pending pending;
        synchronized (this) {
            pending = active(id);
            if (pending.user != null || pending.checks >= MAX_TRIES) throw expired();
            pending.checks++;
        }
        // Never hold the lock while the verifier fetches Google's public signing keys.
        GoogleUserInfo user = verifier.verifyToken(token, id);
        synchronized (this) {
            if (active(id) != pending || pending.user != null) throw expired();
            pending.user = user;
            pending.code = String.format(Locale.ROOT, "%08d", random.nextInt(100_000_000));
            return new Confirmation(pending.code);
        }
    }

    /*
     * Thao tác chính đi qua «active», «equal», «expired», «attempts.remove».
     * Đầu vào gồm «id» · định danh (String), «proof» (String), «code» · mã (String).
     * Trả về «GoogleUserInfo» với các giá trị trực tiếp như «pending.user».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(!equal(pending.proof, proof)) → dừng bằng ngoại lệ», «(pending.user == null) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «GoogleBrowserSignInController.redeem», «GoogleBrowserSignInTests.verifiesGoogleNonceAndRequiresBothProofAndCodeToRedeemExactlyOnce».
     */
    public synchronized GoogleUserInfo redeem(String id, String proof, String code) {
        Pending pending = active(id);
        if (!equal(pending.proof, proof)) throw expired();
        if (pending.user == null) {
            throw new AppException("Hãy lấy mã xác nhận trong trình duyệt trước.", HttpStatus.CONFLICT);
        }
        if (!equal(pending.code, code)) {
            if (++pending.codeChecks >= MAX_TRIES) {
                attempts.remove(id);
                throw expired();
            }
            throw new AppException("Mã xác nhận chưa đúng.", HttpStatus.BAD_REQUEST);
        }
        attempts.remove(id);
        return pending.user;
    }

    /*
     * Thao tác chính đi qua «isHttpsOrigin», «origin.equals».
     * Đầu vào gồm «browserOrigin» (String).
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(!isHttpsOrigin(origin) || !origin.equals(browserOrigin)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «GoogleBrowserSignIn.options», «GoogleBrowserSignIn.complete».
     */
    private void requireBrowserOrigin(String browserOrigin) {
        if (!isHttpsOrigin(origin) || !origin.equals(browserOrigin)) {
            throw new AppException("Địa chỉ đăng nhập chưa được cấu hình.", HttpStatus.FORBIDDEN);
        }
    }

    /*
     * Thao tác chính đi qua «attempts.get», «pending.expiresAt.isAfter», «Instant.now», «attempts.remove», «expired».
     * Đầu vào gồm «id» · định danh (String).
     * Trả về «Pending» với các giá trị trực tiếp như «pending».
     * Điểm dừng trong thân hàm gồm «(pending != null && pending.expiresAt.isAfter(Instant.now())) → trả về sớm».
     * Điểm gọi trong mã gồm «GoogleBrowserSignIn.options», «GoogleBrowserSignIn.complete», «GoogleBrowserSignIn.redeem».
     */
    private Pending active(String id) {
        Pending pending = attempts.get(id);
        if (pending != null && pending.expiresAt.isAfter(Instant.now())) return pending;
        attempts.remove(id);
        throw expired();
    }

    /*
     * Xử lý «expired» trong phạm vi Google.
     * Trả về «AppException».
     * Điểm gọi trong mã gồm «GoogleBrowserSignIn.complete», «GoogleBrowserSignIn.redeem», «GoogleBrowserSignIn.active».
     */
    private static AppException expired() {
        return new AppException("Phiên xác nhận Google đã hết hạn. Vui lòng bắt đầu lại.", HttpStatus.GONE);
    }

    /*
     * Thao tác chính đi qua «random.nextBytes», «Base64.getUrlEncoder».
     * Trả về «String».
     * Điểm gọi trong mã gồm «GoogleBrowserSignIn.begin».
     */
    private String randomToken() {
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    /*
     * Thao tác chính đi qua «MessageDigest.isEqual», «first.getBytes», «second.getBytes».
     * Đầu vào gồm «first» (String), «second» (String).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «GoogleBrowserSignIn.redeem».
     */
    private static boolean equal(String first, String second) {
        return MessageDigest.isEqual(first.getBytes(StandardCharsets.UTF_8), second.getBytes(StandardCharsets.UTF_8));
    }

    /*
     * Thao tác chính đi qua «URI.create», «uri.getScheme», «uri.getHost», «uri.getRawUserInfo», «uri.getRawQuery».
     * Đầu vào gồm «value» (String).
     * Trả về «boolean» với các giá trị trực tiếp như «false».
     * Điểm gọi trong mã gồm «GoogleBrowserSignIn.begin», «GoogleBrowserSignIn.requireBrowserOrigin».
     */
    private static boolean isHttpsOrigin(String value) {
        try {
            URI uri = URI.create(value);
            return "https".equals(uri.getScheme()) && uri.getHost() != null && uri.getRawUserInfo() == null &&
                    uri.getRawQuery() == null && uri.getRawFragment() == null && uri.getPath().isEmpty();
        } catch (IllegalArgumentException ex) {
            return false;
        }
    }
}
