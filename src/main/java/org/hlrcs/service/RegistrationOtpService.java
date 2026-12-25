/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho đăng ký · OTP · dịch vụ.
 * Phụ thuộc nội bộ gồm «RegistrationOtp.java», «Service.java», «AppException.java», «FieldValidationException.java», «RegistrationOtpRepository.java», «UserRepository.java», «PhoneOtpProvider.java».
 * Được tham chiếu từ «AuthController.java», «StaffAccountService.java», «AuthServiceImpl.java», «RegistrationOtpTestSupport.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RegistrationOtpService», «Sent», «Verification», «send», «verify», «consume», «requireAvailable».
 * RegistrationOtpService.java · F01832 · docs/modules/M04.md. Bảng liên quan gồm registration_otps, users. Điểm kích hoạt ngoài HTTP gồm RegistrationOtpService.deleteExpired.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.RegistrationOtp;
import org.hlrcs.exception.AppException;
import org.hlrcs.exception.FieldValidationException;
import org.hlrcs.repository.RegistrationOtpRepository;
import org.hlrcs.repository.UserRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.HexFormat;
import java.util.Locale;
import java.util.UUID;

/* Cung cấp «RegistrationOtpService» trong phạm vi đăng ký · OTP · dịch vụ. */
@Service
@RequiredArgsConstructor
public class RegistrationOtpService {
    private static final Duration RESEND_DELAY = Duration.ofMinutes(1);
    private static final Duration CODE_LIFETIME = Duration.ofMinutes(5);
    private static final Duration VERIFICATION_LIFETIME = Duration.ofMinutes(10);
    private static final int MAX_ATTEMPTS = 5;
    private static final SecureRandom RANDOM = new SecureRandom();

    private final RegistrationOtpRepository repository;
    private final UserRepository users;
    private final RegistrationOtpSender sender;
    private final PhoneOtpProvider phoneSender;
    private final PasswordEncoder encoder;

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Sent». */
    public record Sent(int resendAfterSeconds, int expiresInSeconds) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý xác minh. */
    public record Verification(String verificationToken, int expiresInSeconds) {}

    /*
     * Thao tác chính đi qua «RegistrationContact.parse», «requireAvailable», «key», «repository.findLocked», «Instant.now».
     * Đầu vào gồm «identifier» (String).
     * Trả về «Sent».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm dừng trong thân hàm gồm «(challenge.getSentAt() != null && now.isBefore(challenge.getSentAt().plus(RESEND_DELAY))) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «AuthController.sendRegistrationOtp», «RegistrationOtpTestSupport.verifyContact».
     * H08560 · registration_otps.
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Sent send(String identifier) {
        RegistrationContact contact = RegistrationContact.parse(identifier);
        requireAvailable(contact);
        String key = key(contact);
        RegistrationOtp challenge = repository.findLocked(key).orElseGet(() -> new RegistrationOtp(key));
        Instant now = Instant.now();
        if (challenge.getSentAt() != null && now.isBefore(challenge.getSentAt().plus(RESEND_DELAY))) {
            throw resendTooSoon();
        }

        String previousReference = challenge.isVerified() ? null : challenge.getProviderReference();
        int previousAttempts = challenge.getFailedAttempts();
        challenge.setSecretHash(null);
        challenge.setProviderReference(null);
        challenge.setSentAt(now);
        challenge.setExpiresAt(now.plus(CODE_LIFETIME));
        challenge.setFailedAttempts(0);
        challenge.setVerified(false);
        try {
            // Claim the destination in the database before sending to the provider.
            repository.saveAndFlush(challenge);
        } catch (DataIntegrityViolationException ex) {
            throw resendTooSoon();
        }
        if (contact.phone()) {
            var sent = phoneSender.send("+" + contact.internationalPhone());
            challenge.setSecretHash(sent.codeHash());
            challenge.setProviderReference(sent.reference());
            // Remote providers can reuse a code/reference; resending must not reset its attempt budget.
            if (sent.reference() != null && sent.reference().equals(previousReference) && sent.codeHash() == null)
                challenge.setFailedAttempts(previousAttempts);
        } else {
            String code = String.format(Locale.ROOT, "%06d", RANDOM.nextInt(1_000_000));
            challenge.setSecretHash(encoder.encode(code));
            sender.sendEmail(contact.identifier(), code);
        }
        return new Sent((int) RESEND_DELAY.toSeconds(), (int) CODE_LIFETIME.toSeconds());
    }

    /*
     * Thao tác chính đi qua «RegistrationContact.parse», «repository.findLocked», «key», «hasLiveSecret», «challenge.isVerified».
     * Đầu vào gồm «identifier» (String), «code» · mã (String).
     * Trả về «Verification».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «FieldValidationException».
     * Điểm dừng trong thân hàm gồm «(!hasLiveSecret(challenge) || challenge.isVerified() || challenge.getFailedAttempts() >= MAX_ATTEMPTS) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «AuthController.verifyRegistrationOtp», «RegistrationOtpTestSupport.verifyContact».
     * H08561 · registration_otps.
     */
    @Transactional(noRollbackFor = FieldValidationException.class)
    public Verification verify(String identifier, String code) {
        RegistrationContact contact = RegistrationContact.parse(identifier);
        RegistrationOtp challenge = repository.findLocked(key(contact)).orElse(null);
        if (!hasLiveSecret(challenge) || challenge.isVerified() || challenge.getFailedAttempts() >= MAX_ATTEMPTS) {
            throw new FieldValidationException("code", "Mã OTP đã hết hạn hoặc đã dùng. Vui lòng gửi mã mới.");
        }
        boolean valid = challenge.getSecretHash() != null ? encoder.matches(code, challenge.getSecretHash())
                : phoneSender.check(challenge.getProviderReference(), code);
        if (!valid) {
            challenge.setFailedAttempts(challenge.getFailedAttempts() + 1);
            if (challenge.getFailedAttempts() >= MAX_ATTEMPTS) {
                challenge.setSecretHash(null);
                throw new FieldValidationException("code", "Bạn đã nhập sai quá nhiều lần. Vui lòng gửi mã mới.");
            }
            throw new FieldValidationException("code", "Mã OTP không đúng.");
        }

        String token = UUID.randomUUID().toString();
        challenge.setSecretHash(encoder.encode(token));
        challenge.setExpiresAt(Instant.now().plus(VERIFICATION_LIFETIME));
        challenge.setVerified(true);
        return new Verification(token, (int) VERIFICATION_LIFETIME.toSeconds());
    }

    /*
     * Thao tác chính đi qua «repository.findLocked», «key», «hasLiveSecret», «challenge.isVerified», «encoder.matches».
     * Đầu vào gồm «contact» (RegistrationContact), «token» (String).
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «FieldValidationException».
     * Điểm dừng trong thân hàm gồm «(!hasLiveSecret(challenge) || !challenge.isVerified() || !encoder.matches(token, challenge.getSecretHash())) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «AuthServiceImpl.register».
     * H08562 · registration_otps.
     */
    @Transactional(propagation = Propagation.MANDATORY)
    public void consume(RegistrationContact contact, String token) {
        RegistrationOtp challenge = repository.findLocked(key(contact)).orElse(null);
        if (!hasLiveSecret(challenge) || !challenge.isVerified() || !encoder.matches(token, challenge.getSecretHash())) {
            throw new FieldValidationException("verificationToken",
                    "Phiên xác minh không hợp lệ hoặc đã hết hạn. Vui lòng xác minh lại.");
        }
        requireAvailable(contact);
        challenge.setSecretHash(null);
        challenge.setProviderReference(null);
    }

    /*
     * Thao tác chính đi qua «users.existsByEmailIgnoreCase», «contact.accountEmail», «contact.phone», «contact.internationalPhone», «users.existsByPhoneNumberIn».
     * Đầu vào gồm «contact» (RegistrationContact).
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(taken) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RegistrationOtpService.send», «RegistrationOtpService.consume», «StaffAccountService.create».
     * H08563 · users.
     */
    void requireAvailable(RegistrationContact contact) {
        boolean taken = users.existsByEmailIgnoreCase(contact.accountEmail());
        if (contact.phone()) {
            String international = contact.internationalPhone();
            taken = taken || users.existsByPhoneNumberIn(contact.phoneVariants())
                    || users.existsByEmailIgnoreCase(international + "@hlrcs.user")
                    || users.existsByEmailIgnoreCase("+" + international + "@hlrcs.user");
        }
        if (taken) {
            throw new AppException(contact.phone() ? "Số điện thoại đã được sử dụng." : "Email đã được sử dụng.",
                    HttpStatus.CONFLICT);
        }
    }

    /*
     * Thao tác chính đi qua «repository.deleteExpiredBefore», «Instant.now», «Duration.ofDays».
     * Thực thi trong transaction do Spring quản lý.
     * Spring gọi định kỳ theo cấu hình trong @Scheduled.
     * H08564 · registration_otps.
     */
    @Scheduled(fixedDelayString = "PT1H", initialDelayString = "PT1H")
    @Transactional
    public void deleteExpired() {
        repository.deleteExpiredBefore(Instant.now().minus(Duration.ofDays(1)));
    }

    /*
     * Thao tác chính đi qua «MessageDigest.getInstance», «contact.identifier», «HexFormat.of».
     * Đầu vào gồm «contact» (RegistrationContact).
     * Trả về «String».
     * Có nhánh phát sinh «IllegalStateException».
     * Điểm gọi trong mã gồm «RegistrationOtpService.send», «RegistrationOtpService.verify», «RegistrationOtpService.consume».
     */
    private static String key(RegistrationContact contact) {
        try {
            byte[] hash = MessageDigest.getInstance("SHA-256")
                    .digest(contact.identifier().getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 unavailable", ex);
        }
    }

    /*
     * Thao tác chính đi qua «challenge.getSecretHash», «challenge.getProviderReference», «challenge.getExpiresAt», «Instant.now».
     * Đầu vào gồm «challenge» (RegistrationOtp).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «RegistrationOtpService.verify», «RegistrationOtpService.consume».
     */
    private static boolean hasLiveSecret(RegistrationOtp challenge) {
        return challenge != null && (challenge.getSecretHash() != null || challenge.getProviderReference() != null)
                && challenge.getExpiresAt().isAfter(Instant.now());
    }

    /*
     * Xử lý «resendTooSoon» trong phạm vi đăng ký · OTP · dịch vụ.
     * Trả về «AppException».
     * Điểm gọi trong mã gồm «RegistrationOtpService.send».
     */
    private static AppException resendTooSoon() {
        return new AppException("Vui lòng chờ 60 giây giữa hai lần gửi mã.", HttpStatus.TOO_MANY_REQUESTS);
    }
}
