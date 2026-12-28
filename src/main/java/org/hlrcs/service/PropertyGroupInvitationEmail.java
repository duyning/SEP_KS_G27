/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho nhà trọ · nhóm · lời mời · email.
 * Phụ thuộc nội bộ gồm «BillingEmailService.java».
 * Được tham chiếu từ «PropertyGroupLifecycleService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PropertyGroupInvitationEmail», «DeliveryOutcome», «sendInvitation».
 * PropertyGroupInvitationEmail.java · F01810 · docs/modules/M13.md.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;

/* Cung cấp «PropertyGroupInvitationEmail» trong phạm vi nhà trọ · nhóm · lời mời · email. */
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

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «DeliveryOutcome». */
    public record DeliveryOutcome(boolean sent, String errorMessage) {}

    /*
     * Thao tác chính đi qua «mailSender.getIfAvailable», «emailSettings.effectiveFrom», «from.isBlank», «emailSettings.isRecipientAllowed», «message.setFrom».
     * Đầu vào gồm «email» · địa chỉ thư điện tử (String), «propertyName» (String), «roomNumber» (String), «inviteUrl» (String).
     * Trả về «DeliveryOutcome».
     * Điểm dừng trong thân hàm gồm «(sender == null || from.isBlank()) → trả về sớm», «(!emailSettings.isRecipientAllowed(email)) → trả về sớm».
     * Điểm gọi trong mã gồm «PropertyGroupLifecycleService.ensurePendingInvitation».
     */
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
