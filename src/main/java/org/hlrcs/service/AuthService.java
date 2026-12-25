/*
 * Module Tài khoản và phân quyền · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho tài khoản và xác thực · dịch vụ.
 * Phụ thuộc nội bộ gồm «ChangePasswordRequest.java», «GoogleLoginRequest.java», «LoginRequest.java», «RegisterRequest.java», «UpdateProfileRequest.java», «AuthResponse.java», «UserProfileResponse.java».
 * Được tham chiếu từ «HostPlanConfiguration.java», «AuthController.java», «CommunityRealtimeController.java», «GoogleBrowserSignInController.java», «HostPlanController.java», «MessagingHubController.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «AuthService», «register», «login», «loginWithGoogle», «loginWithVerifiedGoogleUser», «logout», «getCurrentUser».
 * AuthService.java · F01725 · docs/modules/M06.md.
 */
package org.hlrcs.service;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.hlrcs.dto.request.ChangePasswordRequest;
import org.hlrcs.dto.request.GoogleLoginRequest;
import org.hlrcs.dto.request.LoginRequest;
import org.hlrcs.dto.request.RegisterRequest;
import org.hlrcs.dto.request.UpdateProfileRequest;
import org.hlrcs.dto.response.AuthResponse;
import org.hlrcs.dto.response.UserProfileResponse;
import org.hlrcs.entity.User;
import org.hlrcs.security.GoogleUserInfo;

/* Định nghĩa giao diện mà các thành phần xử lý tài khoản và xác thực · dịch vụ dùng chung. */
public interface AuthService {

    /*
     * Tạo hoặc ghi nhận «register» trong phạm vi tài khoản và xác thực · dịch vụ.
     * Đầu vào gồm «request» · yêu cầu (RegisterRequest).
     * Trả về «AuthResponse».
     * Điểm gọi trong mã gồm «AuthController.register».
     */
    AuthResponse register(RegisterRequest request);

    /*
     * Xử lý «login» trong phạm vi tài khoản và xác thực · dịch vụ.
     * Đầu vào gồm «request» · yêu cầu (LoginRequest).
     * Trả về «AuthResponse».
     * Điểm gọi trong mã gồm «AuthController.login».
     */
    AuthResponse login(LoginRequest request);

    /*
     * Xử lý «loginWithGoogle» trong phạm vi Google.
     * Đầu vào gồm «request» · yêu cầu (GoogleLoginRequest).
     * Trả về «AuthResponse».
     * Điểm gọi trong mã gồm «AuthController.googleLogin».
     */
    AuthResponse loginWithGoogle(GoogleLoginRequest request);
    /*
     * Xử lý «loginWithVerifiedGoogleUser» trong phạm vi Google · tài khoản.
     * Đầu vào gồm «googleUser» (GoogleUserInfo).
     * Trả về «AuthResponse».
     * Điểm gọi trong mã gồm «GoogleBrowserSignInController.redeem».
     */
    AuthResponse loginWithVerifiedGoogleUser(GoogleUserInfo googleUser);

    /*
     * Xử lý «logout» trong phạm vi tài khoản và xác thực · dịch vụ.
     * Đầu vào gồm «request» · yêu cầu (HttpServletRequest), «response» · phản hồi (HttpServletResponse).
     * Điểm gọi trong mã gồm «AuthController.logout».
     */
    void logout(HttpServletRequest request, HttpServletResponse response);

    /*
     * Đọc hoặc tra cứu «getCurrentUser» trong phạm vi tài khoản.
     * Trả về «User».
     * Điểm gọi trong mã gồm «HostPlanConfiguration.addInterceptors», «HostPlanConfiguration.preHandle», «CommunityRealtimeController.events».
     */
    User getCurrentUser();

    /*
     * Thao tác chính đi qua «getCurrentUser».
     * Trả về «User».
     * Điểm gọi trong mã gồm «RealtimeController.session», «CommunityCommentHistoryService.history», «CommunityCommentService.optionalCurrentUser».
     */
    default User getCurrentUserOrNull() {
        return getCurrentUser();
    }

    /*
     * Đọc hoặc tra cứu «getProfile» trong phạm vi tài khoản và xác thực · dịch vụ.
     * Trả về «UserProfileResponse».
     * Điểm gọi trong mã gồm «AuthController.getCurrentUser», «PhoneVerificationController.send», «PhoneVerificationController.verify».
     */
    UserProfileResponse getProfile();

    /*
     * Đồng bộ hoặc cập nhật «updateProfile» trong phạm vi tài khoản và xác thực · dịch vụ.
     * Đầu vào gồm «request» · yêu cầu (UpdateProfileRequest).
     * Trả về «UserProfileResponse».
     * Điểm gọi trong mã gồm «AuthController.updateProfile».
     */
    UserProfileResponse updateProfile(UpdateProfileRequest request);

    /*
     * Xử lý «changePassword» trong phạm vi mật khẩu.
     * Đầu vào gồm «request» · yêu cầu (ChangePasswordRequest).
     * Điểm gọi trong mã gồm «AuthController.changePassword».
     */
    void changePassword(ChangePasswordRequest request);
}
