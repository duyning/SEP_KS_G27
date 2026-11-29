package org.hlrcs.service.impl;

import org.hlrcs.exception.AppException;
import org.hlrcs.service.EsmsSmsClient;
import org.hlrcs.service.PhoneOtpProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.security.SecureRandom;
import java.util.Locale;

@Component
@ConditionalOnProperty(name = "app.phone-otp.provider", havingValue = "esms", matchIfMissing = true)
public class EsmsPhoneOtpProvider implements PhoneOtpProvider {
    private final String template;
    private final String inviteBrandname;
    private final PasswordEncoder encoder;
    private final EsmsSmsClient sms;
    private final SecureRandom random = new SecureRandom();

    public EsmsPhoneOtpProvider(@Value("${app.phone-otp.esms.template:Ma xac nhan cua ban la {code}}") String template,
                               @Value("${app.contract-signing.esms-brandname:}") String inviteBrandname,
                               PasswordEncoder encoder, EsmsSmsClient sms) {
        this.template = template;
        this.inviteBrandname = inviteBrandname.strip();
        this.encoder = encoder;
        this.sms = sms;
    }

    @Override
    public SentOtp send(String phone) {
        if (!template.contains("{code}") || template.indexOf("{code}") != template.lastIndexOf("{code}")) {
            throw new AppException("Mẫu OTP eSMS chưa được cấu hình hợp lệ.", HttpStatus.SERVICE_UNAVAILABLE);
        }
        String code = String.format(Locale.ROOT, "%06d", random.nextInt(1_000_000));
        String hash = encoder.encode(code);
        return new SentOtp(sms.send(phone, template.replace("{code}", code)), hash);
    }

    @Override
    public String sendMessage(String phone, String content) {
        return sms.send(phone, content);
    }

    @Override
    public String sendInvitation(String phone, String content) {
        return sms.sendInvitation(phone, content, inviteBrandname);
    }

    // eSMS only delivers the SMS. The calling service checks the account-bound hash.
    @Override
    public boolean check(String reference, String code) {
        return false;
    }
}
