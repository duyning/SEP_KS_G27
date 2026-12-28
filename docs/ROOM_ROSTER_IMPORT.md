# Danh sách người thuê qua Excel và đặt lại cấu hình phòng

Luồng này thay thế đồng bộ Google Sheets. Đã gỡ trang/kết nối/API/webhook/job/client
Google và tùy chọn Sheets trong gói. Không còn đọc/ghi bảng tính qua mạng, không
nạp `room-sheet-local.properties` hay sử dụng thông tin đăng nhập service account.
Đăng nhập Google của tài khoản NestHub không thuộc phạm vi xóa.

## Thao tác tại Danh sách phòng

1. Chọn đúng nhà trọ và cấu hình tên phòng/loại phòng/giá trước.
2. **Mẫu người thuê** tải XLSX một trang `Trang tính1`, đúng 14 cột của mẫu người dùng
   cung cấp. Chỉ cột **Phòng ở** có giá trị lấy từ cấu hình; cả STT và mọi thông tin
   người thuê để trống. CCCD/SĐT là văn bản để giữ số 0; các cột ngày định dạng
   dd/mm/yyyy. Không xuất sẵn thông tin người thuê đang có.
3. Điền một người mỗi dòng. Có thể thêm dòng cho người cùng phòng. Dòng đầu là
   người thuê chính; cùng phòng phải thống nhất ngày đến, ngày hết hạn/thời hạn và
   chỉ số. Tên phòng đối chiếu trong đúng nhà trọ đang chọn, chấp nhận tiền tố
   “Phòng” khi không gây nhập nhằng. Không tạo phòng mới từ tên không khớp.
   Email và số liên hệ khẩn cấp của người ở cùng được lưu trong hồ sơ bổ sung.
4. **Nhập người thuê → Kiểm tra danh sách**. Tệp tối đa 5 MB/2.000 dòng, một lần
   tối đa 500 phòng. Ngày chấp nhận ô ngày Excel (cả hệ 1900/1904), dd/mm/yyyy hoặc
   yyyy-mm-dd. Thời hạn nhận “1 năm”, “12 tháng”, số tháng hoặc ngày kết thúc.
   Không dùng công thức, CCCD/SĐT số đã mất số 0, dữ liệu che bằng dấu sao hoặc
   hợp đồng đã hết hạn. Tối thiểu cần tên, CCCD/CMND hợp lệ, địa chỉ, ngày đến,
   thời hạn, email và SĐT. Ngày sinh, liên hệ khẩn cấp và chỉ số có thể để trống.
5. Kiểm tra ngày thu tiền và bốn điều của **Mẫu 2 · Hợp đồng thuê nhà trọ**
   (`HOUSE_RENTAL`). Nếu có thỏa thuận bổ sung dùng chung, nhập vào ô bên dưới.
   Chủ trọ xác nhận người thuê đang ở, hai bên đã ký đầy đủ hợp đồng và thông tin
   nhập vào khớp với hợp đồng đã ký. Ngày đến phải từ hôm nay trở về trước.

Khi xác nhận, mỗi phòng được chuyển sang **Đang thuê** (OCCUPIED), liên kết với
hồ sơ đợt thuê và một hợp đồng đang hiệu lực (ACTIVE). Tên và điện thoại chủ trọ
lấy từ hồ sơ, thông tin định danh lấy từ hồ sơ đã duyệt nếu có. Giá thuê, cọc
và các khoản phí lấy theo từng phòng. Có thể mở hợp đồng ngay trong bảng kết quả.

Hợp đồng mới dùng Mẫu 2 (SYSTEM_CREATED) và lưu `externalSignedConfirmed=true`.
Trên web và ứng dụng, trạng thái **Đã ký theo thông tin chủ trọ cung cấp** phân
biệt việc khai báo hợp đồng đã ký với ký điện tử trên NestHub. Hệ thống không
tạo chữ ký, không gửi OTP, lời mời ký hoặc email mời nhóm khi nhập. API ký và
mời ký từ chối hợp đồng đã xác nhận. Hợp đồng nhập trước thay đổi này giữ nguyên
trạng thái và vẫn có thể ký riêng nếu cần.

Nếu một dòng lỗi hoặc phòng đang có hợp đồng/đơn cọc thì không tạo một phần các
hợp đồng còn lại. Chủ trọ cần sửa file hoặc xử lý phòng đó trước. Phòng đã đặt
cọc đi qua luồng nhận phòng để đối chiếu người cọc, không dùng import để ghi đè.
Cột K (điện, kWh) và L (nước, m³) là chỉ số ban đầu trên hợp đồng và hồ sơ
đợt thuê. Ô trống là chưa có số liệu, số 0 là một chỉ số hợp lệ. Nếu có chỉ số,
cột N phải ghi ngày đo thực tế từ ngày đến đến hôm nay. Ngày đo hiển thị ở
mục 1.3 của Mẫu 2. Sổ điện, nước không dùng mốc này cho kỳ kết thúc trước ngày đo.
Nhập file không tự chốt chỉ số định kỳ, lập hóa đơn hay ghi nhận thanh toán.
Hợp đồng đã nhập được giữ nguyên khi nhập lại cùng dữ liệu.

Import chạy trong transaction, khóa chủ trọ/phòng, kiểm tra lại quyền và dữ liệu
hiện tại. `roster_import_key` unique chống nhập lại cùng dữ liệu (bao gồm thứ tự
dòng); lần lặp trả số hợp đồng bỏ qua. Dữ liệu thay đổi không ghi đè hợp đồng cũ.
Các hợp đồng và thông tin người thuê chỉ trả về người quản lý có quyền sở hữu.

## Trả phòng sau khi nhập

Khi kết thúc một hoặc nhiều đợt thuê, NestHub lấy chỉ số đầu kỳ theo tháng
trả phòng của từng đợt thuê. Nếu thiếu, chủ trọ nhập chỉ số tháng trước và
chỉ số lúc bàn giao. Phòng nhận trong tháng dùng mốc bàn giao nếu đã ghi.
Chỉ yêu cầu nước khi thu theo m³. Chỉ số bằng 0 hợp lệ, chỉ số cuối không được
thấp hơn đầu kỳ. Chỉ số bổ sung được lưu làm mốc tính tiêu thụ cho kỳ trả phòng,
không sửa hóa đơn hay tự tạo khoản thu của tháng trước.

## Xóa toàn bộ phòng khi cấu hình sai

**Xóa hết phòng** lấy lại số phòng đầy đủ của nhà trọ, yêu cầu nhập đúng tên nhà
trọ và xác nhận lần nữa. Không xóa theo danh sách đang lọc. Backend kiểm tra chủ
sở hữu, khóa danh sách, kiểm tra `expectedCount` để chặn danh sách đã thay đổi.

Chỉ xóa khi mọi phòng VACANT và không có tham chiếu lịch sử. Có hợp đồng (kể cả
đã đóng), người thuê, cọc (kể cả đã hủy), công nợ, chỉ số hoặc dữ liệu tham chiếu
phòng khác thì chặn **toàn bộ**, không xóa từng phần. Không xóa loại phòng/giá,
nhà trọ, lịch sử hay dữ liệu khách. Quota và danh sách được cập nhật sau commit.
Đây là nút đặt lại cấu hình mới, không phải công cụ xóa lịch sử tài chính.

## API và tương thích

- `GET /api/host/room-roster/{propertyId}/template`: tải mẫu chỉ tên phòng.
- `POST .../preview`: multipart file, kiểm tra không ghi DB.
- `POST .../import`: multipart file + JSON options `{existingContractsSigned:true,terms,paymentDay}`.
- `DELETE /api/host/rooms/property/{propertyId}/all`: JSON
  `{propertyName,expectedCount}`; không nhận owner ID từ client.

Các cột `sheet_lease_key`/`sheet_metadata_json` và snapshot hợp đồng cũ được giữ
để đọc lịch sử, không còn chức năng đồng bộ hoặc ghi ngược. Metadata API hiện gọi
`importMetadata`/`importMeterReadOn`; hợp đồng quản lý cũ vẫn không được biến thành
hợp đồng có chữ ký chỉ bằng đổi tên dữ liệu. Bảng kết nối cũ có thể còn trong DB
để lưu trữ, nhưng không có entity/job/API hoạt động đọc hoặc ghi nó.

Nếu tắt `ddl-auto=update`, áp dụng [migration](../sql/migrations/room_roster_import_key.sql)
trước khi khởi động phiên bản mới. Chưa chạy migration trên MySQL thật. Không xóa
file credentials cục bộ của chủ hệ thống; file đó không còn được ứng dụng nạp.
