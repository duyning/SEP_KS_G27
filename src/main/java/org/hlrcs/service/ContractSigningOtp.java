package org.hlrcs.service;

import org.hlrcs.entity.RentalContract;
import org.hlrcs.exception.AppException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

import java.net.URI;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import java.util.Objects;

@Component
public class ContractSigningOtp {
    private static final Duration OTP_TTL = Duration.ofMinutes(5);
    private static final Duration RESEND_DELAY = Duration.ofMinutes(1);
    private static final Duration SEND_WINDOW = Duration.ofDays(1);
    private static final Duration ATTEMPT_WINDOW = Duration.ofMinutes(15);
    private static final int MAX_SENDS = 10;
    private static final int MAX_ATTEMPTS = 5;
    private final SecureRandom random = new SecureRandom();
    private final PhoneOtpProvider sms;
    private final PasswordEncoder encoder;
    private final ObjectMapper json;
    private final URI configuredUrl;
    private final String otpTemplate;
    private final String inviteTemplate;

    public ContractSigningOtp(PhoneOtpProvider sms, PasswordEncoder encoder, ObjectMapper json,
                              @Value("${app.contract-signing.public-url}") String publicUrl,
                              @Value("${app.contract-signing.otp-template}") String otpTemplate,
                              @Value("${app.contract-signing.invite-template:}") String inviteTemplate) {
        this.sms = sms;
        this.encoder = encoder;
        this.json = json;
        this.configuredUrl = parseUrl(publicUrl);
        this.otpTemplate = otpTemplate;
        this.inviteTemplate = inviteTemplate.isBlank()
                ? "NestHub moi ban xem va ky hop dong thue phong: {link}" : inviteTemplate;
    }

    public enum Party { OWNER, TENANT }

    public enum LinkMode { SMS, LOCAL, UNAVAILABLE }

    public record Receipt(String maskedPhone, Instant expiresAt, Instant resendAt) {}

    record Verification(String phone, String reference) {}

    private record Challenge(String phone, String documentHash, String linkHash, String codeHash, String smsReference,
                             Instant sentAt, Instant expiresAt, Instant sendWindow, int sends,
                             Instant attemptWindow, int attempts) {}

    static class RejectedCode extends AppException {
        RejectedCode(String message, HttpStatus status) { super(message, status); }
    }

    // The caller holds the contract row lock throughout the request and the SMS submission.
    Receipt send(RentalContract contract, Party party, String phone, String hash) {
        Instant now = Instant.now();
        Challenge previous = get(contract, party);
        if (previous != null && now.isBefore(previous.sentAt().plus(RESEND_DELAY))) {
            throw new AppException("Vui lòng chờ 60 giây giữa hai lần gửi mã OTP.", HttpStatus.TOO_MANY_REQUESTS);
        }
        boolean sameSendWindow = previous != null && now.isBefore(previous.sendWindow().plus(SEND_WINDOW));
        int sends = sameSendWindow ? previous.sends() : 0;
        if (sends >= MAX_SENDS) throw new AppException("Đã đạt giới hạn gửi mã OTP trong ngày.", HttpStatus.TOO_MANY_REQUESTS);
        boolean sameAttemptWindow = previous != null && previous.attemptWindow() != null
                && now.isBefore(previous.attemptWindow().plus(ATTEMPT_WINDOW));
        int attempts = sameAttemptWindow ? previous.attempts() : 0;
        if (attempts >= MAX_ATTEMPTS) throw locked();

        String code = String.format(Locale.ROOT, "%06d", random.nextInt(1_000_000));
        String codeHash = encoder.encode(code);
        String reference = sms.sendMessage(international(phone), fill(otpTemplate, "{code}", code));
        Instant sentAt = Instant.now();
        Instant expiresAt = sentAt.plus(OTP_TTL);
        set(contract, party, new Challenge(phone, hash, linkHash(contract, party), codeHash, reference, sentAt, expiresAt,
                sameSendWindow ? previous.sendWindow() : sentAt, sends + 1,
                sameAttemptWindow ? previous.attemptWindow() : null, attempts));
        return new Receipt(mask(phone), expiresAt, sentAt.plus(RESEND_DELAY));
    }

    Verification verify(RentalContract contract, Party party, String phone, String hash, String code) {
        Instant now = Instant.now();
        Challenge challenge = get(contract, party);
        if (challenge == null || !now.isBefore(challenge.expiresAt()) || !phone.equals(challenge.phone())
                || !hash.equals(challenge.documentHash()) || !Objects.equals(linkHash(contract, party), challenge.linkHash())) {
            throw new RejectedCode("Mã OTP đã hết hạn hoặc không còn hợp lệ. Hãy gửi lại mã.", HttpStatus.BAD_REQUEST);
        }
        boolean sameWindow = challenge.attemptWindow() != null && now.isBefore(challenge.attemptWindow().plus(ATTEMPT_WINDOW));
        int attempts = sameWindow ? challenge.attempts() : 0;
        if (attempts >= MAX_ATTEMPTS) throw locked();
        if (!encoder.matches(code, challenge.codeHash())) {
            set(contract, party, new Challenge(challenge.phone(), challenge.documentHash(), challenge.linkHash(),
                    challenge.codeHash(), challenge.smsReference(), challenge.sentAt(), challenge.expiresAt(),
                    challenge.sendWindow(), challenge.sends(), sameWindow ? challenge.attemptWindow() : now, attempts + 1));
            if (attempts + 1 >= MAX_ATTEMPTS) throw locked();
            throw new RejectedCode("Mã OTP chưa đúng. Vui lòng kiểm tra lại tin nhắn.", HttpStatus.BAD_REQUEST);
        }
        set(contract, party, null);
        return new Verification(phone, challenge.smsReference());
    }

    String invitationUrl(String token) {
        if (linkMode() != LinkMode.SMS) {
            throw new AppException("Máy chủ cần địa chỉ HTTPS của NestHub để gửi link hợp đồng qua SMS.",
                    HttpStatus.SERVICE_UNAVAILABLE);
        }
        String origin = configuredUrl.toString().replaceFirst("/+$", "");
        return origin + "/contracts/sign#" + token;
    }

    void sendInvitation(String phone, String url) {
        sms.sendInvitation(international(phone), fill(inviteTemplate, "{link}", url));
    }

    LinkMode linkMode() {
        if (configuredUrl == null) return LinkMode.UNAVAILABLE;
        String host = configuredUrl.getHost().toLowerCase(Locale.ROOT);
        if (localOrigin(configuredUrl)) return LinkMode.LOCAL;
        if ("https".equalsIgnoreCase(configuredUrl.getScheme()) && host.contains(".")
                && !host.startsWith("127.") && !host.endsWith(".localhost")) return LinkMode.SMS;
        return LinkMode.UNAVAILABLE;
    }

    boolean allowLocalLink(String origin, String remoteAddress) {
        URI requested = parseUrl(origin);
        return linkMode() == LinkMode.LOCAL && loopback(remoteAddress) && localOrigin(requested)
                && requested.getPort() == configuredUrl.getPort() && requested.getPath().isEmpty();
    }

    private static URI parseUrl(String value) {
        if (value == null) return null;
        try {
            URI uri = URI.create(value.strip());
            return uri.getHost() != null && uri.getUserInfo() == null
                    && uri.getRawQuery() == null && uri.getRawFragment() == null ? uri : null;
        } catch (IllegalArgumentException ex) {
            return null;
        }
    }

    private static boolean localOrigin(URI uri) {
        return uri != null && "http".equalsIgnoreCase(uri.getScheme())
                && ("localhost".equalsIgnoreCase(uri.getHost()) || loopback(uri.getHost()));
    }

    private static boolean loopback(String address) {
        return "127.0.0.1".equals(address) || "::1".equals(address) || "[::1]".equals(address)
                || "0:0:0:0:0:0:0:1".equals(address);
    }

    static String mask(String phone) {
        return "••••••" + phone.substring(phone.length() - 4);
    }

    private static String fill(String template, String placeholder, String value) {
        if (!template.contains(placeholder) || template.indexOf(placeholder) != template.lastIndexOf(placeholder)) {
            throw new AppException("Mẫu SMS hợp đồng chưa được cấu hình đúng.", HttpStatus.SERVICE_UNAVAILABLE);
        }
        return template.replace(placeholder, value);
    }

    private static String international(String phone) {
        return "+84" + phone.substring(1);
    }

    private static RejectedCode locked() {
        return new RejectedCode("Đã nhập sai 5 lần. Vui lòng đợi 15 phút rồi yêu cầu mã mới.", HttpStatus.TOO_MANY_REQUESTS);
    }

    private static String linkHash(RentalContract contract, Party party) {
        return party == Party.TENANT ? contract.getSigningTokenHash() : null;
    }

    private Challenge get(RentalContract contract, Party party) {
        String value = party == Party.OWNER ? contract.getOwnerSigningOtpJson() : contract.getTenantSigningOtpJson();
        return value == null ? null : json.readValue(value, Challenge.class);
    }

    private void set(RentalContract contract, Party party, Challenge challenge) {
        String value = challenge == null ? null : json.writeValueAsString(challenge);
        if (party == Party.OWNER) contract.setOwnerSigningOtpJson(value);
        else contract.setTenantSigningOtpJson(value);
    }
}
