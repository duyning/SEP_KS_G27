package org.hlrcs.service;
import org.hlrcs.exception.AppException;
import org.springframework.http.HttpStatus;

public interface PhoneOtpProvider {
    record SentOtp(String reference, String codeHash) { }
    SentOtp send(String e164Phone);
    boolean check(String verificationSid, String code);

    default String sendMessage(String e164Phone, String content) {
        throw new AppException("Dịch vụ gửi SMS hợp đồng chưa được cấu hình.", HttpStatus.SERVICE_UNAVAILABLE);
    }

    default String sendInvitation(String e164Phone, String content) {
        return sendMessage(e164Phone, content);
    }

    class TemplateRejected extends AppException {
        public TemplateRejected(String message) {
            super(message, HttpStatus.BAD_GATEWAY);
        }
    }
}
