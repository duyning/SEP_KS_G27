/*
 * Module Tài khoản và phân quyền · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho «CustomAccessDeniedHandler».
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «MediaType.java».
 * Được tham chiếu từ «SecurityConfig.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CustomAccessDeniedHandler», «handle».
 * CustomAccessDeniedHandler.java · F01712 · docs/modules/M06.md.
 */
package org.hlrcs.security;

import tools.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.hlrcs.dto.response.ApiResponse;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;

/* Cung cấp «CustomAccessDeniedHandler» trong phạm vi «CustomAccessDeniedHandler». */
@Component
public class CustomAccessDeniedHandler implements AccessDeniedHandler {

    private final ObjectMapper objectMapper;

    /*
     * Khởi tạo «CustomAccessDeniedHandler» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «objectMapper» (ObjectMapper).
     */
    public CustomAccessDeniedHandler(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    /*
     * Thao tác chính đi qua «response.setContentType», «response.setCharacterEncoding», «response.setStatus», «ApiResponse.error», «response.getWriter».
     * Đầu vào gồm «request» · yêu cầu (HttpServletRequest), «response» · phản hồi (HttpServletResponse), «accessDeniedException» (AccessDeniedException).
     */
    @Override
    public void handle(HttpServletRequest request, HttpServletResponse response, AccessDeniedException accessDeniedException)
            throws IOException {
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");
        response.setStatus(HttpServletResponse.SC_FORBIDDEN);

        ApiResponse<Void> apiResponse = ApiResponse.error("Truy cập bị từ chối: Bạn không có quyền hạn truy cập tài nguyên này.");
        response.getWriter().write(objectMapper.writeValueAsString(apiResponse));
    }
}
