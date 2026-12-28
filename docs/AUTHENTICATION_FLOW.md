# Xác thực từ giao diện tới phiên đăng nhập

## 1. Tạo danh tính

[E02389 sendRegistrationOtp](../frontend/src/pages/AuthPage.jsx#L755) → [E02392 verifyRegistrationOtp](../frontend/src/pages/AuthPage.jsx#L796) → [E02386 handleRegisterSubmit](../frontend/src/pages/AuthPage.jsx#L686) lần lượt gửi OTP, kiểm tra OTP và gửi form. Kiểm tra ba request tại [A00016 POST /api/auth/register/otp/send](../src/main/java/org/hlrcs/controller/AuthController.java#L54) · [A00017 POST /api/auth/register/otp/verify](../src/main/java/org/hlrcs/controller/AuthController.java#L68) · [A00018 POST /api/auth/register](../src/main/java/org/hlrcs/controller/AuthController.java#L82). Đây là các thao tác khác nhau. Có mã gửi thành công chưa tạo ra một tài khoản.

[H09220 AuthServiceImpl.register](../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L101) so sánh hai cờ có email và có số điện thoại. Nếu hai cờ giống nhau thì người đăng ký đã gửi cả hai hoặc bỏ cả hai. Dịch vụ từ chối, sau đó đối chiếu loại liên hệ và giới hạn số byte của mật khẩu. saveAndFlush là điểm cần mở nếu phát hiện xung đột khi ghi.

## 2. Đăng nhập và dựng lại giao diện

[E02376 handleLoginSubmit](../frontend/src/pages/AuthPage.jsx#L499) → [H01884 login](../frontend/src/context/AuthContext.jsx#L104) → [H02660 authApi.login](../frontend/src/services/auth.js#L109) → [A00019 POST /api/auth/login](../src/main/java/org/hlrcs/controller/AuthController.java#L99) → [H09221 AuthServiceImpl.login](../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L166). AuthenticationManager xác thực thông tin đã chuẩn hóa. Chỉ tài khoản ACTIVE mới đi tới bước cấp token. AuthResponse mang thông tin tài khoản, vai trò và khả năng được cấp. Không dùng role tự truyền từ form để quyết định quyền.

[H01883 acceptSession](../frontend/src/context/AuthContext.jsx#L98) đồng bộ thông tin phiên với state đăng nhập. Khi reload, đối chiếu [A00022 GET /api/auth/me](../src/main/java/org/hlrcs/controller/AuthController.java#L143) và AuthProvider. Nhánh Google nhận credential qua [E02382 handleGoogleCredential](../frontend/src/pages/AuthPage.jsx#L608) và [A00020 POST /api/auth/google](../src/main/java/org/hlrcs/controller/AuthController.java#L114). Xem [bản đồ quyền và Google](AUTHORIZATION_FLOW.md).

## 3. Mỗi yêu cầu sau đăng nhập

[H02659 request](../frontend/src/services/auth.js#L60) dùng mặc định /api/auth, cho phép service đổi basePath. Web chuyển JSON hoặc FormData, truyền tín hiệu hủy và gắn Bearer nếu có token. credentials đặt omit. Khi máy chủ trả 304, xem nhánh cache trong hàm. Không suy từ đây ra retry hoặc tự gia hạn cho mọi yêu cầu.

[H07440 JwtAuthenticationFilter.getJwtFromRequest](../src/main/java/org/hlrcs/security/JwtAuthenticationFilter.java#L113) ưu tiên Bearer và có nhánh đọc cookie. [H07438 JwtAuthenticationFilter.doFilterInternal](../src/main/java/org/hlrcs/security/JwtAuthenticationFilter.java#L56) kiểm tra người dùng còn hoạt động và token còn thuộc phiên hiện hành. [H07439 JwtAuthenticationFilter.requiresPasswordChange](../src/main/java/org/hlrcs/security/JwtAuthenticationFilter.java#L96) giới hạn tài khoản phải đổi mật khẩu. Xem [SecurityConfig](../src/main/java/org/hlrcs/configuration/SecurityConfig.java) để phân biệt rule ở filter và quyền phương thức.

Mobile có client riêng trong [auth.ts](../mobile/src/services/auth.ts). Nhánh Web của client này dùng biến trong bộ nhớ. Trên thiết bị, lớp lưu phiên gọi SecureStore. Không áp cách lưu trình duyệt ở frontend cho ứng dụng native.

## 4. Hết phiên, đổi mật khẩu và đăng xuất

Phản hồi 401 có thể đến muộn từ phiên cũ. Client Web so token đã gửi với token hiện tại trước khi dọn phiên và loại riêng /login, /register. [H09230 AuthServiceImpl.changePassword](../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L503) kiểm tra principal, phiên bản phiên, mật khẩu cũ và mới, sau đó cập nhật hash và tăng sessionVersion. [H09224 AuthServiceImpl.logout](../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L302) xóa SecurityContext và làm hết hạn cookie nếu tìm thấy. Chưa tìm thấy endpoint refresh token riêng trong 435 khai báo Spring.

Quên mật khẩu có hai tiền tố. [H02941 passwordRecoveryApi](../frontend/src/services/password-recovery.js#L58) chọn /api/auth/password-reset hoặc /api/auth/profile/password-reset theo profile. Mỗi nhánh có send-otp, verify-otp, confirm. Xem policy cụ thể trong [ma trận](AUTHORIZATION_MATRIX.md).
