# Phạm vi chú thích và kết quả kiểm tra ngày 16/12/2026

**Đã lập chỉ mục tĩnh. Chưa nghiệm thu toàn bộ đường chạy.** Bảng dưới ưu tiên hơn các con số trong bản cũ ở cuối tệp. Xem [tiến độ từng nhóm](DOCUMENTATION_PROGRESS.md) và [các ca chưa đạt](TECHNICAL_ISSUES.md).

## Số liệu kiểm kê hiện tại


| Đơn vị và tiêu chí | Kiểm kê | Kết quả hoặc giới hạn |
| --- | --- | --- |
| Tệp có thể chú thích | 1.999/2.000 (99,95%) | 2.000 đã đọc, 1.999 có chú thích, 0 tệp nguồn chờ lập chỉ mục. X00001 là schema.sql sinh tự động. |
| Module, hành trình | 13 nhóm · 12 hành trình | Có thể đi qua nhiều nhóm trong [một hành trình](BUSINESS_FLOWS.md). Chưa có mẫu số độc lập cho mọi biến thể nghiệp vụ. |
| Màn hình và đường dẫn | 119 mục mở màn hình · 102 tệp | 159 quy tắc gồm 39 chuyển hướng và nhánh cuối. Không coi mỗi tham số động là màn hình mới. |
| Hàm JSX giống component | 999 | Nhận diện tĩnh. Có thể gồm helper tạo giao diện hoặc thiếu wrapper động. |
| Hàm có tên trong chỉ mục | 10.493/10.493 (100,0%) | 4.750 đoạn bổ sung về mã hàm hoặc đường gọi. Có mô tả khai báo cho các hàm có tên theo kiểm kê trước, một số dùng khối chung. Chưa có số hàm được thẩm định độc lập toàn bộ ý nghĩa. |
| Đồ thị | 5.113 hàm có đích, 5.232 có nơi gọi | 125.640 biểu thức gọi được trích. Kể cả thư viện, phương thức sinh tự động và đích chưa xác định. |
| Biểu thức và vòng đời | 15.792 callback, 12.692 if | 5.205 điểm gọi hook, 1.346 dấu vết listener, bộ định thời hoặc điều khiển sự kiện. Các nhóm chồng lấn. |
| Nút Web có event trực tiếp | 906/948 (95,6%) | 42 nút còn lại gồm submit qua form, truyền props, nút khóa và trường hợp khác. Có 119 thẻ Pressable. Không cộng lặp vào E. |
| Sự kiện UI, callback, điều hướng | 6.000 mã E, 5.460 thuộc tính sự kiện ứng viên, 535 đích hoặc action và 5 ngưỡng tải | 5.998/6.000 (99,97%) bổ sung ngay cạnh điểm sử dụng. Hai trường hợp được mô tả ở đầu tệp. Một handler có thể được gọi nhiều lần. |
| E ghép được hàm có tên | 2.071/6.000 (34,5%) | Bao gồm cả callback dẫn đến hàm khác. Những dòng còn lại có thể là lambda tại chỗ, prop hoặc điều hướng. |
| E tìm thấy đường tới HTTP | 300/6.000 (5,0%) | 187 ánh xạ có E. 1.158 E có dấu hiệu xử lý cục bộ. Không suy ra những E còn lại đều cần gọi API. |
| Spring có điểm gọi client | 378/437 (86,5%) | 429 cặp HTTP và đường dẫn, 66 controller. 59 ánh xạ chưa thấy client bao gồm cả webhook và alias. Có thêm 9 khai báo Python riêng. |
| Mẫu client ghép được đường dẫn | 393/393 (100,0%) | Chỉ xét phương thức và mẫu URL, gồm hai alias xác nhận thanh toán sau khi rà soát. Không chứng minh khớp payload hay hành vi khi chạy. |
| Dữ liệu | 102 ánh xạ bảng JPA · 1.232 trường | 93 repository. Chưa đo chênh lệch với hệ quản trị đang chạy. |
| Nền và kiểm thử | 45 điểm kích hoạt, 1.353 khai báo test | Đếm theo mã nguồn. Số ca thực thi có thể khác do ma trận dữ liệu và factory. |
| Tài liệu và sơ đồ | 30 tệp chính · 52 tệp module | 16 khối Mermaid. sequenceDiagram × 5, flowchart × 7, classDiagram × 1, erDiagram × 1, stateDiagram × 2. Sơ đồ thành phần dùng flowchart. |

Đợt này bổ sung 15.065 đoạn văn bản chú thích trên nền tệp đã có thay đổi. Không đếm số đoạn chèn như số hàm đã được giải thích trọn vẹn. Không dùng số API ghép URL để thay cho tỷ lệ kiểm thử đầu cuối.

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


## Kết quả chạy ngày 16/12/2026


| Phạm vi | Kết quả | Giới hạn |
| --- | --- | --- |
| Backend Java | Maven offline package thành công khi tách kiểm thử | Bản sao cô lập. Không dùng cấu hình riêng, không sửa dependencies. |
| Maven test · H2 | 2.751 đạt / 2.763 · 10 thất bại · 1 lỗi · 1 bỏ qua | 108 bộ báo cáo. Maven test trả mã lỗi. Đối chứng 36 ca ở ba lớp có lỗi. [Danh sách](TECHNICAL_ISSUES.md). |
| Frontend Web | Vite build đạt · 579/579 đạt khi chạy tuần tự | Lần đầu một ca timing không đạt. Không có script lint Web độc lập. |
| Mobile | 223/223 đạt · TypeScript đạt · ESLint 0 lỗi và 2 cảnh báo | Không build native hay chạy trên thiết bị. |
| Python | 22 AST trùng | Không có pytest và FastAPI. Chưa chạy test ứng dụng Python. |
| Kiểm tra bảo toàn | 1.026 JS/TS/JSX/TSX và 670 Java khớp AST, XML đọc được, 14 script PowerShell phân tích thành công | So sánh từng đoạn chèn và SHA-256 trước khi ghi. Những định dạng còn lại kiểm tra phần chèn theo văn bản và qua các bước build liên quan. Chưa chạy riêng mọi trình phân tích SQL, Dockerfile, YAML, CMD hoặc kiểm thử bên ngoài. |

## Đối chiếu theo nhóm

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

## Bản báo cáo trước, lưu để đối chiếu

Số liệu sau đây giữ nguyên cách đếm cũ trước khi nhận diện thêm hai đường dẫn PostMapping và trước khi mở rộng truy vết sự kiện. Xem phần đầu để lấy kết quả hiện tại.

## Báo cáo chú thích và kiểm chứng NestHub

Mốc đối chiếu là commit `408987b9eab6aff04d307a72f52a80b6e102503a` trên `integration/final-merge` và trạng thái làm việc ngay trước khi thêm chú thích. Các số liệu bên dưới được tính trên tệp trong kho tại thời điểm kiểm tra. **Còn luồng chưa truy vết trọn vẹn.** Số vị trí có comment không đo được mức hiểu đúng của từng nhánh nghiệp vụ.

### Đọc tài liệu theo câu hỏi

| Câu hỏi | Tài liệu |
|---|---|
| Hệ thống khởi động và kết nối ra sao? | [Kiến trúc, tiến trình và sơ đồ](SYSTEM_ARCHITECTURE.md) |
| Một route dẫn tới màn hình nào, tệp phụ thuộc vào đâu? | [Cấu trúc và danh mục tệp](PROJECT_STRUCTURE.md) |
| Từ đăng ký đến cho thuê, thu tiền và xử lý sự cố có những bước nào? | [Luồng nghiệp vụ](BUSINESS_FLOWS.md) |
| Một hàm gọi tiếp hàm nào? | [Sơ đồ và chỉ mục hàm](FUNCTION_CALL_FLOWS.md) |
| Client nào gọi phương thức HTTP nào? | [API và controller](API_MAPPING.md) |
| Ghi dữ liệu vào đâu? | [Entity, repository và SQL](DATABASE_MAPPING.md) |
| Nút này gọi handler nào? | [Sự kiện, biểu mẫu và callback](UI_EVENT_MAPPING.md) |
| Ai có quyền thực hiện? | [Phiên đăng nhập và phân quyền](AUTHORIZATION_FLOW.md) |

### Phạm vi đo

- Phân tích **2.000 tệp** mã, kiểu hiển thị, script, cấu hình và kiểm thử do dự án quản lý. Bổ sung chú thích cho **1.999 tệp**. Chỉ đọc [schema.sql](../sql/schema.sql) do tệp ghi rõ được sinh từ ERD. Không can thiệp thư viện, đầu ra build, lockfile, tài nguyên nhị phân, dữ liệu riêng, cấu hình cục bộ hay tệp dữ liệu thuần không hỗ trợ comment.
- **13 nhóm** theo chức năng chính của đường dẫn và ký hiệu. Nhóm dùng để tra cứu, có thể bao gồm kiểm thử, tệp dùng chung hoặc tệp phục vụ nhiều chức năng. Muốn xác định trách nhiệm cụ thể, ưu tiên nơi gọi và mã gốc. Cách nhóm này khác với 12 hành trình ở tài liệu nghiệp vụ.
- **10.493 hàm và phương thức có tên** được lập chỉ mục, kể cả constructor và các hàm kiểm thử. Có 12.326 khai báo khi tính thêm kiểu và lớp. Có 12.319 khối chú thích khai báo, trong đó 5 khối giải thích chung các hàm nằm trên một dòng. Không đếm mọi lambda, callback vô danh hoặc phương thức sinh tự động thành hàm riêng. Chỉ mục tĩnh có thể tóm tắt một phần điều kiện, tham số và điểm gọi. Chưa xác minh thủ công từng nhánh, từng điều kiện ngoại lệ và toàn bộ chú thích cũ.
- **435 khai báo Spring** từ 66 controller, **427 cặp phương thức và đường dẫn**. Hai dịch vụ Python có **9 khai báo** riêng, kể cả hai route health. Có 377 khai báo Spring ghép được với ít nhất một điểm gọi Web hoặc Mobile theo mẫu URL và HTTP. Trong 393 mẫu gọi phía client có 392 mẫu khớp. Phép ghép bỏ qua tên tham số đường dẫn, có thể khớp nhiều biến thể và không xác nhận payload thực tế.
- **948 thẻ button** trong JSX, 906 có sự kiện trực tiếp với tổng cộng 920 thuộc tính sự kiện. 42 nút còn lại gồm 32 nút theo form, 6 nút khóa, 2 nút chuyển props, 1 lớp phủ và 1 nút kiểm thử. Ngoài ra có 119 thẻ Pressable. Đây là số vị trí khai báo, một danh sách có thể tạo nhiều nút khi render.
- **6.000 vị trí sự kiện, callback và điều hướng**, gồm cả các sự kiện trên thẻ button. Đã ghi 5.998 chú thích tại chỗ. Hai giải thích cho liên kết Trang chủ trong `PortalLayout.jsx` và điều hướng ở `HostInvoiceAccountsPage.jsx` nằm ở đầu tệp để giữ nguyên biểu thức được kiểm thử. Có 3.945 chú thích hook. Xác định được 1.051 vị trí có liên hệ callback với nơi truyền props.
- **102 entity, 1.232 trường**, 93 tên repository đối chiếu được theo khai báo kiểu. Bổ sung 313 chú thích validation DTO, 157 chú thích câu lệnh SQL và 468 chú thích cột. Ánh xạ dựa trên source, không đọc hay thay đổi dữ liệu triển khai.

### Phân bố trong các tệp có thay đổi

| Nhóm tra cứu | Tệp | Hàm | Khai báo Spring | Sự kiện và callback |
|---|---|---|---|---|
| Điện, nước và phí dịch vụ | 53 | 344 | 13 | 302 |
| Thanh toán, hóa đơn và đặt cọc | 214 | 1.363 | 88 | 715 |
| Hợp đồng, thuê phòng và định danh | 141 | 1.074 | 38 | 454 |
| Khởi chạy, giao diện chung và kiểm thử | 565 | 1.871 | 32 | 1.299 |
| Nhà trọ, phòng và tìm kiếm | 358 | 2.090 | 59 | 1.517 |
| Tài khoản và phân quyền | 91 | 445 | 15 | 151 |
| Gói chủ trọ và quản trị | 67 | 421 | 23 | 178 |
| Cộng đồng và kiểm duyệt | 205 | 1.087 | 54 | 463 |
| Bản đồ và địa chỉ | 30 | 208 | 4 | 71 |
| Thông báo và realtime | 78 | 397 | 18 | 62 |
| Xem phòng và lịch hẹn | 62 | 417 | 16 | 295 |
| Dịch vụ và xét duyệt | 44 | 289 | 38 | 139 |
| Nhắn tin, sự cố và hỗ trợ | 91 | 487 | 37 | 354 |

#### Khai báo chung một dòng

- [frontend/scripts/check-design-system.cjs](../frontend/scripts/check-design-system.cjs#L58) giải thích chung `rgb` · `lum`.
- [frontend/scripts/check-host-phone-popup.cjs](../frontend/scripts/check-host-phone-popup.cjs#L24) giải thích chung `ok` · `bad`.
- [frontend/scripts/check-profile-phone-otp.cjs](../frontend/scripts/check-profile-phone-otp.cjs#L15) giải thích chung `ok` · `bad`.
- [mobile/scripts/check-host-management.cjs](../mobile/scripts/check-host-management.cjs#L41) giải thích chung `button` · `visible` · `tab`.
- [mobile/scripts/check-host-property.cjs](../mobile/scripts/check-host-property.cjs#L39) giải thích chung `button` · `text` · `section`.

### Kiểm tra thay đổi

Đối chiếu Git từ trạng thái ban đầu, bao gồm các mục đã có trong .agents, .run, backups và storage. Không thêm vào index, không commit hoặc push. Trong phạm vi thực hiện có 1.999 tệp nguồn được chèn chú thích và 9 tệp Markdown mới. Dòng JSX được Git biểu diễn dưới dạng thay thế khi comment nằm cùng dòng với thuộc tính.

1. Kiểm tra SHA-256 từng đoạn chèn và từng tệp. Khi bỏ riêng các đoạn chèn trong bộ nhớ, nội dung phục hồi trùng bản gốc cho cả 1.999 tệp. Kiểm tra `git diff --check` không phát hiện lỗi khoảng trắng.
2. So sánh cây cú pháp trước và sau cho 1.026 tệp JavaScript, TypeScript và JSX, 669 tệp Java thuộc src, thêm công cụ RealtimeQueryProbe chạy riêng và 22 tệp Python. Kết quả trùng sau khi bỏ vị trí và comment. Những ngôn ngữ còn lại được kiểm tra theo đoạn chèn, không giả định có trình phân tích AST cho mọi định dạng.
3. Soát đường dẫn tài liệu nội bộ và dòng tham chiếu trong phạm vi tệp, quét các mẫu thông tin nhạy cảm trong phần thêm. Liên kết trỏ tới dòng mã tại mốc này, có thể thay đổi sau khi sửa source.

### Kết quả chạy kiểm thử

| Phạm vi | Kết quả | Giới hạn |
|---|---|---|
| Web | Node test **579/579**. Vite build thành công | Cảnh báo kích thước chunk. package.json không có script lint hoặc typecheck riêng |
| Mobile | **223/223**, TypeScript đạt, ESLint 0 lỗi và 2 cảnh báo | Feather ở login-view.tsx và iconSize ở global-loading.tsx chưa dùng. Chưa build ứng dụng native hoặc chạy thiết bị |
| Java | Maven biên dịch được, **2.751/2.763** đạt, 10 failure, 1 error, 1 bỏ qua | Các nhóm test chạy ngoại tuyến trên H2 riêng. Kết quả Maven tổng thể chưa đạt |
| Dịch vụ Python | Cây cú pháp trùng, chưa chạy được test | Thiếu pytest cho dịch vụ tài liệu và fastapi khi import bộ test scraper. Không cài thêm thư viện |

Tổng Java dùng kết quả mới nhất cho từng lớp trong 108 báo cáo Surefire, không cộng lặp các lần chạy lại. Năm tệp CommunityFeatureFlowTest, CommunityNotificationMatrixTest, CommunityRealtimeMatrixTest, CommunityReportAssistantMatrixTest và CommunityServiceMatrixExtraTest cung cấp ca qua [CommunityServiceMatrixTest](../src/test/java/org/hlrcs/service/CommunityServiceMatrixTest.java#L31). Lần chạy chung ban đầu bị dừng khi kiểm thử HTTP chờ lâu. Chạy tách nhóm đạt 11/11 ở HlRcsApplicationTests và 89/89 ở CommunityPostFormFieldTest sau khi cung cấp fixture từ Web. PropertyDescriptionLiveTests có một ca bỏ qua. Không gửi thử email, SMS hay thanh toán thật, chưa xác minh trên MySQL thật hoặc toàn bộ trình duyệt và thiết bị.

#### Đối chiếu lỗi Backend

Chạy lại đúng ba lớp có lỗi trên bản gốc, trong 36 ca có 25 đạt, 10 failure và 1 error. Danh sách tên ca và loại lỗi trùng với bản thêm comment. Kết quả đối chứng cho thấy lỗi tái hiện được trước thay đổi, chưa kết luận nguyên nhân chi tiết và không sửa logic để đổi kết quả.

| Lớp | Ca kiểm thử | Kết quả | Loại lỗi |
|---|---|---|---|
| [DepositOutcomeTests](../src/test/java/org/hlrcs/DepositOutcomeTests.java) | `successfulAndFailedOutcomesAreDeliveredToEmailAndRetryDoesNotUndoPayment` | failure | `TooFewActualInvocations` |
| [DepositOutcomeTests](../src/test/java/org/hlrcs/DepositOutcomeTests.java) | `bothSuccessfulPaymentMethodsSendSuccessEmailOnceWithCompetingWorkers` | failure | `TooFewActualInvocations` |
| [DepositOutcomeTests](../src/test/java/org/hlrcs/DepositOutcomeTests.java) | `actualNewTenancyCompletesReservationButPaymentAloneDoesNot` | failure | `AssertionFailedError` |
| [DepositOutcomeTests](../src/test/java/org/hlrcs/DepositOutcomeTests.java) | `cashRejectionAndBothKindsOfExpiryQueueFailureMailOnce` | failure | `AssertionFailedError` |
| [DepositOutcomeTests](../src/test/java/org/hlrcs/DepositOutcomeTests.java) | `rollbackAndUnauthorizedConfirmationDoNotQueueOutcomeMail` | failure | `AssertionFailedError` |
| [DepositOutcomeTests](../src/test/java/org/hlrcs/DepositOutcomeTests.java) | `transferUnderpaymentThenSuccessKeepsSeparateMessagesAndDeduplicatesWebhook` | failure | `AssertionFailedError` |
| [DepositOutcomeTests](../src/test/java/org/hlrcs/DepositOutcomeTests.java) | `contactCorrectionBeforeConfirmationUsesTheNewEmailAndInvalidEmailIsRejected` | error | `NoSuchElementException` |
| [DepositOutcomeTests](../src/test/java/org/hlrcs/DepositOutcomeTests.java) | `lateAndMismatchedTransfersNotifyWithoutFalselyReservingRoom` | failure | `AssertionFailedError` |
| [DepositOutcomeTests](../src/test/java/org/hlrcs/DepositOutcomeTests.java) | `cashSuccessReservesInsteadOfRentingAndDuplicateConfirmDoesNotDuplicateMail` | failure | `AssertionFailedError` |
| [RentalContractTests](../src/test/java/org/hlrcs/RentalContractTests.java) | `invitesByEmailAfterOwnerSignsAndVerifiesBothSignaturesBySmsOtp` | failure | `NeverWantedButInvoked` |
| [UnifiedPropertyPaymentAccountTests](../src/test/java/org/hlrcs/UnifiedPropertyPaymentAccountTests.java) | `unifiedPropertyPaymentAccountMultiAccountReconciliationSnapshotImmutabilityAndIsolation` | failure | `AssertionFailedError` |

### Các điểm chưa thể xác nhận từ source

- [submitConfirmation](../frontend/src/services/payment-settings.js#L244) gửi `POST /api/tenant/invoices/{invoiceId}/payment-submissions`. Chưa tìm thấy mapping Spring tương ứng. Các route của chủ trọ có tiền tố khác. Cần xác nhận phiên bản backend và nơi thực sự gọi hàm trước khi kết luận luồng đang dùng bị lỗi.
- Có **281** vị trí UI tìm được chuỗi tĩnh tới ít nhất một API. **5.719** vị trí còn lại gồm điều hướng, cập nhật cục bộ và trường hợp cần lần theo effect, context, hook, hàm truyền qua props hoặc URL động. Không thể coi tất cả là thiếu API. Trong đó 912 vị trí không có đích tiếp theo, cập nhật state hoặc nơi truyền callback trong chỉ mục, sau khi loại to và href. Xem danh mục theo tệp bên dưới.
- Bảng API ghi nhận các lời gọi trực tiếp của handler và service tìm được. Các lệnh gọi gián tiếp qua sự kiện, proxy Spring, truy vấn động, phản hồi bất đồng bộ và dịch vụ bên ngoài cần kiểm tra thêm khi chạy. Không xem chữ ký method là bằng chứng xác nhận giao dịch đã ghi dữ liệu.
- Sơ đồ minh họa các nhánh chính. Tài liệu không xác nhận đã chạy mọi luồng rẽ nhánh hoặc xác minh từng quyền, trạng thái và thông báo trên thiết bị.

#### Khai báo Spring chưa ghép được với client theo đúng mẫu URL

Các dòng sau gồm cả webhook do bên ngoài gọi, API kiểm thử, đường dẫn thay thế, nội dung tĩnh và API có thể được dựng động. Đây không phải danh sách chức năng hỏng.

| Controller | Đường dẫn chưa ghép |
|---|---|
| AccommodationController | [GET /api/properties/{propertyId}/room-types/{roomTypeId} → detail](../src/main/java/org/hlrcs/controller/AccommodationController.java#L150)<br>[GET /api/properties/{propertyId}/room-types/{roomTypeId}/images/{imageId} → image](../src/main/java/org/hlrcs/controller/AccommodationController.java#L164) |
| BankWebhookController | [POST /api/webhooks/bank-reconciliation/{propertyId} → receive](../src/main/java/org/hlrcs/controller/BankWebhookController.java#L34) |
| CommunityCommentReportController | [POST /api/admin/community/comment-reports/{id}/ai/retry → retryAi](../src/main/java/org/hlrcs/controller/CommunityCommentReportController.java#L50) |
| CommunityModerationController | [GET /api/staff/community/posts/auto-moderation → autoModerationSettings](../src/main/java/org/hlrcs/controller/CommunityModerationController.java#L42)<br>[PUT /api/staff/community/posts/auto-moderation → changeAutoModeration](../src/main/java/org/hlrcs/controller/CommunityModerationController.java#L57) |
| CommunityRealtimeController | [GET /api/community/events → events](../src/main/java/org/hlrcs/controller/CommunityRealtimeController.java#L37) |
| GoogleBrowserSignInController | [GET /api/auth/google/mobile/browser → browser](../src/main/java/org/hlrcs/controller/GoogleBrowserSignInController.java#L86)<br>[GET /api/auth/google/mobile/browser/script → script](../src/main/java/org/hlrcs/controller/GoogleBrowserSignInController.java#L103) |
| HostBankAccountController | [GET /api/host/bank-accounts → list](../src/main/java/org/hlrcs/controller/HostBankAccountController.java#L42)<br>[POST /api/host/bank-accounts → create](../src/main/java/org/hlrcs/controller/HostBankAccountController.java#L57)<br>[GET /api/host/bank-accounts/{id} → detail](../src/main/java/org/hlrcs/controller/HostBankAccountController.java#L73)<br>[PUT /api/host/bank-accounts/{id} → update](../src/main/java/org/hlrcs/controller/HostBankAccountController.java#L88)<br>[PATCH /api/host/bank-accounts/{id}/default → setDefault](../src/main/java/org/hlrcs/controller/HostBankAccountController.java#L105)<br>[PATCH /api/host/bank-accounts/{id}/deactivate → deactivate](../src/main/java/org/hlrcs/controller/HostBankAccountController.java#L120)<br>[DELETE /api/host/bank-accounts/{id} → softDelete](../src/main/java/org/hlrcs/controller/HostBankAccountController.java#L137)<br>[GET /api/host/bank-accounts/{id}/qr-preview → qrPreview](../src/main/java/org/hlrcs/controller/HostBankAccountController.java#L154)<br>[POST /api/host/bank-accounts/qr-preview → draftQrPreview](../src/main/java/org/hlrcs/controller/HostBankAccountController.java#L169)<br>[POST /api/host/bank-accounts/qr-upload → uploadQr](../src/main/java/org/hlrcs/controller/HostBankAccountController.java#L185) |
| HostOnboardingController | [POST /api/host-onboarding/location/resolve-mobile → resolveMobileLocation](../src/main/java/org/hlrcs/controller/HostOnboardingController.java#L78) |
| HostPlanController | [GET /api/admin/host-plan-hosts → hosts](../src/main/java/org/hlrcs/controller/HostPlanController.java#L32)<br>[POST /api/admin/host-plans → create](../src/main/java/org/hlrcs/controller/HostPlanController.java#L84)<br>[PUT /api/admin/host-plans/{id} → update](../src/main/java/org/hlrcs/controller/HostPlanController.java#L109) |
| HostPlanPurchaseController | [POST /api/webhooks/payos/host-plans → webhook](../src/main/java/org/hlrcs/controller/HostPlanPurchaseController.java#L85) |
| HostPropertyPaymentSettingsController | [PUT /api/host/properties/{propertyId}/payment-account → updatePaymentAccount](../src/main/java/org/hlrcs/controller/HostPropertyPaymentSettingsController.java#L99) |
| InvoicePaymentController | [GET /api/tenant/invoices/{invoiceId} → tenantInvoiceDetail](../src/main/java/org/hlrcs/controller/InvoicePaymentController.java#L151) |
| NoticeController | [POST /api/notifications/admin → admin](../src/main/java/org/hlrcs/controller/NoticeController.java#L28) |
| PaymentQrAssetController | [GET /api/payment-qr-assets/{assetId} → download](../src/main/java/org/hlrcs/controller/PaymentQrAssetController.java#L41) |
| PropertyRegistrationController | [POST /api/host/property-registrations/location/resolve-mobile → resolveMobileLocation](../src/main/java/org/hlrcs/controller/PropertyRegistrationController.java#L62) |
| PublicPropertyController | [GET /api/public/properties/photos/{id} → photo](../src/main/java/org/hlrcs/controller/PublicPropertyController.java#L41)<br>[GET /api/public/properties/room-images/{id} → roomImage](../src/main/java/org/hlrcs/controller/PublicPropertyController.java#L51) |
| PublicServiceController | [GET /api/services/{id}/image → image](../src/main/java/org/hlrcs/controller/PublicServiceController.java#L88) |
| PushTokenController | [POST /api/notifications/push-tokens → register](../src/main/java/org/hlrcs/controller/PushTokenController.java#L52)<br>[DELETE /api/notifications/push-tokens → unregister](../src/main/java/org/hlrcs/controller/PushTokenController.java#L72) |
| RealtimeController | [DELETE /api/live/session → disconnect](../src/main/java/org/hlrcs/controller/RealtimeController.java#L73) |
| RentalContractController | [POST /api/host/rental-contracts/rooms/{roomId} → create](../src/main/java/org/hlrcs/controller/RentalContractController.java#L147) |
| RoomBillingController | [POST /api/host/room-billing/{id}/issue-and-send → issueAndSend](../src/main/java/org/hlrcs/controller/RoomBillingController.java#L169) |
| RoomDepositController | [POST /api/webhook/sepay/{id} → hook](../src/main/java/org/hlrcs/controller/RoomDepositController.java#L86)<br>[GET /api/rooms/stream → stream](../src/main/java/org/hlrcs/controller/RoomDepositController.java#L95) |
| RoomSheetWebhookController | [POST /api/integrations/google-drive/room-sheets → notify](../src/main/java/org/hlrcs/controller/RoomSheetWebhookController.java#L31) |
| ServiceComplaintController | [GET /api/service-complaints/{id}/images/{index} → image](../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L123)<br>[GET /api/service-complaints/{id}/events/{eventId}/images/{index} → eventImage](../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L135) |
| ServiceRatingController | [GET /api/services/{id}/ratings/{ratingId}/images/{index} → image](../src/main/java/org/hlrcs/controller/ServiceRatingController.java#L83) |
| TestAccessController | [GET /api/test/public → publicAccess](../src/main/java/org/hlrcs/controller/TestAccessController.java#L29)<br>[GET /api/test/user → userAccess](../src/main/java/org/hlrcs/controller/TestAccessController.java#L42)<br>[GET /api/test/host → hostAccess](../src/main/java/org/hlrcs/controller/TestAccessController.java#L56)<br>[GET /api/test/staff → staffAccess](../src/main/java/org/hlrcs/controller/TestAccessController.java#L70)<br>[GET /api/test/admin → adminAccess](../src/main/java/org/hlrcs/controller/TestAccessController.java#L84) |
| ViewingController | [GET /api/viewings/updates → updates](../src/main/java/org/hlrcs/controller/ViewingController.java#L58) |
| ContractIntelligenceController | [POST /api/contracts/templates → uploadTemplate](../src/main/java/org/hlrcs/document/controller/ContractIntelligenceController.java#L80)<br>[GET /api/contracts/{contractId}/versions → versions](../src/main/java/org/hlrcs/document/controller/ContractIntelligenceController.java#L141) |
| DocumentIntelligenceController | [POST /api/documents/upload → upload](../src/main/java/org/hlrcs/document/controller/DocumentIntelligenceController.java#L41)<br>[POST /api/documents/{documentId}/process → process](../src/main/java/org/hlrcs/document/controller/DocumentIntelligenceController.java#L61)<br>[GET /api/documents/{documentId}/status → status](../src/main/java/org/hlrcs/document/controller/DocumentIntelligenceController.java#L80)<br>[GET /api/documents/{documentId}/extraction → extraction](../src/main/java/org/hlrcs/document/controller/DocumentIntelligenceController.java#L96)<br>[GET /api/documents/{documentId}/validation → validation](../src/main/java/org/hlrcs/document/controller/DocumentIntelligenceController.java#L112)<br>[POST /api/documents/{documentId}/reprocess → reprocess](../src/main/java/org/hlrcs/document/controller/DocumentIntelligenceController.java#L128)<br>[POST /api/documents/{documentId}/confirm → confirm](../src/main/java/org/hlrcs/document/controller/DocumentIntelligenceController.java#L146) |

#### Tệp có sự kiện chưa nối tĩnh đến HTTP

Liên kết mở dòng đầu tiên thuộc nhóm. Tìm đường dẫn tương ứng trong [bảng UI](UI_EVENT_MAPPING.md) để đọc từng handler. Cột cuối chỉ đếm các điểm cần ưu tiên đọc thêm theo tiêu chí bên trên.

| Tệp | Chưa gắn HTTP | Cần xem thêm |
|---|---|---|
| [frontend/src/App.jsx](../frontend/src/App.jsx#L49) | 9 | 2 |
| [frontend/src/components/AccommodationCard.jsx](../frontend/src/components/AccommodationCard.jsx#L33) | 4 | — |
| [frontend/src/components/AccommodationGallery.jsx](../frontend/src/components/AccommodationGallery.jsx#L22) | 8 | — |
| [frontend/src/components/AccommodationMap.jsx](../frontend/src/components/AccommodationMap.jsx#L142) | 21 | 4 |
| [frontend/src/components/AccommodationRecommendations.jsx](../frontend/src/components/AccommodationRecommendations.jsx#L131) | 7 | 2 |
| [frontend/src/components/AccommodationResults.jsx](../frontend/src/components/AccommodationResults.jsx#L20) | 1 | 1 |
| [frontend/src/components/AdminServiceSummary.jsx](../frontend/src/components/AdminServiceSummary.jsx#L42) | 3 | — |
| [frontend/src/components/AppErrorBoundary.jsx](../frontend/src/components/AppErrorBoundary.jsx#L36) | 1 | 1 |
| [frontend/src/components/AuthLayout.jsx](../frontend/src/components/AuthLayout.jsx#L20) | 1 | — |
| [frontend/src/components/CollectedPostsFeed.jsx](../frontend/src/components/CollectedPostsFeed.jsx#L67) | 9 | — |
| [frontend/src/components/CommunityCommentHistoryDialog.jsx](../frontend/src/components/CommunityCommentHistoryDialog.jsx#L36) | 4 | — |
| [frontend/src/components/CommunityCommentReportDialog.jsx](../frontend/src/components/CommunityCommentReportDialog.jsx#L68) | 5 | — |
| [frontend/src/components/CommunityFeedCard.jsx](../frontend/src/components/CommunityFeedCard.jsx#L48) | 2 | — |
| [frontend/src/components/CommunityFooter.jsx](../frontend/src/components/CommunityFooter.jsx#L11) | 2 | — |
| [frontend/src/components/CommunityImageViewer.jsx](../frontend/src/components/CommunityImageViewer.jsx#L108) | 7 | 2 |
| [frontend/src/components/CommunityNotificationInbox.jsx](../frontend/src/components/CommunityNotificationInbox.jsx#L133) | 8 | — |
| [frontend/src/components/CommunityPhoneDialog.jsx](../frontend/src/components/CommunityPhoneDialog.jsx#L43) | 4 | 1 |
| [frontend/src/components/CommunityPostComments.jsx](../frontend/src/components/CommunityPostComments.jsx#L136) | 44 | 17 |
| [frontend/src/components/CommunityPostContactLinks.jsx](../frontend/src/components/CommunityPostContactLinks.jsx#L27) | 1 | — |
| [frontend/src/components/CommunityPostDescription.jsx](../frontend/src/components/CommunityPostDescription.jsx#L79) | 1 | — |
| [frontend/src/components/CommunityPostEditor.jsx](../frontend/src/components/CommunityPostEditor.jsx#L163) | 5 | 4 |
| [frontend/src/components/CommunityPostFooter.jsx](../frontend/src/components/CommunityPostFooter.jsx#L99) | 9 | — |
| [frontend/src/components/CommunityPostImage.jsx](../frontend/src/components/CommunityPostImage.jsx#L73) | 3 | 1 |
| [frontend/src/components/CommunityPostVideo.jsx](../frontend/src/components/CommunityPostVideo.jsx#L54) | 1 | — |
| [frontend/src/components/CommunityPrototype.jsx](../frontend/src/components/CommunityPrototype.jsx#L36) | 31 | 5 |
| [frontend/src/components/CommunityPrototypeSidebar.jsx](../frontend/src/components/CommunityPrototypeSidebar.jsx#L25) | 3 | — |
| [frontend/src/components/CommunityReportDialog.jsx](../frontend/src/components/CommunityReportDialog.jsx#L93) | 5 | — |
| [frontend/src/components/CommunityReportedComments.jsx](../frontend/src/components/CommunityReportedComments.jsx#L63) | 4 | — |
| [frontend/src/components/ComparisonBar.jsx](../frontend/src/components/ComparisonBar.jsx#L73) | 4 | — |
| [frontend/src/components/ContractSigningForm.jsx](../frontend/src/components/ContractSigningForm.jsx#L180) | 3 | — |
| [frontend/src/components/ExternalContractWizard.jsx](../frontend/src/components/ExternalContractWizard.jsx#L959) | 49 | 4 |
| [frontend/src/components/FavoriteNotice.jsx](../frontend/src/components/FavoriteNotice.jsx#L14) | 1 | 1 |
| [frontend/src/components/FormField.jsx](../frontend/src/components/FormField.jsx#L28) | 1 | — |
| [frontend/src/components/GoogleMapCanvas.jsx](../frontend/src/components/GoogleMapCanvas.jsx#L218) | 3 | — |
| [frontend/src/components/GoogleRoomMap.jsx](../frontend/src/components/GoogleRoomMap.jsx#L148) | 11 | 1 |
| [frontend/src/components/GoogleSignIn.jsx](../frontend/src/components/GoogleSignIn.jsx#L122) | 1 | — |
| [frontend/src/components/HomeFilterSelect.jsx](../frontend/src/components/HomeFilterSelect.jsx#L117) | 6 | 1 |
| [frontend/src/components/HostAccountApplicationForm.jsx](../frontend/src/components/HostAccountApplicationForm.jsx#L210) | 23 | 4 |
| [frontend/src/components/HostActionMenu.jsx](../frontend/src/components/HostActionMenu.jsx#L116) | 4 | — |
| [frontend/src/components/HostAvailabilityConfirmation.jsx](../frontend/src/components/HostAvailabilityConfirmation.jsx#L74) | 5 | 1 |
| [frontend/src/components/HostCameraModal.jsx](../frontend/src/components/HostCameraModal.jsx#L139) | 4 | — |
| [frontend/src/components/HostDrawer.jsx](../frontend/src/components/HostDrawer.jsx#L40) | 2 | — |
| [frontend/src/components/HostEmptyState.jsx](../frontend/src/components/HostEmptyState.jsx#L25) | 1 | — |
| [frontend/src/components/HostIdentityImage.jsx](../frontend/src/components/HostIdentityImage.jsx#L39) | 1 | — |
| [frontend/src/components/HostManagementShell.jsx](../frontend/src/components/HostManagementShell.jsx#L77) | 10 | 1 |
| [frontend/src/components/HostOnboardingStatus.jsx](../frontend/src/components/HostOnboardingStatus.jsx#L200) | 1 | — |
| [frontend/src/components/HostPhoneVerificationModal.jsx](../frontend/src/components/HostPhoneVerificationModal.jsx#L56) | 5 | — |
| [frontend/src/components/HostPlanCard.jsx](../frontend/src/components/HostPlanCard.jsx#L40) | 3 | 2 |
| [frontend/src/components/HostPlans.jsx](../frontend/src/components/HostPlans.jsx#L189) | 14 | 10 |
| [frontend/src/components/HostPropertyRegistration.jsx](../frontend/src/components/HostPropertyRegistration.jsx#L20) | 1 | — |
| [frontend/src/components/HostPropertySelector.jsx](../frontend/src/components/HostPropertySelector.jsx#L38) | 3 | — |
| [frontend/src/components/HostRegistrationBanner.jsx](../frontend/src/components/HostRegistrationBanner.jsx#L66) | 2 | — |
| [frontend/src/components/HostSetupRequired.jsx](../frontend/src/components/HostSetupRequired.jsx#L24) | 1 | 1 |
| [frontend/src/components/HostTermsModal.jsx](../frontend/src/components/HostTermsModal.jsx#L22) | 3 | — |
| [frontend/src/components/LogoutConfirmation.jsx](../frontend/src/components/LogoutConfirmation.jsx#L42) | 6 | — |
| [frontend/src/components/MultiFloorRoomSetup.jsx](../frontend/src/components/MultiFloorRoomSetup.jsx#L169) | 58 | 1 |
| [frontend/src/components/NearbyMapPlaces.jsx](../frontend/src/components/NearbyMapPlaces.jsx#L98) | 7 | 4 |
| [frontend/src/components/NotificationBell.jsx](../frontend/src/components/NotificationBell.jsx#L28) | 15 | 3 |
| [frontend/src/components/OpenStreetPropertyMap.jsx](../frontend/src/components/OpenStreetPropertyMap.jsx#L85) | 4 | 2 |
| [frontend/src/components/OperationsLink.jsx](../frontend/src/components/OperationsLink.jsx#L21) | 1 | — |
| [frontend/src/components/PasswordRecoveryDialog.jsx](../frontend/src/components/PasswordRecoveryDialog.jsx#L109) | 11 | — |
| [frontend/src/components/PortalUI.jsx](../frontend/src/components/PortalUI.jsx#L42) | 5 | — |
| [frontend/src/components/ProfilePhoneOtp.jsx](../frontend/src/components/ProfilePhoneOtp.jsx#L163) | 8 | — |
| [frontend/src/components/ProfileUpcomingViewings.jsx](../frontend/src/components/ProfileUpcomingViewings.jsx#L23) | 4 | 1 |
| [frontend/src/components/PropertyAddressLookup.jsx](../frontend/src/components/PropertyAddressLookup.jsx#L165) | 4 | 1 |
| [frontend/src/components/PropertyCardCover.jsx](../frontend/src/components/PropertyCardCover.jsx#L29) | 1 | — |
| [frontend/src/components/PropertyDescriptionAssist.jsx](../frontend/src/components/PropertyDescriptionAssist.jsx#L85) | 3 | — |
| [frontend/src/components/PropertyTypeField.jsx](../frontend/src/components/PropertyTypeField.jsx#L19) | 2 | — |
| [frontend/src/components/PublicPropertyCard.jsx](../frontend/src/components/PublicPropertyCard.jsx#L35) | 9 | 7 |
| [frontend/src/components/RentalContractEditor.jsx](../frontend/src/components/RentalContractEditor.jsx#L485) | 42 | — |
| [frontend/src/components/RentalContractPreview.jsx](../frontend/src/components/RentalContractPreview.jsx#L393) | 3 | — |
| [frontend/src/components/RentalContractScanPanel.jsx](../frontend/src/components/RentalContractScanPanel.jsx#L572) | 36 | 2 |
| [frontend/src/components/ReverificationNotice.jsx](../frontend/src/components/ReverificationNotice.jsx#L33) | 1 | — |
| [frontend/src/components/RoomBatchSetup.jsx](../frontend/src/components/RoomBatchSetup.jsx#L434) | 34 | — |
| [frontend/src/components/RoomBillingPage.jsx](../frontend/src/components/RoomBillingPage.jsx#L908) | 44 | 1 |
| [frontend/src/components/RoomContractsPanel.jsx](../frontend/src/components/RoomContractsPanel.jsx#L248) | 20 | 1 |
| [frontend/src/components/RoomDepositTools.jsx](../frontend/src/components/RoomDepositTools.jsx#L235) | 4 | — |
| [frontend/src/components/RoomDetailModal.jsx](../frontend/src/components/RoomDetailModal.jsx#L132) | 12 | 2 |
| [frontend/src/components/RoomEditorModal.jsx](../frontend/src/components/RoomEditorModal.jsx#L80) | 4 | — |
| [frontend/src/components/RoomLeaseFields.jsx](../frontend/src/components/RoomLeaseFields.jsx#L15) | 1 | 1 |
| [frontend/src/components/RoomPublicationPage.jsx](../frontend/src/components/RoomPublicationPage.jsx#L53) | 4 | — |
| [frontend/src/components/RoomStatusModal.jsx](../frontend/src/components/RoomStatusModal.jsx#L611) | 30 | — |
| [frontend/src/components/RoomTenancyPanel.jsx](../frontend/src/components/RoomTenancyPanel.jsx#L95) | 21 | 4 |
| [frontend/src/components/RoomTypeAmenityTags.jsx](../frontend/src/components/RoomTypeAmenityTags.jsx#L118) | 7 | — |
| [frontend/src/components/RoomTypeCreateModal.jsx](../frontend/src/components/RoomTypeCreateModal.jsx#L533) | 15 | 2 |
| [frontend/src/components/RoomTypeDetailModal.jsx](../frontend/src/components/RoomTypeDetailModal.jsx#L100) | 8 | — |
| [frontend/src/components/RoomTypeExcelImportModal.jsx](../frontend/src/components/RoomTypeExcelImportModal.jsx#L44) | 5 | 1 |
| [frontend/src/components/RoomTypePhoto.jsx](../frontend/src/components/RoomTypePhoto.jsx#L31) | 1 | — |
| [frontend/src/components/RoomUtilitiesPage.jsx](../frontend/src/components/RoomUtilitiesPage.jsx#L98) | 32 | 7 |
| [frontend/src/components/SearchPrototypeCard.jsx](../frontend/src/components/SearchPrototypeCard.jsx#L56) | 5 | — |
| [frontend/src/components/SepayLinkGuide.jsx](../frontend/src/components/SepayLinkGuide.jsx#L77) | 24 | 6 |
| [frontend/src/components/SepaySettings.jsx](../frontend/src/components/SepaySettings.jsx#L116) | 37 | 17 |
| [frontend/src/components/ServiceAreaSelect.jsx](../frontend/src/components/ServiceAreaSelect.jsx#L33) | 5 | — |
| [frontend/src/components/ServiceCancellation.jsx](../frontend/src/components/ServiceCancellation.jsx#L55) | 4 | — |
| [frontend/src/components/ServiceComplaints.jsx](../frontend/src/components/ServiceComplaints.jsx#L56) | 21 | 1 |
| [frontend/src/components/ServiceDiscoveryParts.jsx](../frontend/src/components/ServiceDiscoveryParts.jsx#L29) | 4 | — |
| [frontend/src/components/ServiceExpandableText.jsx](../frontend/src/components/ServiceExpandableText.jsx#L30) | 1 | — |
| [frontend/src/components/ServiceFeedbackMedia.jsx](../frontend/src/components/ServiceFeedbackMedia.jsx#L34) | 4 | — |
| [frontend/src/components/ServiceFormSelect.jsx](../frontend/src/components/ServiceFormSelect.jsx#L70) | 6 | 2 |
| [frontend/src/components/ServiceGallery.jsx](../frontend/src/components/ServiceGallery.jsx#L84) | 9 | — |
| [frontend/src/components/ServiceIdentityUpload.jsx](../frontend/src/components/ServiceIdentityUpload.jsx#L35) | 5 | 3 |
| [frontend/src/components/ServiceManagement.jsx](../frontend/src/components/ServiceManagement.jsx#L86) | 13 | — |
| [frontend/src/components/ServiceMoneyInput.jsx](../frontend/src/components/ServiceMoneyInput.jsx#L32) | 1 | — |
| [frontend/src/components/ServicePhoto.jsx](../frontend/src/components/ServicePhoto.jsx#L39) | 2 | — |
| [frontend/src/components/ServiceRatingUpload.jsx](../frontend/src/components/ServiceRatingUpload.jsx#L50) | 5 | — |
| [frontend/src/components/ServiceRatings.jsx](../frontend/src/components/ServiceRatings.jsx#L123) | 19 | 2 |
| [frontend/src/components/ServiceRegistrationModal.jsx](../frontend/src/components/ServiceRegistrationModal.jsx#L264) | 24 | — |
| [frontend/src/components/ServiceRequestModal.jsx](../frontend/src/components/ServiceRequestModal.jsx#L45) | 7 | 1 |
| [frontend/src/components/ServiceRequests.jsx](../frontend/src/components/ServiceRequests.jsx#L124) | 27 | — |
| [frontend/src/components/ServicesCatalog.jsx](../frontend/src/components/ServicesCatalog.jsx#L431) | 30 | — |
| [frontend/src/components/StaffCommunityReasonDialog.jsx](../frontend/src/components/StaffCommunityReasonDialog.jsx#L86) | 4 | — |
| [frontend/src/components/StaffServiceListUI.jsx](../frontend/src/components/StaffServiceListUI.jsx#L39) | 3 | — |
| [frontend/src/components/StaffUI.jsx](../frontend/src/components/StaffUI.jsx#L61) | 2 | 1 |
| [frontend/src/components/SupplementRequestFields.jsx](../frontend/src/components/SupplementRequestFields.jsx#L31) | 3 | — |
| [frontend/src/components/TenantIdentityUpload.jsx](../frontend/src/components/TenantIdentityUpload.jsx#L228) | 5 | 1 |
| [frontend/src/components/VerificationDetailSections.jsx](../frontend/src/components/VerificationDetailSections.jsx#L106) | 2 | 1 |
| [frontend/src/components/ViewingUI.jsx](../frontend/src/components/ViewingUI.jsx#L62) | 7 | 1 |
| [frontend/src/components/VndMoneyInput.jsx](../frontend/src/components/VndMoneyInput.jsx#L49) | 2 | — |
| [frontend/src/components/admin-plans/AdminPlanCatalogCard.jsx](../frontend/src/components/admin-plans/AdminPlanCatalogCard.jsx#L111) | 2 | — |
| [frontend/src/components/admin-plans/AssignPlanDrawer.jsx](../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L285) | 11 | — |
| [frontend/src/components/admin-plans/CreatePlanShortcutCard.jsx](../frontend/src/components/admin-plans/CreatePlanShortcutCard.jsx#L26) | 1 | — |
| [frontend/src/components/admin-plans/HostSubscriptionTable.jsx](../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L139) | 16 | 2 |
| [frontend/src/components/admin-plans/PlanDescriptionAssist.jsx](../frontend/src/components/admin-plans/PlanDescriptionAssist.jsx#L104) | 2 | — |
| [frontend/src/components/admin-plans/PlanFormDialog.jsx](../frontend/src/components/admin-plans/PlanFormDialog.jsx#L277) | 14 | — |
| [frontend/src/components/admin-plans/RevokeSubscriptionDialog.jsx](../frontend/src/components/admin-plans/RevokeSubscriptionDialog.jsx#L58) | 3 | — |
| [frontend/src/components/admin-plans/SubscriptionHistoryTable.jsx](../frontend/src/components/admin-plans/SubscriptionHistoryTable.jsx#L71) | 7 | — |
| [frontend/src/components/billing/BillingDetailDrawer.jsx](../frontend/src/components/billing/BillingDetailDrawer.jsx#L456) | 41 | 1 |
| [frontend/src/components/billing/BillingDraftDrawer.jsx](../frontend/src/components/billing/BillingDraftDrawer.jsx#L374) | 21 | 1 |
| [frontend/src/components/billing/BillingFilterBar.jsx](../frontend/src/components/billing/BillingFilterBar.jsx#L118) | 13 | — |
| [frontend/src/components/billing/BillingInvoiceTable.jsx](../frontend/src/components/billing/BillingInvoiceTable.jsx#L197) | 13 | 10 |
| [frontend/src/components/billing/BillingKpiCards.jsx](../frontend/src/components/billing/BillingKpiCards.jsx#L63) | 2 | — |
| [frontend/src/components/billing/BillingPageHeader.jsx](../frontend/src/components/billing/BillingPageHeader.jsx#L32) | 1 | — |
| [frontend/src/components/billing/BillingPaymentForm.jsx](../frontend/src/components/billing/BillingPaymentForm.jsx#L119) | 7 | 1 |
| [frontend/src/components/billing/BillingPendingConfirmationsTab.jsx](../frontend/src/components/billing/BillingPendingConfirmationsTab.jsx#L251) | 20 | 6 |
| [frontend/src/components/billing/BillingPendingList.jsx](../frontend/src/components/billing/BillingPendingList.jsx#L279) | 20 | 7 |
| [frontend/src/components/billing/BillingPeriodBanner.jsx](../frontend/src/components/billing/BillingPeriodBanner.jsx#L39) | 4 | — |
| [frontend/src/components/billing/BillingQuickFilters.jsx](../frontend/src/components/billing/BillingQuickFilters.jsx#L52) | 1 | — |
| [frontend/src/components/billing/BillingScheduleDrawer.jsx](../frontend/src/components/billing/BillingScheduleDrawer.jsx#L29) | 3 | — |
| [frontend/src/components/billing/BillingSendModal.jsx](../frontend/src/components/billing/BillingSendModal.jsx#L222) | 10 | 1 |
| [frontend/src/components/billing/BillingSeparatedTable.jsx](../frontend/src/components/billing/BillingSeparatedTable.jsx#L373) | 30 | — |
| [frontend/src/components/billing/BillingUnifiedRoomTable.jsx](../frontend/src/components/billing/BillingUnifiedRoomTable.jsx#L138) | 19 | 15 |
| [frontend/src/components/billing/BillingUtilityProgressBar.jsx](../frontend/src/components/billing/BillingUtilityProgressBar.jsx#L70) | 1 | — |
| [frontend/src/components/billing/InvoiceCreateConfirmModal.jsx](../frontend/src/components/billing/InvoiceCreateConfirmModal.jsx#L137) | 5 | 1 |
| [frontend/src/components/billing/InvoicePaymentQR.jsx](../frontend/src/components/billing/InvoicePaymentQR.jsx#L90) | 7 | 1 |
| [frontend/src/components/billing/MissingUtilityDrawer.jsx](../frontend/src/components/billing/MissingUtilityDrawer.jsx#L36) | 4 | — |
| [frontend/src/components/billing/PaymentConnectionStatus.jsx](../frontend/src/components/billing/PaymentConnectionStatus.jsx#L34) | 1 | — |
| [frontend/src/components/billing/RecordPaymentDialog.jsx](../frontend/src/components/billing/RecordPaymentDialog.jsx#L168) | 8 | — |
| [frontend/src/components/billing/RentCycleDetailDrawer.jsx](../frontend/src/components/billing/RentCycleDetailDrawer.jsx#L80) | 5 | — |
| [frontend/src/components/brand/BrandLogo.jsx](../frontend/src/components/brand/BrandLogo.jsx#L63) | 2 | 1 |
| [frontend/src/components/common/Breadcrumb.jsx](../frontend/src/components/common/Breadcrumb.jsx#L56) | 2 | — |
| [frontend/src/components/common/KpiCard.jsx](../frontend/src/components/common/KpiCard.jsx#L26) | 2 | 2 |
| [frontend/src/components/common/Modal.jsx](../frontend/src/components/common/Modal.jsx#L84) | 2 | 2 |
| [frontend/src/components/common/Pagination.jsx](../frontend/src/components/common/Pagination.jsx#L51) | 3 | — |
| [frontend/src/components/comparison/MonthlyCostEstimator.jsx](../frontend/src/components/comparison/MonthlyCostEstimator.jsx#L86) | 4 | — |
| [frontend/src/components/deposit/RoomListingQRModal.jsx](../frontend/src/components/deposit/RoomListingQRModal.jsx#L70) | 13 | 4 |
| [frontend/src/components/detail/DetailPrototypeParts.jsx](../frontend/src/components/detail/DetailPrototypeParts.jsx#L29) | 6 | — |
| [frontend/src/components/detail/DetailPrototypeShell.jsx](../frontend/src/components/detail/DetailPrototypeShell.jsx#L22) | 13 | — |
| [frontend/src/components/detail/PropertyRoomTypes.jsx](../frontend/src/components/detail/PropertyRoomTypes.jsx#L39) | 1 | — |
| [frontend/src/components/detail/ViewingRequestForm.jsx](../frontend/src/components/detail/ViewingRequestForm.jsx#L78) | 4 | — |
| [frontend/src/components/favorites/RoomFavoriteCard.jsx](../frontend/src/components/favorites/RoomFavoriteCard.jsx#L81) | 5 | — |
| [frontend/src/components/layout/HostSidebar.jsx](../frontend/src/components/layout/HostSidebar.jsx#L80) | 37 | 14 |
| [frontend/src/components/layout/HostTopbar.jsx](../frontend/src/components/layout/HostTopbar.jsx#L72) | 10 | 1 |
| [frontend/src/components/layout/PublicFooter.jsx](../frontend/src/components/layout/PublicFooter.jsx#L21) | 13 | — |
| [frontend/src/components/layout/PublicNavbar.jsx](../frontend/src/components/layout/PublicNavbar.jsx#L130) | 28 | — |
| [frontend/src/components/layout/StaffSidebar.jsx](../frontend/src/components/layout/StaffSidebar.jsx#L53) | 20 | 6 |
| [frontend/src/components/layout/StaffTopbar.jsx](../frontend/src/components/layout/StaffTopbar.jsx#L25) | 4 | 1 |
| [frontend/src/components/loading/GlobalLoading.jsx](../frontend/src/components/loading/GlobalLoading.jsx#L64) | 2 | 1 |
| [frontend/src/components/messaging/AnnouncementModal.jsx](../frontend/src/components/messaging/AnnouncementModal.jsx#L163) | 11 | 1 |
| [frontend/src/components/messaging/ContractGroupStatusCard.jsx](../frontend/src/components/messaging/ContractGroupStatusCard.jsx#L272) | 2 | — |
| [frontend/src/components/messaging/ConversationInfoPanel.jsx](../frontend/src/components/messaging/ConversationInfoPanel.jsx#L138) | 6 | 3 |
| [frontend/src/components/messaging/ConversationList.jsx](../frontend/src/components/messaging/ConversationList.jsx#L21) | 5 | 2 |
| [frontend/src/components/messaging/GroupChatThread.jsx](../frontend/src/components/messaging/GroupChatThread.jsx#L96) | 25 | 2 |
| [frontend/src/components/messaging/HostIncidentsPanel.jsx](../frontend/src/components/messaging/HostIncidentsPanel.jsx#L155) | 8 | — |
| [frontend/src/components/messaging/IncidentDetailDrawer.jsx](../frontend/src/components/messaging/IncidentDetailDrawer.jsx#L69) | 10 | 2 |
| [frontend/src/components/messaging/IncidentReportMessageCard.jsx](../frontend/src/components/messaging/IncidentReportMessageCard.jsx#L181) | 1 | — |
| [frontend/src/components/messaging/IncidentReportModal.jsx](../frontend/src/components/messaging/IncidentReportModal.jsx#L169) | 12 | 1 |
| [frontend/src/components/messaging/MessageAttachment.jsx](../frontend/src/components/messaging/MessageAttachment.jsx#L56) | 5 | — |
| [frontend/src/components/messaging/MessageThread.jsx](../frontend/src/components/messaging/MessageThread.jsx#L27) | 26 | 12 |
| [frontend/src/components/messaging/MessagingDock.jsx](../frontend/src/components/messaging/MessagingDock.jsx#L25) | 4 | 2 |
| [frontend/src/components/motion/MotionUI.jsx](../frontend/src/components/motion/MotionUI.jsx#L226) | 2 | — |
| [frontend/src/components/payment/AssignPropertyAccountDialog.jsx](../frontend/src/components/payment/AssignPropertyAccountDialog.jsx#L170) | 5 | — |
| [frontend/src/components/payment/BankAccountDialog.jsx](../frontend/src/components/payment/BankAccountDialog.jsx#L86) | 23 | 4 |
| [frontend/src/components/payment/BankAccountPreview.jsx](../frontend/src/components/payment/BankAccountPreview.jsx#L75) | 1 | — |
| [frontend/src/components/payment/BankCombobox.jsx](../frontend/src/components/payment/BankCombobox.jsx#L222) | 7 | — |
| [frontend/src/components/payment/BankLogo.jsx](../frontend/src/components/payment/BankLogo.jsx#L31) | 1 | — |
| [frontend/src/components/payment/InvoiceDisplaySettingsTab.jsx](../frontend/src/components/payment/InvoiceDisplaySettingsTab.jsx#L93) | 9 | 2 |
| [frontend/src/components/payment/PropertyAssignmentSection.jsx](../frontend/src/components/payment/PropertyAssignmentSection.jsx#L132) | 4 | — |
| [frontend/src/components/payment/PropertyPaymentTab.jsx](../frontend/src/components/payment/PropertyPaymentTab.jsx#L195) | 11 | 2 |
| [frontend/src/components/payment/ReceivingAccountsSection.jsx](../frontend/src/components/payment/ReceivingAccountsSection.jsx#L166) | 19 | 2 |
| [frontend/src/components/property-application/ApplicationActions.jsx](../frontend/src/components/property-application/ApplicationActions.jsx#L39) | 6 | — |
| [frontend/src/components/property-application/ApplicationDetailDrawer.jsx](../frontend/src/components/property-application/ApplicationDetailDrawer.jsx#L125) | 6 | — |
| [frontend/src/components/property-application/ApplicationSupportCard.jsx](../frontend/src/components/property-application/ApplicationSupportCard.jsx#L30) | 1 | — |
| [frontend/src/components/property-application/PropertyApplicationStatusPage.jsx](../frontend/src/components/property-application/PropertyApplicationStatusPage.jsx#L313) | 12 | — |
| [frontend/src/components/property-registration/PropertyAmenitiesStep.jsx](../frontend/src/components/property-registration/PropertyAmenitiesStep.jsx#L127) | 5 | — |
| [frontend/src/components/property-registration/PropertyBasicInfoStep.jsx](../frontend/src/components/property-registration/PropertyBasicInfoStep.jsx#L60) | 2 | — |
| [frontend/src/components/property-registration/PropertyImagesStep.jsx](../frontend/src/components/property-registration/PropertyImagesStep.jsx#L85) | 19 | 8 |
| [frontend/src/components/property-registration/PropertyLocationStep.jsx](../frontend/src/components/property-registration/PropertyLocationStep.jsx#L48) | 2 | — |
| [frontend/src/components/property-registration/PropertyReviewStep.jsx](../frontend/src/components/property-registration/PropertyReviewStep.jsx#L83) | 12 | 1 |
| [frontend/src/components/property-registration/PropertyVerificationStep.jsx](../frontend/src/components/property-registration/PropertyVerificationStep.jsx#L73) | 6 | 2 |
| [frontend/src/components/property-registration/RegistrationProgress.jsx](../frontend/src/components/property-registration/RegistrationProgress.jsx#L64) | 1 | — |
| [frontend/src/components/property-registration/RegistrationWizard.jsx](../frontend/src/components/property-registration/RegistrationWizard.jsx#L675) | 19 | — |
| [frontend/src/components/property-registration/WizardNavigation.jsx](../frontend/src/components/property-registration/WizardNavigation.jsx#L81) | 2 | — |
| [frontend/src/components/public-deposit/DepositBookingDialog.jsx](../frontend/src/components/public-deposit/DepositBookingDialog.jsx#L98) | 7 | 3 |
| [frontend/src/components/public-deposit/PaymentCheckoutDialog.jsx](../frontend/src/components/public-deposit/PaymentCheckoutDialog.jsx#L284) | 16 | 6 |
| [frontend/src/components/public-deposit/RoomDetailDialog.jsx](../frontend/src/components/public-deposit/RoomDetailDialog.jsx#L131) | 10 | 3 |
| [frontend/src/components/search/SearchFilterDrawer.jsx](../frontend/src/components/search/SearchFilterDrawer.jsx#L106) | 14 | — |
| [frontend/src/components/search/SearchLocationFilter.jsx](../frontend/src/components/search/SearchLocationFilter.jsx#L464) | 12 | — |
| [frontend/src/components/search/SearchMapWorkspace.jsx](../frontend/src/components/search/SearchMapWorkspace.jsx#L366) | 43 | 7 |
| [frontend/src/components/services/ServiceCard.jsx](../frontend/src/components/services/ServiceCard.jsx#L43) | 4 | — |
| [frontend/src/components/services/ServiceContactModal.jsx](../frontend/src/components/services/ServiceContactModal.jsx#L64) | 4 | — |
| [frontend/src/components/services/ServiceDetailView.jsx](../frontend/src/components/services/ServiceDetailView.jsx#L103) | 10 | — |
| [frontend/src/components/subscription/FeatureUpgradeGate.jsx](../frontend/src/components/subscription/FeatureUpgradeGate.jsx#L160) | 3 | — |
| [frontend/src/components/subscription/HostPlanCheckout.jsx](../frontend/src/components/subscription/HostPlanCheckout.jsx#L564) | 3 | — |
| [frontend/src/components/subscription/PlanBankTransfer.jsx](../frontend/src/components/subscription/PlanBankTransfer.jsx#L69) | 3 | — |
| [frontend/src/components/subscription/PlanPaymentModal.jsx](../frontend/src/components/subscription/PlanPaymentModal.jsx#L147) | 17 | — |
| [frontend/src/components/subscription/SubscriptionPlanCard.jsx](../frontend/src/components/subscription/SubscriptionPlanCard.jsx#L133) | 2 | — |
| [frontend/src/components/subscription/UpgradeConsultationCard.jsx](../frontend/src/components/subscription/UpgradeConsultationCard.jsx#L86) | 1 | — |
| [frontend/src/components/support/CreateSupportTicketModal.jsx](../frontend/src/components/support/CreateSupportTicketModal.jsx#L115) | 7 | — |
| [frontend/src/components/support/StaffTicketDrawer.jsx](../frontend/src/components/support/StaffTicketDrawer.jsx#L261) | 13 | — |
| [frontend/src/components/support/TicketDetailDrawer.jsx](../frontend/src/components/support/TicketDetailDrawer.jsx#L247) | 6 | — |
| [frontend/src/components/tenant-billing/TenantInvoiceDetailModal.jsx](../frontend/src/components/tenant-billing/TenantInvoiceDetailModal.jsx#L126) | 11 | 1 |
| [frontend/src/components/tenant-billing/TenantInvoiceList.jsx](../frontend/src/components/tenant-billing/TenantInvoiceList.jsx#L135) | 3 | — |
| [frontend/src/components/tenant-billing/TenantOutstandingSummary.jsx](../frontend/src/components/tenant-billing/TenantOutstandingSummary.jsx#L73) | 3 | — |
| [frontend/src/components/tenant-billing/TenantPaymentHistory.jsx](../frontend/src/components/tenant-billing/TenantPaymentHistory.jsx#L49) | 3 | — |
| [frontend/src/components/tenant-billing/TenantPaymentSubmitModal.jsx](../frontend/src/components/tenant-billing/TenantPaymentSubmitModal.jsx#L159) | 10 | 1 |
| [frontend/src/components/utilities/ElectricityReadingTable.jsx](../frontend/src/components/utilities/ElectricityReadingTable.jsx#L124) | 12 | — |
| [frontend/src/components/utilities/UtilityFilters.jsx](../frontend/src/components/utilities/UtilityFilters.jsx#L48) | 6 | — |
| [frontend/src/components/utilities/UtilityHistoryDrawer.jsx](../frontend/src/components/utilities/UtilityHistoryDrawer.jsx#L66) | 3 | — |
| [frontend/src/components/utilities/UtilityMeterBaselineModal.jsx](../frontend/src/components/utilities/UtilityMeterBaselineModal.jsx#L92) | 8 | 1 |
| [frontend/src/components/utilities/UtilityNotifyReadingsModal.jsx](../frontend/src/components/utilities/UtilityNotifyReadingsModal.jsx#L69) | 3 | 1 |
| [frontend/src/components/utilities/UtilityPeriodBanner.jsx](../frontend/src/components/utilities/UtilityPeriodBanner.jsx#L44) | 2 | — |
| [frontend/src/components/utilities/UtilityPeriodFilters.jsx](../frontend/src/components/utilities/UtilityPeriodFilters.jsx#L55) | 7 | 7 |
| [frontend/src/components/utilities/UtilitySaveFooter.jsx](../frontend/src/components/utilities/UtilitySaveFooter.jsx#L57) | 3 | 3 |
| [frontend/src/components/utilities/UtilityStatistics.jsx](../frontend/src/components/utilities/UtilityStatistics.jsx#L54) | 1 | 1 |
| [frontend/src/components/utilities/UtilityTableFooter.jsx](../frontend/src/components/utilities/UtilityTableFooter.jsx#L49) | 3 | 1 |
| [frontend/src/components/utilities/WaterCalculationMethodSelector.jsx](../frontend/src/components/utilities/WaterCalculationMethodSelector.jsx#L70) | 3 | — |
| [frontend/src/components/utilities/WaterFixedFeeTable.jsx](../frontend/src/components/utilities/WaterFixedFeeTable.jsx#L46) | 4 | 3 |
| [frontend/src/components/utilities/WaterMeterReadingTable.jsx](../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L123) | 12 | 8 |
| [frontend/src/components/utilities/WaterPerPersonTable.jsx](../frontend/src/components/utilities/WaterPerPersonTable.jsx#L46) | 4 | 3 |
| [frontend/src/context/AuthContext.jsx](../frontend/src/context/AuthContext.jsx#L188) | 2 | — |
| [frontend/src/layouts/PortalLayout.jsx](../frontend/src/layouts/PortalLayout.jsx#L85) | 42 | 1 |
| [frontend/src/mobile-property-map.jsx](../frontend/src/mobile-property-map.jsx#L58) | 2 | — |
| [frontend/src/mobile-search-map.jsx](../frontend/src/mobile-search-map.jsx#L112) | 5 | 1 |
| [frontend/src/pages/AuthPage.jsx](../frontend/src/pages/AuthPage.jsx#L169) | 25 | — |
| [frontend/src/pages/BecomeHostPage.jsx](../frontend/src/pages/BecomeHostPage.jsx#L397) | 10 | — |
| [frontend/src/pages/BecomeHostPrototype.jsx](../frontend/src/pages/BecomeHostPrototype.jsx#L136) | 41 | 4 |
| [frontend/src/pages/CommunityCommentReportsPage.jsx](../frontend/src/pages/CommunityCommentReportsPage.jsx#L90) | 20 | 3 |
| [frontend/src/pages/CommunityReportsPage.jsx](../frontend/src/pages/CommunityReportsPage.jsx#L102) | 21 | 3 |
| [frontend/src/pages/ContractSigningPage.jsx](../frontend/src/pages/ContractSigningPage.jsx#L96) | 6 | — |
| [frontend/src/pages/HostOnboardingPage.jsx](../frontend/src/pages/HostOnboardingPage.jsx#L568) | 17 | — |
| [frontend/src/pages/InitialPasswordPage.jsx](../frontend/src/pages/InitialPasswordPage.jsx#L107) | 4 | 1 |
| [frontend/src/pages/LegalPolicyPage.jsx](../frontend/src/pages/LegalPolicyPage.jsx#L36) | 11 | — |
| [frontend/src/pages/MessagesPage.jsx](../frontend/src/pages/MessagesPage.jsx#L488) | 29 | — |
| [frontend/src/pages/ProfilePage.jsx](../frontend/src/pages/ProfilePage.jsx#L253) | 6 | — |
| [frontend/src/pages/ProfilePrototype.jsx](../frontend/src/pages/ProfilePrototype.jsx#L23) | 29 | 4 |
| [frontend/src/pages/admin/AdminDashboardPage.jsx](../frontend/src/pages/admin/AdminDashboardPage.jsx#L58) | 25 | 5 |
| [frontend/src/pages/admin/AdminHostPlansPage.jsx](../frontend/src/pages/admin/AdminHostPlansPage.jsx#L271) | 21 | — |
| [frontend/src/pages/admin/StaffAccountForm.jsx](../frontend/src/pages/admin/StaffAccountForm.jsx#L78) | 3 | — |
| [frontend/src/pages/host/ElectricityManagementPage.jsx](../frontend/src/pages/host/ElectricityManagementPage.jsx#L545) | 31 | 4 |
| [frontend/src/pages/host/ElectricitySettingsPage.jsx](../frontend/src/pages/host/ElectricitySettingsPage.jsx#L218) | 10 | 2 |
| [frontend/src/pages/host/HostBillingPage.jsx](../frontend/src/pages/host/HostBillingPage.jsx#L111) | 2 | 1 |
| [frontend/src/pages/host/HostDashboardPage.jsx](../frontend/src/pages/host/HostDashboardPage.jsx#L41) | 19 | 1 |
| [frontend/src/pages/host/HostInvoiceAccountsPage.jsx](../frontend/src/pages/host/HostInvoiceAccountsPage.jsx#L28) | 1 | — |
| [frontend/src/pages/host/HostPostTemplatesPage.jsx](../frontend/src/pages/host/HostPostTemplatesPage.jsx#L160) | 8 | — |
| [frontend/src/pages/host/HostPropertyCreatePage.jsx](../frontend/src/pages/host/HostPropertyCreatePage.jsx#L170) | 7 | — |
| [frontend/src/pages/host/HostPropertyEditForm.jsx](../frontend/src/pages/host/HostPropertyEditForm.jsx#L65) | 27 | 2 |
| [frontend/src/pages/host/HostPropertyPage.jsx](../frontend/src/pages/host/HostPropertyPage.jsx#L74) | 32 | 2 |
| [frontend/src/pages/host/HostRoomSheetPage.jsx](../frontend/src/pages/host/HostRoomSheetPage.jsx#L62) | 34 | 1 |
| [frontend/src/pages/host/HostRoomTypesPage.jsx](../frontend/src/pages/host/HostRoomTypesPage.jsx#L68) | 35 | 5 |
| [frontend/src/pages/host/HostRoomsPage.jsx](../frontend/src/pages/host/HostRoomsPage.jsx#L92) | 63 | 7 |
| [frontend/src/pages/host/HostSupportPage.jsx](../frontend/src/pages/host/HostSupportPage.jsx#L263) | 21 | — |
| [frontend/src/pages/host/HostViewingRequestsPage.jsx](../frontend/src/pages/host/HostViewingRequestsPage.jsx#L86) | 41 | 12 |
| [frontend/src/pages/host/UtilityConfigurationPage.jsx](../frontend/src/pages/host/UtilityConfigurationPage.jsx#L241) | 12 | 2 |
| [frontend/src/pages/host/WaterManagementPage.jsx](../frontend/src/pages/host/WaterManagementPage.jsx#L560) | 31 | 4 |
| [frontend/src/pages/host/WaterSettingsPage.jsx](../frontend/src/pages/host/WaterSettingsPage.jsx#L237) | 12 | 2 |
| [frontend/src/pages/host/messages/HostMessagesPage.jsx](../frontend/src/pages/host/messages/HostMessagesPage.jsx#L459) | 25 | — |
| [frontend/src/pages/host/messages/components/HostConversationInfo.jsx](../frontend/src/pages/host/messages/components/HostConversationInfo.jsx#L57) | 30 | 1 |
| [frontend/src/pages/host/messages/components/HostConversationSidebar.jsx](../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx#L113) | 9 | — |
| [frontend/src/pages/public/AccommodationDetailPage.jsx](../frontend/src/pages/public/AccommodationDetailPage.jsx#L115) | 23 | 3 |
| [frontend/src/pages/public/BookingsPage.jsx](../frontend/src/pages/public/BookingsPage.jsx#L44) | 25 | 5 |
| [frontend/src/pages/public/CollectedPostsPage.jsx](../frontend/src/pages/public/CollectedPostsPage.jsx#L35) | 2 | 1 |
| [frontend/src/pages/public/CommunityPage.jsx](../frontend/src/pages/public/CommunityPage.jsx#L521) | 34 | 5 |
| [frontend/src/pages/public/DetailPrototype.jsx](../frontend/src/pages/public/DetailPrototype.jsx#L47) | 26 | — |
| [frontend/src/pages/public/FavoritesPage.jsx](../frontend/src/pages/public/FavoritesPage.jsx#L340) | 15 | — |
| [frontend/src/pages/public/HomeLandingPage.jsx](../frontend/src/pages/public/HomeLandingPage.jsx#L76) | 9 | 2 |
| [frontend/src/pages/public/HomePrototype.jsx](../frontend/src/pages/public/HomePrototype.jsx#L21) | 28 | 6 |
| [frontend/src/pages/public/NotificationsPage.jsx](../frontend/src/pages/public/NotificationsPage.jsx#L73) | 24 | 6 |
| [frontend/src/pages/public/RoomComparisonPage.jsx](../frontend/src/pages/public/RoomComparisonPage.jsx#L611) | 25 | 1 |
| [frontend/src/pages/public/RoomDepositPage.jsx](../frontend/src/pages/public/RoomDepositPage.jsx#L437) | 11 | — |
| [frontend/src/pages/public/SearchPage.jsx](../frontend/src/pages/public/SearchPage.jsx#L89) | 52 | 7 |
| [frontend/src/pages/public/TenantBillsPage.jsx](../frontend/src/pages/public/TenantBillsPage.jsx#L512) | 24 | — |
| [frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx](../frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx#L69) | 11 | — |
| [frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx](../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx#L321) | 18 | — |
| [frontend/src/pages/staff/StaffCollectedPostsPage.jsx](../frontend/src/pages/staff/StaffCollectedPostsPage.jsx#L132) | 9 | — |
| [frontend/src/pages/staff/StaffCommunityModerationDetailPage.jsx](../frontend/src/pages/staff/StaffCommunityModerationDetailPage.jsx#L92) | 11 | 2 |
| [frontend/src/pages/staff/StaffCommunityModerationPage.jsx](../frontend/src/pages/staff/StaffCommunityModerationPage.jsx#L82) | 17 | 2 |
| [frontend/src/pages/staff/StaffDashboardPage.jsx](../frontend/src/pages/staff/StaffDashboardPage.jsx#L51) | 5 | — |
| [frontend/src/pages/staff/StaffHostDetailTemplate.jsx](../frontend/src/pages/staff/StaffHostDetailTemplate.jsx#L52) | 4 | 1 |
| [frontend/src/pages/staff/StaffHostListTemplate.jsx](../frontend/src/pages/staff/StaffHostListTemplate.jsx#L141) | 6 | 3 |
| [frontend/src/pages/staff/StaffHostModalTemplate.jsx](../frontend/src/pages/staff/StaffHostModalTemplate.jsx#L106) | 1 | — |
| [frontend/src/pages/staff/StaffHostRegistrationDetailPage.jsx](../frontend/src/pages/staff/StaffHostRegistrationDetailPage.jsx#L47) | 8 | 1 |
| [frontend/src/pages/staff/StaffHostRegistrationsPage.jsx](../frontend/src/pages/staff/StaffHostRegistrationsPage.jsx#L218) | 9 | — |
| [frontend/src/pages/staff/StaffPropertyVerificationDetailPage.jsx](../frontend/src/pages/staff/StaffPropertyVerificationDetailPage.jsx#L393) | 13 | — |
| [frontend/src/pages/staff/StaffPropertyVerificationsPage.jsx](../frontend/src/pages/staff/StaffPropertyVerificationsPage.jsx#L89) | 7 | 1 |
| [frontend/src/pages/staff/StaffServiceApplicationsPage.jsx](../frontend/src/pages/staff/StaffServiceApplicationsPage.jsx#L158) | 18 | — |
| [frontend/src/pages/staff/StaffServiceComplaintsPage.jsx](../frontend/src/pages/staff/StaffServiceComplaintsPage.jsx#L25) | 4 | 2 |
| [frontend/src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx](../frontend/src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx#L105) | 5 | — |
| [frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx](../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx#L41) | 16 | 1 |
| [frontend/src/pages/tenant/messages/components/TenantConversationSidebar.jsx](../frontend/src/pages/tenant/messages/components/TenantConversationSidebar.jsx#L76) | 6 | — |
| [frontend/tests/fixtures/motion-harness.jsx](../frontend/tests/fixtures/motion-harness.jsx#L22) | 5 | 1 |
| [mobile/src/app/(main)/account.tsx](../mobile/src/app/%28main%29/account.tsx#L161) | 24 | 15 |
| [mobile/src/app/(main)/community.tsx](../mobile/src/app/%28main%29/community.tsx#L465) | 36 | 2 |
| [mobile/src/app/(main)/explore.tsx](../mobile/src/app/%28main%29/explore.tsx#L504) | 31 | 12 |
| [mobile/src/app/(main)/services.tsx](../mobile/src/app/%28main%29/services.tsx#L152) | 21 | 9 |
| [mobile/src/app/_layout.tsx](../mobile/src/app/_layout.tsx#L117) | 5 | 3 |
| [mobile/src/app/account/edit.tsx](../mobile/src/app/account/edit.tsx#L131) | 9 | — |
| [mobile/src/app/become-host.tsx](../mobile/src/app/become-host.tsx#L257) | 33 | 2 |
| [mobile/src/app/bills/&#91;billId&#93;.tsx](../mobile/src/app/bills/%5BbillId%5D.tsx#L302) | 14 | 2 |
| [mobile/src/app/bills/index.tsx](../mobile/src/app/bills/index.tsx#L138) | 6 | 2 |
| [mobile/src/app/community/&#91;postId&#93;.tsx](../mobile/src/app/community/%5BpostId%5D.tsx#L384) | 20 | 6 |
| [mobile/src/app/community/create.tsx](../mobile/src/app/community/create.tsx#L740) | 34 | 4 |
| [mobile/src/app/community/mine.tsx](../mobile/src/app/community/mine.tsx#L302) | 18 | 7 |
| [mobile/src/app/favorites.tsx](../mobile/src/app/favorites.tsx#L266) | 26 | 11 |
| [mobile/src/app/host/bill-detail.tsx](../mobile/src/app/host/bill-detail.tsx#L273) | 11 | 1 |
| [mobile/src/app/host/billing.tsx](../mobile/src/app/host/billing.tsx#L425) | 39 | 6 |
| [mobile/src/app/host/contract-create.tsx](../mobile/src/app/host/contract-create.tsx#L599) | 26 | 1 |
| [mobile/src/app/host/contract-sign.tsx](../mobile/src/app/host/contract-sign.tsx#L361) | 13 | 1 |
| [mobile/src/app/host/contract.tsx](../mobile/src/app/host/contract.tsx#L476) | 26 | 2 |
| [mobile/src/app/host/discovery.tsx](../mobile/src/app/host/discovery.tsx#L18) | 1 | — |
| [mobile/src/app/host/notifications.tsx](../mobile/src/app/host/notifications.tsx#L21) | 4 | 4 |
| [mobile/src/app/host/payment-settings.tsx](../mobile/src/app/host/payment-settings.tsx#L296) | 17 | 1 |
| [mobile/src/app/host/properties.tsx](../mobile/src/app/host/properties.tsx#L19) | 1 | — |
| [mobile/src/app/host/property-change.tsx](../mobile/src/app/host/property-change.tsx#L745) | 36 | 2 |
| [mobile/src/app/host/property-management.tsx](../mobile/src/app/host/property-management.tsx#L34) | 3 | — |
| [mobile/src/app/host/property-registration.tsx](../mobile/src/app/host/property-registration.tsx#L93) | 58 | 34 |
| [mobile/src/app/host/property.tsx](../mobile/src/app/host/property.tsx#L54) | 1 | — |
| [mobile/src/app/host/room-setup.tsx](../mobile/src/app/host/room-setup.tsx#L1251) | 66 | 3 |
| [mobile/src/app/host/room-type-detail.tsx](../mobile/src/app/host/room-type-detail.tsx#L467) | 25 | 2 |
| [mobile/src/app/host/room-type.tsx](../mobile/src/app/host/room-type.tsx#L593) | 34 | — |
| [mobile/src/app/host/room.tsx](../mobile/src/app/host/room.tsx#L685) | 88 | 44 |
| [mobile/src/app/host/utilities.tsx](../mobile/src/app/host/utilities.tsx#L551) | 42 | 3 |
| [mobile/src/app/host/viewing.tsx](../mobile/src/app/host/viewing.tsx#L239) | 15 | 2 |
| [mobile/src/app/index.tsx](../mobile/src/app/index.tsx#L12) | 1 | — |
| [mobile/src/app/rooms/&#91;roomTypeId&#93;.tsx](../mobile/src/app/rooms/%5BroomTypeId%5D.tsx#L49) | 15 | 3 |
| [mobile/src/app/rooms/compare.tsx](../mobile/src/app/rooms/compare.tsx#L230) | 12 | 5 |
| [mobile/src/app/services/&#91;serviceId&#93;.tsx](../mobile/src/app/services/%5BserviceId%5D.tsx#L86) | 26 | 2 |
| [mobile/src/app/services/register.tsx](../mobile/src/app/services/register.tsx#L594) | 37 | 2 |
| [mobile/src/app/services/reports.tsx](../mobile/src/app/services/reports.tsx#L161) | 9 | 2 |
| [mobile/src/app/services/requests.tsx](../mobile/src/app/services/requests.tsx#L153) | 12 | 2 |
| [mobile/src/app/viewings/&#91;bookingId&#93;.tsx](../mobile/src/app/viewings/%5BbookingId%5D.tsx#L284) | 14 | 2 |
| [mobile/src/app/viewings/book.tsx](../mobile/src/app/viewings/book.tsx#L381) | 17 | 3 |
| [mobile/src/app/viewings/index.tsx](../mobile/src/app/viewings/index.tsx#L150) | 17 | 7 |
| [mobile/src/components/animated-icon.tsx](../mobile/src/components/animated-icon.tsx#L63) | 1 | — |
| [mobile/src/components/app-tabs.web.tsx](../mobile/src/components/app-tabs.web.tsx#L29) | 6 | — |
| [mobile/src/components/auth/auth-footer.tsx](../mobile/src/components/auth/auth-footer.tsx#L35) | 1 | 1 |
| [mobile/src/components/auth/auth-header.tsx](../mobile/src/components/auth/auth-header.tsx#L48) | 2 | 1 |
| [mobile/src/components/auth/auth-input.tsx](../mobile/src/components/auth/auth-input.tsx#L107) | 2 | — |
| [mobile/src/components/auth/google-sign-in-button.tsx](../mobile/src/components/auth/google-sign-in-button.tsx#L88) | 3 | — |
| [mobile/src/components/auth/google-sign-in-button.web.tsx](../mobile/src/components/auth/google-sign-in-button.web.tsx#L84) | 1 | — |
| [mobile/src/components/auth/login-view.tsx](../mobile/src/components/auth/login-view.tsx#L80) | 11 | 3 |
| [mobile/src/components/auth/password-input.tsx](../mobile/src/components/auth/password-input.tsx#L39) | 1 | — |
| [mobile/src/components/auth/register-view.tsx](../mobile/src/components/auth/register-view.tsx#L76) | 15 | 3 |
| [mobile/src/components/community/community-media.tsx](../mobile/src/components/community/community-media.tsx#L100) | 19 | 6 |
| [mobile/src/components/community/community-post-card.tsx](../mobile/src/components/community/community-post-card.tsx#L84) | 5 | 5 |
| [mobile/src/components/community/community-rich-text.tsx](../mobile/src/components/community/community-rich-text.tsx#L219) | 8 | — |
| [mobile/src/components/community/community-sheets.tsx](../mobile/src/components/community/community-sheets.tsx#L83) | 36 | 5 |
| [mobile/src/components/external-link.tsx](../mobile/src/components/external-link.tsx#L21) | 2 | 1 |
| [mobile/src/components/favorites/compare-selection-bar.tsx](../mobile/src/components/favorites/compare-selection-bar.tsx#L62) | 3 | — |
| [mobile/src/components/favorites/favorite-header-button.tsx](../mobile/src/components/favorites/favorite-header-button.tsx#L74) | 1 | 1 |
| [mobile/src/components/favorites/favorite-toggle-button.tsx](../mobile/src/components/favorites/favorite-toggle-button.tsx#L92) | 1 | — |
| [mobile/src/components/favorites/saved-room-card.tsx](../mobile/src/components/favorites/saved-room-card.tsx#L73) | 4 | 2 |
| [mobile/src/components/home/animated-pressable.tsx](../mobile/src/components/home/animated-pressable.tsx#L95) | 2 | — |
| [mobile/src/components/home/featured-section.tsx](../mobile/src/components/home/featured-section.tsx#L61) | 3 | — |
| [mobile/src/components/home/filter-bottom-sheet.tsx](../mobile/src/components/home/filter-bottom-sheet.tsx#L322) | 21 | 1 |
| [mobile/src/components/home/home-categories.tsx](../mobile/src/components/home/home-categories.tsx#L65) | 1 | — |
| [mobile/src/components/home/home-feedback-states.tsx](../mobile/src/components/home/home-feedback-states.tsx#L116) | 2 | — |
| [mobile/src/components/home/home-header.tsx](../mobile/src/components/home/home-header.tsx#L86) | 3 | — |
| [mobile/src/components/home/home-hero-banner.tsx](../mobile/src/components/home/home-hero-banner.tsx#L115) | 5 | 3 |
| [mobile/src/components/home/home-search-bar.tsx](../mobile/src/components/home/home-search-bar.tsx#L48) | 6 | — |
| [mobile/src/components/home/home-welcome.tsx](../mobile/src/components/home/home-welcome.tsx#L55) | 1 | 1 |
| [mobile/src/components/home/map-discovery-banner.tsx](../mobile/src/components/home/map-discovery-banner.tsx#L52) | 1 | — |
| [mobile/src/components/home/room-card.tsx](../mobile/src/components/home/room-card.tsx#L102) | 10 | — |
| [mobile/src/components/home/tenant-home.tsx](../mobile/src/components/home/tenant-home.tsx#L346) | 22 | 6 |
| [mobile/src/components/host/billing-sheets.tsx](../mobile/src/components/host/billing-sheets.tsx#L98) | 52 | 13 |
| [mobile/src/components/host/contract-document-viewer.tsx](../mobile/src/components/host/contract-document-viewer.tsx#L91) | 10 | 1 |
| [mobile/src/components/host/contract-document-viewer.web.tsx](../mobile/src/components/host/contract-document-viewer.web.tsx#L74) | 4 | 2 |
| [mobile/src/components/host/contract-scan-sheet.tsx](../mobile/src/components/host/contract-scan-sheet.tsx#L68) | 14 | — |
| [mobile/src/components/host/contract-sheets.tsx](../mobile/src/components/host/contract-sheets.tsx#L70) | 27 | 10 |
| [mobile/src/components/host/contract-wizard-steps.tsx](../mobile/src/components/host/contract-wizard-steps.tsx#L95) | 53 | 2 |
| [mobile/src/components/host/date-picker-sheet.tsx](../mobile/src/components/host/date-picker-sheet.tsx#L80) | 13 | 6 |
| [mobile/src/components/host/host-appointment-calendar.tsx](../mobile/src/components/host/host-appointment-calendar.tsx#L156) | 10 | 2 |
| [mobile/src/components/host/host-list-screen.tsx](../mobile/src/components/host/host-list-screen.tsx#L31) | 5 | 4 |
| [mobile/src/components/host/host-ui.tsx](../mobile/src/components/host/host-ui.tsx#L38) | 8 | 5 |
| [mobile/src/components/host/host-viewing-card.tsx](../mobile/src/components/host/host-viewing-card.tsx#L108) | 4 | — |
| [mobile/src/components/host/host-viewing-sheets.tsx](../mobile/src/components/host/host-viewing-sheets.tsx#L86) | 43 | 23 |
| [mobile/src/components/host/landlord-dashboard.tsx](../mobile/src/components/host/landlord-dashboard.tsx#L34) | 15 | 10 |
| [mobile/src/components/host/management-ui.tsx](../mobile/src/components/host/management-ui.tsx#L37) | 7 | 2 |
| [mobile/src/components/host/my-properties-screen.tsx](../mobile/src/components/host/my-properties-screen.tsx#L259) | 15 | 9 |
| [mobile/src/components/host/onboarding-stage1-form.tsx](../mobile/src/components/host/onboarding-stage1-form.tsx#L121) | 8 | 4 |
| [mobile/src/components/host/onboarding-stage2-form.tsx](../mobile/src/components/host/onboarding-stage2-form.tsx#L199) | 44 | 6 |
| [mobile/src/components/host/onboarding-status-view.tsx](../mobile/src/components/host/onboarding-status-view.tsx#L245) | 4 | — |
| [mobile/src/components/host/onboarding-supplement-sheet.tsx](../mobile/src/components/host/onboarding-supplement-sheet.tsx#L338) | 31 | 3 |
| [mobile/src/components/host/phone-verification-sheet.tsx](../mobile/src/components/host/phone-verification-sheet.tsx#L510) | 11 | 1 |
| [mobile/src/components/host/property-change-editors.tsx](../mobile/src/components/host/property-change-editors.tsx#L85) | 49 | 3 |
| [mobile/src/components/host/property-change-overview.tsx](../mobile/src/components/host/property-change-overview.tsx#L183) | 1 | — |
| [mobile/src/components/host/property-change-review.tsx](../mobile/src/components/host/property-change-review.tsx#L129) | 7 | — |
| [mobile/src/components/host/property-change-status.tsx](../mobile/src/components/host/property-change-status.tsx#L248) | 3 | — |
| [mobile/src/components/host/property-detail-content.tsx](../mobile/src/components/host/property-detail-content.tsx#L168) | 9 | 3 |
| [mobile/src/components/host/property-gallery.tsx](../mobile/src/components/host/property-gallery.tsx#L58) | 13 | 3 |
| [mobile/src/components/host/registration-assist.tsx](../mobile/src/components/host/registration-assist.tsx#L65) | 15 | — |
| [mobile/src/components/host/registration-location-map.native.tsx](../mobile/src/components/host/registration-location-map.native.tsx#L87) | 7 | 4 |
| [mobile/src/components/host/registration-pickers.tsx](../mobile/src/components/host/registration-pickers.tsx#L54) | 14 | — |
| [mobile/src/components/host/room-detail-sheets.tsx](../mobile/src/components/host/room-detail-sheets.tsx#L78) | 28 | 3 |
| [mobile/src/components/host/room-setup-sheets.tsx](../mobile/src/components/host/room-setup-sheets.tsx#L70) | 46 | 19 |
| [mobile/src/components/host/room-setup-type-modal.tsx](../mobile/src/components/host/room-setup-type-modal.tsx#L78) | 30 | 3 |
| [mobile/src/components/host/room-tenancy-panel.tsx](../mobile/src/components/host/room-tenancy-panel.tsx#L96) | 20 | 3 |
| [mobile/src/components/host/room-tenancy-sheets.tsx](../mobile/src/components/host/room-tenancy-sheets.tsx#L83) | 48 | 1 |
| [mobile/src/components/host/room-type-editor-sheets.tsx](../mobile/src/components/host/room-type-editor-sheets.tsx#L84) | 36 | 6 |
| [mobile/src/components/host/room-type-gallery.tsx](../mobile/src/components/host/room-type-gallery.tsx#L60) | 16 | 4 |
| [mobile/src/components/host/room-type-photo-editor.tsx](../mobile/src/components/host/room-type-photo-editor.tsx#L512) | 25 | 5 |
| [mobile/src/components/host/room-types-screen.tsx](../mobile/src/components/host/room-types-screen.tsx#L62) | 34 | 6 |
| [mobile/src/components/host/room-types-sheets.tsx](../mobile/src/components/host/room-types-sheets.tsx#L79) | 19 | 4 |
| [mobile/src/components/host/rooms-screen.tsx](../mobile/src/components/host/rooms-screen.tsx#L82) | 41 | 12 |
| [mobile/src/components/host/rooms-sheets.tsx](../mobile/src/components/host/rooms-sheets.tsx#L77) | 42 | 5 |
| [mobile/src/components/host/signature-pad.tsx](../mobile/src/components/host/signature-pad.tsx#L103) | 11 | 3 |
| [mobile/src/components/host/utilities-sheets.tsx](../mobile/src/components/host/utilities-sheets.tsx#L64) | 35 | 9 |
| [mobile/src/components/host/utility-room-card.tsx](../mobile/src/components/host/utility-room-card.tsx#L130) | 15 | — |
| [mobile/src/components/host/viewings-screen.tsx](../mobile/src/components/host/viewings-screen.tsx#L479) | 40 | 7 |
| [mobile/src/components/listings/property-image-gallery.tsx](../mobile/src/components/listings/property-image-gallery.tsx#L31) | 6 | — |
| [mobile/src/components/listings/viewing-sheet.tsx](../mobile/src/components/listings/viewing-sheet.tsx#L67) | 8 | 2 |
| [mobile/src/components/loading/global-loading.tsx](../mobile/src/components/loading/global-loading.tsx#L289) | 2 | 2 |
| [mobile/src/components/profile/password-form.tsx](../mobile/src/components/profile/password-form.tsx#L109) | 4 | — |
| [mobile/src/components/profile/phone-otp-dialog.tsx](../mobile/src/components/profile/phone-otp-dialog.tsx#L63) | 3 | — |
| [mobile/src/components/profile/private-profile-gate.tsx](../mobile/src/components/profile/private-profile-gate.tsx#L27) | 1 | 1 |
| [mobile/src/components/profile/profile-ui.tsx](../mobile/src/components/profile/profile-ui.tsx#L32) | 6 | — |
| [mobile/src/components/search/search-map-sheet.tsx](../mobile/src/components/search/search-map-sheet.tsx#L90) | 14 | 4 |
| [mobile/src/components/search/search-map-view.native.tsx](../mobile/src/components/search/search-map-view.native.tsx#L309) | 20 | 6 |
| [mobile/src/components/search/search-map-view.tsx](../mobile/src/components/search/search-map-view.tsx#L99) | 7 | — |
| [mobile/src/components/search/search-room-card.tsx](../mobile/src/components/search/search-room-card.tsx#L107) | 3 | 1 |
| [mobile/src/components/services/service-card.tsx](../mobile/src/components/services/service-card.tsx#L58) | 5 | — |
| [mobile/src/components/services/service-category-grid.tsx](../mobile/src/components/services/service-category-grid.tsx#L91) | 1 | — |
| [mobile/src/components/services/service-ratings-section.tsx](../mobile/src/components/services/service-ratings-section.tsx#L126) | 24 | 5 |
| [mobile/src/components/services/service-registration-sheets.tsx](../mobile/src/components/services/service-registration-sheets.tsx#L75) | 25 | — |
| [mobile/src/components/services/service-sheets.tsx](../mobile/src/components/services/service-sheets.tsx#L98) | 33 | — |
| [mobile/src/components/tro-may/tro-may-bottom-sheet.tsx](../mobile/src/components/tro-may/tro-may-bottom-sheet.tsx#L177) | 21 | 4 |
| [mobile/src/components/tro-may/tro-may-floating-assistant.tsx](../mobile/src/components/tro-may/tro-may-floating-assistant.tsx#L217) | 2 | — |
| [mobile/src/components/ui/collapsible.tsx](../mobile/src/components/ui/collapsible.tsx#L32) | 1 | — |
| [mobile/src/components/viewings/booking-date-time-picker.tsx](../mobile/src/components/viewings/booking-date-time-picker.tsx#L144) | 10 | — |
| [mobile/src/components/viewings/booking-sheets.tsx](../mobile/src/components/viewings/booking-sheets.tsx#L105) | 20 | — |
| [mobile/src/components/viewings/viewing-appointment-card.tsx](../mobile/src/components/viewings/viewing-appointment-card.tsx#L59) | 2 | — |
