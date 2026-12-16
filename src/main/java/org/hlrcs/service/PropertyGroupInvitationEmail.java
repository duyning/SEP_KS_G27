package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;

/**
 * Reuses the existing NestHub SMTP + BillingEmailService configuration to invite
 * unregistered tenants into their official property group chat.
 * Never throws on missing local SMTP so contract activation is never blocked.
 */
@Component
@RequiredArgsConstructor
public class PropertyGroupInvitationEmail {
    private final ObjectProvider<JavaMailSender> mailSender;
    private final BillingEmailService emailSettings;

    public record DeliveryOutcome(boolean sent, String errorMessage) {}

    public DeliveryOutcome sendInvitation(String email, String propertyName, String roomNumber, String inviteUrl) {
        var sender = mailSender.getIfAvailable();
        var from = emailSettings.effectiveFrom();
        if (sender == null || from.isBlank()) {
            return new DeliveryOutcome(false, "Máy chủ chưa cấu hình SMTP. Bạn có thể sao chép liên kết mời để gửi trực tiếp cho người thuê.");
        }
        if (!emailSettings.isRecipientAllowed(email)) {
            return new DeliveryOutcome(false, "Email người thuê chưa nằm trong danh sách gửi thử (test-mode allowlist). Bạn có thể sao chép liên kết mời.");
        }
        var message = new SimpleMailMessage();
        message.setFrom(from);
        message.setTo(email);
        String prefix = emailSettings.isTestMode() ? "[TEST] " : "";
        message.setSubject(prefix + "[NestHub] Lời mời tham gia nhóm " + propertyName);
        message.setText("""
                Chào bạn,

                Hợp đồng thuê phòng %s tại %s trên NestHub đã có hiệu lực.
                Chủ trọ mời bạn tham gia nhóm nhà trọ chính thức để nhận thông báo chung, trao đổi với chủ trọ và báo cáo sự cố nhanh chóng.

                Vui lòng đăng ký hoặc đăng nhập NestHub bằng đúng email này và mở liên kết sau để tham gia:
                %s

                Liên kết chỉ sử dụng một lần và có hiệu lực trong 7 ngày.

                Trân trọng,
                NestHub
                """.formatted(roomNumber != null ? roomNumber : "", propertyName, inviteUrl));
        try {
            sender.send(message);
            return new DeliveryOutcome(true, null);
        } catch (MailException ex) {
            return new DeliveryOutcome(false, "Chưa gửi được email qua máy chủ SMTP. Bạn có thể gửi lại sau hoặc sao chép liên kết mời.");
        }
    }
}
