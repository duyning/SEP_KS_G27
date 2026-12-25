/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho vận hành · tài khoản · dịch vụ.
 * Phụ thuộc nội bộ gồm «CreateStaffAccountRequest.java», «ModerationLog.java», «Service.java», «User.java», «UserRole.java», «UserStatus.java», «AppException.java».
 * Được tham chiếu từ «AdminOverviewController.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «StaffAccountService», «Created», «create», «generatePassword», «pick».
 * StaffAccountService.java · F01863 · docs/modules/M04.md. Bảng liên quan gồm users, moderation_logs.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.CreateStaffAccountRequest;
import org.hlrcs.entity.ModerationLog;
import org.hlrcs.entity.User;
import org.hlrcs.entity.enums.UserRole;
import org.hlrcs.entity.enums.UserStatus;
import org.hlrcs.exception.AppException;
import org.hlrcs.repository.ModerationLogRepository;
import org.hlrcs.repository.UserRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;

/* Cung cấp «StaffAccountService» trong phạm vi vận hành · tài khoản · dịch vụ. */
@Service
@RequiredArgsConstructor
public class StaffAccountService {
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final String UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    private static final String LOWER = "abcdefghijkmnopqrstuvwxyz";
    private static final String DIGITS = "23456789";
    private static final String ALPHABET = UPPER + LOWER + DIGITS;

    private final UserRepository users;
    private final ModerationLogRepository logs;
    private final RegistrationOtpService registration;
    private final PasswordEncoder encoder;
    private final StaffCredentialsDelivery delivery;

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Created». */
    public record Created(Integer userId, String identifier, String fullName, UserRole role, String channel) {}

    /*
     * Thao tác chính đi qua «users.findForRegistrationUpdate», «principal.getUserId», «admin.getStatus», «admin.getRole», «admin.getSessionVersion».
     * Đầu vào gồm «principal» (User), «request» · yêu cầu (CreateStaffAccountRequest).
     * Trả về «Created».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «AppException».
     * Điểm gọi trong mã gồm «AdminOverviewController.createStaff».
     * H09060 · users, moderation_logs.
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Created create(User principal, CreateStaffAccountRequest request) {
        User admin = users.findForRegistrationUpdate(principal.getUserId()).orElse(null);
        if (admin == null || admin.getStatus() != UserStatus.ACTIVE || admin.getRole() != UserRole.ADMIN
                || admin.getSessionVersion() != principal.getSessionVersion()) {
            throw new AppException("Phiên quản trị không còn hiệu lực.", HttpStatus.UNAUTHORIZED);
        }
        RegistrationContact contact = RegistrationContact.parse(request.identifier());
        registration.requireAvailable(contact);
        String password = generatePassword();
        String name = request.fullName() == null || request.fullName().isBlank() ? "Nhân viên" : request.fullName().strip();
        User staff;
        try {
            staff = users.saveAndFlush(User.builder()
                    .email(contact.accountEmail())
                    .phoneNumber(contact.phone() ? contact.identifier() : null)
                    .fullName(name)
                    .role(UserRole.STAFF)
                    .status(UserStatus.ACTIVE)
                    .authProvider("LOCAL")
                    .passwordHash(encoder.encode(password))
                    .passwordChangeRequired(true)
                    .build());
        } catch (DataIntegrityViolationException ex) {
            throw new AppException("Email hoặc số điện thoại đã được sử dụng.", HttpStatus.CONFLICT);
        }
        logs.saveAndFlush(ModerationLog.builder().staff(admin).targetType("USER_ACCOUNT")
                .targetId(staff.getUserId()).action("CREATED").build());

        // Abort the transaction if the delivery provider does not accept the message.
        delivery.send(contact, password);
        return new Created(staff.getUserId(), contact.identifier(), name, staff.getRole(), contact.phone() ? "SMS" : "EMAIL");
    }

    /*
     * Thao tác chính đi qua «pick», «RANDOM.nextInt».
     * Trả về «String».
     * Điểm gọi trong mã gồm «StaffAccountService.create».
     */
    private static String generatePassword() {
        char[] password = new char[18];
        password[0] = pick(UPPER);
        password[1] = pick(LOWER);
        password[2] = pick(DIGITS);
        for (int i = 3; i < password.length; i++) password[i] = pick(ALPHABET);
        for (int i = password.length - 1; i > 0; i--) {
            int index = RANDOM.nextInt(i + 1);
            char value = password[index];
            password[index] = password[i];
            password[i] = value;
        }
        return new String(password);
    }

    /*
     * Thao tác chính đi qua «alphabet.charAt», «RANDOM.nextInt», «alphabet.length».
     * Đầu vào gồm «alphabet» (String).
     * Trả về «char».
     * Điểm gọi trong mã gồm «StaffAccountService.generatePassword».
     */
    private static char pick(String alphabet) {
        return alphabet.charAt(RANDOM.nextInt(alphabet.length()));
    }
}
