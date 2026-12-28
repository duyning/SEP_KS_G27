/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho đăng ký · OTP.
 * Phụ thuộc nội bộ gồm «AppException.java».
 * Được tham chiếu từ «PasswordResetService.java», «RegistrationOtpService.java», «StaffCredentialsDelivery.java», «RegistrationOtpTestSupport.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RegistrationOtpSender», «sendEmail», «sendPasswordResetEmail», «sendStaffCredentials», «sendEmailMessage».
 * RegistrationOtpSender.java · F01831 · docs/modules/M04.md.
 */
package org.hlrcs.service;

import org.hlrcs.exception.AppException;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;

/* Cung cấp «RegistrationOtpSender» trong phạm vi đăng ký · OTP. */
@Component
public class RegistrationOtpSender {
    private final ObjectProvider<JavaMailSender> mailSender;
    private final String from;

    /*
     * Khởi tạo «RegistrationOtpSender» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «mailSender» (ObjectProvider<JavaMailSender>), «from» (String @Value(…)).
     */
    public RegistrationOtpSender(ObjectProvider<JavaMailSender> mailSender,
                                 @Value("${app.registration.mail-from:}") String from) {
        this.mailSender = mailSender;
        this.from = from;
    }

    /*
     * Thao tác chính đi qua «sendEmailMessage».
     * Đầu vào gồm «email» · địa chỉ thư điện tử (String), «code» · mã (String).
     * Điểm gọi trong mã gồm «RegistrationOtpService.send».
     */
    public void sendEmail(String email, String code) {
        sendEmailMessage(email, "Mã xác minh đăng ký NestHub",
                "Mã xác minh đăng ký NestHub của bạn là " + code + ". Mã có hiệu lực trong 5 phút.");
    }

    /*
     * Thao tác chính đi qua «sendEmailMessage».
     * Đầu vào gồm «email» · địa chỉ thư điện tử (String), «code» · mã (String).
     * Điểm gọi trong mã gồm «PasswordResetService.send».
     */
    public void sendPasswordResetEmail(String email, String code) {
        sendEmailMessage(email, "Mã đặt lại mật khẩu NestHub",
                "Mã đặt lại mật khẩu NestHub của bạn là " + code
                        + ". Mã có hiệu lực trong 5 phút. Không chia sẻ mã với bất kỳ ai."
                        + " Nếu không yêu cầu, bạn có thể bỏ qua email này.");
    }

    /*
     * Thao tác chính đi qua «sendEmailMessage».
     * Đầu vào gồm «email» · địa chỉ thư điện tử (String), «password» (String).
     * Điểm gọi trong mã gồm «StaffCredentialsDelivery.send».
     */
    public void sendStaffCredentials(String email, String password) {
        sendEmailMessage(email, "Tài khoản Staff NestHub",
                "Tài khoản đăng nhập: " + email + "\nMật khẩu tạm thời: " + password
                        + "\nHãy đổi mật khẩu ở lần đăng nhập đầu tiên. Vui lòng giữ thông tin này riêng tư.");
    }

    /*
     * Thao tác chính đi qua «mailSender.getIfAvailable», «from.isBlank», «message.setFrom», «message.setTo», «message.setSubject».
     * Đầu vào gồm «email» · địa chỉ thư điện tử (String), «subject» (String), «text» (String).
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(sender == null || from.isBlank()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RegistrationOtpSender.sendEmail», «RegistrationOtpSender.sendPasswordResetEmail», «RegistrationOtpSender.sendStaffCredentials».
     */
    private void sendEmailMessage(String email, String subject, String text) {
        JavaMailSender sender = mailSender.getIfAvailable();
        if (sender == null || from.isBlank()) {
            throw new AppException("Kênh gửi email chưa được cấu hình.", HttpStatus.SERVICE_UNAVAILABLE);
        }
        var message = new SimpleMailMessage();
        message.setFrom(from);
        message.setTo(email);
        message.setSubject(subject);
        message.setText(text);
        try {
            sender.send(message);
        } catch (MailException ex) {
            throw new AppException("Không gửi được email. Vui lòng thử lại sau.", HttpStatus.BAD_GATEWAY);
        }
    }

}
