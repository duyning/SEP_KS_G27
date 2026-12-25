# Đồ thị gọi hàm hai chiều

Mỗi mã H mở đúng khai báo. Xem cột bên trái để lần ngược nơi gọi, bên phải để theo đích. Chọn nhóm theo mã M ở đầu tệp. Các cạnh được ghép theo tên lớp, kiểu phụ thuộc, hàm cục bộ và import. Trùng tên hoặc overload có thể tạo nhiều ứng viên. Các cột nguồn và đích rỗng không loại trừ callback, reflection, bean, trigger hoặc lệnh gọi động. Bảng API bổ sung cầu nối HTTP. [Xem sơ đồ tuần tự](FUNCTION_CALL_FLOWS.md).

[M01 · Điện, nước và phí dịch vụ](modules/M01-calls.md)
[M02 · Thanh toán, hóa đơn và đặt cọc](modules/M02-calls.md)
[M03 · Hợp đồng, thuê phòng và định danh](modules/M03-calls.md)
[M04 · Khởi chạy, giao diện chung và kiểm thử](modules/M04-calls.md)
[M05 · Nhà trọ, phòng và tìm kiếm](modules/M05-calls.md)
[M06 · Tài khoản và phân quyền](modules/M06-calls.md)
[M07 · Gói chủ trọ và quản trị](modules/M07-calls.md)
[M08 · Cộng đồng và kiểm duyệt](modules/M08-calls.md)
[M09 · Bản đồ và địa chỉ](modules/M09-calls.md)
[M10 · Thông báo và realtime](modules/M10-calls.md)
[M11 · Xem phòng và lịch hẹn](modules/M11-calls.md)
[M12 · Dịch vụ và xét duyệt](modules/M12-calls.md)
[M13 · Nhắn tin, sự cố và hỗ trợ](modules/M13-calls.md)

## Cách truy ngược

Chọn một mã A trong [hợp đồng HTTP](API_DOCUMENTATION.md), tra mã H của controller. Từ handler, lần xuống service theo cột gọi tiếp. Từ repository, đi ngược cột nơi gọi tới trường hợp sử dụng. Mã E dẫn về điểm gắn nút trong [bảng giao diện](UI_EVENT_MAPPING.md). Dấu … giới hạn đoạn trích, không thay thế các dòng nguồn.
