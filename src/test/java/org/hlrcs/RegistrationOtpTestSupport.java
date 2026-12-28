/*
 * Module Nhắn tin, sự cố và hỗ trợ · Kiểm thử.
 * Bao phủ các hành vi của đăng ký · OTP · hỗ trợ qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «PhoneOtpProvider.java», «RegistrationContact.java», «RegistrationOtpSender.java», «RegistrationOtpService.java».
 * Điểm đọc đầu tiên gồm «RegistrationOtpTestSupport», «captureCode», «verifyContact».
 * RegistrationOtpTestSupport.java · F01928 · docs/modules/M13.md.
 */
package org.hlrcs;

import org.hlrcs.service.RegistrationContact;
import org.hlrcs.service.PhoneOtpProvider;
import org.hlrcs.service.RegistrationOtpSender;
import org.hlrcs.service.RegistrationOtpService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import java.util.concurrent.atomic.AtomicReference;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doAnswer;

/* Cung cấp «RegistrationOtpTestSupport» trong phạm vi đăng ký · OTP · hỗ trợ. */
abstract class RegistrationOtpTestSupport {
    @Autowired RegistrationOtpService registrationOtp;
    @MockitoBean RegistrationOtpSender registrationOtpSender;
    @MockitoBean PhoneOtpProvider registrationPhoneSender;
    @Autowired PasswordEncoder registrationEncoder;

    /*
     * Thao tác chính đi qua «RegistrationContact.parse», «contact.phone», «org.mockito.Mockito.when», «registrationPhoneSender.send», «contact.internationalPhone».
     * Đầu vào gồm «identifier» (String).
     * Trả về «AtomicReference<String>» với các giá trị trực tiếp như «code», «null».
     * Điểm gọi trong mã gồm «RegistrationOtpTestSupport.verifyContact».
     */
    AtomicReference<String> captureCode(String identifier) {
        var code = new AtomicReference<String>();
        var contact = RegistrationContact.parse(identifier);
        if (contact.phone()) {
            org.mockito.Mockito.when(registrationPhoneSender.send("+" + contact.internationalPhone())).thenAnswer(invocation -> {
                String value = String.format(java.util.Locale.ROOT, "%06d", new java.security.SecureRandom().nextInt(1_000_000));
                code.set(value);
                return new PhoneOtpProvider.SentOtp(java.util.UUID.randomUUID().toString(), registrationEncoder.encode(value));
            });
            return code;
        }
        doAnswer(invocation -> {
            code.set(invocation.getArgument(1));
            return null;
        }).when(registrationOtpSender).sendEmail(eq(contact.identifier()), anyString());
        return code;
    }

    /*
     * Thao tác chính đi qua «captureCode», «registrationOtp.send», «registrationOtp.verify», «code.get».
     * Đầu vào gồm «identifier» (String).
     * Trả về «String».
     */
    String verifyContact(String identifier) {
        var code = captureCode(identifier);
        registrationOtp.send(identifier);
        return registrationOtp.verify(identifier, code.get()).verificationToken();
    }
}
