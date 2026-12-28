/*
 * Module Tài khoản và phân quyền · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho mật khẩu trong tầng repository.
 * Phụ thuộc nội bộ gồm «PasswordResetChallenge.java».
 * Được tham chiếu từ «PasswordResetService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PasswordResetChallengeRepository», «findLocked», «deleteExpiredBefore».
 * PasswordResetChallengeRepository.java · F01654 · docs/modules/M06.md.
 */
package org.hlrcs.repository;

import jakarta.persistence.LockModeType;
import org.hlrcs.entity.PasswordResetChallenge;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.time.Instant;
import java.util.Optional;

/* Cổng truy cập dữ liệu mật khẩu qua Spring Data. */
public interface PasswordResetChallengeRepository extends JpaRepository<PasswordResetChallenge, String> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findLocked».
     * Đầu vào gồm «id» · định danh (String @Param(…)).
     * Trả về «Optional<PasswordResetChallenge>».
     * Truy vấn khai báo riêng ràng buộc «id».
     * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
     * Điểm gọi trong mã gồm «PasswordResetService.send», «PasswordResetService.verify», «PasswordResetService.confirm».
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from PasswordResetChallenge c where c.id = :id")
    Optional<PasswordResetChallenge> findLocked(@Param("id") String id);
    /*
     * Gỡ hoặc kết thúc «deleteExpiredBefore» trong phạm vi mật khẩu.
     * Đầu vào gồm «cutoff» (Instant @Param(…)).
     * Truy vấn khai báo riêng ràng buộc «cutoff».
     * Điểm gọi trong mã gồm «PasswordResetService.deleteExpired».
     */
    @Modifying @Query("delete from PasswordResetChallenge c where c.expiresAt < :cutoff")
    void deleteExpiredBefore(@Param("cutoff") Instant cutoff);
}
