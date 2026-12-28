/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho hợp đồng · email.
 * Phụ thuộc nội bộ gồm «AppException.java», «BillingEmailService.java».
 * Được tham chiếu từ «RentalContractService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ContractSigningEmail», «sendInvitation».
 * ContractSigningEmail.java · F01759 · docs/modules/M03.md.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.exception.AppException;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.http.HttpStatus;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;

/* Cung cấp «ContractSigningEmail» trong phạm vi hợp đồng · email. */
@Component
@RequiredArgsConstructor
class ContractSigningEmail {
    private final ObjectProvider<JavaMailSender> mailSender;
    private final BillingEmailService emailSettings;

    /*
     * Thao tác chính đi qua «mailSender.getIfAvailable», «emailSettings.effectiveFrom», «from.isBlank», «emailSettings.isRecipientAllowed», «message.setFrom».
     * Đầu vào gồm «email» · địa chỉ thư điện tử (String), «url» · địa chỉ (String), «local» (boolean).
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(sender == null || from.isBlank()) → dừng bằng ngoại lệ», «(!emailSettings.isRecipientAllowed(email)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RentalContractService.createSigningLink».
     */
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
