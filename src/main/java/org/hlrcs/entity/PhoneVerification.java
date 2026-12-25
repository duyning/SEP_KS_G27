/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Ánh xạ «PhoneVerification» tới bảng «phone_verifications».
 * Được tham chiếu từ «PhoneVerificationRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PhoneVerification».
 * PhoneVerification.java · F01533 · docs/modules/M04.md. Bảng liên quan gồm phone_verifications.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

/* Biểu diễn bản ghi điện thoại · xác minh được JPA ánh xạ tới bảng «phone_verifications». */
/** One account-bound challenge, shared across web/mobile API instances. No plaintext OTP is stored. */
@Entity
@Table(name = "phone_verifications")
@Getter @Setter @NoArgsConstructor
public class PhoneVerification {
    /* Định danh bản ghi trong bảng «phone_verifications». */
    @Id private Integer userId;
    /* Lưu điện thoại trong cột «phone». */
    @Column(length = 16) private String phone;
    /* Lưu giá trị «providerSid» trong cột «provider_sid». */
    @Column(length = 40) private String providerSid;
    /* Lưu OTP trong cột «otp_hash». */
    @Column(length = 100) private String otpHash;
    /* Lưu giá trị «sentAt» trong cột «sent_at». */
    private Instant sentAt;
    /* Lưu giá trị «expiresAt» trong cột «expires_at». */
    private Instant expiresAt;
    /* Lưu giá trị «verifiedAt» trong cột «verified_at». */
    private Instant verifiedAt;
    /* Lưu giá trị «windowStart» trong cột «window_start». */
    private Instant windowStart;
    /* Lưu giá trị «sends» trong cột «sends». */
    private int sends;
    /* Lưu giá trị «attempts» trong cột «attempts». */
    private int attempts;
}
