/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho điện thoại · xác minh · dịch vụ.
 * Phụ thuộc nội bộ gồm «Service.java», «UserRepository.java», «PhoneOtpProvider.java».
 * Được tham chiếu từ «PhoneVerificationController.java», «AuthServiceImpl.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PhoneVerificationService», «normalize», «requiresVerification», «locked», «available», «send», «verify».
 * PhoneVerificationService.java · F01805 · docs/modules/M04.md. Bảng liên quan gồm users, phone_verifications.
 */
package org.hlrcs.service;

import org.hlrcs.entity.*;
import org.hlrcs.repository.*;
import org.hlrcs.exception.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.Instant;
import java.util.Map;
import java.util.Objects;

/* Cung cấp «PhoneVerificationService» trong phạm vi điện thoại · xác minh · dịch vụ. */
@Service
public class PhoneVerificationService {
    private final UserRepository users;
    private final PhoneVerificationRepository challenges;
    private final PhoneOtpProvider provider;
    private final org.springframework.security.crypto.password.PasswordEncoder encoder;
    /*
     * Khởi tạo «PhoneVerificationService» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «users» (UserRepository), «challenges» (PhoneVerificationRepository), «provider» (PhoneOtpProvider), «encoder» (org.springframework.security.crypto.password.PasswordEncoder).
     */
    public PhoneVerificationService(UserRepository users, PhoneVerificationRepository challenges, PhoneOtpProvider provider,org.springframework.security.crypto.password.PasswordEncoder encoder) {
        this.users=users;this.challenges=challenges;this.provider=provider;this.encoder=encoder;
    }
    /*
     * Thao tác chính đi qua «value.isBlank», «value.trim», «phone.startsWith», «phone.substring», «phone.matches».
     * Đầu vào gồm «value» (String).
     * Trả về «String» với các giá trị trực tiếp như «phone».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(value == null || value.isBlank()) → trả về sớm», «(!phone.matches(…)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «PhoneVerificationService.requiresVerification», «PhoneVerificationService.send», «PhoneVerificationService.verify».
     */
    public static String normalize(String value) {
        if (value==null || value.isBlank()) return "";
        String phone=value.trim().replaceAll("[\\s.-]", "");
        if (phone.startsWith("+84")) phone="0"+phone.substring(3);
        if (!phone.matches("0[35789][0-9]{8}")) throw new BadRequestException("Số điện thoại Việt Nam không hợp lệ.");
        return phone;
    }
    /*
     * Thao tác chính đi qua «user.getAuthProvider», «user.getGoogleSubject», «phone.isBlank», «normalize», «user.getPhoneNumber».
     * Đầu vào gồm «user» (User), «phone» · điện thoại (String).
     * Trả về «boolean».
     */
    public static boolean requiresVerification(User user, String phone) {
        return ("GOOGLE".equalsIgnoreCase(user.getAuthProvider()) || user.getGoogleSubject()!=null)
            && !phone.isBlank() && !Objects.equals(normalize(user.getPhoneNumber()),phone);
    }
    /*
     * Thao tác chính đi qua «users.findForRegistrationUpdate».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «User».
     * Điểm gọi trong mã gồm «PhoneVerificationService.send», «PhoneVerificationService.verify», «PhoneVerificationService.saveVerifiedPhone».
     * H08304 · users.
     */
    private User locked(Integer id) {return users.findForRegistrationUpdate(id).orElseThrow(()->new ResourceNotFoundException("Không tìm thấy tài khoản."));}
    /*
     * Thao tác chính đi qua «phone.substring», «users.findByPhoneNumber», «u.getUserId», «user.getUserId».
     * Đầu vào gồm «user» (User), «phone» · điện thoại (String).
     * Có nhánh phát sinh «BadRequestException».
     * Điểm gọi trong mã gồm «PhoneVerificationService.send», «PhoneVerificationService.consume».
     * H08305 · users.
     */
    private void available(User user,String phone) {
        String international="+84"+phone.substring(1);
        if (users.findByPhoneNumber(phone).filter(u->!u.getUserId().equals(user.getUserId())).isPresent()
            || users.findByPhoneNumber(international).filter(u->!u.getUserId().equals(user.getUserId())).isPresent())
            throw new BadRequestException("Số điện thoại này đã được sử dụng.");
    }
    /*
     * Thao tác chính đi qua «locked», «normalize», «phone.isBlank», «phone.equals», «user.getPhoneNumber».
     * Đầu vào gồm «userId» · tài khoản (Integer), «value» (String).
     * Trả về «Map<String, Object>» với các giá trị trực tiếp như «c».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «BadRequestException», «AppException».
     * Điểm dừng trong thân hàm gồm «(phone.isBlank() || phone.equals(normalize(user.getPhoneNumber())) && user.getPhoneVerifiedAt() != null) → dừng bằng ngoại lệ», «(challenge.getSentAt() != null && now.isBefore(challenge.getSentAt().plusSeconds(60))) → dừng bằng ngoại lệ», «(challenge.getSends() >= 10) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «PhoneVerificationController.send».
     * H08306 · phone_verifications.
     */
    @Transactional
    public Map<String,Object> send(Integer userId, String value) {
        User user=locked(userId);String phone=normalize(value);
        if (phone.isBlank() || phone.equals(normalize(user.getPhoneNumber())) && user.getPhoneVerifiedAt()!=null)
            throw new BadRequestException("Số điện thoại đã được xác minh hoặc chưa hợp lệ.");
        available(user,phone);
        Instant now=Instant.now();var challenge=challenges.findById(userId).orElseGet(()->{var c=new PhoneVerification();c.setUserId(userId);return c;});
        if(challenge.getSentAt()!=null && now.isBefore(challenge.getSentAt().plusSeconds(60)))
            throw new AppException("Vui lòng chờ 60 giây giữa hai lần gửi OTP.",HttpStatus.TOO_MANY_REQUESTS);
        if(challenge.getWindowStart()==null || !now.isBefore(challenge.getWindowStart().plusSeconds(86400))){challenge.setWindowStart(now);challenge.setSends(0);}
        if(challenge.getSends()>=10) throw new AppException("Bạn đã đạt giới hạn 10 lần gửi OTP trong 24 giờ. Vui lòng thử lại sau.",HttpStatus.TOO_MANY_REQUESTS);
        var sent=provider.send("+84"+phone.substring(1));
        String sid=sent.reference();
        // A provider may reuse the same verification on resend. Do not reset its failed-attempt budget.
        if(!sid.equals(challenge.getProviderSid())) challenge.setAttempts(0);
        challenge.setOtpHash(sent.codeHash());
        challenge.setPhone(phone);challenge.setProviderSid(sid);challenge.setSentAt(now);challenge.setExpiresAt(now.plusSeconds(300));challenge.setVerifiedAt(null);challenge.setSends(challenge.getSends()+1);
        challenges.save(challenge);
        return Map.of("phoneNumber",phone,"expiresAt",challenge.getExpiresAt(),"resendAt",now.plusSeconds(60));
    }
    /*
     * Thao tác chính đi qua «locked», «normalize», «Instant.now», «challenges.findById», «phone.equals».
     * Đầu vào gồm «userId» · tài khoản (Integer), «value» (String), «code» · mã (String).
     * Trả về «Map<String, Object>».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm dừng trong thân hàm gồm «(challenge.getVerifiedAt() != null) → trả về sớm», «(challenge.getAttempts() >= 5) → trả về sớm».
     * Điểm gọi trong mã gồm «PhoneVerificationController.verify».
     * H08307 · phone_verifications.
     */
    @Transactional
    public Map<String,Object> verify(Integer userId,String value,String code) {
        locked(userId);String phone=normalize(value);Instant now=Instant.now();
        var challenge=challenges.findById(userId).orElse(null);
        if(challenge==null || !phone.equals(challenge.getPhone()) || challenge.getExpiresAt()==null || !now.isBefore(challenge.getExpiresAt()) || challenge.getProviderSid()==null)
            return Map.of("verified",false,"message","Mã OTP đã hết hạn hoặc không khớp số điện thoại. Vui lòng gửi lại mã.");
        if(challenge.getVerifiedAt()!=null) return Map.of("verified",true);
        if(challenge.getAttempts()>=5) return Map.of("verified",false,"message","Bạn đã nhập sai quá 5 lần. Vui lòng yêu cầu mã mới sau khi hết thời gian chờ.");
        boolean approved=challenge.getOtpHash()!=null ? encoder.matches(code,challenge.getOtpHash()) : provider.check(challenge.getProviderSid(),code);
        challenge.setAttempts(challenge.getAttempts()+1);
        if(approved){challenge.setVerifiedAt(now);challenge.setExpiresAt(now.plusSeconds(300));challenge.setOtpHash(null);}
        challenges.save(challenge);
        // Return an error result instead of throwing, so failed attempts commit.
        return approved?Map.of("verified",true):Map.of("verified",false,"message","Mã OTP không đúng hoặc đã hết hạn. Vui lòng kiểm tra lại.");
    }
    /*
     * Thao tác chính đi qua «locked», «normalize», «phone.isBlank», «consume», «user.setPhoneNumber».
     * Đầu vào gồm «userId» · tài khoản (Integer), «value» (String).
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(phone.isBlank()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «PhoneVerificationController.confirm».
     */
    /** Called inside the profile transaction while holding the same user lock. */
    @Transactional
    public void saveVerifiedPhone(Integer userId,String value){
        var user=locked(userId);String phone=normalize(value);
        if(phone.isBlank())throw new BadRequestException("Vui lòng nhập số điện thoại hợp lệ.");
        consume(user,phone);user.setPhoneNumber(phone);users.save(user);
    }
    /*
     * Thao tác chính đi qua «available», «challenges.findById», «user.getUserId», «phone.equals», «challenge.getPhone».
     * Đầu vào gồm «user» (User), «phone» · điện thoại (String).
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «BadRequestException».
     * Điểm gọi trong mã gồm «PhoneVerificationService.saveVerifiedPhone», «AuthServiceImpl.updateProfile».
     * H08309 · phone_verifications.
     */
    @Transactional
    public void consume(User user,String phone) {
        available(user,phone);
        var challenge=challenges.findById(user.getUserId()).orElse(null);
        if(challenge==null || !phone.equals(challenge.getPhone()) || challenge.getVerifiedAt()==null || !Instant.now().isBefore(challenge.getExpiresAt()))
            throw new BadRequestException("Vui lòng xác minh OTP trước khi lưu số điện thoại mới.");
        user.setPhoneVerifiedAt(challenge.getVerifiedAt());
        challenge.setVerifiedAt(null);challenge.setProviderSid(null);challenge.setOtpHash(null);challenges.save(challenge);
    }
}
