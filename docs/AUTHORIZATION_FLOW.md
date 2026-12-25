# Xác thực, quyền và phạm vi tài nguyên

## Đăng ký và đăng nhập

[AuthPage](../frontend/src/pages/AuthPage.jsx) bắt `handleRegisterSubmit` và `handleLoginSubmit`. [authApi](../frontend/src/services/auth.js) cung cấp các lời gọi. [AuthController](../src/main/java/org/hlrcs/controller/AuthController.java) phụ thuộc interface [AuthService](../src/main/java/org/hlrcs/service/AuthService.java). Khi cần xem thao tác dữ liệu, mở [AuthServiceImpl](../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java).

1. Đăng ký có hai điểm gửi và kiểm tra OTP dưới `/api/auth/register/otp`. Khi tạo tài khoản, `register` yêu cầu đúng một email hoặc điện thoại và kiểm tra kiểu liên hệ bằng RegistrationContact. Giới hạn mật khẩu được xét theo byte UTF-8. `registrationOtp.consume` kiểm tra chứng cứ đăng ký trước khi mã hóa và ghi người dùng. Lưu thành công còn có bước đồng bộ nhóm cho người dùng tương ứng.
2. Khi đăng nhập, `login` gọi AuthenticationManager. [CustomUserDetailsService](../src/main/java/org/hlrcs/security/CustomUserDetailsService.java) tra email, điện thoại và dạng điện thoại thay thế, rồi lấy capability. Tài khoản không ACTIVE bị từ chối. Phản hồi gồm dữ liệu phiên và hồ sơ. Luồng Google có endpoint và bước xác minh riêng, gồm cả biến thể cho trình duyệt Mobile.
3. [AuthContext](../frontend/src/context/AuthContext.jsx) dùng phiên bản phiên để bỏ qua kết quả cũ. `acceptSession` lưu phiên theo lựa chọn ghi nhớ, cập nhật user, xóa lỗi và kết thúc loading. Khi gặp lỗi form, xem `setLoginErrors` và `setLoginAlert`.
4. `request` ở Web xử lý riêng 401 ngoài đăng ký và đăng nhập khi phiên còn khớp. `clearToken` xóa cache, sessionStorage và localStorage. Sự kiện `hlrcs:session-expired` cho các thành phần khác biết phiên đã hết.

~~~mermaid
sequenceDiagram
  actor U as Người dùng
  participant UI as AuthPage
  participant A as AuthContext
  participant H as authApi
  participant C as AuthController
  participant S as AuthServiceImpl
  participant D as CustomUserDetailsService
  U->>UI: Gửi form
  UI->>A: login và lựa chọn ghi nhớ
  A->>H: login
  H->>C: POST /api/auth/login
  C->>S: login
  S->>D: Xác thực qua AuthenticationManager
  D-->>S: Người dùng và quyền
  alt Sai thông tin hoặc bị khóa
    S-->>UI: Lỗi xác thực qua HTTP
  else Hợp lệ
    S-->>A: Dữ liệu phiên qua client
    A->>A: So phiên bản và acceptSession
  end
~~~

## Các lớp kiểm tra

[canAccess](../frontend/src/routing/screens.js) điều khiển màn hình Web. [SecurityConfig](../src/main/java/org/hlrcs/configuration/SecurityConfig.java) kiểm tra HTTP theo thứ tự khai báo. [JwtAuthenticationFilter](../src/main/java/org/hlrcs/security/JwtAuthenticationFilter.java) đọc thông tin phiên từ header hoặc cookie, kiểm tra principal còn hoạt động và phiên còn hiện hành trước khi gắn SecurityContext. Lỗi đọc xóa ngữ cảnh. Với mật khẩu tạm bắt buộc đổi, bộ lọc chỉ cho qua GET hồ sơ hiện tại, PUT đổi mật khẩu và POST đăng xuất theo đúng đường dẫn đã khai báo. Các yêu cầu còn lại nhận 403 ở nhánh này.

| Portal Web | Vai trò | Điều cần kiểm tra thêm |
|---|---|---|
| public | Có thể chưa đăng nhập | Một thao tác ghi trong trang công khai có thể yêu cầu đăng nhập |
| favorites | USER, ROOM_HOST | Phạm vi danh sách yêu thích của tài khoản |
| member | USER, ROOM_HOST, STAFF, ADMIN | Hội thoại, hợp đồng và hóa đơn phải thuộc phạm vi được phép |
| host | ROOM_HOST, ADMIN | Quyền của chủ nhà, trạng thái nhà trọ, gói và quyền sở hữu |
| staff | STAFF, ADMIN | Phân công hồ sơ và điều kiện quyết định |
| admin | ADMIN | Kiểm tra phương thức và đối tượng quản trị |

- Matcher cụ thể cho điện thoại và đặt lại mật khẩu trong hồ sơ đứng trước `/api/auth/**`. `permitAll` chỉ mở tầng HTTP. Một phương thức vẫn có thể kiểm tra người dùng hiện tại, annotation, quyền nhận biên nhận hoặc chứng cứ webhook.
- `/api/admin/**` yêu cầu ADMIN, `/api/staff/**` nhận STAFF hoặc ADMIN, `/api/host/**` nhận ROOM_HOST hoặc ADMIN. Đường dẫn không khớp các quy tắc trước cần xác thực. `/api/host-onboarding` có phạm vi khác `/api/host/**`.
- [Bảng API](API_MAPPING.md) đặt quy tắc bộ lọc và annotation cạnh từng handler. Kiểm tra cả mã service nếu người dùng đúng vai trò vẫn gặp lỗi.

## Kiểm tra theo đối tượng

| Tình huống | Chốt kiểm tra và lý do |
|---|---|
| Đọc biên nhận cọc | `RoomDepositService.verifyReceiptToken` so sánh với bản băm. Khi không khớp trả 404 để hạn chế tiết lộ đơn |
| Ký qua liên kết | `RentalContractService.authorizeTenantLink` và các bước kiểm tra tài liệu, bên ký và OTP quyết định quyền sử dụng liên kết |
| Nhắn riêng | `MessagingService.owned` kiểm tra hai người trong hội thoại. Thành viên nhóm nhà trọ không tự được đọc mọi hội thoại riêng |
| Truy cập nhóm | `PropertyGroupService.requireActiveMember` kiểm tra tư cách thành viên. `PropertyGroupLifecycleService` đồng bộ từ hợp đồng, email và nhóm |
| Báo sự cố | `IncidentReportService.getEligibleRoomsForTenant` giới hạn phòng khi tạo. `verifyReadAccess` kiểm tra khi đọc |
| Phiên live | `RealtimeController.session` chuyển yêu cầu phạm vi cho gateway rồi tạo cookie phiên. Khi mở stream cần phiên tương ứng |
| Mua gói | `HostPlanPurchaseService.webhook` gọi `payOs.verifyWebhook` trước khi tra đơn và đối soát |

Khi điều tra 401, xem bước xác thực và phiên. Với 403, kiểm tra yêu cầu đổi mật khẩu, quyền và phạm vi. Với 404, kiểm tra cả ánh xạ đường dẫn lẫn điều kiện tìm tài nguyên theo chủ sở hữu. Tránh ghi thông tin xác thực, nội dung tài liệu định danh hoặc bằng chứng ký vào log.
