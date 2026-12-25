/*
 * Module Tài khoản và phân quyền · Backend Spring Boot.
 * Ánh xạ «PasswordResetChallenge» tới bảng «password_reset_challenges».
 * Được tham chiếu từ «PasswordResetChallengeRepository.java», «PasswordResetService.java», «PasswordRecoveryTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PasswordResetChallenge».
 * PasswordResetChallenge.java · F01530 · docs/modules/M06.md. Bảng liên quan gồm password_reset_challenges.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.Instant;

/* Biểu diễn bản ghi mật khẩu được JPA ánh xạ tới bảng «password_reset_challenges». */
@Entity
@Table(name = "password_reset_challenges")
@Getter @Setter @NoArgsConstructor
public class PasswordResetChallenge {
    /* Định danh bản ghi trong bảng «password_reset_challenges». */
    @Id @Column(length = 64) private String id;
    /* Lưu giá trị «version» trong cột «version». */
    @Version private Long version;
    // Snapshots bind the proof to an account and invalidate it after a password/session change.
    /* Lưu tài khoản trong cột «user_id». */
    private Integer userId;
    /* Lưu phiên trong cột «session_version». */
    private long sessionVersion;
    /* Lưu giá trị «secretHash» trong cột «secret_hash». Chỉ tham chiếu giá trị qua luồng xử lý được phép. */
    @Column(length = 100) private String secretHash;
    /* Lưu giá trị «providerReference» trong cột «provider_reference». */
    @Column(length = 160) private String providerReference;
    /* Lưu giá trị «sentAt» trong cột «sent_at». Cột được khai báo không nhận NULL. */
    @Column(nullable = false) private Instant sentAt;
    /* Lưu giá trị «expiresAt» trong cột «expires_at». Cột được khai báo không nhận NULL. */
    @Column(nullable = false) private Instant expiresAt;
    /* Lưu giá trị «windowStart» trong cột «window_start». Cột được khai báo không nhận NULL. */
    @Column(nullable = false) private Instant windowStart;
    /* Lưu giá trị «sends» trong cột «sends». */
    private int sends;
    /* Lưu giá trị «failedAttempts» trong cột «failed_attempts». */
    private int failedAttempts;
    /* Lưu giá trị «verified» trong cột «verified». */
    private boolean verified;
    /*
     * Khởi tạo «PasswordResetChallenge» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «id» · định danh (String).
     */
    public PasswordResetChallenge(String id) { this.id = id; }
}
