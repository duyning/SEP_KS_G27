/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Ánh xạ «RegistrationOtp» tới bảng «registration_otps».
 * Phụ thuộc nội bộ gồm «CommunityCommentHistoryService.java», «RoomSheetSyncService.java».
 * Được tham chiếu từ «RegistrationOtpRepository.java», «RegistrationOtpService.java», «RegistrationSmsTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RegistrationOtp».
 * RegistrationOtp.java · F01552 · docs/modules/M04.md. Bảng liên quan gồm registration_otps.
 */
package org.hlrcs.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

/* Biểu diễn bản ghi đăng ký · OTP được JPA ánh xạ tới bảng «registration_otps». */
@Entity
@Table(name = "registration_otps")
@Getter
@Setter
@NoArgsConstructor
public class RegistrationOtp {
    /* Định danh bản ghi trong bảng «registration_otps». */
    @Id
    @Column(length = 64)
    private String id;

    /* Lưu giá trị «version» trong cột «version». */
    @Version
    private Long version;

    /* Lưu giá trị «secretHash» trong cột «secret_hash». Chỉ tham chiếu giá trị qua luồng xử lý được phép. */
    @Column(length = 100)
    private String secretHash;

    /* Lưu giá trị «providerReference» trong cột «provider_reference». */
    @Column(length = 160)
    private String providerReference;

    /* Lưu giá trị «sentAt» trong cột «sent_at». Cột được khai báo không nhận NULL. */
    @Column(nullable = false)
    private Instant sentAt;

    /* Lưu giá trị «expiresAt» trong cột «expires_at». Cột được khai báo không nhận NULL. */
    @Column(nullable = false)
    private Instant expiresAt;

    /* Lưu giá trị «failedAttempts» trong cột «failed_attempts». Cột được khai báo không nhận NULL. */
    @Column(nullable = false)
    private int failedAttempts;

    /* Lưu giá trị «verified» trong cột «verified». Cột được khai báo không nhận NULL. */
    @Column(nullable = false)
    private boolean verified;

    /*
     * Khởi tạo «RegistrationOtp» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «id» · định danh (String).
     */
    public RegistrationOtp(String id) {
        this.id = id;
    }
}
