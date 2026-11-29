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

    public record Created(Integer userId, String identifier, String fullName, UserRole role, String channel) {}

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

    private static char pick(String alphabet) {
        return alphabet.charAt(RANDOM.nextInt(alphabet.length()));
    }
}
