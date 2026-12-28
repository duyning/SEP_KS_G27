/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho vận hành.
 * Phụ thuộc nội bộ gồm «AppException.java», «EsmsSmsClient.java», «RegistrationOtpSender.java».
 * Được tham chiếu từ «StaffAccountService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «StaffCredentialsDelivery», «send».
 * StaffCredentialsDelivery.java · F01864 · docs/modules/M04.md.
 */
package org.hlrcs.service;

import org.hlrcs.exception.AppException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

/* Cung cấp «StaffCredentialsDelivery» trong phạm vi vận hành. */
@Component
public class StaffCredentialsDelivery {
    private final RegistrationOtpSender email;
    private final EsmsSmsClient sms;
    private final String smsTemplate;

    /*
     * Khởi tạo «StaffCredentialsDelivery» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «email» · địa chỉ thư điện tử (RegistrationOtpSender), «sms» (EsmsSmsClient), «smsTemplate» (String @Value(…)).
     */
    public StaffCredentialsDelivery(RegistrationOtpSender email, EsmsSmsClient sms,
            @Value("${app.staff-invitation.sms-template:${STAFF_INVITATION_SMS_TEMPLATE:}}") String smsTemplate) {
        this.email = email;
        this.sms = sms;
        this.smsTemplate = smsTemplate;
    }

    /*
     * Thao tác chính đi qua «contact.phone», «email.sendStaffCredentials», «contact.identifier», «smsTemplate.contains», «sms.send».
     * Đầu vào gồm «contact» (RegistrationContact), «password» (String).
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(!smsTemplate.contains(…) || !smsTemplate.contains(…)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «StaffAccountService.create».
     */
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
