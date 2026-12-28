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

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter,
                          JwtAuthenticationEntryPoint jwtAuthenticationEntryPoint,
                          CustomAccessDeniedHandler customAccessDeniedHandler,
                          CustomUserDetailsService customUserDetailsService) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
        this.jwtAuthenticationEntryPoint = jwtAuthenticationEntryPoint;
        this.customAccessDeniedHandler = customAccessDeniedHandler;
        this.customUserDetailsService = customUserDetailsService;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public DaoAuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider(customUserDetailsService);
        authProvider.setPasswordEncoder(passwordEncoder());
        return authProvider;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration authConfig) throws Exception {
        return authConfig.getAuthenticationManager();
    }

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
                        .requestMatchers(org.springframework.http.HttpMethod.POST, "/api/rental-contract-signing/open",
                                "/api/rental-contract-signing/signature/otp", "/api/rental-contract-signing/signature",
                                "/api/webhooks/bank-reconciliation/*").permitAll()
                        .requestMatchers(org.springframework.http.HttpMethod.POST, org.hlrcs.service.RoomSheetSyncService.WEBHOOK_PATH).permitAll()
                        .requestMatchers(org.springframework.http.HttpMethod.POST, "/api/webhooks/payos/host-plans").permitAll()
                        .requestMatchers(org.springframework.http.HttpMethod.GET, "/api/public/collected-posts").permitAll()

                        .requestMatchers("/api/auth/profile/phone/**", "/api/auth/profile/password-reset/**").authenticated()
                        // Cho phép khách tìm phòng và sử dụng các API vị trí trước khi đăng nhập.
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
