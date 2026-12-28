/*
 * Module Tài khoản và phân quyền · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho xác thực và phân quyền.
 * Phụ thuộc nội bộ gồm «CustomAccessDeniedHandler.java», «CustomUserDetailsService.java», «JwtAuthenticationEntryPoint.java», «JwtAuthenticationFilter.java».
 * Điểm đọc đầu tiên gồm «SecurityConfig», «passwordEncoder», «authenticationProvider», «authenticationManager», «corsConfigurationSource», «addHttpsOrigin», «securityFilterChain».
 * SecurityConfig.java · F01339 · docs/modules/M06.md.
 */
package org.hlrcs.configuration;

import org.hlrcs.security.CustomAccessDeniedHandler;
import org.hlrcs.security.CustomUserDetailsService;
import org.hlrcs.security.JwtAuthenticationEntryPoint;
import org.hlrcs.security.JwtAuthenticationFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.net.URI;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/*
 * Cung cấp «SecurityConfig» trong phạm vi xác thực và phân quyền.
 * Spring đọc cấu hình này khi dựng application context.
 */
@Configuration
@EnableWebSecurity
@EnableMethodSecurity(prePostEnabled = true)
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final JwtAuthenticationEntryPoint jwtAuthenticationEntryPoint;
    private final CustomAccessDeniedHandler customAccessDeniedHandler;
    private final CustomUserDetailsService customUserDetailsService;
    @Value("${app.google.mobile-browser-origin:}")
    private String googleMobileBrowserOrigin;
    @Value("${app.contract-signing.public-url:}")
    private String contractSigningPublicUrl;
    @Value("${app.public-base-url:}")
    private String publicBaseUrl;

    /*
     * Khởi tạo «SecurityConfig» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «jwtAuthenticationFilter» (JwtAuthenticationFilter), «jwtAuthenticationEntryPoint» (JwtAuthenticationEntryPoint), «customAccessDeniedHandler» (CustomAccessDeniedHandler), «customUserDetailsService» (CustomUserDetailsService).
     */
    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter,
                          JwtAuthenticationEntryPoint jwtAuthenticationEntryPoint,
                          CustomAccessDeniedHandler customAccessDeniedHandler,
                          CustomUserDetailsService customUserDetailsService) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
        this.jwtAuthenticationEntryPoint = jwtAuthenticationEntryPoint;
        this.customAccessDeniedHandler = customAccessDeniedHandler;
        this.customUserDetailsService = customUserDetailsService;
    }

    /*
     * Xử lý «passwordEncoder» trong phạm vi mật khẩu.
     * Trả về «PasswordEncoder».
     * Điểm gọi trong mã gồm «SecurityConfig.authenticationProvider».
     */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    /*
     * Thao tác chính đi qua «authProvider.setPasswordEncoder», «passwordEncoder».
     * Trả về «DaoAuthenticationProvider» với các giá trị trực tiếp như «authProvider».
     * Điểm gọi trong mã gồm «SecurityConfig.securityFilterChain».
     */
    @Bean
    public DaoAuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider(customUserDetailsService);
        authProvider.setPasswordEncoder(passwordEncoder());
        return authProvider;
    }

    /*
     * Thao tác chính đi qua «authConfig.getAuthenticationManager».
     * Đầu vào gồm «authConfig» (AuthenticationConfiguration).
     * Trả về «AuthenticationManager».
     */
    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration authConfig) throws Exception {
        return authConfig.getAuthenticationManager();
    }

    /*
     * Thao tác chính đi qua «addHttpsOrigin», «configuration.setAllowedOrigins», «configuration.setAllowedMethods», «Arrays.asList», «configuration.setAllowedHeaders».
     * Trả về «CorsConfigurationSource» với các giá trị trực tiếp như «source».
     * Điểm gọi trong mã gồm «SecurityConfig.securityFilterChain».
     */
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        var allowedOrigins = new ArrayList<>(List.of("http://localhost:5173", "http://127.0.0.1:5173"));
        addHttpsOrigin(allowedOrigins, contractSigningPublicUrl);
        configuration.setAllowedOrigins(allowedOrigins);
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(Arrays.asList("Authorization", "Content-Type", "X-Requested-With", "Accept", "X-Receipt-Token"));
        configuration.setAllowCredentials(true);
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/rental-contract-signing/**", new CorsConfiguration(configuration));
        addHttpsOrigin(allowedOrigins, publicBaseUrl);
        configuration.setAllowedOrigins(allowedOrigins);
        if (googleMobileBrowserOrigin != null && googleMobileBrowserOrigin.startsWith("https://")) {
            var googleBrowser = new CorsConfiguration();
            googleBrowser.setAllowedOrigins(List.of(googleMobileBrowserOrigin.trim().replaceFirst("/$", "")));
            googleBrowser.setAllowedMethods(List.of("POST"));
            googleBrowser.setAllowedHeaders(List.of("Content-Type", "Accept"));
            source.registerCorsConfiguration("/api/auth/google/mobile/browser/**", googleBrowser);
        }
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    /*
     * Thao tác chính đi qua «configuredUrl.isBlank», «URI.create», «configuredUrl.strip», «url.getScheme», «url.getHost».
     * Đầu vào gồm «allowedOrigins» (List<String>), «configuredUrl» (String).
     * Điểm dừng trong thân hàm gồm «(configuredUrl == null || configuredUrl.isBlank()) → trả về sớm».
     * Điểm gọi trong mã gồm «SecurityConfig.corsConfigurationSource».
     */
    private void addHttpsOrigin(List<String> allowedOrigins, String configuredUrl) {
        if (configuredUrl == null || configuredUrl.isBlank()) return;
        try {
            var url = URI.create(configuredUrl.strip());
            if ("https".equalsIgnoreCase(url.getScheme()) && url.getHost() != null && url.getUserInfo() == null) {
                var origin = "https://" + url.getRawAuthority();
                if (!allowedOrigins.contains(origin)) allowedOrigins.add(origin);
            }
        } catch (IllegalArgumentException ignored) {
            // Invalid URLs do not grant cross-origin access.
        }
    }

    /*
     * Áp dụng matcher theo thứ tự, tách API công khai khỏi khu vực chủ trọ, nhân viên và quản trị. JWT chạy trước bộ lọc tên đăng nhập và mật khẩu.
     * Đầu vào gồm «http» (HttpSecurity).
     * Trả về «SecurityFilterChain».
     * Thao tác chính đi qua «http.cors», «cors.configurationSource», «corsConfigurationSource», «csrf.disable», «session.sessionCreationPolicy».
     */
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(csrf -> csrf.disable())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint(jwtAuthenticationEntryPoint)
                        .accessDeniedHandler(customAccessDeniedHandler)
                )
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(org.springframework.http.HttpMethod.POST,"/api/live/session").permitAll()
                        .requestMatchers(org.springframework.http.HttpMethod.GET,"/api/live/stream").permitAll()
                        .requestMatchers(org.springframework.http.HttpMethod.DELETE,"/api/live/session").permitAll()
                        .requestMatchers(org.springframework.http.HttpMethod.GET,
                                "/api/public/houses/*/viewing-rooms", "/api/public/houses/*/viewing-rooms/*",
                                "/api/public/deposits/*", "/api/rooms/stream").permitAll()
                        .requestMatchers(org.springframework.http.HttpMethod.POST,
                                "/api/public/houses/*/deposits", "/api/webhook/sepay/*").permitAll()
                        .requestMatchers(org.springframework.http.HttpMethod.PATCH,
                                "/api/public/deposits/*/contact").permitAll()
                        .requestMatchers(org.springframework.http.HttpMethod.POST, "/api/contract-renewals/open", "/api/contract-renewals/respond").permitAll()
                        .requestMatchers(org.springframework.http.HttpMethod.POST, "/api/rental-contract-signing/open",
                                "/api/rental-contract-signing/signature/otp", "/api/rental-contract-signing/signature",
                                "/api/webhooks/bank-reconciliation/*").permitAll()
                        .requestMatchers(org.springframework.http.HttpMethod.POST, "/api/webhooks/payos/host-plans").permitAll()
                        .requestMatchers(org.springframework.http.HttpMethod.POST, "/api/webhooks/sepay/advertisements").permitAll()
                        .requestMatchers(org.springframework.http.HttpMethod.GET, "/api/advertisements/packages", "/api/advertisements/active").permitAll()
                        .requestMatchers(org.springframework.http.HttpMethod.POST, "/api/advertisements/events").permitAll()
                        .requestMatchers(org.springframework.http.HttpMethod.GET, "/api/public/collected-posts").permitAll()

                        .requestMatchers("/api/auth/profile/phone/**", "/api/auth/profile/password-reset/**").authenticated()
                        .requestMatchers(org.springframework.http.HttpMethod.GET, "/api/properties/search",
                                "/api/properties/location/nearby", "/api/properties/location/search",
                                "/api/properties/location/place", "/api/properties/location/reverse",
                                "/api/properties/*/room-types/*", "/api/properties/*/room-types/*/details",
                                "/api/properties/*/room-types/*/images/*").permitAll()
                        .requestMatchers(org.springframework.http.HttpMethod.GET, "/api/community/events", "/api/community/posts",
                                "/api/community/posts/feed", "/api/community/posts/feed/*",
                                "/api/community/posts/*/images/*", "/api/community/posts/*/videos/*",
                                "/api/community/posts/*/comments", "/api/community/posts/*/comments/*/replies",
                                "/api/community/posts/*/comments/*/history").permitAll()

                        .requestMatchers(org.springframework.http.HttpMethod.GET, "/api/services/*/ratings", "/api/services/*/ratings/*/images/*").permitAll()
                        .requestMatchers(org.springframework.http.HttpMethod.GET, "/api/services", "/api/services/*", "/api/services/*/image").permitAll()
                        .requestMatchers(
                                "/",
                                "/index.html",
                                "/login",
                                "/login.html",
                                "/register",
                                "/register.html",
                                "/profile",
                                "/profile.html",
                                "/css/**",
                                "/js/**",
                                "/images/**",
                                "/favicon.ico",
                                "/api/auth/**",
                                "/api/test/public",
                                "/api/public/properties",
                                "/api/public/properties/**",
                                "/error"
                        ).permitAll()
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")
                        .requestMatchers("/api/staff/**").hasAnyRole("STAFF", "ADMIN")
                        .requestMatchers("/api/host/**").hasAnyRole("ROOM_HOST", "ADMIN")
                        .anyRequest().authenticated()
                )
                .authenticationProvider(authenticationProvider())
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
