package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.exception.AppException;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.http.HttpStatus;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
class ContractSigningEmail {
    private final ObjectProvider<JavaMailSender> mailSender;
    private final BillingEmailService emailSettings;

    void sendInvitation(String email, String url, boolean local) {
        var sender = mailSender.getIfAvailable();
        var from = emailSettings.effectiveFrom();
        if (sender == null || from.isBlank()) {
            throw new AppException("Máy chủ chưa cấu hình SMTP để gửi email mời ký.", HttpStatus.SERVICE_UNAVAILABLE);
        }
        if (!emailSettings.isRecipientAllowed(email)) {
            throw new AppException("Email người thuê chưa nằm trong danh sách gửi thử.", HttpStatus.FORBIDDEN);
        }
        var message = new SimpleMailMessage();
        message.setFrom(from);
        message.setTo(email);
        message.setSubject((local || emailSettings.isTestMode() ? "[TEST] " : "") + "[NestHub] Mời ký hợp đồng thuê phòng");
        String localNote = local ? "\nĐây là liên kết dùng thử. Hãy mở trên chính máy đang chạy NestHub.\n" : "";
        message.setText("""
                Chào bạn,

                Chủ trọ đã gửi lời mời xem và ký hợp đồng thuê phòng trên NestHub. Bạn có thể mở hợp đồng tại:
                %s
                %s

                Liên kết có hiệu lực trong 7 ngày. Khi xác nhận ký, hãy dùng mã OTP gửi tới số điện thoại đã ghi trong hợp đồng.

                NestHub
                """.formatted(url, localNote));
        try {
            sender.send(message);
        } catch (MailException ex) {
            throw new AppException("Chưa xác nhận được email đã gửi. Bạn có thể sao chép liên kết ký.", HttpStatus.BAD_GATEWAY);
        }
    }
}
