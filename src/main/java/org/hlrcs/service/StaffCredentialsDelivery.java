package org.hlrcs.service;

import org.hlrcs.exception.AppException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

@Component
public class StaffCredentialsDelivery {
    private final RegistrationOtpSender email;
    private final EsmsSmsClient sms;
    private final String smsTemplate;

    public StaffCredentialsDelivery(RegistrationOtpSender email, EsmsSmsClient sms,
            @Value("${app.staff-invitation.sms-template:${STAFF_INVITATION_SMS_TEMPLATE:}}") String smsTemplate) {
        this.email = email;
        this.sms = sms;
        this.smsTemplate = smsTemplate;
    }

    public void send(RegistrationContact contact, String password) {
        if (!contact.phone()) {
            email.sendStaffCredentials(contact.identifier(), password);
            return;
        }
        if (!smsTemplate.contains("{username}") || !smsTemplate.contains("{password}")) {
            throw new AppException("Chưa cấu hình mẫu SMS cấp tài khoản Staff.", HttpStatus.SERVICE_UNAVAILABLE);
        }
        sms.send(contact.identifier(), smsTemplate.replace("{username}", contact.identifier()).replace("{password}", password));
    }
}
