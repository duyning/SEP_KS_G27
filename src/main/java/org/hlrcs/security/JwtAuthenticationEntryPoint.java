/*
 * Module Tài khoản và phân quyền · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho «JwtAuthenticationEntryPoint».
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «MediaType.java».
 * Được tham chiếu từ «SecurityConfig.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «JwtAuthenticationEntryPoint», «commence».
 * JwtAuthenticationEntryPoint.java · F01717 · docs/modules/M06.md.
 */
package org.hlrcs.security;

import tools.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.hlrcs.dto.response.ApiResponse;
import org.springframework.http.MediaType;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;

import java.io.IOException;

/* Cung cấp «JwtAuthenticationEntryPoint» trong phạm vi «JwtAuthenticationEntryPoint». */
@Component
public class JwtAuthenticationEntryPoint implements AuthenticationEntryPoint {

    private final ObjectMapper objectMapper;

    /*
     * Khởi tạo «JwtAuthenticationEntryPoint» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «objectMapper» (ObjectMapper).
     */
    public JwtAuthenticationEntryPoint(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    /*
     * Thao tác chính đi qua «response.setContentType», «response.setCharacterEncoding», «response.setStatus», «ApiResponse.error», «response.getWriter».
     * Đầu vào gồm «request» · yêu cầu (HttpServletRequest), «response» · phản hồi (HttpServletResponse), «authException» (AuthenticationException).
     */
    @Override
    public void commence(HttpServletRequest request, HttpServletResponse response, AuthenticationException authException)
            throws IOException {
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");
        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);

        ApiResponse<Void> apiResponse = ApiResponse.error("Yêu cầu xác thực: Vui lòng đăng nhập để tiếp tục truy cập.");
        response.getWriter().write(objectMapper.writeValueAsString(apiResponse));
    }
}
