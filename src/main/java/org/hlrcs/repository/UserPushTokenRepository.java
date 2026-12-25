/*
 * Module Thông báo và realtime · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho tài khoản · thông báo đẩy · token trong tầng repository.
 * Phụ thuộc nội bộ gồm «UserPushToken.java».
 * Được tham chiếu từ «PushNotificationService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «UserPushTokenRepository», «findByUserIdAndActiveTrue», «findByToken», «deleteByUserIdAndToken».
 * UserPushTokenRepository.java · F01706 · docs/modules/M10.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.UserPushToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

/* Cổng truy cập dữ liệu tài khoản · thông báo đẩy · token qua Spring Data. */
public interface UserPushTokenRepository extends JpaRepository<UserPushToken, Long> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByUserIdAndActiveTrue».
     * Đầu vào gồm «userId» · tài khoản (Integer).
     * Trả về «List<UserPushToken>».
     * Điểm gọi trong mã gồm «PushNotificationService.activeTokens».
     */
    List<UserPushToken> findByUserIdAndActiveTrue(Integer userId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByToken».
     * Đầu vào gồm «token» (String).
     * Trả về «Optional<UserPushToken>».
     * Điểm gọi trong mã gồm «PushNotificationService.registerToken», «PushNotificationService.deactivateToken».
     */
    Optional<UserPushToken> findByToken(String token);
    /*
     * Gỡ hoặc kết thúc «deleteByUserIdAndToken» trong phạm vi tài khoản · token.
     * Đầu vào gồm «userId» · tài khoản (Integer), «token» (String).
     */
    void deleteByUserIdAndToken(Integer userId, String token);
}
