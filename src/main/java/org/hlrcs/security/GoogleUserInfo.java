/*
 * Module Tài khoản và phân quyền · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho Google · tài khoản.
 * Được tham chiếu từ «AuthService.java», «GoogleBrowserSignIn.java», «AuthServiceImpl.java», «GoogleBrowserSignInTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «GoogleUserInfo».
 * GoogleUserInfo.java · F01716 · docs/modules/M06.md.
 */
package org.hlrcs.security;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý Google · tài khoản. */
public record GoogleUserInfo(String subject, String email, String fullName, String avatar) {}
