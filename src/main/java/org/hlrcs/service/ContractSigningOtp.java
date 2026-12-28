/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho hợp đồng · OTP.
 * Phụ thuộc nội bộ gồm «RentalContract.java», «AppException.java», «PhoneOtpProvider.java».
 * Được tham chiếu từ «RentalContractService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ContractSigningOtp», «Party», «LinkMode», «Receipt», «Verification», «Challenge», «RejectedCode».
 * ContractSigningOtp.java · F01760 · docs/modules/M03.md.
 */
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

/* Cung cấp «ContractSigningOtp» trong phạm vi hợp đồng · OTP. */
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

    /*
     * Khởi tạo «ContractSigningOtp» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «sms» (PhoneOtpProvider), «encoder» (PasswordEncoder), «json» (ObjectMapper), «publicUrl» (String @Value(…)), «otpTemplate» (String @Value(…)).
     * Thao tác chính đi qua «parseUrl».
     */
    public ContractSigningOtp(PhoneOtpProvider sms, PasswordEncoder encoder, ObjectMapper json,
                              @Value("${app.contract-signing.public-url}") String publicUrl,
                              @Value("${app.contract-signing.otp-template}") String otpTemplate) {
        this.sms = sms;
        this.encoder = encoder;
        this.json = json;
        this.configuredUrl = parseUrl(publicUrl);
        this.otpTemplate = otpTemplate;
    }

    /* Tập giá trị được dùng cho «Party» trong các phép so sánh hoặc chuyển trạng thái. */
    /* Party · OWNER — chủ sở hữu · TENANT — người thuê. */
    public enum Party { OWNER, TENANT }

    /* Tập giá trị được dùng cho «LinkMode» trong các phép so sánh hoặc chuyển trạng thái. */
    /* LinkMode · EMAIL — thư điện tử · LOCAL — liên kết cục bộ · UNAVAILABLE — chưa thể cung cấp. */
    public enum LinkMode { EMAIL, LOCAL, UNAVAILABLE }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Receipt». */
    public record Receipt(String maskedPhone, Instant expiresAt, Instant resendAt) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý xác minh. */
    record Verification(String phone, String reference) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Challenge». */
    private record Challenge(String phone, String documentHash, String linkHash, String codeHash, String smsReference,
                             Instant sentAt, Instant expiresAt, Instant sendWindow, int sends,
                             Instant attemptWindow, int attempts) {}

    /*
     * Cung cấp «RejectedCode» trong phạm vi «RejectedCode».
     * Kế thừa «AppException».
     */
    static class RejectedCode extends AppException {
        /*
         * Khởi tạo «RejectedCode» và nhận cấu hình hoặc phụ thuộc qua tham số.
         * Đầu vào gồm «message» (String), «status» · trạng thái (HttpStatus).
         * Thao tác chính đi qua «super».
         */
        RejectedCode(String message, HttpStatus status) { super(message, status); }
    }

    // The caller holds the contract row lock throughout the request and the SMS submission.
    /*
     * Thao tác chính đi qua «Instant.now», «get», «now.isBefore», «previous.sentAt», «previous.sendWindow».
     * Đầu vào gồm «contract» (RentalContract), «party» (Party), «phone» · điện thoại (String), «hash» (String).
     * Trả về «Receipt».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(previous != null && now.isBefore(previous.sentAt().plus(RESEND_DELAY))) → dừng bằng ngoại lệ», «(sends >= MAX_SENDS) → dừng bằng ngoại lệ», «(attempts >= MAX_ATTEMPTS) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RentalContractService.sendOwnerSigningOtp», «RentalContractService.sendTenantSigningOtp».
     */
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

    /*
     * Thao tác chính đi qua «Instant.now», «get», «now.isBefore», «challenge.expiresAt», «phone.equals».
     * Đầu vào gồm «contract» (RentalContract), «party» (Party), «phone» · điện thoại (String), «hash» (String), «code» · mã (String).
     * Trả về «Verification».
     * Có nhánh phát sinh «RejectedCode».
     * Điểm dừng trong thân hàm gồm «(attempts >= MAX_ATTEMPTS) → dừng bằng ngoại lệ», «(attempts + 1 >= MAX_ATTEMPTS) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RentalContractService.signAsOwner», «RentalContractService.signAsTenant».
     */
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

    /*
     * Thao tác chính đi qua «linkMode», «configuredUrl.toString».
     * Đầu vào gồm «token» (String).
     * Trả về «String».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(linkMode() == LinkMode.UNAVAILABLE) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RentalContractService.issueSigningInvitation».
     */
    String invitationUrl(String token) {
        if (linkMode() == LinkMode.UNAVAILABLE) {
            throw new AppException("Máy chủ cần cấu hình địa chỉ NestHub để gửi liên kết ký qua email.",
                    HttpStatus.SERVICE_UNAVAILABLE);
        }
        String origin = configuredUrl.toString().replaceFirst("/+$", "");
        return origin + "/contracts/sign#" + token;
    }

    /*
     * Thao tác chính đi qua «configuredUrl.getHost», «localOrigin», «configuredUrl.getScheme», «host.contains», «host.startsWith».
     * Trả về «LinkMode» với các giá trị trực tiếp như «LinkMode.UNAVAILABLE», «LinkMode.LOCAL», «LinkMode.EMAIL».
     * Điểm dừng trong thân hàm gồm «(configuredUrl == null) → trả về sớm», «(localOrigin(configuredUrl)) → trả về sớm», «(….equalsIgnoreCase(configuredUrl.getScheme()) && host.contains(…) && !host.startsWith(…) && !host.endsWith(…)) → trả về sớm».
     * Điểm gọi trong mã gồm «ContractSigningOtp.invitationUrl», «ContractSigningOtp.allowLocalLink», «RentalContractService.issueSigningInvitation».
     */
    LinkMode linkMode() {
        if (configuredUrl == null) return LinkMode.UNAVAILABLE;
        String host = configuredUrl.getHost().toLowerCase(Locale.ROOT);
        if (localOrigin(configuredUrl)) return LinkMode.LOCAL;
        if ("https".equalsIgnoreCase(configuredUrl.getScheme()) && host.contains(".")
                && !host.startsWith("127.") && !host.endsWith(".localhost")) return LinkMode.EMAIL;
        return LinkMode.UNAVAILABLE;
    }

    /*
     * Thao tác chính đi qua «parseUrl», «linkMode», «loopback», «localOrigin», «requested.getPort».
     * Đầu vào gồm «origin» (String), «remoteAddress» (String).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «RentalContractService.issueSigningInvitation», «RentalContractService.createLocalSigningLink», «RentalContractService.checkLocalToken».
     */
    boolean allowLocalLink(String origin, String remoteAddress) {
        URI requested = parseUrl(origin);
        return linkMode() == LinkMode.LOCAL && loopback(remoteAddress) && localOrigin(requested)
                && requested.getPort() == configuredUrl.getPort() && requested.getPath().isEmpty();
    }

    /*
     * Thao tác chính đi qua «URI.create», «value.strip», «uri.getHost», «uri.getUserInfo», «uri.getRawQuery».
     * Đầu vào gồm «value» (String).
     * Trả về «URI» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(value == null) → trả về sớm».
     * Điểm gọi trong mã gồm «ContractSigningOtp.ContractSigningOtp», «ContractSigningOtp.allowLocalLink».
     */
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

    /*
     * Thao tác chính đi qua «uri.getScheme», «uri.getHost», «loopback».
     * Đầu vào gồm «uri» (URI).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «ContractSigningOtp.linkMode», «ContractSigningOtp.allowLocalLink».
     */
    private static boolean localOrigin(URI uri) {
        return uri != null && "http".equalsIgnoreCase(uri.getScheme())
                && ("localhost".equalsIgnoreCase(uri.getHost()) || loopback(uri.getHost()));
    }

    /*
     * Xử lý «loopback» trong phạm vi hợp đồng · OTP.
     * Đầu vào gồm «address» · địa chỉ (String).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «ContractSigningOtp.allowLocalLink», «ContractSigningOtp.localOrigin».
     */
    private static boolean loopback(String address) {
        return "127.0.0.1".equals(address) || "::1".equals(address) || "[::1]".equals(address)
                || "0:0:0:0:0:0:0:1".equals(address);
    }

    /*
     * Thao tác chính đi qua «phone.substring», «phone.length».
     * Đầu vào gồm «phone» · điện thoại (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «ContractSigningOtp.send».
     */
    static String mask(String phone) {
        return "••••••" + phone.substring(phone.length() - 4);
    }

    /*
     * Thao tác chính đi qua «template.contains», «template.indexOf», «template.lastIndexOf», «template.replace».
     * Đầu vào gồm «template» (String), «placeholder» (String), «value» (String).
     * Trả về «String».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(!template.contains(placeholder) || template.indexOf(placeholder) != template.lastIndexOf(placeholder)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «ContractSigningOtp.send».
     */
    private static String fill(String template, String placeholder, String value) {
        if (!template.contains(placeholder) || template.indexOf(placeholder) != template.lastIndexOf(placeholder)) {
            throw new AppException("Mẫu SMS hợp đồng chưa được cấu hình đúng.", HttpStatus.SERVICE_UNAVAILABLE);
        }
        return template.replace(placeholder, value);
    }

    /*
     * Thao tác chính đi qua «phone.substring».
     * Đầu vào gồm «phone» · điện thoại (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «ContractSigningOtp.send».
     */
    private static String international(String phone) {
        return "+84" + phone.substring(1);
    }

    /*
     * Xử lý «locked» trong phạm vi hợp đồng · OTP.
     * Trả về «RejectedCode».
     * Điểm gọi trong mã gồm «ContractSigningOtp.send», «ContractSigningOtp.verify».
     */
    private static RejectedCode locked() {
        return new RejectedCode("Đã nhập sai 5 lần. Vui lòng đợi 15 phút rồi yêu cầu mã mới.", HttpStatus.TOO_MANY_REQUESTS);
    }

    /*
     * Thao tác chính đi qua «contract.getSigningTokenHash».
     * Đầu vào gồm «contract» (RentalContract), «party» (Party).
     * Trả về «String».
     * Điểm gọi trong mã gồm «ContractSigningOtp.send», «ContractSigningOtp.verify».
     */
    private static String linkHash(RentalContract contract, Party party) {
        return party == Party.TENANT ? contract.getSigningTokenHash() : null;
    }

    /*
     * Thao tác chính đi qua «contract.getOwnerSigningOtpJson», «contract.getTenantSigningOtpJson», «json.readValue».
     * Đầu vào gồm «contract» (RentalContract), «party» (Party).
     * Trả về «Challenge».
     * Điểm gọi trong mã gồm «ContractSigningOtp.send», «ContractSigningOtp.verify».
     */
    private Challenge get(RentalContract contract, Party party) {
        String value = party == Party.OWNER ? contract.getOwnerSigningOtpJson() : contract.getTenantSigningOtpJson();
        return value == null ? null : json.readValue(value, Challenge.class);
    }

    /*
     * Thao tác chính đi qua «json.writeValueAsString», «contract.setOwnerSigningOtpJson», «contract.setTenantSigningOtpJson».
     * Đầu vào gồm «contract» (RentalContract), «party» (Party), «challenge» (Challenge).
     * Điểm gọi trong mã gồm «ContractSigningOtp.send», «ContractSigningOtp.verify».
     */
    private void set(RentalContract contract, Party party, Challenge challenge) {
        String value = challenge == null ? null : json.writeValueAsString(challenge);
        if (party == Party.OWNER) contract.setOwnerSigningOtpJson(value);
        else contract.setTenantSigningOtpJson(value);
    }
}
