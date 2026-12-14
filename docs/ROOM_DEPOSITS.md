# QR xem phòng và đặt cọc trực tiếp

Triển khai 02/12/2026. Frontend React/Vite, backend Spring Boot; không giữ tiền
trung gian. Tiền chuyển trực tiếp vào tài khoản SePay cá nhân của chủ trọ.

## Sử dụng

- Chủ trọ: Danh sách phòng → chọn nhà trọ → Mã QR danh sách phòng. Có tải PNG,
  sao chép URL và danh sách phòng công khai đủ điều kiện.
- Khách: `/viewing/:houseId` nhóm theo tầng thật trong dữ liệu. Card ngắn chỉ có
  tên phòng, loại phòng, giá và trạng thái; bấm card để xem ảnh, diện tích/sức chứa,
  mô tả, phí điện/nước/internet/dịch vụ và tiện nghi. CTA đặt cọc ở cuối modal chi
  tiết, sau đó mới nhập tên/SĐT/email và chọn phương thức. Email bắt buộc, tối đa
  254 ký tự, được trim và kiểm tra định dạng tại frontend lẫn backend. Phòng đã có đơn giữ vẫn cho
  xem thông tin nhưng không được tạo thêm cọc.
- Màn QR thanh toán giới hạn chiều rộng 420px, body cuộn trong chiều cao viewport;
  QR không cắt ảnh, có bộ đếm hạn thực tế và sao chép STK/nội dung. Khi bộ đếm về 0
  ẩn QR và chờ trạng thái backend, không tự tuyên bố giao dịch thất bại/thành công.
  Có nút mở lại đơn đang lưu trong tab, đồng bộ SSE/polling vẫn hoạt động.
- Từ 10/12/2026, đơn mới giữ phòng 10 phút cho cả tiền mặt và chuyển khoản;
  đơn cũ giữ nguyên hạn đã cấp. Popup biên nhận có thông tin tên/SĐT/email và nút
  **Sửa** trước khi thanh toán. Khi sửa, QR/nội dung chuyển khoản tạm ẩn; lưu
  thành công mới hiển thị lại. API kiểm tra token biên nhận, khóa theo phòng và
  chỉ nhận thay đổi khi đơn còn chờ, chưa hết hạn, chưa xác nhận tiền. Chỉnh sửa
  không thay đổi số tiền, phương thức, mã cọc hoặc thời gian giữ. Biên nhận có
  thông tin liên hệ riêng tư; API công khai danh sách phòng và SSE không chứa PII.
- Tiền mặt: chủ trọ mở chuông thông báo hoặc nút Đơn cọc chờ xác nhận, kiểm tra
  đã thực nhận đủ tiền trước khi xác nhận. Nút **Chưa nhận tiền / hủy đơn** có bước
  xác nhận, hủy đơn và giải phóng lượt giữ phòng; lưu người hủy, thời gian và lý do
  `CASH_NOT_RECEIVED`. Thao tác gọi lại trên cùng đơn không tạo thêm thông báo.
  Email giải thích thao tác của chủ trọ và hướng dẫn khách đã giao tiền liên hệ
  kiểm tra trước khi thanh toán lại, không tuyên bố tiền mặt đã được hoàn trả.
  Hàng đợi email lưu ngay trong giao dịch hủy, chỉ gửi sau commit, dùng SMTP đã có
  (cùng địa chỉ gửi và allowlist với email hợp đồng/hóa đơn). Worker mỗi 15 giây,
  tối đa 5 lần thử với khoảng chờ tăng dần; lỗi email không rollback đơn/phòng.
  UI chủ trọ và biên nhận khách phân biệt `PENDING`, `SENT` (SMTP chấp nhận),
  `FAILED`; đơn cũ thiếu email là `UNAVAILABLE`, không chặn hủy đơn. Mở lại trang
  Đơn cọc để kiểm tra trạng thái. Không gửi email từ chối khi đơn tự hết hạn hoặc
  khi xác nhận đã nhận tiền. SMTP không có bảo đảm exactly-once nếu tiến trình
  chết sau khi SMTP nhận thư nhưng trước khi DB ghi nhận; retry có thể gửi trùng.
  Có thể tắt worker bằng `app.deposits.email.enabled=false` trong môi trường thử.
- Xác nhận thành công đổi trạng thái nội bộ sang `OCCUPIED` (tương đương RENTED).
  Không tự xóa người thuê hoặc hợp đồng đang có. Với phòng sắp trống, cần hoàn tất
  bàn giao riêng. Nút hoàn tất bàn giao chỉ mở khóa lượt giữ khi có tenancy mới.

## Cấu hình chạy

Frontend `.env.local`: `VITE_PUBLIC_BASE_URL=https://<public-origin>`.
Đặt `NESTHUB_PUBLIC_BASE_URL` của backend thành origin HTTPS của frontend công
khai rồi khởi động lại backend. Spring dùng origin này cho CORS và URL webhook
SePay. Tunnel trỏ đến Vite cổng 5173, nơi proxy `/api` tới Web API cổng 8080.
Chỉ bật `NESTHUB_FORWARD_HEADERS_STRATEGY=framework` nếu backend nằm sau proxy
đáng tin cậy có loại bỏ forwarded headers do client gửi.

### Quét QR hiện JSON yêu cầu đăng nhập (07/12/2026)

Nguyên nhân đã kiểm tra thực tế: tunnel trỏ tới Spring `8080`, nên trang React
`/viewing/1` trả `401`; cùng đường dẫn trên Vite `5173` trả HTML `200`. API
`/api/public/houses/1/viewing-rooms` vẫn trả `200` không cần đăng nhập.

Mở backend và frontend như bình thường, sau đó từ thư mục gốc chạy:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/start-public-tunnel.ps1
```

Script kiểm tra trang React, mở tunnel tới frontend `5173`, kiểm tra URL công khai
trả HTML rồi cập nhật `frontend/.env.local`. Sau khi chạy script, cập nhật
`NESTHUB_PUBLIC_BASE_URL` và khởi động lại backend để cho phép yêu cầu từ origin
mới. Vite tự nạp cấu hình frontend. Mở lại modal QR và tải mã mới.
QR cũ giữ nguyên URL đã nhúng nên không tự đổi theo tunnel mới. Khi chủ trọ mở
NestHub qua frontend HTTPS công khai, QR dùng chính origin đang mở.

Nếu chuyển cả webhook sang tunnel mới, cập nhật URL webhook tại SePay. Khách vẫn
có thể mở trang xem phòng và tạo đơn cọc qua các API công khai dành cho luồng này.

### SePay cá nhân — API Token, không dùng OAuth

1. Chủ trọ kết nối ngân hàng trên tài khoản cá nhân tại SePay.
2. Tạo API Token Production ở **Cấu hình Công ty → API Access**.
3. Tại NestHub → Danh sách phòng → Liên kết SePay, nhập token, bấm kiểm tra,
   chọn tài khoản nhận tiền và lưu. Backend đọc lại chi tiết tài khoản từ SePay,
   không tin STK/ngân hàng gửi trực tiếp từ frontend. Chỉ chấp nhận tài khoản
   hoạt động, nhận chuyển khoản trực tiếp; không nhận tài khoản chỉ hỗ trợ VA.
4. NestHub chỉ gọi **GET** tới `https://userapi.sepay.vn/v2/bank-accounts`, chi tiết
   tài khoản và `/transactions`. Không cần OAuth Client ID/Secret hoặc callback.
   SePay hiện chưa phân quyền token chỉ đọc: ứng dụng chỉ gọi GET, còn token được
   cấp có phạm vi rộng hơn tại nhà cung cấp. Không tạo VA, hoàn tiền hay chuyển tiền.
5. Đọc giao dịch định kỳ mặc định khoảng 15 giây/lần. Đọc đủ các trang rồi mới
   lưu cursor; lỗi giữ cursor để thử lại sau 60 giây, không báo thành công giả.
   Có nút kiểm tra trạng thái đồng bộ và thay token. Token không lưu lâu dài
   trong trình duyệt và token đã lưu không được trả về frontend.
6. Để nhận tức thời, bấm **Cấu hình webhook tức thời** và tự tạo WebHook trên
   SePay cá nhân: chọn đúng tài khoản, chỉ tiền vào, JSON, xác thực API Key;
   sao chép URL `{PUBLIC_ORIGIN}/api/webhook/sepay/{ownerId}` và khóa webhook riêng
   từ modal. API Token SePay khác khóa webhook. Khi chưa có webhook, đọc giao dịch
   qua API vẫn hoạt động. Không tự cấu hình webhook bằng API OAuth.

API Token và webhook key mã hóa AES-GCM trên backend, khóa dẫn xuất từ JWT secret.
Giữ JWT secret ổn định; thay secret phải nhập lại token. Không đặt token trong
`VITE_*`, URL, log hoặc Git. Token Sandbox không dùng được trên endpoint Production
hiện tại. Chủ trọ có thể ngắt liên kết NestHub và thu hồi token ở SePay.
Không đổi tài khoản/ngắt liên kết khi có đơn chuyển khoản đang chờ; có thể thay
token cho cùng tài khoản để khôi phục kết nối mà vẫn giữ cursor đọc giao dịch.

## Dữ liệu và bảo vệ nghiệp vụ

- `sepay_connections`: API Token cá nhân mã hóa, UUID tài khoản, khóa webhook,
  cursor giao dịch, thời điểm/kết quả đồng bộ; cột OAuth cũ trong DB không còn dùng.
  Khi đồng bộ lỗi, tạm không mở đơn cọc chuyển khoản mới cho đến khi kết nối phục hồi.
- `deposit_logs`: mã COC ngẫu nhiên, phòng/nhà/chủ trọ, khách, tiền, phương thức,
  trạng thái, tham chiếu ngân hàng, người/thời điểm xác nhận và hạn giữ phòng.
- `deposit_transaction_logs`: ID giao dịch SePay duy nhất theo chủ trọ, số tiền,
  tài khoản, mã đơn và kết quả đối soát; không lưu toàn bộ nội dung ngân hàng.
- Chỉ phòng công khai của nhà đã duyệt, chủ ACTIVE; VACANT hoặc OCCUPIED với
  hợp đồng ACTIVE còn 0–7 ngày (theo ngày Việt Nam).
- Khóa DB theo phòng và unique `active_room_id`; webhook tuần tự theo kết nối.
  API key, mã đơn, chiều tiền vào, tài khoản và số tiền đều được kiểm tra.
  Tham chiếu ngân hàng + STK nhận tiền chống ghi nhận trùng giữa webhook và API v2
  (ID webhook có thể là số, ID API v2 là UUID). Nếu thiếu tham chiếu ngân hàng thì
  dùng ID sự kiện; giao dịch thứ hai cho đơn đã trả cần đối soát thủ công.
  Giao dịch không chứa mã cọc không được lưu vào lịch sử cọc.
- Đơn mới giữ tối đa 10 phút, worker quét 30 giây/lần. Xử lý ngay hết hạn khi tạo/xác nhận
  hoặc nhận webhook. Mỗi số điện thoại tối đa 5 đơn/giờ; đây không phải xác thực
  sở hữu SĐT hay chống bot hoàn chỉnh cho endpoint công khai.
- Giao dịch lặp không ghi nhận tiền hai lần. Thiếu tiền, sai tài khoản, nhiều mã,
  thanh toán trễ hoặc tình trạng phòng thay đổi không tự cho thuê lại phòng.
  Cần đối soát/hoàn tiền trực tiếp với chủ trọ; không có tự động hoàn tiền.
- Biên nhận riêng dùng token ngẫu nhiên lưu sessionStorage, DB chỉ lưu hash.
  Mất phiên trình duyệt thì liên hệ chủ trọ, không truy cập đơn bằng mã đơn đơn lẻ.
- SSE `/api/rooms/stream?houseId=...` chỉ phát tín hiệu làm mới, không phát PII;
  có polling dự phòng. Chuông thông báo dùng NoticeService/ViewingUpdates hiện có.
  SSE hiện là trong một JVM; triển khai nhiều instance cần event bus dùng chung.

## API chính

- PATCH `/api/public/deposits/{code}/contact`: tên/SĐT/email; bắt buộc header
  `X-Receipt-Token` như GET biên nhận. Không dùng tài khoản chủ trọ để sửa thay khách.
- GET `/api/public/houses/{id}/viewing-rooms`
- GET `/api/public/houses/{id}/viewing-rooms/{roomId}` (chỉ thông tin công khai
  của loại phòng thuộc đúng nhà và đang đủ điều kiện; không trả dữ liệu người thuê)
- POST `/api/public/houses/{id}/deposits` (`roomId,name,phone,method`)
- GET `/api/public/deposits/{code}` với `X-Receipt-Token`
- POST `/api/webhook/sepay/{ownerId}` với `Authorization: Apikey ...`
- GET `/api/host/deposits`; POST `/{id}/cash` (`confirm`); POST `/{id}/handover`
- GET `/api/host/sepay` (trạng thái); GET/POST `/api/host/sepay/accounts`
  (token đã lưu hoặc `{apiToken}` để kiểm tra); POST `/api/host/sepay/account`
  (`{id: UUID, apiToken}`; token có thể bỏ trống khi dùng liên kết đã lưu)
- GET `/api/host/sepay/setup` (URL/key webhook, chỉ chủ trọ); POST
  `/api/host/sepay/sync` (có giới hạn lượt gọi); DELETE `/api/host/sepay`

MySQL development dùng Hibernate ddl-auto=update hiện có; migration tương ứng ở
`sql/migrations/20261202_room_deposits.sql` cho môi trường không tự cập nhật schema.
DB từng chạy bản OAuth cần thêm `20261202_sepay_personal_api.sql` (idempotent,
không xóa cột/dữ liệu cũ). Hibernate development tự thêm các cột mới.
Không tạo thêm test theo yêu cầu; kiểm chứng bằng build và chạy ứng dụng. Chuyển
khoản/đọc giao dịch SePay thật chỉ xác minh được khi chủ trọ nhập API Token và có
dữ liệu/giao dịch thực. Không cần OAuth credentials.

Đã chạy ngày 02/12/2026: Maven package bỏ test và Vite build thành công; bản
Spring Boot cổng 8082 khởi động với MySQL hiện có. HTTP thực tế: danh sách nhà #1
200, nhà không tồn tại 404, SĐT sai 400, API host/webhook thiếu xác thực 401,
SSE phát `data:refresh`. Không tạo đơn thanh toán hợp lệ hoặc xác nhận tiền để
kiểm thử. Trình duyệt tích hợp bị quyền đã lưu chặn localhost, nên chưa xác minh
trực quan/responsive/keyboard. Đã dừng các tiến trình kiểm tra cổng 8082/5175;
không dừng ứng dụng người dùng đang chạy ở 8080/5173. Khởi động lại backend hiện
có để nạp API mới trước khi sử dụng trên frontend đang chạy.

Sau khi chuyển sang SePay cá nhân: Maven package (bỏ test) và Vite build thành
công; Spring Boot khởi động với schema mới. Đã gọi HTTP thật kiểm tra danh sách
phòng 200, CORS origin công khai đúng, `/api/host/sepay`, POST `/accounts`,
GET `/setup` và webhook thiếu xác thực đều 401. Chưa có token cá nhân thật nên
chưa xác minh đọc tài khoản/giao dịch từ SePay hoặc nhận cọc thật. Đã dừng backend
kiểm tra 8082; giữ nguyên tiến trình người dùng tại 8080. Modal liên kết được giữ
khi danh sách phòng cập nhật nền, không xóa nội dung token đang nhập do refresh.

UI card/chi tiết/QR: Vite build và Maven package bỏ test thành công. Đã chạy
Spring Boot cổng 8082, gọi chi tiết phòng P.203: 200, tầng 2, 5 ảnh, 8 tiện nghi,
đủ trường mô tả/diện tích/sức chứa/phí; dùng ID phòng với sai nhà trả 404. Không
tạo đơn cọc hay giao dịch để kiểm tra giao diện. Chưa xác minh trực quan trên
trình duyệt do quyền localhost đã lưu đang chặn; stylesheet giới hạn viewport,
body modal cuộn và footer đặt cọc cố định. Backend kiểm tra đã được dừng.

Nguồn giao thức:
[API Token](https://docs.sepay.vn/tao-api-token.html),
[Tài khoản API v2](https://developer.sepay.vn/vi/sepay-api/v2/tai-khoan-ngan-hang/danh-sach),
[Giao dịch API v2](https://developer.sepay.vn/vi/sepay-api/v2/giao-dich/danh-sach),
[Webhook payload](https://docs.sepay.vn/tich-hop-webhooks.html).
