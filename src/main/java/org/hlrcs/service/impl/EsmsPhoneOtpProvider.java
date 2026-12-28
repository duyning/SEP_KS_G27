/*
 * Module Tài khoản và phân quyền · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho điện thoại · OTP.
 * Phụ thuộc nội bộ gồm «AppException.java», «EsmsSmsClient.java», «PhoneOtpProvider.java».
 * Được tham chiếu từ «EsmsPhoneOtpProviderTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «EsmsPhoneOtpProvider», «send», «sendMessage», «sendInvitation», «check».
 * EsmsPhoneOtpProvider.java · F01877 · docs/modules/M06.md.
 */
package org.hlrcs.service.impl;

import org.hlrcs.exception.AppException;
import org.hlrcs.service.EsmsSmsClient;
import org.hlrcs.service.PhoneOtpProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.security.SecureRandom;
import java.util.Locale;

/* Cung cấp «EsmsPhoneOtpProvider» trong phạm vi điện thoại · OTP. */
@Component
@ConditionalOnProperty(name = "app.phone-otp.provider", havingValue = "esms", matchIfMissing = true)
public class EsmsPhoneOtpProvider implements PhoneOtpProvider {
    private final String template;
    private final String inviteBrandname;
    private final PasswordEncoder encoder;
    private final EsmsSmsClient sms;
    private final SecureRandom random = new SecureRandom();

    /*
     * Khởi tạo «EsmsPhoneOtpProvider» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «template» (String @Value(…)), «inviteBrandname» (String @Value(…)), «encoder» (PasswordEncoder), «sms» (EsmsSmsClient).
     * Thao tác chính đi qua «inviteBrandname.strip».
     */
    public EsmsPhoneOtpProvider(@Value("${app.phone-otp.esms.template:Ma xac nhan cua ban la {code}}") String template,
                               @Value("${app.contract-signing.esms-brandname:}") String inviteBrandname,
                               PasswordEncoder encoder, EsmsSmsClient sms) {
        this.template = template;
        this.inviteBrandname = inviteBrandname.strip();
        this.encoder = encoder;
        this.sms = sms;
    }

    /*
     * Thao tác chính đi qua «template.contains», «template.indexOf», «template.lastIndexOf», «random.nextInt», «encoder.encode».
     * Đầu vào gồm «phone» · điện thoại (String).
     * Trả về «SentOtp».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(!template.contains(…) || template.indexOf(…) != template.lastIndexOf(…)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «EsmsPhoneOtpProviderTests.postsRealDeliveryContractAndStoresOnlyHash», «EsmsPhoneOtpProviderTests.providerErrorsAndMalformedAcknowledgementsNeverCreateChallenge».
     */
    @Override
    public SentOtp send(String phone) {
        if (!template.contains("{code}") || template.indexOf("{code}") != template.lastIndexOf("{code}")) {
            throw new AppException("Mẫu OTP eSMS chưa được cấu hình hợp lệ.", HttpStatus.SERVICE_UNAVAILABLE);
        }
        String code = String.format(Locale.ROOT, "%06d", random.nextInt(1_000_000));
        String hash = encoder.encode(code);
        return new SentOtp(sms.send(phone, template.replace("{code}", code)), hash);
    }

    /*
     * Thao tác chính đi qua «sms.send».
     * Đầu vào gồm «phone» · điện thoại (String), «content» (String).
     * Trả về «String».
     */
    @Override
    public String sendMessage(String phone, String content) {
        return sms.send(phone, content);
    }

    /*
     * Thao tác chính đi qua «sms.sendInvitation».
     * Đầu vào gồm «phone» · điện thoại (String), «content» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «EsmsPhoneOtpProviderTests.usesAnApprovedInvitationBrandAndDoesNotSendLinksWithTheDemoBrand».
     */
    @Override
    public String sendInvitation(String phone, String content) {
        return sms.sendInvitation(phone, content, inviteBrandname);
    }

    // eSMS only delivers the SMS. The calling service checks the account-bound hash.
    /*
     * Kiểm tra điều kiện «check» trong phạm vi điện thoại · OTP.
     * Đầu vào gồm «reference» (String), «code» · mã (String).
     * Trả về «boolean» với các giá trị trực tiếp như «false».
     * Điểm gọi trong mã gồm «EsmsPhoneOtpProviderTests.postsRealDeliveryContractAndStoresOnlyHash».
     */
    @Override
    public boolean check(String reference, String code) {
        return false;
    }
}
