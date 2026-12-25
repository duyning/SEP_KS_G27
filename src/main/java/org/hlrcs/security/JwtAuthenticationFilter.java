/*
 * Module Tài khoản và phân quyền · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho «JwtAuthenticationFilter».
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «MediaType.java», «CustomUserDetailsService.java», «JwtTokenProvider.java».
 * Được tham chiếu từ «SecurityConfig.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «JwtAuthenticationFilter», «doFilterInternal», «requiresPasswordChange», «getJwtFromRequest».
 * JwtAuthenticationFilter.java · F01718 · docs/modules/M06.md.
 */
package org.hlrcs.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.hlrcs.dto.response.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;

/*
 * Cung cấp «JwtAuthenticationFilter» trong phạm vi «JwtAuthenticationFilter».
 * Kế thừa «OncePerRequestFilter».
 */
@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtTokenProvider tokenProvider;
    private final CustomUserDetailsService customUserDetailsService;
    private final ObjectMapper objectMapper;

    /*
     * Khởi tạo «JwtAuthenticationFilter» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «tokenProvider» (JwtTokenProvider), «customUserDetailsService» (CustomUserDetailsService), «objectMapper» (ObjectMapper).
     */
    public JwtAuthenticationFilter(JwtTokenProvider tokenProvider, CustomUserDetailsService customUserDetailsService,
                                   ObjectMapper objectMapper) {
        this.tokenProvider = tokenProvider;
        this.customUserDetailsService = customUserDetailsService;
        this.objectMapper = objectMapper;
    }

    /*
     * Chỉ gắn danh tính khi tài khoản còn hoạt động và phiên còn hiệu lực. Lỗi đọc phiên xóa ngữ cảnh, còn tài khoản buộc đổi mật khẩu nhận 403 nếu đi ngoài các đường dẫn được phép.
     * Đầu vào gồm «request» · yêu cầu (HttpServletRequest), «response» · phản hồi (HttpServletResponse), «filterChain» (FilterChain).
     * Thao tác chính đi qua «getJwtFromRequest», «StringUtils.hasText», «tokenProvider.readClaims», «customUserDetailsService.loadUserByUsername», «claims.getSubject».
     */
    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        try {
            String jwt = getJwtFromRequest(request);

            if (StringUtils.hasText(jwt)) {
                var claims = tokenProvider.readClaims(jwt);
                var userDetails = customUserDetailsService.loadUserByUsername(claims.getSubject());
                if (userDetails.isEnabled() && tokenProvider.isCurrentSession(claims, userDetails.getUser())) {
                    UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                            userDetails, null, userDetails.getAuthorities());
                    authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

                    SecurityContextHolder.getContext().setAuthentication(authentication);
                }
            }
        } catch (Exception ex) {
            SecurityContextHolder.clearContext();
        }

        if (SecurityContextHolder.getContext().getAuthentication() instanceof UsernamePasswordAuthenticationToken auth
                && auth.getPrincipal() instanceof CustomUserDetails principal
                && principal.getUser().isPasswordChangeRequired() && requiresPasswordChange(request)) {
            response.setStatus(HttpStatus.FORBIDDEN.value());
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            response.setCharacterEncoding("UTF-8");
            objectMapper.writeValue(response.getWriter(), ApiResponse.error("Vui lòng đổi mật khẩu tạm thời trước khi tiếp tục."));
            return;
        }
        filterChain.doFilter(request, response);
    }

    /*
     * Giới hạn phiên dùng mật khẩu tạm vào xem hồ sơ, đổi mật khẩu và đăng xuất. Kiểm tra cả phương thức HTTP để tránh mở toàn bộ đường dẫn.
     * Đầu vào gồm «request» · yêu cầu (HttpServletRequest).
     * Trả về «boolean».
     * Thao tác chính đi qua «request.getRequestURI», «request.getContextPath», «request.getMethod».
     * Điểm gọi trong mã gồm «JwtAuthenticationFilter.doFilterInternal».
     */
    private static boolean requiresPasswordChange(HttpServletRequest request) {
        String path = request.getRequestURI().substring(request.getContextPath().length());
        return switch (path) {
            case "/api/auth/me" -> !"GET".equals(request.getMethod());
            case "/api/auth/change-password" -> !"PUT".equals(request.getMethod());
            case "/api/auth/logout" -> !"POST".equals(request.getMethod());
            default -> true;
        };
    }

    /*
     * Thao tác chính đi qua «request.getHeader», «StringUtils.hasText», «bearerToken.startsWith», «bearerToken.substring», «request.getCookies».
     * Đầu vào gồm «request» · yêu cầu (HttpServletRequest).
     * Trả về «String» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(StringUtils.hasText(bearerToken) && bearerToken.startsWith(…)) → trả về sớm», «(….equals(cookie.getName())) → trả về sớm».
     * Điểm gọi trong mã gồm «JwtAuthenticationFilter.doFilterInternal».
     */
    private String getJwtFromRequest(HttpServletRequest request) {
        String bearerToken = request.getHeader("Authorization");
        if (StringUtils.hasText(bearerToken) && bearerToken.startsWith("Bearer ")) {
            return bearerToken.substring(7);
        }

        if (request.getCookies() != null) {
            for (Cookie cookie : request.getCookies()) {
                if ("Authorization".equals(cookie.getName())) {
                    return cookie.getValue();
                }
            }
        }

        return null;
    }
}
