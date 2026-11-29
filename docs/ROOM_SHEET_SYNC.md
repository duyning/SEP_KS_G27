# Đồng bộ tình trạng phòng với Google Sheets

Trong **Quản lý nhà trọ → Danh sách phòng**, chọn nhà trọ rồi mở **Đồng bộ Google Sheets**. Mỗi nhà trọ kết nối một trang tính. Chỉ chủ sở hữu nhà trọ thiết lập và xem kết quả.

## Cấu hình máy chủ

Bật Google Sheets API và Google Drive API trong project của service account. Lưu tệp JSON của service account ở đường dẫn máy chủ có quyền đọc và đặt cấu hình trong `config/room-sheet-local.properties` hoặc qua biến môi trường.

```properties
app.room-sheet.credentials-file=D:/private/nesthub-room-sheets.json
app.room-sheet.poll-interval=PT2M
# Tùy chọn, chỉ dùng khi Google có thể gọi HTTPS từ Internet
# app.room-sheet.webhook-url=https://nesthub.example/api/integrations/google-drive/room-sheets
```

Biến môi trường tương ứng là `ROOM_SHEET_CREDENTIALS_FILE`, `ROOM_SHEET_POLL_INTERVAL` và `ROOM_SHEET_WEBHOOK_URL`. Không đưa khóa JSON vào Git hoặc gửi cho chủ trọ. Giao diện chỉ hiện `client_email`. Với môi trường quản lý schema thủ công, áp dụng `sql/migrations/20261129_room_sheet_sync.sql` và `sql/migrations/20261129_sheet_management_contracts.sql`.

Khi chỉ chạy localhost, polling chạy mặc định mỗi hai phút. Nếu có callback HTTPS công khai, HL-RCS đăng ký và gia hạn thông báo Drive cho từng file. Thông báo có token hợp lệ chỉ yêu cầu đọc lại sớm. Polling tiếp tục hoạt động khi thông báo bị bỏ lỡ hoặc không đăng ký được. Google Drive gửi thông báo thay đổi thay vì nội dung trang tính. [Tài liệu thông báo Drive](https://developers.google.com/workspace/drive/api/guides/push)

## Kết nối và ánh xạ

1. Dán liên kết Google Sheets rồi chọn **Chuẩn bị kết nối**. Dùng nút mở Google Sheets, chọn **Chia sẻ** và cấp quyền **Người chỉnh sửa** cho email hiển thị. Quyền này cần cho đồng bộ hai chiều.
2. Tạo một trang tính trống có đúng tên xác nhận NestHub cung cấp và giữ lại trang này. Nó chứng minh người kết nối có thể sửa file trước khi NestHub trả về danh sách trang tính hoặc đọc dữ liệu. Xóa trang xác nhận sẽ tạm dừng đồng bộ.
3. Chọn trang tính và dòng tiêu đề. Với file có cột trạng thái, ánh xạ mã phòng và trạng thái. Giá trị ghi có thể tùy chỉnh để khớp danh sách của file.
4. Với mẫu sổ người thuê, chọn **Suy ra từ cột người thuê**. Ví dụ ánh xạ I – Phòng ở, B – Họ và tên, F – Ngày đến. Tạo thêm cột **Trạng thái NestHub** để HL-RCS ghi kết quả. Nếu cùng mã phòng có nhiều dòng, một dòng có tên là đủ để nhận diện đang thuê. Nếu tất cả đều trống, mặc định cần xác minh. Chủ trọ có thể chọn quy ước coi là còn trống.
5. **Xem trước đối chiếu**, kiểm tra số phòng khớp và cảnh báo, rồi xác nhận bật. Lần đầu, trạng thái Sheet được áp dụng vào phòng khớp nếu đủ điều kiện. Sau đó HL-RCS đối chiếu mỗi phía với mốc đồng bộ đã lưu. Nếu cả hai thay đổi và kết quả khác nhau, phòng được báo cần đối chiếu. Có thể đưa hai phía về cùng tình trạng để tiếp tục.

Chỉ đồng bộ các phòng đã có. Dòng thiếu mã, mã không khớp hoặc trạng thái mơ hồ được bỏ qua. Nếu chỉ đồng bộ tình trạng, hệ thống áp dụng cặp ngày bắt đầu và kết thúc hợp lệ khi có cả hai. Đồng bộ không tự đóng hồ sơ thuê hoặc hợp đồng đang hoạt động. NestHub chỉ ghi vào cột trạng thái đã ánh xạ.

## Hợp đồng tạm để quản lý và lập hóa đơn

Tải **Mẫu sổ người thuê** trong màn hình đồng bộ, nhập file vào Google Sheets và chọn tab **Sổ người thuê**. Bật **Tự tạo hợp đồng tạm từ sổ người thuê** khi ánh xạ. Kết nối đã bật có thể ngắt và thiết lập lại để chọn các cột mới.

- Hợp đồng tạm cần họ tên, ngày đến và ngày hết hạn hoặc thời hạn. Điền ngày theo ngày/tháng/năm hoặc ISO. Thời hạn chấp nhận ngày hết hạn, số tháng hoặc dạng `6 tháng` và `1 năm`. Một thời hạn theo tháng hoặc năm kết thúc vào ngày trước mốc tròn thời hạn.
- Họ tên, ngày sinh, giấy tờ, địa chỉ thường trú, số điện thoại, email và liên hệ khẩn cấp của người thuê chính xuất hiện trong hợp đồng tạm. Trong phòng có nhiều dòng, người đến sớm nhất là người thuê chính. Nếu cùng ngày đến, dùng dòng đầu tiên trong Sheet. Người ở cùng được đưa vào đợt thuê để quản lý và đếm người sử dụng nước.
- Chỉ số điện nước, nếu có, là mốc gợi ý cho kỳ ghi chỉ số phù hợp. Nếu ngày ghi trống, dùng ngày nhập. Chủ trọ ghi và chốt chỉ số theo luồng điện nước rồi mới dùng số liệu để lập phiếu thu.
- Mỗi phòng và ngày đến chỉ tạo một hợp đồng tạm, kể cả khi kết nối lại. Hồ sơ giữ bản chụp khi tạo, thuộc quyền xem của chủ trọ và chỉ dùng để quản lý. Các màn hình xem trước đồng bộ hiển thị số lượng và lỗi theo phòng. Chức năng ký và mời ký dành cho hợp đồng chính thức.

Ứng dụng đọc tối đa 60 cột đầu, hỗ trợ dòng tiêu đề 1–50 và tối đa 2.000 dòng của tab dưới tiêu đề. Chỉ ô trạng thái đã ánh xạ được ghi, với giá trị văn bản. Một lượt ghi kiểm tra lại mã phòng, dòng, cột và giá trị trước khi gửi cập nhật. Google Sheets không cung cấp giao dịch chung với MySQL, nên tránh kéo sắp xếp trang tính đúng lúc đang ghi. [Tài liệu đọc và ghi ô](https://developers.google.com/workspace/sheets/api/guides/values)

Để đồng bộ tự động tệp `.xlsx`, chuyển nó thành Google Sheets. Luồng nhập Excel cho loại phòng và phòng dùng một lần khi thiết lập danh sách.
