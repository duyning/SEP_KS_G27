/*
 * Module Thông báo và realtime · Backend Spring Boot.
 * Ánh xạ «UserPushToken» tới bảng «user_push_tokens».
 * Được tham chiếu từ «UserPushTokenRepository.java», «PushNotificationService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «UserPushToken».
 * UserPushToken.java · F01588 · docs/modules/M10.md. Bảng liên quan gồm user_push_tokens.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

/*
 * Biểu diễn bản ghi tài khoản · thông báo đẩy · token được JPA ánh xạ tới bảng «user_push_tokens».
 * Khai báo ràng buộc duy nhất qua @Table. Xem tập cột trong annotation.
 */
@Entity
@Table(name = "user_push_tokens",
        uniqueConstraints = @UniqueConstraint(name = "uk_user_push_token", columnNames = {"token"}),
        indexes = @Index(name = "ix_user_push_token_user", columnList = "user_id,active"))
@Getter
@Setter
public class UserPushToken {
    /* Định danh bản ghi trong bảng «user_push_tokens». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /* Lưu tài khoản trong cột «user_id». Cột được khai báo không nhận NULL. */
    @Column(name = "user_id", nullable = false)
    private Integer userId;

    /* Lưu token trong cột «token». Cột được khai báo không nhận NULL. Chỉ tham chiếu giá trị qua luồng xử lý được phép. */
    @Column(name = "token", nullable = false, length = 255)
    private String token;

    /* Lưu giá trị «platform» trong cột «platform». Cột được khai báo không nhận NULL. */
    @Column(name = "platform", nullable = false, length = 20)
    private String platform;

    /* Lưu giá trị «deviceName» trong cột «device_name». */
    @Column(name = "device_name", length = 120)
    private String deviceName;

    /* Lưu giá trị «active» trong cột «active». Cột được khai báo không nhận NULL. */
    @Column(name = "active", nullable = false)
    private boolean active = true;

    /* Lưu thời điểm tạo trong cột «created_at». Cột được khai báo không nhận NULL. */
    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    /* Lưu thời điểm cập nhật trong cột «updated_at». Cột được khai báo không nhận NULL. */
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
