/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Ánh xạ «User» tới bảng «users».
 * Phụ thuộc nội bộ gồm «UserRole.java», «UserStatus.java».
 * Được tham chiếu từ «DataInitializer.java», «MessagingHubController.java», «UserRepository.java», «CustomUserDetails.java», «CustomUserDetailsService.java», «JwtTokenProvider.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «User».
 * User.java · F01585 · docs/modules/M04.md. Bảng liên quan gồm users.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.DynamicUpdate;
import org.hlrcs.entity.enums.UserRole;
import org.hlrcs.entity.enums.UserStatus;

import java.time.LocalDateTime;

/* Biểu diễn bản ghi tài khoản được JPA ánh xạ tới bảng «users». */
@Entity
@DynamicUpdate
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    /* Định danh bản ghi trong bảng «users». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "user_id")
    private Integer userId;

    /* Lưu họ tên trong cột «full_name». */
    @Column(name = "full_name")
    private String fullName;

    /* Lưu địa chỉ thư điện tử trong cột «email». Cột được khai báo không nhận NULL. */
    @Column(name = "email", nullable = false, unique = true)
    private String email;

    /* Lưu điện thoại trong cột «phone_number». */
    @Column(name = "phone_number")
    private String phoneNumber;

    /* Lưu điện thoại trong cột «phone_verified_at». */
    private java.time.Instant phoneVerifiedAt;

    /* Lưu mật khẩu trong cột «password_hash». Cột được khai báo không nhận NULL. Chỉ tham chiếu giá trị qua luồng xử lý được phép. */
    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    /* Lưu giá trị «role» trong cột «role». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @Column(name = "role", nullable = false)
    private UserRole role;

    /* Lưu trạng thái trong cột «status». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private UserStatus status;

    /* Lưu phiên trong cột «session_version». Cột được khai báo không nhận NULL. */
    @Column(name = "session_version", nullable = false, columnDefinition = "BIGINT DEFAULT 0")
    private long sessionVersion;

    /* Lưu mật khẩu trong cột «password_change_required». Cột được khai báo không nhận NULL. Chỉ tham chiếu giá trị qua luồng xử lý được phép. */
    @Column(name = "password_change_required", nullable = false, columnDefinition = "BOOLEAN DEFAULT FALSE")
    private boolean passwordChangeRequired;

    /* Lưu giá trị «organization» trong cột «organization». */
    @Column(name = "organization", length = 255)
    private String organization;

    /* Lưu giá trị «preferredArea» trong cột «preferred_area». */
    @Column(name = "preferred_area", length = 255)
    private String preferredArea;

    /* Lưu giá trị «avatar» trong cột «avatar». */
    @Column(name = "avatar", columnDefinition = "MEDIUMTEXT")
    private String avatar;

    /* Lưu tài khoản và xác thực trong cột «auth_provider». */
    @Column(name = "auth_provider", length = 50)
    private String authProvider;

    /* Lưu Google trong cột «google_subject». */
    @Column(name = "google_subject", unique = true)
    private String googleSubject;

    /* Lưu thời điểm tạo trong cột «created_at». */
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
