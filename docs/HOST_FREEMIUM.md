# Gói Freemium cho chủ trọ

ROOM_HOST mới, hết hạn gói hoặc bị thu hồi dùng Free mặc định. Free cho phép đăng
ký nhà trọ, quản lý loại phòng/phòng và đổi trạng thái thủ công.

Chủ trọ đang hoạt động trước mốc triển khai và chưa có gói từng hiệu lực được giữ
quyền hóa đơn, điện nước và đồng bộ Sheet trong giai đoạn chuyển tiếp. Quyền này
không gồm đặt cọc trực tuyến và không tạo giao dịch thu phí. Gói được cấp thay thế
quyền chuyển tiếp từ thời điểm có hiệu lực. Hết hạn hoặc thu hồi đưa tài khoản về Free.

`NESTHUB_LEGACY_HOST_CUTOFF` là mốc phân nhóm, mặc định `2026-12-08T00:00:00`
theo giờ lưu ngày duyệt/tạo tài khoản trong database. Nếu có hồ sơ chủ trọ được
duyệt, ngày duyệt quyết định quyền chuyển tiếp. Có thể đặt
`NESTHUB_LEGACY_HOST_ACCESS_UNTIL` (thời điểm ISO 8601 UTC) để kết thúc giai đoạn
chuyển tiếp. Khi bỏ trống, quyền duy trì cho đến khi được cấp gói hoặc bị thu hồi.

## Admin

Trang `/admin/host-plans`: tạo/sửa gói, tên, FREE/PAID, giá VND nguyên, thời hạn
1–3650 ngày, mô tả, đang cung cấp và các quyền độc lập:

- SHEET_SYNC: tích hợp/đồng bộ Sheet, kể cả worker tự động.
- UTILITY_BILLING: cập nhật số liệu/cấu hình điện nước.
- E_INVOICE: tạo, phát hành, gửi hóa đơn nội bộ/PDF/email hiện có.
- ROOM_DEPOSIT: mở đơn cọc mới và liên kết SePay.

E_INVOICE là quyền module hóa đơn hiện có, không phải tích hợp phát hành hóa đơn
thuế hay chứng nhận của một nhà cung cấp bên ngoài.
Free phải giá 0 và không có quyền nâng cao. PAID phải giá >0. Có thể ẩn gói thay
vì xóa. Admin tìm chủ trọ đang hoạt động, cấp gói với số ngày riêng/ghi chú hoặc
thu hồi về Free. Cấp gói qua Admin không ghi nhận một khoản thanh toán.

Gói trả phí được cấp lưu snapshot tên/giá/quyền/hạn mức/thời hạn và người cấp.
Sửa/ẩn gói trả phí không thay quyền đã cấp. Admin cấp lại để áp dụng; lịch sử cũ
còn giữ. Free là bản ghi FREE_DEFAULT được tạo khi khởi động, khóa tên/giá/quyền,
chỉ sửa mô tả và hạn mức. Hạn mức Free mới áp dụng cho tài khoản đang dùng Free.
Không tự xóa dữ liệu vượt mức; chặn tạo thêm nhà/hồ sơ, phòng hoặc tăng ảnh tải lên.
Free mặc định có 1 nhà trọ và 20 phòng trên toàn tài khoản. Hồ sơ đăng ký mới
đang chờ hoặc cần bổ sung giữ một suất nhà trọ cho đến khi có kết quả. Sửa hồ sơ
nhà trọ hiện có không dùng thêm suất. Hạn mức để trống ở gói trả phí nghĩa là
không giới hạn. Ảnh tải lên vẫn tuân thủ trần 10 ảnh mỗi loại.

Cấp gói bắt buộc có lý do, chọn ngày bắt đầu hôm nay hoặc trong 1 năm tới. Hôm nay
có hiệu lực lúc xác nhận; ngày tương lai có hiệu lực 00:00 giờ Việt Nam. Gói cũ
tiếp tục đến ngày mới bắt đầu. `supersededAt` đóng hiệu lực các lịch cấp trước từ
ngày được chọn; hết hạn gói mới không làm gói cũ tự sống lại. Truy vấn quyền theo
thời gian, không cần worker kích hoạt. Thu hồi hủy các lịch còn hiệu lực/chờ áp dụng.
Khóa user khi cấp/thay/thu hồi; revision chống ghi đè phiên sửa gói cũ.

Host xem toàn bộ gói đang cung cấp (và gói hiện tại kể cả đã ngừng cung cấp), tự
làm mới danh mục 15 giây/lần và khi quay lại cửa sổ. Admin có 3 thống kê từ dữ liệu,
3 tab danh mục/chủ trọ/lịch sử; drawer bên phải preview cảnh báo không thu tiền.
Sidebar được giữ, bỏ hàng tab quản trị trùng lặp riêng ở trang Gói chủ trọ.

## Host và giới hạn

Trang `/host/plan` xem gói, ngày hết hạn, các quyền và liên hệ hỗ trợ. UI cập nhật
qua tín hiệu SSE và kiểm tra định kỳ 30 giây; backend tính hạn ngay trên mỗi yêu
cầu. Đường dẫn chức năng trả phí hiển thị hướng dẫn nâng cấp khi không đủ quyền.
Admin vẫn có quyền vận hành hệ thống; quyền sở hữu dữ liệu hiện có không bị bỏ qua.

Backend chặn mutation tạo/phát hành/gửi hóa đơn, cấu hình điện nước, tích hợp Sheet,
liên kết SePay mới và tạo cọc công khai. Worker Sheet kiểm tra owner thực sự,
không dựa vào việc người dùng đang mở trình duyệt hay không. Các API GET lịch sử
vẫn giữ để không mất dữ liệu; UI trang hóa đơn/điện nước yêu cầu gói phù hợp.
API quyết toán/hủy, gắn giao dịch ngân hàng và duyệt minh chứng hóa đơn cũ không
bị khóa bởi gói.

Đơn cọc cũ vẫn xem/xác nhận tiền mặt, xử lý webhook và bàn giao được. Poll SePay
chỉ tiếp tục khi còn quyền hoặc có đơn chuyển khoản tạo trong 24 giờ gần nhất để
đối soát các giao dịch đang dở; gói hết hạn không làm mất xác nhận tiền đã nhận.
Khách vẫn xem phòng công khai nhưng nút tạo cọc bị khóa, API tạo cọc cũng kiểm tra
quyền của chủ trọ. Không ảnh hưởng gửi/duyệt yêu cầu xem phòng thông thường.

## Dữ liệu/API

- `host_plans`, `host_subscriptions`; scalar IDs, không thêm association JPA.
- GET `/api/host/plan`; GET `/api/host/plans`.
- GET/POST `/api/admin/host-plans`, PUT `/{id}`.
- GET `/api/admin/host-plans/overview`: số gói đang cung cấp, danh sách chủ trọ
  kèm quyền hiện tại và tối đa 500 lượt cấp gần nhất.
- GET `/api/admin/host-plan-hosts?q=...`.
- GET/POST/DELETE `/api/admin/hosts/{id}/plan`.

## Mua gói qua payOS

Chủ trọ mua gói trả phí tại `/host/plan`. Backend chốt giá, thời hạn, quyền và hạn
mức theo phiên bản gói tại lúc tạo đơn. Trình duyệt chuyển sang trang thanh toán
của payOS. Sau khi quay lại, màn hình đọc trạng thái đơn từ backend. Hệ thống chỉ
cấp gói sau khi API payOS xác nhận đúng mã đơn, mã link và toàn bộ số tiền VND.
Webhook có chữ ký và job đối soát cùng dùng một giao dịch cơ sở dữ liệu để mỗi đơn
chỉ cấp gói một lần. Kỳ mới bắt đầu ngay nếu chưa có kỳ trả phí, hoặc nối tiếp các
kỳ trả phí còn hiệu lực và đã lên lịch. Khoản tiền khác với tổng đơn cần đối soát.

Thiết lập `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY` và
`PAYOS_RETURN_BASE_URL` trong môi trường backend. `PAYOS_RETURN_BASE_URL` là
origin của giao diện web, ví dụ `https://nesthub.example`. Đăng ký webhook
`POST /api/webhooks/payos/host-plans` trên địa chỉ HTTPS công khai của backend
trong kênh thanh toán payOS. Không lưu khóa trong Vite hoặc Git.

Khi chạy IntelliJ tại máy phát triển, có thể đặt `app.payos.client-id`,
`app.payos.api-key`, `app.payos.checksum-key` và `app.payos.return-base-url`
trong `config/payos-local.properties`. Thư mục `config/` được Git bỏ qua.

- GET `/api/host/plan-purchases/checkout` cho biết có thể mở thanh toán hay không.
- POST `/api/host/plan-purchases` nhận ID và revision của gói.
- GET `/api/host/plan-purchases/{orderCode}` đọc trạng thái đơn của chủ trọ.
- Áp dụng `sql/migrations/20261208_host_plan_payos.sql` trên môi trường quản lý
  schema bằng migration. Hibernate tự tạo bảng mới ở môi trường development.

Hibernate development tự cập nhật schema. Môi trường khác dùng
`sql/migrations/20261203_host_freemium.sql`.
Sau đó chạy `20261203_host_plan_catalog.sql` cho các cột hạn mức/lịch cấp mới
(idempotent). Hibernate development tự cập nhật các cột này.
Không tạo thêm test theo yêu cầu trước đó; xác minh bằng build và chạy API.

## Kiểm chứng 03/12/2026

- Vite build và Maven package (bỏ test) thành công; diff không có lỗi whitespace.
- Đã thử khởi động Spring Boot ở 8082, không dừng ứng dụng người dùng.
  Chưa chạy được đến HTTP: MySQL 127.0.0.1:3306 timeout vì Docker Desktop đang
  được Pause thủ công. Không tự bỏ Pause toàn bộ Docker Desktop.
- Chưa xác minh end-to-end tạo/sửa/cấp/thu hồi gói, quyền trả phí hay expiry trên
  database thực tế; chưa kiểm tra trực quan trình duyệt. Sau khi bỏ Pause Docker,
  khởi động lại backend, Admin mở `/admin/host-plans` tạo/cấp gói.

Lần kiểm tra danh mục/drawer tiếp theo: Docker/MySQL đã hoạt động lại. Backend
8082 khởi động thành công, JPA/schema/quyền tính theo lịch được nạp; API phòng
công khai hoạt động, endpoint danh mục/thống kê gói yêu cầu đăng nhập (401 khi
không có token). Không cấp gói hoặc thu tiền để kiểm tra. Chưa xác minh thao tác
Admin end-to-end có đăng nhập hay trực quan trên trình duyệt. Đã dừng backend
kiểm tra, giữ nguyên ứng dụng người dùng ở 8080.
