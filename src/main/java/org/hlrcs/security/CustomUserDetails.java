/*
 * Module Tài khoản và phân quyền · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho tài khoản.
 * Phụ thuộc nội bộ gồm «User.java», «UserStatus.java».
 * Được tham chiếu từ «AdminOverviewController.java», «AuthServiceImpl.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CustomUserDetails», «getAuthorities», «getPassword», «getUsername», «isAccountNonExpired», «isAccountNonLocked», «isCredentialsNonExpired».
 * CustomUserDetails.java · F01713 · docs/modules/M06.md.
 */
package org.hlrcs.security;

import lombok.Getter;
import org.hlrcs.entity.User;
import org.hlrcs.entity.enums.UserStatus;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

/* Cung cấp «CustomUserDetails» trong phạm vi tài khoản. */
@Getter
public class CustomUserDetails implements UserDetails {

    private final User user;
    private final List<String> capabilities;
    private final Collection<? extends GrantedAuthority> authorities;

    /*
     * Khởi tạo «CustomUserDetails» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «user» (User), «capabilities» (List<String>).
     * Thao tác chính đi qua «user.getRole», «auths.add».
     */
    public CustomUserDetails(User user, List<String> capabilities) {
        this.user = user;
        this.capabilities = capabilities != null ? capabilities : new ArrayList<>();

        List<GrantedAuthority> auths = new ArrayList<>();
        // Role authority: ROLE_USER, ROLE_ROOM_HOST, ROLE_STAFF, ROLE_ADMIN
        if (user.getRole() != null) {
            auths.add(new SimpleGrantedAuthority("ROLE_" + user.getRole().name()));
        }

        // Capability authorities
        for (String cap : this.capabilities) {
            auths.add(new SimpleGrantedAuthority("CAPABILITY_" + cap));
            auths.add(new SimpleGrantedAuthority(cap));
        }

        this.authorities = auths;
    }

    /*
     * Đọc hoặc tra cứu «getAuthorities» trong phạm vi tài khoản.
     * Trả về «Collection<? extends GrantedAuthority>» với các giá trị trực tiếp như «authorities».
     */
    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return authorities;
    }

    /*
     * Thao tác chính đi qua «user.getPasswordHash».
     * Trả về «String».
     */
    @Override
    public String getPassword() {
        return user.getPasswordHash();
    }

    /*
     * Thao tác chính đi qua «user.getEmail».
     * Trả về «String».
     */
    @Override
    public String getUsername() {
        return user.getEmail();
    }

    /*
     * Kiểm tra điều kiện «isAccountNonExpired» trong phạm vi tài khoản.
     * Trả về «boolean» với các giá trị trực tiếp như «true».
     */
    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    /*
     * Thao tác chính đi qua «user.getStatus».
     * Trả về «boolean».
     */
    @Override
    public boolean isAccountNonLocked() {
        return user.getStatus() == UserStatus.ACTIVE;
    }

    /*
     * Kiểm tra điều kiện «isCredentialsNonExpired» trong phạm vi tài khoản.
     * Trả về «boolean» với các giá trị trực tiếp như «true».
     */
    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    /*
     * Thao tác chính đi qua «user.getStatus».
     * Trả về «boolean».
     */
    @Override
    public boolean isEnabled() {
        return user.getStatus() == UserStatus.ACTIVE;
    }
}
