# QR xem phòng và đặt cọc trực tiếp

Triển khai 02/12/2026. Frontend React/Vite, backend Spring Boot; không giữ tiền
trung gian. Tiền chuyển trực tiếp vào tài khoản SePay cá nhân của chủ trọ.

## Cọc kết hợp tiền mặt và chuyển khoản (22/12/2026)

- Khi SePay sẵn sàng, khách chọn **Kết hợp tiền mặt và chuyển khoản**. Đơn
  `MIXED` bắt đầu ở `PENDING_CASH_CONFIRM`. Khách chưa thấy tài khoản hay mã QR.
- Chủ trọ mở **Đơn cọc chờ xác nhận**, nhập tiền mặt đã nhận và kiểm tra phần
  còn lại trước khi bấm **Xác nhận tiền mặt và tạo QR**. Ví dụ, cọc 500.000 đ,
  nhận 200.000 đ tiền mặt thì mã QR yêu cầu chuyển 300.000 đ.
- Chỉ chủ trọ sở hữu đơn được xác nhận qua `POST /api/host/deposits/{id}/cash`
  với `{"confirm":true,"cashAmount":200000}`. Tiền mặt phải là số đồng nguyên
  dương nhỏ hơn tổng cọc. Trước khi nhận tiền có thể hủy như đơn tiền mặt.
- Backend lưu `cash_amount`, `cash_confirmed_at`, khóa số tiền và thông tin
  liên hệ, chuyển sang `WAITING_TRANSFER` và cập nhật biên nhận. Mã QR trên
  hai màn hình dùng `transferAmount = amount - cashAmount`. Thời hạn 10 phút
  tính từ lúc tạo đơn. Chỉ giao dịch đúng mã, đúng tài khoản và đủ phần còn
  lại mới có thể hoàn tất cọc theo quy trình SePay hiện có.
- Nếu hết hạn sau khi nhận tiền mặt, mã QR bị ẩn, phòng hết giữ và số tiền
  đã nhận vẫn lưu để đối soát trực tiếp. Hệ thống không tự hoàn tiền.
- Nếu tắt Hibernate tự cập nhật schema, chạy một lần
  [migration cọc kết hợp](../sql/migrations/20261222_mixed_room_deposits.sql)
  trước khi khởi động backend mới.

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
  Có nút mở lại đơn đang lưu trong tab, đồng bộ qua SSE hiện có.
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
  Hàng đợi email lưu cùng transaction kết quả cọc, chỉ gửi sau commit, dùng SMTP
  hiện có (cùng địa chỉ gửi và allowlist với email hợp đồng/hóa đơn). Worker được
  đánh thức sau commit, đặt một alarm theo hạn retry; đối chiếu dự phòng mỗi 60
  giây. Tối đa 5 lần thử; lỗi email không rollback đơn/phòng.
  UI chủ trọ và biên nhận khách phân biệt `PENDING`, `SENT` (SMTP chấp nhận),
  `FAILED`; đơn cũ thiếu email là `UNAVAILABLE`, không chặn hủy đơn. Mở lại trang
  Đơn cọc để kiểm tra trạng thái. Từ 14/12/2026, cả xác nhận thành công, hết hạn và
  các trường hợp đối soát chuyển khoản cũng có email riêng. SMTP không bảo đảm exactly-once nếu tiến trình
  chết sau khi SMTP nhận thư nhưng trước khi DB ghi nhận; retry có thể gửi trùng.
  Có thể tắt worker bằng `app.deposits.email.enabled=false` trong môi trường thử.
- Từ 14/12/2026, xác nhận cọc cho phòng trống chuyển sang `DEPOSITED` (**Đã đặt
  cọc**), không tạo tenancy, không phát sinh hóa đơn thuê và không chuyển ngay sang
  `OCCUPIED`. Chỉ chuyển sang đang thuê khi chủ trọ thực hiện quy trình nhận phòng/
  hợp đồng hiện có. Không cho tự tạo trạng thái cọc bằng sửa phòng, xóa phòng đang
  giữ cọc hoặc ghi đè thành phòng trống qua Sheets.
- Phòng đang có người thuê cũ và sắp trống giữ `OCCUPIED` để bảo toàn hồ sơ/hóa đơn
  hiện tại, có thêm `depositPaid=true` trong DTO quản lý và nhãn cọc lượt tiếp theo.
  Khi kết thúc đợt thuê cũ, phòng chuyển sang `DEPOSITED`. Nhận phòng cho tenancy
  mới sẽ hoàn tất lượt giữ cọc; không xóa lịch sử giao dịch.

## Email kết quả cọc (14/12/2026)

### Cập nhật nhanh tình trạng phòng (22/12/2026)

- Phòng đã nhận cọc hiển thị **Đã nhận cọc · Chưa nhận phòng**, chỉ mở thao tác
  **Làm thủ tục nhận phòng** qua quy trình lập/tải hợp đồng. Không có nút đổi cọc
  thủ công hoặc chuyển thẳng về Còn trống.
- Đơn chờ tiền mặt/chuyển khoản hoặc cần đối soát hiển thị trạng thái riêng và
  **Xem và xử lý đơn cọc**; chặn nhận phòng khi đơn chưa hoàn tất, kể cả gọi API
  tạo hợp đồng trực tiếp. Việc hết hạn do server xử lý, không tự mở khóa theo giờ
  của trình duyệt. Backend dùng cùng kiểm tra trong cập nhật phòng, nhận phòng,
  tạo hợp đồng hệ thống và upload hợp đồng bên ngoài.
- Khi phòng đang thuê có cọc cho lượt tiếp theo, giữ nguyên trạng thái đang thuê;
  **Làm thủ tục trả phòng** mở hồ sơ để chốt đợt thuê cũ và chỉ số điện nước.
  Thông báo sau trả phòng dùng trạng thái backend trả về, phân biệt Còn trống và
  Đã đặt cọc cho khách tiếp theo. Trạng thái cọc không được hiểu là đã nhận phòng.
- Nếu đã có hợp đồng đặt lịch, không mở thêm luồng nhận phòng trùng. Job kích
  hoạt hợp đồng nhận cả phòng VACANT và DEPOSITED khi tới ngày hiệu lực.
- DTO quản lý phòng thêm `depositStatus`/`depositExpiresAt`, không chứa thông tin
  liên hệ người cọc. Mapping gom trạng thái đơn theo danh sách phòng bằng một
  projection, thay truy vấn gom PAID cũ; không truy vấn đơn riêng cho từng phòng.

Kiểm tra local: 8 kiểm tra policy trạng thái cọc và 14 kiểm tra H2 luồng gia hạn/
cọc đều đạt; 595 kiểm tra frontend đạt, build thành công. Đã kiểm tra DTO pending,
hủy đơn, PAID và kích hoạt hợp đồng trên phòng DEPOSITED. Chưa kiểm tra trực quan
trên trình duyệt hoặc chạy giao dịch/SMTP thật.

### Gửi email

Mỗi đơn hợp lệ tạo email ghi nhận yêu cầu; cả tiền mặt và chuyển khoản có email
thành công/hết hạn. Tiền mặt bị chủ trọ hủy có email giải thích. Chuyển khoản thiếu
tiền, không khớp tài khoản/phương thức, đến muộn hoặc phòng thay đổi có email cần
đối soát, không tuyên bố ngân hàng thất bại hoặc đã hoàn tiền.

`deposit_email_deliveries` lưu snapshot riêng theo kết quả và giao dịch nguồn.
Khóa duy nhất `event_key` ngăn enqueue trùng; retry/webhook trùng không gửi thêm
email cho cùng kết quả. Thiếu tiền rồi thanh toán đủ có hai kết quả riêng, không
ghi đè thư đang chờ. Sender claim bằng khóa DB + lease/token 120 giây; gọi SMTP
ngoài transaction và cập nhật kết quả theo token. Email lỗi không đổi trạng thái
cọc thành công. `emailStatus` trên biên nhận thể hiện thư gần nhất, không để thư cũ
hoàn tất ghi đè trạng thái thư mới. Queue từ chối tiền mặt cũ được nhập lại khi phục hồi.

Không gửi thư cho request không tạo được đơn hoặc giao dịch không xác định được
đơn/khách hợp lệ. Đơn cũ thiếu email được ghi `UNAVAILABLE`. `SENT` chỉ có nghĩa
SMTP chấp nhận; không bảo đảm hộp thư đến. Hệ thống không tự hoàn tiền.

Migration: `sql/migrations/20261214_deposit_outcome_emails.sql`, dùng khi không bật
Hibernate `ddl-auto=update`. Không tự đổi các phòng `OCCUPIED` lịch sử; chủ trọ cần
đối chiếu tình trạng nhận phòng thực tế trước khi sửa dữ liệu cũ.

15/12/2026: sửa validator phản hồi `hostApi` còn chỉ nhận VACANT/OCCUPIED khiến
HTTP 200 có một phòng DEPOSITED cũng bị báo "Danh sách phòng không hợp lệ".
Danh sách và thao tác phòng dùng chung bộ trạng thái với form; giữ nguyên
DEPOSITED, tiếp tục từ chối trạng thái lạ và cấu trúc dữ liệu sai. Phản hồi trả
phòng có cọc cho lượt tiếp theo và hợp đồng tương lai giữ cọc cũng được nhận đúng,
với cờ depositPaid từ backend. Có test qua API client cho các trường hợp này.

Kiểm chứng ngày 14/12/2026: Maven package thành công, 78 test backend qua trên H2,
gồm 10 test kết quả cọc/email, cùng hồi quy hợp đồng, bàn giao, hóa đơn, Sheets và
realtime. Frontend qua 545 test và Vite build. Đã kiểm tra SMTP lỗi/retry, hai worker
tranh claim, webhook lặp, rollback và giữ hồ sơ người thuê cũ; SMTP/SePay trong test
được mock, không gửi thư hay chuyển tiền thật. Chưa chạy migration trên MySQL hoặc
xác minh thư tới hộp thư thật. Khởi động lại backend để nạp mã và schema mới; thư
thực tế dùng cấu hình SMTP hiện có, bao gồm test mode/allowlist nếu đang bật.

## Cấu hình chạy

Frontend `.env.local`: `VITE_PUBLIC_BASE_URL=https://<public-origin>`.
Từ 15/12/2026, link chi tiết phòng trong **Mẫu bài đăng** dùng chung origin với
QR đặt cọc. Mở trang qua localhost lấy `VITE_PUBLIC_BASE_URL`; mở qua frontend
HTTPS công khai dùng origin hiện tại để tránh tunnel cũ. Thiếu/sai cấu hình thì
báo lỗi và không cho sao chép bài chứa link localhost. Bản nháp giữ nội dung,
link NestHub localhost/tunnel cũ được thay origin khi xuất bài, không đổi các
liên kết ngoài như Zalo. Khi đổi tunnel, mở lại trang và sao chép lại bài; nội dung
đã đăng lên Facebook không tự cập nhật.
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
- Màn đặt cọc dùng kết nối SSE chung và scope nhà trọ/biên nhận, không lấy dữ liệu
  mới theo chu kỳ. Payload sự kiện không phát PII; khi nhận sự kiện liên quan,
  client tải lại tài nguyên cần thiết. Chuông dùng thông báo hiện có. Triển khai
  nhiều instance cần fan-out dùng chung.

## API chính

- PATCH `/api/public/deposits/{code}/contact`: tên/SĐT/email; bắt buộc header
  `X-Receipt-Token` như GET biên nhận. Không dùng tài khoản chủ trọ để sửa thay khách.
- GET `/api/public/houses/{id}/viewing-rooms`
- GET `/api/public/houses/{id}/viewing-rooms/{roomId}` (chỉ thông tin công khai
  của loại phòng thuộc đúng nhà và đang đủ điều kiện; không trả dữ liệu người thuê)
- POST `/api/public/houses/{id}/deposits` (`roomId,name,phone,email,method`)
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
