/*
 * Module Tài khoản và phân quyền · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho tài khoản và xác thực · dịch vụ.
 * Phụ thuộc nội bộ gồm «ChangePasswordRequest.java», «GoogleLoginRequest.java», «LoginRequest.java», «RegisterRequest.java», «UpdateProfileRequest.java», «AuthResponse.java», «UserProfileResponse.java».
 * Điểm đọc đầu tiên gồm «AuthServiceImpl», «register», «login», «loginWithGoogle», «loginWithVerifiedGoogleUser», «logout», «getCurrentUser».
 * AuthServiceImpl.java · F01875 · docs/modules/M06.md. Bảng liên quan gồm users, user_capabilities.
 */
package org.hlrcs.service.impl;

import jakarta.servlet.http.Cookie;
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
import org.hlrcs.entity.enums.UserRole;
import org.hlrcs.entity.enums.UserStatus;
import org.hlrcs.exception.AppException;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.exception.FieldValidationException;
import org.hlrcs.exception.ResourceNotFoundException;
import org.hlrcs.repository.UserCapabilityRepository;
import org.hlrcs.repository.UserRepository;
import org.hlrcs.security.CustomUserDetails;
import org.hlrcs.security.GoogleTokenVerifier;
import org.hlrcs.security.GoogleUserInfo;
import org.hlrcs.security.JwtTokenProvider;
import org.hlrcs.service.AuthService;
import org.hlrcs.service.RegistrationContact;
import org.hlrcs.service.RegistrationOtpService;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import java.util.stream.Collectors;

/* Cung cấp «AuthServiceImpl» trong phạm vi tài khoản và xác thực · dịch vụ. */
@Service
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final UserCapabilityRepository userCapabilityRepository;
    @org.springframework.beans.factory.annotation.Autowired(required = false)
    @org.springframework.context.annotation.Lazy
    private org.hlrcs.service.PropertyGroupLifecycleService propertyGroupLifecycle;

    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;
    private final GoogleTokenVerifier googleTokenVerifier;
    private final RegistrationOtpService registrationOtp;
    private final org.hlrcs.service.PhoneVerificationService phoneVerification;

    /*
     * Khởi tạo «AuthServiceImpl» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «userRepository» (UserRepository), «userCapabilityRepository» (UserCapabilityRepository), «passwordEncoder» (PasswordEncoder), «authenticationManager» (AuthenticationManager), «tokenProvider» (JwtTokenProvider), «googleTokenVerifier» (GoogleTokenVerifier), «registrationOtp» (RegistrationOtpService), «phoneVerification» (org.hlrcs.service.PhoneVerificationService).
     */
    public AuthServiceImpl(UserRepository userRepository,
                           UserCapabilityRepository userCapabilityRepository,
                           PasswordEncoder passwordEncoder,
                           AuthenticationManager authenticationManager,
                           JwtTokenProvider tokenProvider,
                           GoogleTokenVerifier googleTokenVerifier,
                           RegistrationOtpService registrationOtp,
                           org.hlrcs.service.PhoneVerificationService phoneVerification) {

        this.userRepository = userRepository;
        this.userCapabilityRepository = userCapabilityRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.tokenProvider = tokenProvider;
        this.googleTokenVerifier = googleTokenVerifier;
        this.registrationOtp = registrationOtp;
        this.phoneVerification = phoneVerification;
    }

    /*
     * Chỉ nhận một kênh liên hệ. Mã xác nhận được tiêu thụ trước khi lưu. Sau khi ghi người dùng, đồng bộ nhóm theo email để người thuê đã có hợp đồng thấy đúng nhà trọ. Thao tác chính đi qua «request.getEmail», «request.getPhoneNumber», «RegistrationContact.parse», «contact.phone», «request.getPassword».
     * Đầu vào gồm «request» · yêu cầu (RegisterRequest).
     * Trả về «AuthResponse».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «FieldValidationException», «AppException».
     * Điểm dừng trong thân hàm gồm «(hasEmail == hasPhone) → dừng bằng ngoại lệ», «(contact.phone() != hasPhone) → dừng bằng ngoại lệ», «(request.getPassword().getBytes(StandardCharsets.UTF_8).length > 72) → dừng bằng ngoại lệ».
     * H09220 được tham chiếu từ AuthService.register · users.
     */
    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        boolean hasEmail = request.getEmail() != null && !request.getEmail().isBlank();
        boolean hasPhone = request.getPhoneNumber() != null && !request.getPhoneNumber().isBlank();
        if (hasEmail == hasPhone) {
            throw new FieldValidationException("identifier", "Vui lòng cung cấp một email hoặc một số điện thoại.");
        }
        RegistrationContact contact = RegistrationContact.parse(hasPhone ? request.getPhoneNumber() : request.getEmail());
        if (contact.phone() != hasPhone) {
            throw new FieldValidationException("identifier", "Email hoặc số điện thoại không hợp lệ.");
        }
        if (request.getPassword().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new FieldValidationException("password", "Mật khẩu vượt quá 72 byte.");
        }
        registrationOtp.consume(contact, request.getVerificationToken());

        User user = User.builder()
                .email(contact.accountEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName().trim())
                .phoneNumber(contact.phone() ? contact.identifier() : null)
                .phoneVerifiedAt(contact.phone() ? java.time.Instant.now() : null)
                .role(UserRole.USER)
                .status(UserStatus.ACTIVE)
                .authProvider("LOCAL")
                .build();

        User savedUser;
        try {
            savedUser = userRepository.saveAndFlush(user);
        } catch (DataIntegrityViolationException ex) {
            throw new AppException("Email hoặc số điện thoại đã được sử dụng.", HttpStatus.CONFLICT);
        }
        if (propertyGroupLifecycle != null) {
            try { propertyGroupLifecycle.syncForVerifiedUser(savedUser); } catch (Exception ignored) {}
        }

        String token = tokenProvider.generateTokenFromUser(savedUser);

        return AuthResponse.builder()
                .accessToken(token)
                .tokenType("Bearer")
                .userId(savedUser.getUserId())
                .email(savedUser.getEmail())
                .fullName(savedUser.getFullName())
                .phoneNumber(savedUser.getPhoneNumber())
                .googleAccount("GOOGLE".equalsIgnoreCase(savedUser.getAuthProvider()) || savedUser.getGoogleSubject()!=null)
                .phoneVerifiedAt(savedUser.getPhoneVerifiedAt())
                .role(savedUser.getRole())
                .status(savedUser.getStatus())
                .passwordChangeRequired(savedUser.isPasswordChangeRequired())
                .capabilities(List.of())
                .build();
    }

    /*
     * Xác thực qua AuthenticationManager rồi xét trạng thái tài khoản. Phản hồi mang hồ sơ và quyền để client dựng phiên sau khi đăng nhập. Thao tác chính đi qua «authenticationManager.authenticate», «request.getEmail», «request.getPassword», «SecurityContextHolder.getContext», «authentication.getPrincipal».
     * Đầu vào gồm «request» · yêu cầu (LoginRequest).
     * Trả về «AuthResponse».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(user.getStatus() != UserStatus.ACTIVE) → dừng bằng ngoại lệ».
     * H09221 được tham chiếu từ AuthService.login.
     */
    @Override
    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        /* Giao việc xác thực cho AuthenticationManager. Chỉ dùng danh tính đã được nhà cung cấp xác thực trả về khi tạo phiên. */
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail().trim().toLowerCase(), request.getPassword())
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        User user = userDetails.getUser();

        /* Tài khoản có thông tin đăng nhập đúng vẫn có thể bị vô hiệu hóa. Dừng trước lúc phát hành token. */
        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new AppException("Tài khoản của bạn đã bị vô hiệu hóa.", HttpStatus.FORBIDDEN);
        }

        String token = tokenProvider.generateToken(authentication);

        List<String> capabilities = userDetails.getCapabilities();

        return AuthResponse.builder()
                .accessToken(token)
                .tokenType("Bearer")
                .userId(user.getUserId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phoneNumber(user.getPhoneNumber())
                .googleAccount("GOOGLE".equalsIgnoreCase(user.getAuthProvider()) || user.getGoogleSubject()!=null)
                .phoneVerifiedAt(user.getPhoneVerifiedAt())
                .organization(user.getOrganization())
                .preferredArea(user.getPreferredArea())
                .avatar(user.getAvatar())
                .role(user.getRole())
                .status(user.getStatus())
                .passwordChangeRequired(user.isPasswordChangeRequired())
                .createdAt(user.getCreatedAt())
                .capabilities(capabilities)
                .build();
    }

    /*
     * Thao tác chính đi qua «loginWithVerifiedGoogleUser», «googleTokenVerifier.verifyToken», «request.idToken».
     * Đầu vào gồm «request» · yêu cầu (GoogleLoginRequest).
     * Trả về «AuthResponse».
     * Thực thi trong transaction do Spring quản lý.
     * H09222 được tham chiếu từ AuthService.loginWithGoogle.
     */
    @Override
    @Transactional
    public AuthResponse loginWithGoogle(GoogleLoginRequest request) {
        return loginWithVerifiedGoogleUser(googleTokenVerifier.verifyToken(request.idToken()));
    }

    /*
     * Thao tác chính đi qua «userRepository.findByGoogleSubject», «googleUser.subject», «googleUser.email», «userRepository.existsByEmail», «googleUser.fullName».
     * Đầu vào gồm «googleUser» (GoogleUserInfo).
     * Trả về «AuthResponse».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(userRepository.existsByEmail(email)) → dừng bằng ngoại lệ», «(user.getStatus() != UserStatus.ACTIVE) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «AuthServiceImpl.loginWithGoogle».
     * H09223 · users, user_capabilities.
     */
    @Override
    @Transactional
    public AuthResponse loginWithVerifiedGoogleUser(GoogleUserInfo googleUser) {
        User user = userRepository.findByGoogleSubject(googleUser.subject()).orElse(null);

        if (user == null) {
            String email = googleUser.email().trim().toLowerCase(Locale.ROOT);
            if (userRepository.existsByEmail(email)) {
                throw new AppException("Email này đã thuộc một tài khoản NestHub. Hãy dùng phương thức đăng nhập ban đầu hoặc liên hệ hỗ trợ.", HttpStatus.CONFLICT);
            }

            String fullName = googleUser.fullName();
            if (fullName == null || fullName.isBlank() || fullName.length() > 255) {
                fullName = email.substring(0, email.indexOf('@'));
            }

            user = User.builder()
                    .email(email)
                    .fullName(fullName.trim())
                    .avatar(googleUser.avatar())
                    .passwordHash(passwordEncoder.encode(UUID.randomUUID().toString()))
                    .role(UserRole.USER)
                    .status(UserStatus.ACTIVE)
                    .authProvider("GOOGLE")
                    .googleSubject(googleUser.subject())
                    .build();
            try {
                user = userRepository.saveAndFlush(user);
            } catch (DataIntegrityViolationException ex) {
                throw new AppException("Không thể tạo tài khoản Google. Vui lòng thử đăng nhập lại.", HttpStatus.CONFLICT);
            }
        } else if (user.getStatus() != UserStatus.ACTIVE) {
            throw new AppException("Tài khoản của bạn đã bị vô hiệu hóa.", HttpStatus.FORBIDDEN);
        }
        if (propertyGroupLifecycle != null) {
            try { propertyGroupLifecycle.syncForVerifiedUser(user); } catch (Exception ignored) {}
        }

        List<String> capabilities = userCapabilityRepository.findByUser_UserIdAndStatus(user.getUserId(), "ACTIVE")
                .stream()
                .filter(uc -> uc.getCapability() != null)
                .map(uc -> uc.getCapability().getCode())
                .collect(Collectors.toList());

        String token = tokenProvider.generateTokenFromUser(user);

        return AuthResponse.builder()
                .accessToken(token)
                .tokenType("Bearer")
                .userId(user.getUserId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phoneNumber(user.getPhoneNumber())
                .googleAccount("GOOGLE".equalsIgnoreCase(user.getAuthProvider()) || user.getGoogleSubject()!=null)
                .phoneVerifiedAt(user.getPhoneVerifiedAt())
                .organization(user.getOrganization())
                .preferredArea(user.getPreferredArea())
                .avatar(user.getAvatar())
                .role(user.getRole())
                .status(user.getStatus())
                .passwordChangeRequired(user.isPasswordChangeRequired())
                .createdAt(user.getCreatedAt())
                .capabilities(capabilities)
                .build();
    }

    /*
     * Thao tác chính đi qua «SecurityContextHolder.clearContext», «request.getCookies», «cookie.getName», «expiredCookie.setPath», «expiredCookie.setHttpOnly».
     * Đầu vào gồm «request» · yêu cầu (HttpServletRequest), «response» · phản hồi (HttpServletResponse).
     * H09224 được tham chiếu từ AuthService.logout.
     */
    @Override
    public void logout(HttpServletRequest request, HttpServletResponse response) {
        SecurityContextHolder.clearContext();

        // Xóa cookie Authorization nếu có
        if (request.getCookies() != null) {
            for (Cookie cookie : request.getCookies()) {
                if ("Authorization".equals(cookie.getName())) {
                    Cookie expiredCookie = new Cookie("Authorization", null);
                    expiredCookie.setPath("/");
                    expiredCookie.setHttpOnly(true);
                    expiredCookie.setMaxAge(0);
                    response.addCookie(expiredCookie);
                }
            }
        }
    }

    /*
     * Thao tác chính đi qua «SecurityContextHolder.getContext», «authentication.isAuthenticated», «authentication.getPrincipal», «customUserDetails.getUsername», «authentication.getName».
     * Trả về «User».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(authentication == null || !authentication.isAuthenticated() || ….equals(authentication.getPrincipal())) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «AuthServiceImpl.getProfile», «AuthServiceImpl.updateProfile».
     * H09225 · users.
     */
    @Override
    @Transactional(readOnly = true)
    public User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
            throw new AppException("Người dùng chưa đăng nhập hoặc token không hợp lệ", HttpStatus.UNAUTHORIZED);
        }

        String email;
        if (authentication.getPrincipal() instanceof CustomUserDetails customUserDetails) {
            email = customUserDetails.getUsername();
        } else {
            email = authentication.getName();
        }

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người dùng hiện tại"));
    }

    /*
     * Thao tác chính đi qua «SecurityContextHolder.getContext», «authentication.isAuthenticated», «authentication.getPrincipal», «customUserDetails.getUsername», «authentication.getName».
     * Trả về «User» với các giá trị trực tiếp như «null».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(authentication == null || !authentication.isAuthenticated() || ….equals(authentication.getPrincipal())) → trả về sớm».
     * H09226 được tham chiếu từ AuthService.getCurrentUserOrNull · users.
     */
    @Override
    @Transactional(readOnly = true)
    public User getCurrentUserOrNull() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
            return null;
        }
        String email;
        if (authentication.getPrincipal() instanceof CustomUserDetails customUserDetails) {
            email = customUserDetails.getUsername();
        } else {
            email = authentication.getName();
        }
        return userRepository.findByEmail(email).orElse(null);
    }

    /*
     * Thao tác chính đi qua «getCurrentUser», «userCapabilityRepository.findByUser_UserIdAndStatus», «user.getUserId», «uc.getCapability», «Collectors.toList».
     * Trả về «UserProfileResponse».
     * Thực thi trong transaction chỉ đọc.
     * H09227 được tham chiếu từ AuthService.getProfile · user_capabilities.
     */
    @Override
    @Transactional(readOnly = true)
    public UserProfileResponse getProfile() {
        User user = getCurrentUser();

        List<String> capabilities = userCapabilityRepository.findByUser_UserIdAndStatus(user.getUserId(), "ACTIVE")
                .stream()
                .filter(uc -> uc.getCapability() != null)
                .map(uc -> uc.getCapability().getCode())
                .collect(Collectors.toList());

        return UserProfileResponse.builder()
                .userId(user.getUserId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phoneNumber(user.getPhoneNumber())
                .googleAccount("GOOGLE".equalsIgnoreCase(user.getAuthProvider()) || user.getGoogleSubject()!=null)
                .phoneVerifiedAt(user.getPhoneVerifiedAt())
                .organization(user.getOrganization())
                .preferredArea(user.getPreferredArea())
                .avatar(user.getAvatar())
                .role(user.getRole())
                .status(user.getStatus())
                .passwordChangeRequired(user.isPasswordChangeRequired())
                .createdAt(user.getCreatedAt())
                .capabilities(capabilities)
                .build();
    }

    /*
     * Thao tác chính đi qua «userRepository.findForRegistrationUpdate», «getCurrentUser», «request.getFullName», «user.setFullName», «request.getPhoneNumber».
     * Đầu vào gồm «request» · yêu cầu (UpdateProfileRequest).
     * Trả về «UserProfileResponse».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «BadRequestException».
     * H09228 được tham chiếu từ AuthService.updateProfile · users, user_capabilities.
     */
    @Override
    @Transactional
    public UserProfileResponse updateProfile(UpdateProfileRequest request) {
        User user = userRepository.findForRegistrationUpdate(getCurrentUser().getUserId()).orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài khoản."));

        if (request.getFullName() != null && !request.getFullName().isBlank()) {
            user.setFullName(request.getFullName().trim());
        }

        if (request.getPhoneNumber() != null && !request.getPhoneNumber().isBlank()) {
            String newPhone = org.hlrcs.service.PhoneVerificationService.normalize(request.getPhoneNumber());
            if (org.hlrcs.service.PhoneVerificationService.requiresVerification(user, newPhone)) {
                phoneVerification.consume(user,newPhone);
            } else if (!newPhone.equals(org.hlrcs.service.PhoneVerificationService.normalize(user.getPhoneNumber()))) {
                user.setPhoneVerifiedAt(null);
            }
            if (userRepository.existsByPhoneNumberInAndUserIdNot(
                    RegistrationContact.parse(newPhone).phoneVariants(), user.getUserId())) {
                throw new BadRequestException("Số điện thoại này đã được sử dụng bởi tài khoản khác: " + newPhone);
            }
            user.setPhoneNumber(newPhone);
        }

        if (request.getOrganization() != null) user.setOrganization(request.getOrganization().trim());
        if (request.getPreferredArea() != null) user.setPreferredArea(request.getPreferredArea().trim());
        if (request.getAvatar() != null) {
            validateAvatar(request.getAvatar());
            user.setAvatar(request.getAvatar());
        }
        User updatedUser = userRepository.save(user);

        List<String> capabilities = userCapabilityRepository.findByUser_UserIdAndStatus(updatedUser.getUserId(), "ACTIVE")
                .stream()
                .filter(uc -> uc.getCapability() != null)
                .map(uc -> uc.getCapability().getCode())
                .collect(Collectors.toList());

        return UserProfileResponse.builder()
                .userId(updatedUser.getUserId())
                .email(updatedUser.getEmail())
                .fullName(updatedUser.getFullName())
                .phoneNumber(updatedUser.getPhoneNumber())
                .googleAccount("GOOGLE".equalsIgnoreCase(updatedUser.getAuthProvider()) || updatedUser.getGoogleSubject()!=null)
                .phoneVerifiedAt(updatedUser.getPhoneVerifiedAt())
                .organization(updatedUser.getOrganization())
                .preferredArea(updatedUser.getPreferredArea())
                .avatar(updatedUser.getAvatar())
                .role(updatedUser.getRole())
                .status(updatedUser.getStatus())
                .passwordChangeRequired(updatedUser.isPasswordChangeRequired())
                .createdAt(updatedUser.getCreatedAt())
                .capabilities(capabilities)
                .build();
    }

    /*
     * Thao tác chính đi qua «avatar.isEmpty», «avatar.matches», «java.util.Base64.getDecoder», «avatar.substring», «avatar.indexOf».
     * Đầu vào gồm «avatar» (String).
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(avatar.isEmpty()) → trả về sớm», «(!avatar.matches(…)) → dừng bằng ngoại lệ», «(bytes.length > 2621440) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «AuthServiceImpl.updateProfile».
     */
    private void validateAvatar(String avatar) {
        if (avatar.isEmpty()) return;
        if (!avatar.matches("^data:image/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$")) {
            throw new BadRequestException("Ảnh đại diện phải là JPG, PNG hoặc WebP hợp lệ");
        }
        try {
            byte[] bytes = java.util.Base64.getDecoder().decode(avatar.substring(avatar.indexOf(',') + 1));
            if (bytes.length > 2621440) throw new BadRequestException("Ảnh đại diện tối đa 2.5 MB");
            boolean valid = bytes.length >= 12 && (
                avatar.startsWith("data:image/png;") && bytes[0] == (byte) 0x89 && bytes[1] == 'P' && bytes[2] == 'N' && bytes[3] == 'G' && bytes[4] == 13 && bytes[5] == 10 && bytes[6] == 26 && bytes[7] == 10 ||
                avatar.startsWith("data:image/jpeg;") && bytes[0] == (byte) 0xff && bytes[1] == (byte) 0xd8 && bytes[2] == (byte) 0xff ||
                avatar.startsWith("data:image/webp;") && new String(bytes, 0, 4, java.nio.charset.StandardCharsets.US_ASCII).equals("RIFF") && new String(bytes, 8, 4, java.nio.charset.StandardCharsets.US_ASCII).equals("WEBP")
            );
            if (!valid) throw new BadRequestException("Nội dung ảnh đại diện không hợp lệ");
        } catch (IllegalArgumentException ex) {
            throw new BadRequestException("Nội dung ảnh đại diện không hợp lệ");
        }
    }

    /*
     * Thao tác chính đi qua «org.hlrcs.service.PasswordRules.validate», «request.getNewPassword», «SecurityContextHolder.getContext», «authentication.getPrincipal», «userRepository.findForRegistrationUpdate».
     * Đầu vào gồm «request» · yêu cầu (ChangePasswordRequest).
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «AppException», «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(authentication == null || !(authentication.getPrincipal() instanceof CustomUserDetails principal)) → dừng bằng ngoại lệ», «(user.getStatus() != UserStatus.ACTIVE || user.getSessionVersion() != principal.getUser().getSessionVersion()) → dừng bằng ngoại lệ», «(request.getOldPassword().equals(request.getNewPassword())) → dừng bằng ngoại lệ».
     * H09230 được tham chiếu từ AuthService.changePassword · users.
     */
    @Override
    @Transactional
    public void changePassword(ChangePasswordRequest request) {
        org.hlrcs.service.PasswordRules.validate(request.getNewPassword());
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof CustomUserDetails principal)) {
            throw new AppException("Phiên đăng nhập không còn hiệu lực.", HttpStatus.UNAUTHORIZED);
        }
        User user = userRepository.findForRegistrationUpdate(principal.getUser().getUserId())
                .orElseThrow(() -> new AppException("Phiên đăng nhập không còn hiệu lực.", HttpStatus.UNAUTHORIZED));
        /* So phiên hiện hành với principal. Nếu phiên đã bị thay thế, từ chối trước khi ghi mật khẩu mới. */
        if (user.getStatus() != UserStatus.ACTIVE || user.getSessionVersion() != principal.getUser().getSessionVersion()) {
            throw new AppException("Phiên đăng nhập không còn hiệu lực.", HttpStatus.UNAUTHORIZED);
        }

        if (request.getOldPassword().getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72
                || !passwordEncoder.matches(request.getOldPassword(), user.getPasswordHash())) {
            throw new BadRequestException("Mật khẩu hiện tại không chính xác");
        }

        if (request.getOldPassword().equals(request.getNewPassword())) {
            throw new BadRequestException("Mật khẩu mới không được trùng với mật khẩu cũ");
        }

        if (user.isPasswordChangeRequired()) {
            org.hlrcs.service.PasswordRules.validateInitialChange(request.getNewPassword());
            user.setPasswordChangeRequired(false);
        }
        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        /* Đổi phiên bản để các phiên còn giữ giá trị trước khi đổi mật khẩu không tiếp tục được chấp nhận. */
        user.setSessionVersion(user.getSessionVersion() + 1);
        userRepository.save(user);
    }
}
