/*
 * Module Tài khoản và phân quyền · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho điện thoại · OTP.
 * Phụ thuộc nội bộ gồm «AppException.java».
 * Được tham chiếu từ «ContractSigningOtp.java», «PasswordResetService.java», «PhoneVerificationService.java», «RegistrationOtpService.java», «DisabledPhoneOtpProvider.java», «EsmsPhoneOtpProvider.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PhoneOtpProvider», «SentOtp», «send», «check», «sendMessage», «sendInvitation», «TemplateRejected».
 * PhoneOtpProvider.java · F01804 · docs/modules/M06.md.
 */
package org.hlrcs.service;
import org.hlrcs.exception.AppException;
import org.springframework.http.HttpStatus;

/* Định nghĩa giao diện mà các thành phần xử lý điện thoại · OTP dùng chung. */
public interface PhoneOtpProvider {
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý OTP. */
    record SentOtp(String reference, String codeHash) { }
    /*
     * Phát thông tin «send» trong phạm vi điện thoại · OTP.
     * Đầu vào gồm «e164Phone» (String).
     * Trả về «SentOtp».
     * Điểm gọi trong mã gồm «PasswordResetService.send», «PhoneVerificationService.send», «RegistrationOtpService.send».
     */
    SentOtp send(String e164Phone);
    /*
     * Kiểm tra điều kiện «check» trong phạm vi điện thoại · OTP.
     * Đầu vào gồm «verificationSid» (String), «code» · mã (String).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «PasswordResetService.verify», «PhoneVerificationService.verify», «RegistrationOtpService.verify».
     */
    boolean check(String verificationSid, String code);

    /*
     * Phát thông tin «sendMessage» trong phạm vi tin nhắn.
     * Đầu vào gồm «e164Phone» (String), «content» (String).
     * Trả về «String».
     * Có nhánh phát sinh «AppException».
     * Điểm gọi trong mã gồm «ContractSigningOtp.send», «PhoneOtpProvider.sendInvitation», «RentalContractLocalSigningTests.localLinkOpensAndSupportsOtpOnTheSameMachineWithoutSendingAnInvite».
     */
    default String sendMessage(String e164Phone, String content) {
        throw new AppException("Dịch vụ gửi SMS hợp đồng chưa được cấu hình.", HttpStatus.SERVICE_UNAVAILABLE);
    }

    /*
     * Thao tác chính đi qua «sendMessage».
     * Đầu vào gồm «e164Phone» (String), «content» (String).
     * Trả về «String».
     */
    default String sendInvitation(String e164Phone, String content) {
        return sendMessage(e164Phone, content);
    }

    /*
     * Cung cấp «TemplateRejected» trong phạm vi «TemplateRejected».
     * Kế thừa «AppException».
     */
    class TemplateRejected extends AppException {
        /*
         * Khởi tạo «TemplateRejected» và nhận cấu hình hoặc phụ thuộc qua tham số.
         * Đầu vào gồm «message» (String).
         * Thao tác chính đi qua «super».
         */
        public TemplateRejected(String message) {
            super(message, HttpStatus.BAD_GATEWAY);
        }
    }
}
