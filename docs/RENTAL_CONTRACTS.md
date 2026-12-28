# Hợp đồng thuê phòng

Cập nhật 18/11/2026. Web `/host/rooms`: khi đổi sang **Đang thuê**, chủ trọ có
thể bật **Tạo hợp đồng thuê phòng**. Tính năng này tùy chọn để không làm gián
đoạn việc quản lý phòng cũ chưa có hợp đồng trên hệ thống.

## Cách dùng

1. Chọn một hoặc nhiều phòng → Đổi trạng thái → Đang thuê, nhập ngày bắt đầu/kết thúc.
2. Bật **Tạo hợp đồng thuê phòng**. Ở bước đầu **Chọn mẫu**, chọn
   **Mẫu 1 · Hợp đồng thuê phòng trọ**, **Mẫu 2 · Hợp đồng thuê nhà trọ** hoặc
   mẫu có người ở cùng. Mẫu 2 dùng địa danh Hà Nội, ngày lập theo giờ Việt Nam,
   diện tích và trang thiết bị lấy từ cấu hình phòng được chọn.
   Có thể điền thêm số người ở, chỗ ở hiện tại, chu kỳ trả và ngày trả đầu tiên.
3. Nếu dùng mẫu riêng, chọn **Quét mẫu của tôi** ngay ở bước đầu. Chọn tệp theo thứ
   tự trang, đồng ý gửi tới Gemini, quét, đối chiếu và áp dụng, rồi bấm **Tiếp tục**.
4. Ở bước **Hai bên**, nhập thông tin bên cho thuê, người thuê và các chỗ trống
   được phát hiện trong mẫu. Nếu áp dụng toàn bộ bản quét, bản xem trước và tệp
   tải về dùng văn bản mẫu quét đã điền. Bản chép nguyên văn vẫn lưu riêng.
   Ở bước **Kỳ thuê & chi phí**, điền giá, tiền cọc, ngày trả (1–28) và chi phí.
   Bên cho thuê gợi ý từ tài khoản; giá gợi ý từ phòng, được phép sửa.
   Tiền trong hợp đồng là thỏa thuận của đợt thuê, không tự đổi giá niêm yết phòng.
5. Ở bước **Điều khoản & duyệt**, đối chiếu nội dung, mở bản xem đầy đủ và tích
   ô xác nhận của phòng.
   Sửa nội dung/ngày thuê sẽ bỏ xác nhận để tránh dùng lần kiểm tra cũ.
6. Khi chọn nhiều phòng: chuyển phòng trong ô Hợp đồng của phòng, điền người thuê
   riêng và xác nhận từng hợp đồng. Có thể dùng chung bên cho thuê/điều khoản;
   thao tác này không sao chép người thuê, giá thuê hoặc các ô đã điền trong mẫu.
   Ngày thuê áp dụng chung cả nhóm.
7. Bấm Lưu hợp đồng và cập nhật. Cả nhóm trạng thái và hợp đồng lưu trong cùng
   transaction; nếu một mục sai thì không lưu một phần.
8. Mở phòng → **Hợp đồng thuê phòng** để đọc bản hợp đồng đã lưu trong cửa sổ
   riêng. Nếu phòng có nhiều hợp đồng, chọn trong **Lịch sử hợp đồng**. Có thể
   tải bản PDF khổ A4 của hợp đồng đang xem. Phòng đang thuê chưa có
   hợp đồng hiện hành có nút tạo cho đợt thuê hiện tại.

Chuyển Còn trống: xóa ngày hiện tại trên phòng, chuyển hợp đồng đang quản lý sang
lịch sử, giữ nguyên nội dung và khoảng ngày cũ của hợp đồng. `CLOSED` là mốc kết
thúc quản lý đợt thuê trên hệ thống, không xác nhận việc thanh lý pháp lý.
Không tự đổi trạng thái khi đến ngày kết thúc.

### Ký hợp đồng trên web

1. Chủ trọ mở hợp đồng rồi bấm **Ký hợp đồng → Gửi mã OTP**. Mã đến số điện thoại
   tài khoản chủ trọ. Nhập mã, tích ô đồng ý và bấm **Xác nhận ký**.
2. Bấm **Gửi email mời ký** để gửi liên kết đến email người thuê ghi trên hợp đồng.
   Với hợp đồng cũ thiếu email, chủ trọ có thể nhập địa chỉ nhận lời mời ngay tại đây.
   Liên kết có hiệu lực 7 ngày. Gửi lại sẽ thay thế liên kết trước.
3. Người thuê mở link để đọc hợp đồng trực tiếp. Ở cuối trang, bấm **Gửi mã OTP**,
   nhập mã đến số ghi trên hợp đồng và xác nhận ký.
4. Bản hợp đồng và PDF hiển thị chữ ký cùng thời điểm ký của từng bên.

Backend kiểm tra mã OTP riêng cho từng bên và phiên bản hợp đồng. Mã có hiệu lực
5 phút và được dùng một lần. Nội dung hợp đồng, mã băm, số điện thoại đã xác minh
và mã tham chiếu gửi tin được ghi nhận cùng chữ ký.

Đặt `CONTRACT_SIGNING_PUBLIC_URL` thành địa chỉ HTTPS mà người thuê có thể truy
cập khi triển khai. Với cấu hình `http://localhost:5173` hoặc
`http://127.0.0.1:5173`, chủ trọ có thể gửi email mời ký thử từ chính máy chạy
NestHub. Liên kết trong email chỉ mở được trên máy đó. Nút **Tạo link ký trên
máy này** vẫn tạo một liên kết riêng có hiệu lực 1 giờ. Mã OTP xác nhận chữ ký
vẫn được gửi qua SMS.

Email mời ký dùng cấu hình SMTP chung `SPRING_MAIL_HOST`, `SPRING_MAIL_PORT`,
`SPRING_MAIL_USERNAME`, `SPRING_MAIL_PASSWORD` và `REGISTRATION_MAIL_FROM`.
Khi SMTP chưa xác nhận gửi thành công, **Sao chép link ký** cho phép chia sẻ
riêng với người thuê. SMS OTP tiếp tục dùng cấu hình eSMS hoặc Twilio hiện có.

## Mặt trước CCCD của chủ trọ khi lập hợp đồng

Khi đăng ký chủ trọ, người dùng vẫn nộp đủ hai mặt CCCD. Khi tạo hợp đồng,
NestHub chỉ lấy mặt trước từ hồ sơ đã duyệt để đọc mã QR của Bên A. Nếu
chủ trọ đồng ý dùng AI và mã QR thiếu thông tin, hệ thống chỉ gửi ảnh mặt
trước cho dịch vụ đọc ảnh. Chủ trọ có thể chọn lại một ảnh mặt trước
hoặc tự điền các ô còn thiếu. Người thuê vẫn có thể chọn một hoặc hai ảnh.

## Quét CCCD và hợp đồng qua HH Tech

Khai báo trong `config/ai-local.properties` của backend và khởi động lại:

```properties
xai.grok.api-key=<khóa HH Tech>
xai.grok.base-url=https://hhtechapi.com/v1
xai.grok.model=claude-opus-5-5
xai.grok.timeout-seconds=45
xai.grok.identity-timeout-seconds=60
xai.grok.page-timeout-seconds=60
xai.grok.document-timeout-seconds=90
```

Khi có khóa HH Tech, backend ưu tiên cấu hình này cho CCCD của người thuê và
người ở cùng, OCR từng trang và trích xuất hợp đồng. Các yêu cầu gọi
`POST /v1/messages` bằng chuẩn Anthropic của HH Tech. Giao diện hiển thị tên
HH Tech trước khi gửi tài liệu. PDF có lớp chữ rõ vẫn được trích xuất cục bộ
ở chế độ quét từng trang. Khóa nằm trong cấu hình backend.

`xai.grok.timeout-seconds` áp dụng khi trích xuất từ văn bản. Quét CCCD và
mỗi trang hợp đồng lần lượt dùng `xai.grok.identity-timeout-seconds` và
`xai.grok.page-timeout-seconds`, mặc định 60 giây cho mỗi yêu cầu.
Hai luồng dùng chung bộ kết nối HTTP. Nếu bước mở kết nối vượt 10 giây, máy chủ
thử kết nối lại một lần trong thời gian còn lại của yêu cầu.
Luồng **Nhập hợp đồng có sẵn** với HH Tech đọc tối đa hai trang đồng thời và
hiển thị số trang đã xử lý. Các trang đọc được vẫn xuất hiện ở bước đối chiếu
khi một trang khác gặp lỗi. Hệ thống dùng văn bản đã đọc để trích xuất thông
tin tại máy chủ. Người dùng có thể quét lại riêng trang lỗi. API quét nguyên
tài liệu dùng `xai.grok.document-timeout-seconds` với mặc định 90 giây.

## Quét CCCD người thuê khi chưa cấu hình HH Tech

Đặt `TENANT_IDENTITY_CLAUDE_API_KEY` trong môi trường backend hoặc
`tenant.identity.claude.key` trong `config/ai-local.properties` bằng khóa từ
Claude Console. Nếu khóa không gắn với một workspace cụ thể, đặt thêm
`TENANT_IDENTITY_CLAUDE_WORKSPACE_ID` hoặc `tenant.identity.claude.workspace-id`.
Khởi động lại backend để giao diện hiển thị **Quét bằng Claude**. Claude mặc
định dùng `claude-haiku-5-5` cho ảnh CCCD của người thuê và người ở cùng.
Khi chưa khai báo khóa Claude, luồng đó dùng cấu hình Gemini hiện có.

## Đọc bản scan khi chưa cấu hình HH Tech

Dùng Gemini multimodal `generateContent`, inline JPG/PNG/PDF và JSON schema,
không có OCR giả lập trong runtime. Cấu hình backend:

```properties
RENTAL_CONTRACT_SCAN_KEY=your-gemini-api-key
RENTAL_CONTRACT_SCAN_MODEL=gemini-3.1-flash-lite
```

Hai biến tùy chọn; mặc định dùng cấu hình AI mô tả nhà trọ đang có
(`PROPERTY_DESCRIPTION_AI_KEY`/model, sau đó `GEMINI_API_KEY`/model). Điền vào
file cấu hình local đang import hoặc biến môi trường của backend, không đặt
trong frontend. Không có key: mẫu hệ thống/nhập tay vẫn dùng được; nút đọc scan
hiển thị chưa cấu hình. Khởi động lại backend sau khi chỉnh cấu hình.

Tối đa 5 tệp, 5 MB/tệp, tổng 10 MB. Backend kiểm tra MIME và chữ ký PDF hoặc
giải mã JPG/PNG với giới hạn 20 megapixel. PDF hỏng/mã hóa hoặc nội dung không
đọc được có thể bị dịch vụ từ chối. Tải bản PDF không khóa, ảnh rõ nét để đọc lại.
Giới hạn 1 lượt/15 giây/chủ trọ và 2 lượt đồng thời/JVM, timeout 60 giây.
Không retry tự động vì có thể phát sinh thêm lượt tính phí. Dữ liệu chưa đọc rõ
để trống, giá/ngày không hợp lệ bị bỏ qua kèm cảnh báo; không lấy dữ liệu đó
để thay đổi phòng, quyền, trạng thái hay tự ký hợp đồng.

Chỉ các file chủ trọ chọn được gửi đến Gemini sau thao tác đồng ý/đọc; không gửi
JWT, file CCCD của đơn chủ trọ hay hồ sơ tài khoản khác. File scan không lưu vào
database, thư mục public hoặc Google Files API. Sau khi đọc, chủ trọ kiểm tra
rồi lưu **nội dung văn bản đã chỉnh**, không lưu ảnh gốc/chữ ký. Chính sách xử
lý dữ liệu của tài khoản Gemini vẫn áp dụng với tài liệu được gửi.

Tài liệu provider:
- https://ai.google.dev/api/generate-content
- https://ai.google.dev/gemini-api/docs/document-processing
- https://ai.google.dev/gemini-api/docs/structured-output

## API, dữ liệu và quyền

- GET `/api/host/rental-contracts/templates`: mẫu hệ thống, `scanAvailable`.
- POST `/api/host/rental-contracts/scan`: multipart `roomId`, `consent`, `files`.
  Kiểm tra phòng thuộc chủ trọ trước khi gửi provider, không ghi dữ liệu.
- GET `/api/host/rental-contracts/rooms/{roomId}`: danh sách hợp đồng mới nhất trước.
- POST cùng đường dẫn: thêm hợp đồng cho phòng Đang thuê đã có đủ ngày.
- PATCH `/api/host/rooms/status`: thêm danh sách `contracts` tùy chọn; khi có hợp
  đồng phải có chính xác một mục hợp lệ/được kiểm tra cho mỗi phòng đã chọn.

Chỉ ROOM_HOST/ADMIN đăng nhập, và **chỉ phòng thuộc chính tài khoản**. USER/STAFF
không có quyền, ADMIN không được đọc phòng của người khác qua API này. Hợp đồng
không thêm vào DTO phòng/danh sách công khai. Không cung cấp đường dẫn file công khai.

Bảng `rental_contracts`: owner/room ID, trạng thái ACTIVE/CLOSED, snapshot tên/địa
chỉ nhà trọ/số phòng, ngày thuê, JSON chi tiết và mốc tạo/đóng. Khóa chủ trọ dùng
chung với thay đổi trạng thái để ngăn lưu trùng đợt thuê. Đợt thuê chỉ có một
hợp đồng ACTIVE; đổi khoảng ngày khi đã có hợp đồng sẽ báo xung đột. Có thể xác
nhận lại cùng trạng thái/ngày mà không tạo hợp đồng mới. Lịch sử không bị xóa
khi phòng trả về Còn trống; không sửa nội dung hợp đồng đã lưu trong phiên bản này.

Development Hibernate `ddl-auto=update` tạo bảng khi restart. Môi trường quản lý
SQL thủ công chạy `sql/rental-contracts.sql` khi tạo bảng mới hoặc
`sql/migrations/20261121_rental_contract_signatures.sql` khi nâng cấp bảng cũ.
Không có cập nhật dữ liệu thuê cũ hoặc tự tạo hợp đồng mẫu cho phòng cũ.

Kiểm thử H2: `RentalContractTests`, `RentalContractScanTests`, `HostDashboardTests`.
Frontend: `rental-contracts.test.js`, `rooms.test.js`, `check-rental-contracts.cjs`,
`check-room-bulk-status.cjs`. Kiểm thử scan dùng HTTP client giả; trình duyệt dùng
API fixture, không gửi hợp đồng thật hoặc SMS, không ghi database đang chạy.
