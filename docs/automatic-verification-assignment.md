# Tự động phân công xác minh nhà trọ

## Tự duyệt với nguồn xác minh chính thức

Hồ sơ nhà trọ mới của chủ trọ đang hoạt động có thể được hệ thống duyệt sau khi
OCR cục bộ đọc rõ các giấy tờ và nguồn chính thức xác nhận CCCD, đăng ký kinh
doanh và hồ sơ nghiệm thu PCCC. Hệ thống đối chiếu tên, địa chỉ, số giấy tờ và
dấu vân tay của phiên bản tài liệu. Hồ sơ có kết quả thiếu, mâu thuẫn hoặc đã
thay đổi trong lúc xác minh vẫn vào luồng Staff hiện có. Hồ sơ gộp cấp quyền
Chủ trọ và đề nghị sửa hoặc tái xác minh nhà trọ đã công khai do Staff/Admin xử lý.

Thiết lập `DOCUMENT_AI_HYBRID_ENABLED=true` với Document AI cục bộ và thêm
`PROPERTY_VERIFICATION_OFFICIAL_URL`, `PROPERTY_VERIFICATION_OFFICIAL_TOKEN` cho
dịch vụ đối chiếu đã được phép khai thác các nguồn chính thức. Mặc định để trống
hai biến này. NestHub không tự tra cứu cổng công khai hay gửi ảnh hồ sơ đến dịch vụ AI ngoài máy.

NestHub gọi `POST` qua HTTPS với Bearer token. JSON yêu cầu gồm
`registrationId`, `fingerprint`, `applicantName`, `propertyName`,
`propertyAddress`, `identityNumber`, `businessNumber`, `fireSafetyNumber`
và `documentHashes`. Phản hồi HTTP 200 gồm cùng `fingerprint`, `documentHashes`
và ba số giấy tờ đã được đối chiếu, cùng các trường `reference`, `checkedAt`
(ISO 8601 UTC), `identityVerified`, `businessActive`, `fireSafetyValid`,
`applicantName`, `registeredOwnerName`, `propertyName`, `businessAddress`
và `fireSafetyAddress`. Chỉ xác nhận khi nguồn có thẩm quyền kiểm tra được
tình trạng còn hiệu lực và liên kết bằng chứng với đúng tài liệu. Giao diện Staff
ghi quyết định này là của hệ thống. Môi trường quản lý schema bằng SQL cần áp dụng
`20261208_property_official_verification.sql`.

> Cập nhật 03/12/2026: Admin kế thừa quyền xử lý của Staff, được xét duyệt hồ sơ nhà trọ mà không cần phân công; vẫn cấm tự duyệt và kiểm tra ownership/version/khóa giao dịch. Các mô tả Admin chỉ giám sát bên dưới là lịch sử, đã được thay thế. Xem [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md#admin-operational-inheritance-2026-12-03).

## Chính sách

Tự động phân công áp dụng cho hồ sơ xác minh nhà trọ mới và đề nghị thay đổi
thông tin đã duyệt. Không áp dụng cho xét cấp role Chủ trọ, dịch vụ hoặc cộng đồng.
Không tạo tài khoản hay dữ liệu mẫu.

- Chỉ chọn tài khoản `STAFF`, `ACTIVE`, không phải người nộp hoặc chủ sở hữu
  nhà trọ liên quan theo `PropertyVerificationAccess.conflict`.
- Ưu tiên tổng hồ sơ `PENDING` + `NEEDS_SUPPLEMENT` ít nhất. Nếu bằng nhau,
  ưu tiên người chưa từng được phân công hoặc có lần phân công gần nhất cũ hơn;
  dùng ID để phân định khi thời điểm bằng nhau.
- Hồ sơ đã có Staff không bị tự động chuyển giao, kể cả khi bổ sung/gửi lại.
  Staff đã ngừng hoạt động cũng không bị âm thầm thay thế; cần điều phối riêng.
- Chỉ phân công hồ sơ `PENDING`. Không có Staff phù hợp thì giữ nguyên hồ sơ
  chờ và người phụ trách null; Admin có thể xem bộ lọc Chờ phân công.
- Quyền đọc và quyết định của Staff vẫn dựa trên người phụ trách trong database.

## Transaction và chạy lại

Service đăng ký/gửi lại phát sự kiện trong transaction. Listener chỉ chạy sau
commit, dùng transaction mới để phân công. Lỗi phân công không làm mất hồ sơ đã
gửi; lần quét sau sẽ thử lại. Rollback hồ sơ không phát sinh phân công.

Bảng `verification_assignment_queue` có hàng ID 1 được tạo khi ứng dụng khởi
động. Khóa ghi hàng này điều phối việc lựa chọn giữa các instance cùng database;
sau đó khóa/refresh hồ sơ và Staff trước khi ghi. Phân công và audit
`SYSTEM:auto-assignment` được commit cùng nhau; tăng `assignment_version` đúng
một lần. Một hồ sơ được xử lý lại không tạo thêm audit nếu đã có Staff.

Scheduler bắt đầu sau 30 giây và quét lại mỗi 60 giây. Đọc theo lô 100 ID, tiếp tục
qua các lô để hồ sơ cũ chưa có người phù hợp không chặn hồ sơ phía sau. Các hồ sơ
cũ đang chờ và chưa có người phụ trách cũng được xem xét sau khi triển khai.

## Cấu hình

Trong `application.properties`:

```properties
app.verification.auto-assignment.enabled=${AUTO_VERIFICATION_ASSIGNMENT_ENABLED:false}
app.verification.assignment-required=${VERIFICATION_ASSIGNMENT_REQUIRED:false}
app.verification.auto-assignment.initial-delay-ms=30000
app.verification.auto-assignment.retry-delay-ms=60000
```

Chức năng hiện mặc định tắt: không tự phân công khi gửi hồ sơ và không quét
phân công lại. Khi cần bật, đặt biến môi trường
`AUTO_VERIFICATION_ASSIGNMENT_ENABLED=true` hoặc đổi giá trị cấu hình thành
`app.verification.auto-assignment.enabled=true`, rồi khởi động lại backend.
Phân công và yêu cầu phân công là hai cấu hình riêng. Hiện cả hai đều tắt:
Staff đang hoạt động dùng hàng đợi chung, không cần `assigned_staff_id` để đọc
và xét duyệt; vẫn chặn hồ sơ của chính mình/nhà trọ mình sở hữu. Admin chỉ giám sát.
Phân công cũ không bị xóa và không hạn chế Staff khác trong chế độ hàng đợi chung.

Khi muốn trở lại chế độ chỉ Staff được giao mới xử lý, bật cả
`AUTO_VERIFICATION_ASSIGNMENT_ENABLED=true` và `VERIFICATION_ASSIGNMENT_REQUIRED=true`
rồi khởi động lại backend. Hồ sơ cũ chưa phân công sẽ chờ đợt quét của scheduler.

Khởi động lại backend để áp dụng. Với cấu hình `ddl-auto=update` hiện tại,
Hibernate bổ sung bảng điều phối. Môi trường dùng migration/schema thủ công cần
tạo bảng `verification_assignment_queue (id INTEGER PRIMARY KEY)` trước khi chạy;
ứng dụng tự tạo hàng 1. Giữ các bảng/cột phân công đã có.

Staff thấy hồ sơ trong danh sách xác minh/dashboard theo quyền hiện có. Project
chưa có notification service/entity cho nghiệp vụ này; chưa gửi email, push hoặc
thêm thông báo chuông giả. Admin theo dõi người phụ trách ở Giám sát phân công.

## Kiểm thử

`AutomaticVerificationAssignmentTests` dùng H2 riêng, bật auto assignment và giữ
scheduler chưa chạy trong thời gian test: chọn tải thấp nhất, tie-break, Staff
không hoạt động/role khác, xung đột người nộp/chủ sở hữu, giữ Staff cũ, retry,
commit/rollback sự kiện, rollback audit và xử lý nhiều lượt đồng thời. Các test
nghiệp vụ cũ tắt auto assignment để fixture phân công vẫn được kiểm soát rõ ràng.
Không chạy thử ghi dữ liệu trên MySQL của người dùng.

Kết quả kiểm tra: 9 test tự động phân công đạt; toàn bộ regression backend đạt
128 test, không có failure/error/skipped.
