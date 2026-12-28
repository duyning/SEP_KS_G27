# Tiến độ kiểm kê NestHub

**16/12/2026 · integration/final-merge · 408987b9eab6aff04d307a72f52a80b6e102503a.** Có thay đổi chưa commit trước khi bắt đầu. Không dùng riêng HEAD làm chuẩn. Đã đi qua 13 nhóm, không có tệp đang ghi dở. Còn phần xác minh ngữ nghĩa và tích hợp thật.

## Từ màn hình đến dữ liệu

1. Tìm URL trong [route](ROUTE_MAPPING.md), mở tệp qua mã R. Tra ký hiệu F ở đầu tệp trong [danh mục](FILE_INDEX.md).
2. Tìm E trong bảng UI của module. Nếu handler là prop, lần ngược từ component cha. Lấy mã H tra bảng Hàm, kiểm tra điều kiện, đối số và hàm gọi ngược.
3. Lấy mã A tra [API](API_DOCUMENTATION.md), kiểm tra quyền, DTO và transaction. Đối chiếu bảng dữ liệu với [JPA](DATABASE_DICTIONARY.md), sau đó quay lại callback thành công, thất bại và trạng thái hiển thị.
4. Đọc [tình huống bảo vệ](DEFENSE_GUIDE.md), tra mã T ở [kiểm thử](TEST_MAPPING.md) rồi đối chiếu với kết quả chạy.

## Số liệu từng nhóm

Mỗi tệp được gán đúng một nhóm tra cứu. Các cột hàm và sự kiện là số vị trí trong mã của nhóm. Cột API tính theo tệp controller. Không suy ra một nhóm chỉ dùng API do chính nhóm đó khai báo.

| Nhóm | Tệp F | Hàm H | Callback L | Vị trí E | E tới API | API có client / ánh xạ | Khai báo test | Chi tiết |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [M01 · Điện, nước và phí dịch vụ](modules/M01.md) | 53 | 344 | 670 | 302 | 11 | 13 / 13 | 23 | [Hàm](modules/M01-calls.md) · [UI](modules/M01-ui.md) · [Dữ liệu](modules/M01-data.md) |
| [M02 · Thanh toán, hóa đơn và đặt cọc](modules/M02.md) | 214 | 1363 | 1464 | 715 | 80 | 72 / 90 | 89 | [Hàm](modules/M02-calls.md) · [UI](modules/M02-ui.md) · [Dữ liệu](modules/M02-data.md) |
| [M03 · Hợp đồng, thuê phòng và định danh](modules/M03.md) | 141 | 1074 | 1027 | 454 | 28 | 28 / 38 | 108 | [Hàm](modules/M03-calls.md) · [UI](modules/M03-ui.md) · [Dữ liệu](modules/M03-data.md) |
| [M04 · Khởi chạy, giao diện chung và kiểm thử](modules/M04.md) | 565 | 1871 | 3696 | 1299 | 32 | 24 / 32 | 329 | [Hàm](modules/M04-calls.md) · [UI](modules/M04-ui.md) · [Dữ liệu](modules/M04-data.md) |
| [M05 · Nhà trọ, phòng và tìm kiếm](modules/M05.md) | 358 | 2090 | 4198 | 1517 | 36 | 53 / 59 | 228 | [Hàm](modules/M05-calls.md) · [UI](modules/M05-ui.md) · [Dữ liệu](modules/M05-data.md) |
| [M06 · Tài khoản và phân quyền](modules/M06.md) | 91 | 445 | 513 | 151 | 14 | 15 / 15 | 88 | [Hàm](modules/M06-calls.md) · [UI](modules/M06-ui.md) · [Dữ liệu](modules/M06-data.md) |
| [M07 · Gói chủ trọ và quản trị](modules/M07.md) | 67 | 421 | 408 | 178 | 7 | 19 / 23 | 98 | [Hàm](modules/M07-calls.md) · [UI](modules/M07-ui.md) · [Dữ liệu](modules/M07-data.md) |
| [M08 · Cộng đồng và kiểm duyệt](modules/M08.md) | 205 | 1087 | 1415 | 463 | 21 | 51 / 54 | 183 | [Hàm](modules/M08-calls.md) · [UI](modules/M08-ui.md) · [Dữ liệu](modules/M08-data.md) |
| [M09 · Bản đồ và địa chỉ](modules/M09.md) | 30 | 208 | 366 | 71 | 4 | 4 / 4 | 28 | [Hàm](modules/M09-calls.md) · [UI](modules/M09-ui.md) · [Dữ liệu](modules/M09-data.md) |
| [M10 · Thông báo và realtime](modules/M10.md) | 78 | 397 | 342 | 62 | 9 | 13 / 18 | 52 | [Hàm](modules/M10-calls.md) · [UI](modules/M10-ui.md) · [Dữ liệu](modules/M10-data.md) |
| [M11 · Xem phòng và lịch hẹn](modules/M11.md) | 62 | 417 | 528 | 295 | 7 | 15 / 16 | 39 | [Hàm](modules/M11-calls.md) · [UI](modules/M11-ui.md) · [Dữ liệu](modules/M11-data.md) |
| [M12 · Dịch vụ và xét duyệt](modules/M12.md) | 44 | 289 | 356 | 139 | 9 | 34 / 38 | 48 | [Hàm](modules/M12-calls.md) · [UI](modules/M12-ui.md) · [Dữ liệu](modules/M12-data.md) |
| [M13 · Nhắn tin, sự cố và hỗ trợ](modules/M13.md) | 91 | 487 | 809 | 354 | 42 | 37 / 37 | 40 | [Hàm](modules/M13-calls.md) · [UI](modules/M13-ui.md) · [Dữ liệu](modules/M13-data.md) |

## Mức truy vết từng sự kiện

Vòng hai tìm được 322 tham số đầu vào, 105 vị trí lấy giá trị từ useState, cùng các biến từ hook, hàm cục bộ và nhánh điều kiện. Xem [từng khai báo](UI_EVENT_MAPPING.md#bindings). Chưa xác minh toàn bộ giá trị do component cha truyền vào lúc chạy. Bảng phân nhóm ngay sau đây giữ cách đếm vòng một để có thể đối chiếu từng mã.

Mã L tại chỗ được ghép bằng vị trí ký tự của hàm ngay sau dấu mở biểu thức JSX. Cột H cho biết có hàm có tên trong đường gọi. H và L có thể cùng xuất hiện. Xếp mỗi E vào đúng một hàng theo thứ tự dưới đây.

| Loại | Số E | Cách kiểm tra |
| --- | --- | --- |
| Có H hoặc L trực tiếp | 4.604/6.000 (76,7%) | Mở H trong bảng Hàm hoặc L tại chỗ trong bảng UI. Có 3.599 vị trí L trực tiếp, trong đó 1.066 đồng thời nhận diện được H. |
| Chỉ thấy vị trí truyền callback ứng viên | 416 | Đối chiếu thuộc tính cha, nhánh render, props truyền khi chạy và callback con. |
| to, href và action còn lại | 468 | Kiểm tra đích hoặc tham số động ở bảng điều hướng. Một liên kết có thể không cần handler. |
| Cần rà phạm vi biến ở vòng hai | 512 | [Bảng truy ngược](UI_EVENT_MAPPING.md#bindings) nhận diện thêm 507 khai báo hoặc nhánh hàm và 5 ngưỡng tải danh sách. |


| Nhóm | H hoặc L trên tổng số E | Qua prop ứng viên | Đích điều hướng hoặc action | Rà ở vòng hai | Có API | Gọi qua biến repository |
| --- | --- | --- | --- | --- | --- | --- |
| [M01](modules/M01-ui.md) | 241/302 (79,8%) | 26 | 8 | 27 | 11 | 65 |
| [M02](modules/M02-ui.md) | 560/715 (78,3%) | 60 | 30 | 65 | 80 | 506 |
| [M03](modules/M03-ui.md) | 391/454 (86,1%) | 46 | 4 | 13 | 28 | 150 |
| [M04](modules/M04-ui.md) | 876/1.299 (67,4%) | 99 | 216 | 108 | 32 | 195 |
| [M05](modules/M05-ui.md) | 1.221/1.517 (80,5%) | 93 | 63 | 140 | 36 | 281 |
| [M06](modules/M06-ui.md) | 102/151 (67,5%) | 7 | 35 | 7 | 14 | 92 |
| [M07](modules/M07-ui.md) | 111/178 (62,4%) | 10 | 43 | 14 | 7 | 234 |
| [M08](modules/M08-ui.md) | 382/463 (82,5%) | 15 | 21 | 45 | 21 | 290 |
| [M09](modules/M09-ui.md) | 56/71 (78,9%) | 8 | 1 | 6 | 4 | 0 |
| [M10](modules/M10-ui.md) | 44/62 (71,0%) | 0 | 8 | 10 | 9 | 129 |
| [M11](modules/M11-ui.md) | 221/295 (74,9%) | 12 | 10 | 52 | 7 | 71 |
| [M12](modules/M12-ui.md) | 104/139 (74,8%) | 12 | 15 | 8 | 9 | 216 |
| [M13](modules/M13-ui.md) | 295/354 (83,3%) | 28 | 14 | 17 | 42 | 205 |


## Trạng thái áp dụng cho từng mã trong nhóm


| Trạng thái | Đối tượng và mức kiểm chứng |
| --- | --- |
| VERIFIED | Kiểm tra kỹ thuật trên 1.999 tệp F. Gỡ đúng các đoạn chèn trong bộ nhớ cho ra nội dung ban đầu. Chưa dùng nhãn này cho toàn bộ nghiệp vụ. |
| COMMENTED | Các tệp F trong FILE_INDEX có phần giới thiệu. Khối thuộc khai báo hoặc điểm E được đánh dấu trong source khi vị trí cho phép. |
| ANALYZED | H cho hàm, L cho callback, I cho điều kiện, C cho component, E cho sự kiện, R cho route, A cho ánh xạ Spring, J cho tác vụ, T cho test. Tra từng mã tại các liên kết phía trên. Đây là trạng thái truy vết tĩnh, kể cả khi có thêm comment. |
| PENDING | Thẩm định thủ công các nhánh theo từng H, E và R. Ưu tiên E có cột handler hoặc API trống, kiểm tra prop động rồi đối chiếu thay đổi ở màn hình, lỗi và đường quay lại. |
| BLOCKED | Kiểm thử dịch vụ Python thiếu môi trường. Kiểm chứng ngoài hệ thống, thiết bị và dữ liệu MySQL thật nằm ngoài bản chạy cô lập. 11 ca Backend chưa đạt. |
| EXCLUDED | X00001 · [sql/schema.sql](../sql/schema.sql) sinh từ ERD, chỉ đọc. Không ghi vào đầu ra build, thư viện, lockfile, dữ liệu riêng hay tệp nhị phân. |

## Tiếp tục từ đây

Bắt đầu với M02 và các ca trong [vấn đề kỹ thuật](TECHNICAL_ISSUES.md), sau đó kiểm tra từng module theo bảng. Với đường gọi gián tiếp, chỉ nâng trạng thái sau khi có bằng chứng từ nơi truyền callback, kiểm tra quyền tại service và phản hồi cập nhật state. Dòng nguồn có thể dịch khi mã thay đổi, dùng đường dẫn và tên hàm để tìm lại. Không kích hoạt thanh toán hoặc gửi thông báo thật.

## Tài liệu chính

- [API_DOCUMENTATION](API_DOCUMENTATION.md)
- [API_MAPPING](API_MAPPING.md)
- [AUTHENTICATION_FLOW](AUTHENTICATION_FLOW.md)
- [AUTHORIZATION_FLOW](AUTHORIZATION_FLOW.md)
- [AUTHORIZATION_MATRIX](AUTHORIZATION_MATRIX.md)
- [BACKGROUND_JOBS](BACKGROUND_JOBS.md)
- [BUSINESS_FLOWS](BUSINESS_FLOWS.md)
- [COMMENT_COVERAGE_REPORT](COMMENT_COVERAGE_REPORT.md)
- [DATABASE_DICTIONARY](DATABASE_DICTIONARY.md)
- [DATABASE_MAPPING](DATABASE_MAPPING.md)
- [DATABASE_RELATIONSHIPS](DATABASE_RELATIONSHIPS.md)
- [DATA_FLOW_MAPPING](DATA_FLOW_MAPPING.md)
- [DEFENSE_GUIDE](DEFENSE_GUIDE.md)
- [DOCUMENTATION_PROGRESS](DOCUMENTATION_PROGRESS.md)
- [ERROR_HANDLING](ERROR_HANDLING.md)
- [FILE_INDEX](FILE_INDEX.md)
- [FRONTEND_SCREENS](FRONTEND_SCREENS.md)
- [FUNCTION_CALL_FLOWS](FUNCTION_CALL_FLOWS.md)
- [FUNCTION_CALL_GRAPH](FUNCTION_CALL_GRAPH.md)
- [PAYMENT_FLOWS](PAYMENT_FLOWS.md)
- [PROJECT_STRUCTURE](PROJECT_STRUCTURE.md)
- [ROUTE_MAPPING](ROUTE_MAPPING.md)
- [STATE_TRANSITIONS](STATE_TRANSITIONS.md)
- [SYSTEM_ARCHITECTURE](SYSTEM_ARCHITECTURE.md)
- [SYSTEM_OVERVIEW](SYSTEM_OVERVIEW.md)
- [TECHNICAL_ISSUES](TECHNICAL_ISSUES.md)
- [TEST_MAPPING](TEST_MAPPING.md)
- [UI_COMPONENT_MAPPING](UI_COMPONENT_MAPPING.md)
- [UI_EVENT_MAPPING](UI_EVENT_MAPPING.md)
- [WEBHOOK_FLOWS](WEBHOOK_FLOWS.md)
