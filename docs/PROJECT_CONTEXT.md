# HL-RCS — context và kiến trúc hiện tại

Cập nhật: [nhập người thuê qua Excel](ROOM_ROSTER_IMPORT.md) thay thế Google Sheets;
gỡ kết nối/webhook/job/API đồng bộ và quyền Sheets trong gói. Có kiểm tra file,
lưu hợp đồng đang thuê theo xác nhận đã ký của chủ trọ và xóa cấu hình phòng có
xác nhận, chặn mọi lịch sử liên quan. Giữ snapshot cũ để đọc lịch sử.

22/12/2026: [nhắc gia hạn một tháng trước hạn](CONTRACT_RENEWALS.md), email phản hồi
một lần trong 7 ngày; chỉ mở nhận cọc lượt thuê tiếp theo sau khi từ chối/hết hạn,
chủ trọ chủ động công khai. Đồng hồ đến hạn phía server, không polling client.

14/12/2026: [email mọi kết quả cọc và trạng thái Đã đặt cọc](ROOM_DEPOSITS.md),
queue riêng chống trùng/thử lại; phòng trống nhận cọc thành `DEPOSITED`, tách khỏi
tenancy/hóa đơn. Giữ nguyên người thuê cũ khi đặt cọc phòng sắp trống.

Bổ sung 2026-12-10: [SePay dùng chung cho hóa đơn và cọc](SEPAY_BILLING.md), tái sử
dụng liên kết cá nhân, snapshot nhận tiền, gửi QR/email và journal chống trùng;
polling/webhook cập nhật công nợ, khoản thu từng phần/tiền thừa và SSE.

Bổ sung 2026-12-03: [gói Freemium chủ trọ](HOST_FREEMIUM.md), Free mặc định, gói do Admin cấu hình/cấp/thu hồi, snapshot quyền theo lần cấp và kiểm tra hạn ở backend/worker.

Bổ sung 2026-12-02: [QR xem phòng và đặt cọc trực tiếp](ROOM_DEPOSITS.md), cọc tiền
mặt chủ trọ xác nhận, receiver SePay có audit/idempotency và SSE. Liên kết SePay
cá nhân bằng API Token, chỉ gọi GET đọc tài khoản/giao dịch API v2 và hỗ trợ webhook
cá nhân; không cần OAuth/Client ID/Secret. Module không tự thay thế hợp đồng cũ.

Cập nhật 2026-11-30: thông báo xét duyệt đăng ký dịch vụ dùng `NoticeService` hiện có
cho APPROVED/REJECTED/NEEDS_SUPPLEMENT, kèm lý do và link mở đúng hồ sơ qua
`/services?applicationId=...`; quyền quản lý được duyệt không đồng nghĩa listing
đã công khai. Xem [SERVICE_MANAGEMENT.md](SERVICE_MANAGEMENT.md).

Bổ sung 2026-11-29: [giờ rảnh và phản hồi lịch xem phòng](VIEWING_AVAILABILITY.md),
đề xuất có revision/deadline, người đặt đồng ý sẽ đổi giờ và xác nhận ngay; từ chối
đóng lịch cũ để chọn lịch mới. SMS nhắc chủ trọ qua outbox/eSMS riêng, cần mẫu đã duyệt.

Cập nhật 2026-11-27: OTP đăng ký SĐT dùng chung `PhoneOtpProvider` (eSMS mặc định),
thay Zalo; email giữ SMTP. Xem [PHONE_OTP.md](PHONE_OTP.md) và migration
`20261127_registration_sms_provider.sql` cho cột `registration_otps.provider_reference`.

Bổ sung 2026-11-27: [quên/đổi mật khẩu qua OTP](PASSWORD_RECOVERY.md), tái sử dụng email
và SMS hiện có, proof riêng theo mục đích, một lần sử dụng và vô hiệu phiên JWT sau khi đổi.

Bổ sung 2026-11-25: [nhắn tin dùng chung](MESSAGING.md), hội thoại riêng giữa hai
tài khoản ACTIVE, lịch sử/read cursor, gửi idempotent và SSE riêng theo thành viên.
Tích hợp Community trước, có route `/messages` và resolver tham chiếu để mở rộng.

Cập nhật 2026-11-29: hồ sơ dịch vụ bắt buộc hai ảnh CCCD riêng tư (mặt trước/sau),
Staff/Admin kiểm tra thủ công trước khi duyệt; đã gỡ cơ chế AI tự duyệt dịch vụ.
UPDATE giữ/thay CCCD; hồ sơ cũ thiếu ảnh dùng vòng bổ sung. Xem [SERVICE_MANAGEMENT.md](SERVICE_MANAGEMENT.md).

Cập nhật 2026-11-28 về dịch vụ. CREATE/UPDATE là proposal; chủ sở hữu gỡ trực tiếp thành DELETED, giữ lịch sử. Yêu cầu dịch vụ đã có API PENDING → ACCEPTED/REJECTED; xem SERVICE_MANAGEMENT.md và SERVICE_REQUESTS.md.

Bổ sung 2026-11-30: [AI hỗ trợ báo cáo bình luận](COMMUNITY_COMMENT_REPORT_AI.md),
công tắc riêng, xử lý cả báo cáo OPEN cũ, chỉ đề xuất cho Admin; kết quả bị bỏ
khi nội dung/ngữ cảnh thay đổi hoặc báo cáo đã được xử lý. UI chỉ có nhãn trạng thái.

Bổ sung 2026-11-29: [lịch sử chỉnh sửa bình luận](COMMUNITY_COMMENT_HISTORY.md),
popup từ nhãn Đã chỉnh sửa, lưu phiên bản và kiểm soát quyền theo trạng thái hiện tại.

Bổ sung 2026-11-29: [báo cáo và gỡ riêng bình luận Community](COMMUNITY_COMMENT_REPORTS.md),
lưu snapshot, hàng đợi Admin theo commentId, quyết định có lý do/version và realtime.

Bổ sung 2026-11-19: [module bài đăng tổng hợp Facebook](COLLECTED_POSTS.md)
dùng worker Python/Playwright nội bộ, nháp trong MySQL, Staff/Admin chọn đăng hoặc
gỡ công khai; public feed riêng tải thêm bằng cursor. Xem tài liệu module để cấu
hình, đối chiếu API và giới hạn kiểm thử; snapshot bên dưới giữ ngày gốc.

Cập nhật 2026-11-18: [Hợp đồng thuê phòng](RENTAL_CONTRACTS.md) bổ sung tạo hợp
đồng tùy chọn khi chuyển phòng sang Đang thuê: hai mẫu hệ thống hoặc đọc JPG/PNG/PDF
bằng Gemini, chủ trọ kiểm tra trước khi lưu. Hợp đồng riêng cho mỗi phòng, lưu cùng
transaction đổi trạng thái, giữ lịch sử khi trả phòng, API chỉ cho chủ sở hữu.
Không đưa người thuê/CCCD/điều khoản vào DTO công khai; không tự xác nhận chữ ký.

Ngày đối chiếu: **2026-11-05**. Commit làm mốc: `350dc13`.
Phạm vi: mã nguồn, JPA mappings, cấu hình, API, frontend và test trong repository;
không truy vấn database đang chạy và không xác minh triển khai thực tế.

Cập nhật 2026-11-14: dòng đăng ký chủ trọ thay thanh thông báo Hòa Lạc Campus
trong header các trang public, không tạo thêm banner riêng, đưa USER
thẳng tới `/become-host`; khách qua `/login` với `state.from=/become-host`.
Ẩn liên kết đăng ký với ROOM_HOST/STAFF/ADMIN và tại đơn chủ trọ. Không có nút
dừng theo yêu cầu; chữ dừng khi hover/focus và hiển thị tĩnh khi giảm chuyển động.

Cập nhật 2026-11-14: GoogleMapCanvas cô lập lỗi SDK bằng error boundary, bắt lỗi
khi tạo/cập nhật ghim, đổi lớp nền và giải phóng listener; chuyển sang Leaflet
khi Google từ chối quyền hoặc SDK lỗi để giữ nguyên trang nhà trọ. Ghim dùng
`gmp-click`/`gmp-dragend` qua DOM events. Kiểm thử hồi quy ở
`frontend/scripts/check-google-map-failure.cjs` dùng SDK/API giả lập, không sửa
cấu hình quyền Google Cloud hay sử dụng khóa thật.

Cập nhật 2026-11-14: [Chọn nhiều phòng và khoảng ngày thuê](ROOM_BULK_STATUS.md)
thêm cập nhật trạng thái theo nhóm trong một transaction và ngày bắt đầu/kết thúc
thuê theo phòng. Web hỗ trợ chọn phòng theo tầng hoặc bảng, xem/sửa ngày trong
chi tiết và editor; không có cơ chế tự chuyển trạng thái theo ngày.

Cập nhật 2026-11-14: tra vị trí từ liên kết Google Maps hỗ trợ khu vực Hạ Bằng
và Hòa Lạc do dữ liệu bản đồ trả về. Backend dùng chung danh sách `PropertyAreas`
cho gợi ý và kiểm tra hồ sơ; form đăng ký có các lựa chọn tương ứng. Đối chiếu
theo trường hành chính, không lấy tên cơ sở lân cận làm xã, không chọn tự động
khi dữ liệu mâu thuẫn. Chủ trọ vẫn kiểm tra và chỉnh lại gợi ý trước khi gửi.

## 1. Mục tiêu và nguồn đối chiếu


Cập nhật 2026-11-13: [Đơn cấp quyền Chủ trọ và ảnh định danh](HOST_ACCOUNT_IDENTITY.md)
bỏ các trường kế hoạch khỏi đơn mới, ghi chú tùy chọn; ảnh mặt trước JPG/PNG
lưu riêng tư cùng đơn, xem qua endpoint có xác thực. Hồ sơ cũ giữ dữ liệu lịch sử.

Cập nhật 2026-11-13: [OTP số điện thoại](PHONE_OTP.md) dùng eSMS mặc định (Twilio là tùy chọn),
API gửi/kiểm tra mã và chặn lưu số mới cho tài khoản Google khi chưa xác minh.
Web và mobile có hộp nhập OTP; cần cấu hình dịch vụ SMS để gửi số thật.

Cập nhật 2026-11-11: [Tái xác minh N05–N08](PROPERTY_REVERIFICATION.md) phân loại
địa chỉ/tọa độ/người quản lý/giấy tờ quan trọng. Property.reverificationRequired
chặn các đường công khai đến khi Staff duyệt đúng phiên bản; yêu cầu bổ sung hoặc
từ chối không tự mở lại. Sửa nội dung thông thường giữ bản đã duyệt công khai.

Cập nhật 2026-11-11: [Xác nhận phòng trống N01–N04](ROOM_AVAILABILITY_CONFIRMATION.md)
thêm mốc UTC/người xác nhận ở RoomType, API xác nhận theo loại phòng, ba trạng thái
UNCONFIRMED/CURRENT/STALE và cảnh báo quá 30 ngày trên host/public. Không lấy
Room.confirmedAt hoặc RoomType.updatedAt làm mốc xác nhận toàn loại.

HL-RCS kết nối người thuê, chủ trọ và nhà cung cấp dịch vụ hỗ trợ tại Hòa Lạc.
Các miền nghiệp vụ gồm tài khoản/quyền, nhà trọ/phòng, lịch xem phòng, dịch vụ,
cộng đồng, hỗ trợ, kiểm duyệt, đánh giá và báo cáo vi phạm.

Ưu tiên đối chiếu khi phát triển:

1. Yêu cầu người dùng mới nhất và chính sách nghiệp vụ đã thống nhất.
2. Controller, service, security, DTO, entity và frontend thực tế.
3. Test liên quan và tài liệu migration theo từng module.
4. README, báo cáo migration ban đầu và SQL tham khảo, sau khi kiểm tra độ cập nhật.

Tài liệu liên quan: [entity catalog](ENTITY_CATALOG.md), [ERD](ERD.md),
[README](../README.md), [frontend README](../frontend/README.md),
[migration notes](../frontend/migration/).

## 2. Kiến trúc triển khai

Ứng dụng hiện tại là một backend monolith theo lớp và một frontend SPA riêng.

```mermaid
flowchart LR
    Browser[Browser] --> SPA[React SPA :5173]
    SPA --> HTTP[services/*.js - fetch/JWT]
    HTTP --> Proxy[Vite proxy /api]
    Proxy --> Security[Spring Security / JWT :8080]
    Security --> Controller[REST controllers / DTO validation]
    Controller --> Service[Business services / transactions]
    Service --> Repository[Spring Data JPA repositories]
    Repository --> DB[(MySQL hlrcs)]
    Tests[HTTP integration tests] --> TestAPI[Spring Boot random port]
    TestAPI --> H2[(Isolated H2)]
```

Một ngoại lệ thực tế: `PublicServiceController` đọc repository trực tiếp và gọi
`ServicePublicationService` để kiểm tra điều kiện công khai; không phải mọi endpoint
đều có đúng một tầng service trung gian.

| Thành phần | Công nghệ / vị trí |
| --- | --- |
| Backend | Java 17 target, Spring Boot 4.1.1, Maven Wrapper, Lombok |
| Persistence | Jakarta Persistence, Hibernate, Spring Data JPA; MySQL runtime |
| API | Spring Web MVC, Bean Validation, `ApiResponse<T>` |
| Security | Spring Security, BCrypt, JWT/JJWT 0.12.7, method authorization |
| Frontend | React 19.x, React Router 7.x, Vite 7.x, lucide-react, Leaflet |
| Frontend state | React hooks và AuthContext; không có Redux trong package hiện tại |
| Test | Spring Boot HTTP trên cổng ngẫu nhiên + H2; Node native test runner |

Google sign-in đã được triển khai qua AuthController `/api/auth/google`, AuthServiceImpl và GoogleTokenVerifier; cấu hình Google hợp lệ vẫn cần cho triển khai. Gemini đã có các luồng riêng được mô tả trong tài liệu module. Không suy trạng thái triển khai Android, Firebase hoặc AWS chỉ từ README/dependencies.
Mã hiện tại có công cụ tra địa chỉ/bản đồ Google Maps và bản đồ Leaflet; cần đọc
`frontend/migration/GOOGLE-MAPS-SETUP.md` và services tương ứng trước khi sửa.

## 3. Bản đồ mã nguồn

| Đường dẫn | Trách nhiệm |
| --- | --- |
| `src/main/java/org/hlrcs/HlRcsApplication.java` | Spring Boot entry point |
| `configuration/` | Security/CORS, MVC redirects, seed demo accounts/capabilities/categories |
| `security/` | JWT parsing/filter, UserDetails, authorities, 401/403 handlers |
| `controller/` | REST endpoints, request validation, file responses |
| `dto/request/`, `dto/response/` | HTTP contracts; không dùng entity thay DTO tùy tiện |
| `service/` | Business rules, owner isolation, transactions, mapping |
| `service/impl/AuthServiceImpl.java` | Authentication, profile, password và logout |
| `repository/` | JPA queries, metadata projections, pessimistic locks |
| `entity/`, `entity/enums/` | Ánh xạ JPA cho các module. Xem [Danh mục entity](ENTITY_CATALOG.md) và phần bổ sung theo nhánh. |
| `exception/` | AppException và response error mapping |
| `development/LocalFrontend.java` | Optional Vite child process khi chạy full stack trong IDE |
| `frontend/src/main.jsx`, `App.jsx` | Bootstrap, router, AuthProvider, screen guards |
| `frontend/src/routing/screens.js` | Route registry, role matrix, legacy URL mapping |
| `frontend/src/layouts/PortalLayout.jsx` | Shared public/host/staff/admin shell và navigation |
| `frontend/src/pages/PortalScreens.jsx` | Ghép route với page component |
| `frontend/src/services/` | API calls, multipart, input/response validation |
| `frontend/src/context/AuthContext.jsx` | Current user/session, login/logout/profile |
| `frontend/src/components/`, `styles/` | Shared UI, modals, maps, responsive CSS |
| `frontend/src/fixtures/` | Demo data còn dùng ở các module chưa kết nối |
| `frontend/reference/auth/` | Prototype auth tham khảo, không phải runtime |
| `frontend/migration/`, `scripts/` | Inventory, module notes, browser-check scripts |
| `src/test/`, `frontend/tests/` | Backend HTTP tests và frontend unit/contract tests |
| `sql/schema.sql` | 31 bảng tham khảo cũ; không tự import khi startup |

Trong backend, các service mới thường là concrete Spring services dùng constructor
injection; `AuthService` là interface với implementation riêng. Một số services dùng
`tools.jackson.databind.ObjectMapper`; POM cũng có dependency Jackson cũ, nên không
đổi package ObjectMapper chỉ dựa trên thói quen từ Spring Boot phiên bản khác.

## 4. Identity, role, capability và ownership

- Role của `User`: `USER`, `ROOM_HOST`, `STAFF`, `ADMIN`.
- UserStatus: `ACTIVE`, `INACTIVE`.
- `Capability.code` là quyền nghiệp vụ, liên kết qua `UserCapability` với trạng thái
  và thời điểm cấp. Seed: `MANAGE_POST`, `MANAGE_ROOM`, `MANAGE_SERVICE`,
  `SUPPORT_CHAT`, `MODERATE_CONTENT`.
- Service Owner được biểu diễn bằng `MANAGE_SERVICE`, không thêm role Service Owner.
  USER, ROOM_HOST, STAFF, ADMIN có thể được cấp quyền này mà giữ nguyên role.
- `CustomUserDetails` tạo authorities `ROLE_<role>`, `CAPABILITY_<code>` và `<code>`.
- JWT filter nạp user và capabilities từ database cho mỗi request hợp lệ;
  tài khoản không hoạt động không được xác thực. Backend còn hỗ trợ cookie
  `Authorization`; frontend hiện gửi Bearer header và `credentials: omit`.
- Admin được phép vào host/staff endpoints qua `hasAnyRole`, không phải một cấu hình
  role hierarchy tổng quát. Admin vào host API vẫn chịu truy vấn theo chính user ID
  ở các service ownership hiện tại; không mặc nhiên được đọc mọi nhà trọ.
- Host queries và writes lấy owner từ `AuthService.getCurrentUser()`.
  Thay `ownerId` phía client không mở rộng quyền truy cập.

| Khu vực | Quyền backend hiện tại |
| --- | --- |
| `GET /api/services`, `/api/services/*` | Public |
| `/api/auth/**` | URL filter cho phép; `/me`, profile/password vẫn kiểm tra user trong logic |
| `/api/host/**` | ROOM_HOST hoặc ADMIN, kèm kiểm tra ownership |
| `/api/staff/**` | STAFF hoặc ADMIN |
| `/api/admin/**` | ADMIN; chưa có business admin controller tương ứng UI demo |
| `/api/service-registrations/**` | Authenticated; không đòi sẵn capability dịch vụ |

Frontend guards phục vụ điều hướng/UX. Enforcement thực tế là Spring Security
và business service. Frontend lưu token trong sessionStorage, hoặc localStorage khi
chọn ghi nhớ; `/api/auth/me` xác minh phiên sau reload. HTTP wrapper xử lý JSON,
multipart, blob, validation fields và session expiration; không biến lỗi thành dữ liệu rỗng.

## 5. Entity và ERD cần ghi nhớ

| Nhóm | Entities |
| --- | --- |
| Tài khoản/quyền | User, Capability, UserCapability |
| Nhà trọ/phòng | PropertyRegistration, PropertyDocument, Property, RoomType, Room, RoomTypeImage, RoomTypeVideo, Amenity, RoomTypeAmenity |
| Dịch vụ | ServiceCategory, ServiceRegistration, ServiceDocument, Service |
| Cộng đồng | Post, PostMedia, RoommatePostDetail, PassRoomPostDetail, PassItemPostDetail, Comment |
| Tương tác/vận hành | Booking, Wishlist, Feedback, Report, SupportRequest, SupportLog, ModerationLog |

Các phân biệt quan trọng:

- `PropertyRegistration` là hồ sơ; `Property` là cơ sở được tạo sau duyệt.
- `ServiceRegistration` là hồ sơ; `Service` là nội dung dịch vụ được tạo sau duyệt.
- `RoomType` là loại phòng và thông tin giá/diện tích; `Room` là phòng vật lý.
  Số phòng unique theo `(property_id, room_number)`.
- `Booking` gắn với `RoomType`, biểu diễn lịch xem; không gắn trực tiếp `Room`
  và không tự thay đổi tình trạng có người thuê.
- `Wishlist` gắn `User` với `RoomType`; `Feedback` gắn `User` với `Property`.
- `RoomTypeAmenityId(roomTypeId, amenityId)` là composite ID;
  `RoomTypeAmenity` dùng EmbeddedId + MapsId.
- Ba PostDetail dùng shared primary key `post_id` + MapsId/OneToOne với Post,
  không phải ba bảng con được JPA inheritance tự quản lý.
- `ModerationLog.targetType/targetId` và `Report.targetType/targetId` là polymorphic
  references do application diễn giải; không phải FK tự động tới mọi bảng đích.
- `Service.provider_id` chính là `User.user_id`; không có bảng Provider riêng.
- Nhiều quan hệ là LAZY. Metadata/file endpoints phải giữ transaction đúng chỗ;
  không serialize entity graph và confidential BLOB ra public DTO.
- Business rule một nhà trọ cho mỗi chủ ở onboarding được service kiểm soát;
  không nhầm với unique constraint trên `properties.owner_id`.
- Entity có cả RoomTypeAmenity và `RoomType.amenitiesJson`; không mặc định hai nguồn
  dữ liệu này được đồng bộ. Tương tự có cả URL legacy và binary file storage.

## 6. Luồng nhà trọ và phòng đã nối database

`PropertyRegistrationService` nhận JSON details + photos + ownership + idCard,
fireSafety tùy chọn. Full form lưu ở `registrationDetails`; ảnh/giấy tờ lưu BLOB
trong PropertyDocument. Hồ sơ bắt đầu PENDING, chưa tạo Property.

StaffService hỗ trợ APPROVE, REJECT, REQUEST_SUPPLEMENT. Supplement chuyển
PENDING → NEEDS_SUPPLEMENT và giữ lý do; chưa có supplemental-upload workflow.
Phê duyệt hợp lệ tạo Property ACTIVE, cập nhật tài liệu, reviewer/time và audit.
Luồng này khóa hồ sơ và owner để tránh lặp. Host không gửi lại onboarding khi
đã có Property hoặc hồ sơ đang PENDING/NEEDS_SUPPLEMENT/APPROVED.

Host dashboard/property/type/rooms/viewings đọc dữ liệu theo chủ đang đăng nhập.
RoomType có CRUD, ảnh riêng và kiểm tra property đã duyệt/hoạt động. Room vật lý
có CRUD, kế thừa thông tin từ type, giá riêng tùy chọn, trạng thái VACANT/OCCUPIED.
Không xóa phòng OCCUPIED; không xóa type khi còn liên kết Room hoặc Booking.
Host viewings hiện là API đọc; giao diện không giả lập thao tác confirm/reject.

## 7. Chính sách dịch vụ mới nhất — phải giữ nguyên

Cập nhật 2026-11-08: [SERVICE_MANAGEMENT.md](SERVICE_MANAGEMENT.md) bổ sung nhiều
dịch vụ trên một provider, ảnh đại diện, owner management và proposal CREATE/UPDATE/DELETE.
Nhà cung cấp có capability ACTIVE được gửi thêm dịch vụ; quy tắc một hồ sơ chờ xử lý
chỉ còn áp dụng ở onboarding trước khi có quyền. Mỗi dịch vụ có tối đa một thay đổi
chờ xử lý; bản công khai trỏ snapshot đã duyệt gần nhất cho đến khi thay đổi được duyệt.

Cập nhật vòng bổ sung: xem [SERVICE_SUPPLEMENT.md](SERVICE_SUPPLEMENT.md).
Staff/Admin có thể yêu cầu PENDING → NEEDS_SUPPLEMENT; chủ hồ sơ sửa và nộp lại
trên cùng ID về PENDING. Request/review/resubmit kiểm tra revision để tránh thao tác
từ màn hình cũ. Quyền tài liệu và điều kiện công khai giữ nguyên.

1. Người đăng nhập chưa có capability dịch vụ nộp hồ sơ và dịch vụ đầu tiên.
2. Hồ sơ PENDING lưu applicant, category, name, description, pricing, area,
   contacts và 1–5 tài liệu xác minh. Không cấp quyền/công khai ngay khi nộp.
3. **Mọi STAFF và ADMIN đang hoạt động đều xem và duyệt được hồ sơ, không cần phân công.**
   Không tự duyệt hồ sơ của mình. Các cột assignedStaff/assignedAt giữ dữ liệu cũ,
   không dùng để chặn quyền; API và UI phân công dịch vụ đã được gỡ.
4. Staff/Admin quyết định capability và listing riêng, có lý do 10–2000 ký tự.

| Capability / listing decision | Kết quả |
| --- | --- |
| APPROVE / APPROVE | Cấp/kích hoạt MANAGE_SERVICE; tạo Service ACTIVE |
| APPROVE / REJECT | Cấp/kích hoạt MANAGE_SERVICE; không tạo listing |
| REJECT / REJECT | Từ chối; không cấp quyền/tạo listing |
| REJECT / APPROVE | Không hợp lệ |

`ServiceReviewService` khóa registration và applicant, transaction READ_COMMITTED,
lưu reviewer/reviewedAt/reason/decisions và ModerationLog. Hồ sơ đã xử lý trả conflict
khi bị duyệt lại; hai reviewer đồng thời chỉ một quyết định được lưu.

`ServicePublicationService` là điểm dùng chung kiểm tra public eligibility:

- Service ACTIVE.
- Provider User ACTIVE.
- Registration APPROVED.
- capabilityDecision và listingDecision đều APPROVE.
- Provider có UserCapability MANAGE_SERVICE ACTIVE.

Điều kiện này áp dụng cả list, detail public và kết quả người nộp. `APPROVED`
trên hồ sơ phản ánh quyết định cấp quyền, không đủ để kết luận listing đang công khai.
Không gọi quyền/công khai hiện tại là ACTIVE chỉ vì quyết định trong quá khứ đã duyệt.

Người nộp mở form ở `/services` để xem `providerId`, `serviceId`, `capabilityActive`,
`serviceState`, `publicEligible`, reason, reviewer và reviewedAt. Chỉ người nộp được
tải tài liệu qua endpoint applicant; Staff/Admin dùng endpoint thẩm định riêng.
Public DTO không chứa tài liệu xác minh.

Catalog lấy categories từ database và lọc server-side theo categoryId. Giá có
FIXED/FROM/NEGOTIABLE, server trả `pricingLabel`. Liên hệ dùng tel/mailto thực tế.
Không có booking/order dịch vụ hoặc notification delivery được triển khai bởi luồng này.

## 8. API và frontend hiện có

| API root | Công dụng / frontend |
| --- | --- |
| `/api/auth` | register, login, logout, me, profile, change-password → AuthPage/ProfilePage/AuthContext |
| `/api/host/dashboard` | Dashboard của chủ → HostDashboardPage |
| `/api/host/property` | Property/read và private photos → HostPropertyPage |
| `/api/host/property-registrations` | eligibility/current/submit multipart → HostPropertyCreatePage |
| `/api/host/room-types` | list/detail/create/update/delete, private images → HostRoomTypesPage/modals |
| `/api/host/rooms` | list/create/update/delete → HostRoomsPage/RoomEditorModal |
| `/api/host/viewings` | Danh sách lịch xem theo owner → HostViewingRequestsPage |
| `/api/staff/dashboard` | Queue/audit thực tế, gồm hồ sơ dịch vụ của mọi Staff/Admin |
| `/api/staff/verifications` | Property hồ sơ/list/detail/files/review |
| `/api/service-registrations` | categories/current/submit/documents → ServiceRegistrationModal |
| `/api/staff/service-applications` | list/detail/files/review → StaffServiceApplicationsPage |
| `/api/services` | list/category filter/categories/detail → ServicesCatalog |

Response JSON dùng `{success, message, data, timestamp}`; file endpoint trả binary.
Các request/response chi tiết phải đọc DTO/controller thay vì suy từ tên entity.

Snapshot frontend ngày 2026-11-05 (không dùng làm danh sách tính năng hiện hành): có 33 route entries: 32 legacy screens và route native
`/staff/service-applications` với `source: null`. Các trang thiếu API vẫn còn
fixture/demo: public property search/detail/maps, favorites/bookings/community/
notifications, host property edit/support/notifications, staff community/support,
và business dashboard Admin. Profile có auth thực nhưng một số tab dùng fixture.
Các trường `integration` trong registry và báo cáo migration ban đầu chưa phản ánh
đầy đủ những module đã nối sau đó; kiểm tra imports, API client và endpoint thực tế.

## 9. Database, schema drift và tài liệu cũ

JPA hiện có **53 entities** và các bảng element collection; `sql/schema.sql` có **31 bảng tham khảo cũ** và không
được tự động import. `Room`/`rooms` là bảng bổ sung; nhiều cột upload, registration
details, service decisions và giá/tiện ích room type chưa có trong SQL cũ.
Chi tiết phần thiếu được liệt kê trong [ENTITY_CATALOG.md](ENTITY_CATALOG.md).

Runtime hiện dùng Hibernate `ddl-auto=update`; test dùng `create-drop` trên H2.
Không khẳng định ERD nguồn chính là schema MySQL live: cần kiểm tra live schema
riêng nếu tác vụ sau yêu cầu migration hoặc chẩn đoán database.
SQL `ON DELETE CASCADE` không đồng nghĩa JPA cascade/remove đã được cấu hình.
Không tự import SQL hay chạy cleanup database để "đồng bộ" tài liệu.

## 10. Chạy và kiểm chứng

- Backend: MySQL `hlrcs`, Web API mặc định 8080; Vite 5173 proxy `/api`
  tới 8080 hoặc `API_TARGET` cấu hình ở môi trường frontend. App API dùng
  8081 và Expo dùng 8082.
- CORS hỗ trợ localhost/127.0.0.1:5173. SPA cần fallback index.html khi deploy.
- Lệnh từ root: `./mvnw.cmd spring-boot:run`; trong frontend:
  `npm install` lần đầu, `npm run dev`, `npm run build`, `npm test`.
- IntelliJ `.run/HL_RCS_Full_Stack.run.xml` chạy main với
  `-Dhlrcs.frontend.enabled=true`; LocalFrontend khởi động Vite sau backend và
  liên kết vòng đời hai process. Build/test không tự khởi động Vite.
- Một số hướng dẫn cũ nhắc đường dẫn `Code/HL-RCS`, run.cmd/start.ps1 ở môi trường
  trước đó; root repository hiện tại là nơi có pom.xml và frontend/.
- Config có optional `config/mysql-local.properties`; không chép secrets vào tài liệu.
- Upload config: 10 MB/tệp, 85 MB/request. Service hồ sơ giới hạn 1–5 tệp;
  property photos có giới hạn riêng trong service, không suy từ global setting.
- Backend test classes: HlRcsApplicationTests (auth), HostDashboardTests
  (host/property/type/room/staff), ServiceRegistrationTests (onboarding/review/public).
- Các test writes dùng H2 riêng và random HTTP port, không dùng MySQL thật.
  Frontend tests dùng `node --test tests/*.test.js`; browser scripts có kiểm tra
  interception nhưng phải đọc từng script trước khi chạy trên dữ liệu thật.
- Kết quả gần nhất trong cuộc trò chuyện trước: 41 backend tests cho host/service,
  63 frontend tests và Vite build đã qua. Đây là kết quả lịch sử; lượt đọc context
  ngày 2026-11-05 không chạy lại test/build.

## 11. Cách dùng bản ghi nhớ

Đọc file này trước, rồi mở entity/service/DTO cụ thể theo tác vụ. Khi sửa mô hình,
policy hoặc trạng thái tích hợp, cập nhật đồng thời tài liệu context/ERD/catalog.
Không dùng số lượng test, trạng thái demo hoặc giả định schema ở đây thay cho
việc kiểm chứng nguồn hiện tại khi có thay đổi mới.

## Service requests extension — 2026-11-14

Customer service requests now have authenticated submit/read and owner response APIs, separate from registration proposals and room viewing bookings. See [SERVICE_REQUESTS.md](SERVICE_REQUESTS.md) for lifecycle, API, timezone, verification and migration handoff. Listing review now exposes current-snapshot comparison; rejecting an update cannot reactivate revoked capability.


## Mở rộng khu vực dịch vụ (2026-11-14)

Service và ServiceRegistration thêm `custom_service_areas` tách khu vực tự nhập khỏi khu vực chuẩn; không thêm quan hệ/entity. Proposal chỉ cập nhật bản public sau duyệt. Xem [SERVICE_AREAS.md](SERVICE_AREAS.md) cho API mở rộng, validation, migration và danh sách file.

## Đánh giá và báo cáo dịch vụ (2026-11-18)

Đã nối đánh giá 0–5 sao, ảnh và phản hồi chủ dịch vụ; báo cáo riêng tư, giải trình và staff gỡ công khai qua moderationHidden. Chi tiết API, phân quyền, trạng thái và migration: [SERVICE_FEEDBACK.md](SERVICE_FEEDBACK.md).

## 12. AI hỗ trợ report Community (2026-11-22)

Bộ lọc Admin có API `GET /api/admin/community/reports/stats` dành cho Admin ACTIVE: mỗi trạng thái trả số bài riêng biệt và số lượt báo cáo trên toàn bộ dữ liệu, không phụ thuộc trang đang xem. Một bài có thể có báo cáo thuộc nhiều trạng thái nên không cộng các nhóm trạng thái để suy ra tổng số bài. Danh sách và bộ đếm tự đồng bộ qua sự kiện realtime `reports`; trang chi tiết lọc theo lý do kèm số đếm nhưng quyết định vẫn xử lý toàn bộ báo cáo đang mở của bài.

Đã thêm phân tích report dành riêng cho Admin ACTIVE, dùng chung Gemini key/model/transport với kiểm duyệt bài nhưng prompt và hàng đợi riêng. Mỗi report mới có tác vụ; ảnh/video của bài và ảnh bằng chứng được kiểm tra lần lượt, kết quả tổng hợp theo bài. AI không tự giữ/ẩn bài hoặc đóng report. Admin vẫn xử lý một lần cho các report đang mở, kể cả khi AI lỗi/chưa xong. Dấu vân tay snapshot, generation và kiểm tra trạng thái khi hoàn tất loại bỏ kết quả trễ/cũ. Tác vụ/kết quả lưu tại `community_report_analyses`; API `/api/admin/community/reports/{id}/ai` (GET/POST), kết quả/tiến độ cập nhật qua realtime admin hiện có.

Rule, giới hạn và cấu hình: [COMMUNITY_REPORT_AI_RULES.md](COMMUNITY_REPORT_AI_RULES.md). Kiểm thử model dùng giả lập, không phải kết quả đo độ chính xác Gemini thật.

### Admin operational inheritance (2026-12-03)

Admin now uses all Staff operational screens under /admin (for example
/admin/collected-posts, /admin/verifications, /admin/community and
/admin/service-applications). /admin/operations reuses the Staff work queue.
Old Staff links redirect Admin users to the matching Admin screen, preserving
query parameters, anchors and navigation state. Staff accounts retain /staff.
Admin-specific accounts, assignment, audit, community reports and host plans
remain available in the same sidebar. Shared REST endpoints remain /api/staff.

Active Admins may now approve, reject or request supplements for property
verification dossiers without a Staff assignment. Self-review and property
ownership conflicts remain blocked. Account/record locks, assignment-version
checks, document requirements, audit and notifications still apply. Staff
assignment scope is unchanged. This supersedes the earlier Admin read-only
verification policy. Assistance screens retain their existing labeled demo
data; navigation inheritance does not turn prototype workflows into live APIs.

### Cash deposit cancellation email (2026-12-10)

New public deposit requests require a validated email. Host cash rejection now
records actor/time/reason, cancels the order and releases its hold, and queues
an email atomically. A durable worker sends through existing SMTP settings after
commit, with bounded retries and delivery state exposed to the host and token
receipt. Repeated rejection is idempotent; old deposits without email remain
cancellable and show UNAVAILABLE. Expiry and cash acceptance do not send a
rejection email. See [ROOM_DEPOSITS.md](ROOM_DEPOSITS.md) for operation/migration.

New holds now expire exactly 10 minutes after creation; previously issued orders
retain their original deadline. Token holders can PATCH name/phone/email through
`/api/public/deposits/{code}/contact` while the order is pending and unexpired.
The room lock serializes edits with cash confirmation and bank reconciliation;
editing never changes payment terms or extends the hold. Private token receipts
include contact fields for review/editing; public room lists and SSE do not.
