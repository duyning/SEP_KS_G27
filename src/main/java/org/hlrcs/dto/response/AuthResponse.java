/*
 * Module Tài khoản và phân quyền · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho tài khoản và xác thực.
 * Phụ thuộc nội bộ gồm «UserRole.java», «UserStatus.java».
 * Được tham chiếu từ «AuthController.java», «GoogleBrowserSignInController.java», «AuthService.java», «AuthServiceImpl.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «AuthResponse».
 * AuthResponse.java · F01481 · docs/modules/M06.md.
 */
package org.hlrcs.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hlrcs.entity.enums.UserRole;
import org.hlrcs.entity.enums.UserStatus;

import java.util.List;

/* Cung cấp «AuthResponse» trong phạm vi tài khoản và xác thực. */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {

    private String accessToken;
    @Builder.Default
    private String tokenType = "Bearer";
    /* userId — khóa tham chiếu tài khoản. */
    private Integer userId;
    private String email;
    private String fullName;
    private String phoneNumber;
    private boolean googleAccount;
    private boolean passwordChangeRequired;
    private java.time.Instant phoneVerifiedAt;
    private String organization;
    private String preferredArea;
    private String avatar;
    /* createdAt — mốc tạo bản ghi. */
    private java.time.LocalDateTime createdAt;
    private UserRole role;
    private UserStatus status;
    private List<String> capabilities;
}
