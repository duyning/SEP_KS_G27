/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho «WebMvcConfig».
 * Điểm đọc đầu tiên gồm «WebMvcConfig», «addViewControllers».
 * WebMvcConfig.java · F01343 · docs/modules/M04.md.
 */
package org.hlrcs.configuration;

import org.springframework.context.annotation.Configuration;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/*
 * Cung cấp «WebMvcConfig» trong phạm vi «WebMvcConfig».
 * Spring đọc cấu hình này khi dựng application context.
 */
@Configuration
public class WebMvcConfig implements WebMvcConfigurer {
    private final String frontendUrl;

    /*
     * Khởi tạo «WebMvcConfig» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «frontendUrl» (String @Value(…)).
     * Thao tác chính đi qua «frontendUrl.replaceAll».
     */
    public WebMvcConfig(@Value("${app.frontend-url:http://localhost:5173}") String frontendUrl) {
        this.frontendUrl = frontendUrl.replaceAll("/+$", "");
    }

    /*
     * Thao tác chính đi qua «registry.addRedirectViewController».
     * Đầu vào gồm «registry» (ViewControllerRegistry).
     */
    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        registry.addRedirectViewController("/", frontendUrl + "/login");
        registry.addRedirectViewController("/index.html", frontendUrl + "/account");
        registry.addRedirectViewController("/login", frontendUrl + "/login");
        registry.addRedirectViewController("/login.html", frontendUrl + "/login");
        registry.addRedirectViewController("/register", frontendUrl + "/register");
        registry.addRedirectViewController("/register.html", frontendUrl + "/register");
        registry.addRedirectViewController("/profile", frontendUrl + "/account");
        registry.addRedirectViewController("/profile.html", frontendUrl + "/account");
    }
}
