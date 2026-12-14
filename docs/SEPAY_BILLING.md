# SePay dùng chung cho đặt cọc và hóa đơn

Cập nhật 10/12/2026. Liên kết cá nhân bằng API Token hiện có được dùng chung;
không thêm OAuth, không giữ tiền và không gửi lệnh chuyển tiền tới ngân hàng.

## Sử dụng

1. Vào **Thiết lập thanh toán → SePay cho đặt cọc & hóa đơn**. Nếu đã liên kết ở
   Danh sách phòng, dùng lại liên kết đó. Không cần nhập lại token.
2. Tài khoản nhận tiền được thêm một lần vào danh sách tài khoản hóa đơn. Nếu
   chưa có mặc định thì dùng làm mặc định; không thay tài khoản mặc định/riêng
   mà chủ trọ đã chọn. Có thể gán tài khoản SePay cho từng nhà trọ bằng UI hiện có.
3. Lập/phát hành và gửi hóa đơn bằng kênh hiện có. QR/email chứa tài khoản nhận
   tiền chốt lúc phát hành, số tiền còn phải thu và mã hóa đơn riêng, tối đa 25
   ký tự trong nội dung VietQR. Giữ đúng nội dung để hệ thống đối soát.
4. Webhook SePay cá nhân hiện có và polling API v2 cùng xử lý cả cọc lẫn hóa đơn.
   Poll mặc định 15 giây; lỗi giữ cursor để thử lại. Không cần tạo webhook riêng
   cho từng nhà trọ. Header hóa đơn hiển thị chờ đồng bộ/đang tự đối soát/lỗi.

Các liên kết cũ được bổ sung bank BIN/tên người nhận và chia sẻ tài khoản trong
lượt đồng bộ tiếp theo. Quyền liên kết/kiểm tra SePay chấp nhận gói có
`ROOM_DEPOSIT` hoặc `E_INVOICE`; quyền đặt cọc và phát hành hóa đơn vẫn riêng biệt.
Worker tiếp tục đối soát hóa đơn đã phát hành còn nợ khi gói hết hạn.

## Ghi nhận giao dịch

- Xác thực API Key trước khi xử lý webhook; API polling dùng token đã mã hóa và
  UUID tài khoản ngân hàng của chủ trọ. Luồng không dùng danh tính người gọi HTTP
  để suy ra người sở hữu hóa đơn.
- Dùng chung journal `deposit_transaction_logs`, định danh bằng owner + tài khoản
  + mã tham chiếu ngân hàng, nên webhook ID số và API ID UUID không cộng tiền hai lần.
- Chỉ nhận đúng một mã hóa đơn thuộc chủ trọ, snapshot ngân hàng/STK khớp liên kết,
  hóa đơn đã phát hành và chưa hủy, ngày giao dịch hợp lệ. Giao dịch lẫn mã cọc/
  nhiều mã hóa đơn, sai STK, thiếu tham chiếu ổn định hoặc ngày không hợp lệ cần
  kiểm tra; không tự cộng công nợ. Giao dịch thiếu tham chiếu không cho gán lại
  trực tiếp từ hàng chờ, để tránh cộng lặp sau khi API trả đủ tham chiếu.
- Tiền thiếu ghi nhận một phần. Tiền thừa chỉ áp dụng tối đa khoản còn nợ;
  phần vượt lưu trong giao dịch và `overpaidAmount` để chủ trọ xử lý riêng.
- Khóa owner trước connection/bill. Cập nhật journal, giao dịch, khoản thu, công nợ,
  audit và thông báo trong cùng transaction. Lịch sử khoản thu ghi `SEPAY_TRANSFER`.
  SSE sau commit cập nhật trang hóa đơn của chủ trọ và người thuê.
- Không đổi snapshot của hóa đơn cũ khi sửa tài khoản. Chặn đổi/ngắt SePay khi còn
  hóa đơn chưa thanh toán dùng tài khoản đó. QR/email cũ không có mã hóa đơn riêng
  không được suy đoán bằng số tiền/tên phòng; cần mở lại hóa đơn để lấy nội dung
  chuyển khoản hiện tại hoặc kiểm tra thủ công.

## API và triển khai

Giữ các route hiện có: `/api/host/sepay`, `/api/host/sepay/sync`,
`/api/webhook/sepay/{ownerId}`, các API hóa đơn, gửi hóa đơn và SSE hiện có.
`ConfigSummary.reconciliationProvider=SEPAY_PERSONAL` nhận diện liên kết dùng chung.
`RoomBillPayment.paymentSource` thêm `SEPAY_TRANSFER`; không trả API token ra client.

Khởi động lại backend để JPA `ddl-auto=update` bổ sung `sepay_connections.bank_bin`
và `account_holder`. Với môi trường quản lý schema thủ công, xem
[migration](../sql/migrations/20261210_sepay_shared_billing.sql); không chạy lại
ALTER khi các cột đã tồn tại.

Thông tin tên chủ tài khoản và BIN được đọc từ API chi tiết tài khoản SePay:
[tài liệu chính thức](https://developer.sepay.vn/vi/sepay-api/v2/tai-khoan-ngan-hang/chi-tiet).
