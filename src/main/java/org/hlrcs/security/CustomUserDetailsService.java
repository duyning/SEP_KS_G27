/*
 * Module Tài khoản và phân quyền · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho tài khoản · dịch vụ.
 * Phụ thuộc nội bộ gồm «Service.java», «User.java», «UserCapability.java», «UserCapabilityRepository.java», «UserRepository.java», «RegistrationContact.java».
 * Được tham chiếu từ «SecurityConfig.java», «JwtAuthenticationFilter.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CustomUserDetailsService», «loadUserByUsername», «findAlternatePhone».
 * CustomUserDetailsService.java · F01714 · docs/modules/M06.md. Bảng liên quan gồm users, user_capabilities.
 */
package org.hlrcs.security;

import org.hlrcs.entity.User;
import org.hlrcs.entity.UserCapability;
import org.hlrcs.repository.UserCapabilityRepository;
import org.hlrcs.repository.UserRepository;
import org.hlrcs.service.RegistrationContact;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/* Cung cấp «CustomUserDetailsService» trong phạm vi tài khoản · dịch vụ. */
@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;
    private final UserCapabilityRepository userCapabilityRepository;

    /*
     * Khởi tạo «CustomUserDetailsService» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «userRepository» (UserRepository), «userCapabilityRepository» (UserCapabilityRepository).
     */
    public CustomUserDetailsService(UserRepository userRepository, UserCapabilityRepository userCapabilityRepository) {
        this.userRepository = userRepository;
        this.userCapabilityRepository = userCapabilityRepository;
    }

    /*
     * Tìm bằng email và các dạng số điện thoại được hỗ trợ. Đọc thêm capability của tài khoản để Spring dựng principal dùng cho các bước kiểm tra tiếp theo. Thao tác chính đi qua «userRepository.findByEmail», «userRepository.findByPhoneNumber», «findAlternatePhone», «userCapabilityRepository.findByUser_UserIdAndStatus», «user.getUserId».
     * Đầu vào gồm «email» · địa chỉ thư điện tử (String).
     * Trả về «CustomUserDetails».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «JwtAuthenticationFilter.doFilterInternal».
     * H07430 · users, user_capabilities.
     */
    @Override
    @Transactional(readOnly = true)
    public CustomUserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        User user = userRepository.findByEmail(email)
                .or(() -> userRepository.findByPhoneNumber(email))
                .or(() -> findAlternatePhone(email))
                .orElseThrow(() -> new UsernameNotFoundException("Không tìm thấy người dùng với email: " + email));

        List<String> capabilities = userCapabilityRepository.findByUser_UserIdAndStatus(user.getUserId(), "ACTIVE")
                .stream()
                .filter(uc -> uc.getCapability() != null)
                .map(uc -> uc.getCapability().getCode())
                .collect(Collectors.toList());

        return new CustomUserDetails(user, capabilities);
    }

    /*
     * Thao tác chính đi qua «RegistrationContact.localPhone», «Optional.empty», «identifier.equals», «local.substring», «userRepository.findByPhoneNumber».
     * Đầu vào gồm «identifier» (String).
     * Trả về «Optional<User>».
     * Điểm dừng trong thân hàm gồm «(local == null) → trả về sớm».
     * Điểm gọi trong mã gồm «CustomUserDetailsService.loadUserByUsername».
     * H07431 · users.
     */
    private Optional<User> findAlternatePhone(String identifier) {
        String local = RegistrationContact.localPhone(identifier);
        if (local == null) return Optional.empty();
        String alternate = identifier.equals(local) ? "+84" + local.substring(1) : local;
        return userRepository.findByPhoneNumber(alternate);
    }
}
