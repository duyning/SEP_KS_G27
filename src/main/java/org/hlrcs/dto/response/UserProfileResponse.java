/*
 * Module Tài khoản và phân quyền · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho tài khoản.
 * Phụ thuộc nội bộ gồm «UserRole.java», «UserStatus.java».
 * Được tham chiếu từ «AuthController.java», «AuthService.java», «AuthServiceImpl.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «UserProfileResponse».
 * UserProfileResponse.java · F01493 · docs/modules/M06.md.
 */
package org.hlrcs.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hlrcs.entity.enums.UserRole;
import org.hlrcs.entity.enums.UserStatus;

import java.time.LocalDateTime;
import java.util.List;

/* Cung cấp «UserProfileResponse» trong phạm vi tài khoản. */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserProfileResponse {

    /* userId — khóa tham chiếu tài khoản. */
    private Integer userId;
    private String fullName;
    private String email;
    private String phoneNumber;
    private boolean googleAccount;
    private boolean passwordChangeRequired;
    private java.time.Instant phoneVerifiedAt;
    private String organization;
    private String preferredArea;
    private String avatar;
    private UserRole role;
    private UserStatus status;
    /* createdAt — mốc tạo bản ghi. */
    private LocalDateTime createdAt;
    private List<String> capabilities;
}
