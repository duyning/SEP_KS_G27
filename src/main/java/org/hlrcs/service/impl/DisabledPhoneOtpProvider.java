/*
 * Module Tài khoản và phân quyền · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho điện thoại · OTP.
 * Phụ thuộc nội bộ gồm «AppException.java», «PhoneOtpProvider.java».
 * Điểm đọc đầu tiên gồm «DisabledPhoneOtpProvider», «send», «check».
 * DisabledPhoneOtpProvider.java · F01876 · docs/modules/M06.md.
 */
package org.hlrcs.service.impl;

import org.hlrcs.service.PhoneOtpProvider;
import org.hlrcs.exception.AppException;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

/* Cung cấp «DisabledPhoneOtpProvider» trong phạm vi điện thoại · OTP. */
@Component
@ConditionalOnProperty(name="app.phone-otp.provider",havingValue="disabled")
public class DisabledPhoneOtpProvider implements PhoneOtpProvider {
    /*
     * Phát thông tin «send» trong phạm vi điện thoại · OTP.
     * Đầu vào gồm «phone» · điện thoại (String).
     * Trả về «SentOtp».
     * Có nhánh phát sinh «AppException».
     */
    @Override public SentOtp send(String phone){
        throw new AppException("Gửi SMS đang tạm tắt để chỉnh giao diện OTP.",HttpStatus.SERVICE_UNAVAILABLE);
    }
    /*
     * Kiểm tra điều kiện «check» trong phạm vi điện thoại · OTP.
     * Đầu vào gồm «reference» (String), «code» · mã (String).
     * Trả về «boolean» với các giá trị trực tiếp như «false».
     */
    @Override public boolean check(String reference,String code){return false;}
}
