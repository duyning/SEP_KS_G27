package org.hlrcs.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hlrcs.entity.enums.UserRole;
import org.hlrcs.entity.enums.UserStatus;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {

    private String accessToken;
    @Builder.Default
    private String tokenType = "Bearer";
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
    private java.time.LocalDateTime createdAt;
    private UserRole role;
    private UserStatus status;
    private List<String> capabilities;
}
