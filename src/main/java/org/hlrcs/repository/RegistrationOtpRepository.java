/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho đăng ký · OTP trong tầng repository.
 * Phụ thuộc nội bộ gồm «RegistrationOtp.java».
 * Được tham chiếu từ «RegistrationOtpService.java», «RegistrationSmsTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RegistrationOtpRepository», «findLocked», «deleteExpiredBefore».
 * RegistrationOtpRepository.java · F01676 · docs/modules/M04.md.
 */
package org.hlrcs.repository;

import jakarta.persistence.LockModeType;
import org.hlrcs.entity.RegistrationOtp;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.Optional;

/* Cổng truy cập dữ liệu đăng ký · OTP qua Spring Data. */
public interface RegistrationOtpRepository extends JpaRepository<RegistrationOtp, String> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findLocked».
     * Đầu vào gồm «id» · định danh (String @Param(…)).
     * Trả về «Optional<RegistrationOtp>».
     * Truy vấn khai báo riêng ràng buộc «id».
     * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
     * Điểm gọi trong mã gồm «RegistrationOtpService.send», «RegistrationOtpService.verify», «RegistrationOtpService.consume».
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select otp from RegistrationOtp otp where otp.id = :id")
    Optional<RegistrationOtp> findLocked(@Param("id") String id);

    /*
     * Gỡ hoặc kết thúc «deleteExpiredBefore» trong phạm vi đăng ký · OTP.
     * Đầu vào gồm «cutoff» (Instant @Param(…)).
     * Truy vấn khai báo riêng ràng buộc «cutoff».
     * Điểm gọi trong mã gồm «RegistrationOtpService.deleteExpired».
     */
    @Modifying
    @Query("delete from RegistrationOtp otp where otp.expiresAt < :cutoff")
    void deleteExpiredBefore(@Param("cutoff") Instant cutoff);
}
