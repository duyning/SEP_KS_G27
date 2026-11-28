# NestHub — Hướng Dẫn Kiểm Thử Dữ Liệu Hóa Đơn, Công Nợ, Hợp Đồng, Điện Nước & Email

> **Môi trường đã seed**: Local Development MySQL (`jdbc:mysql://127.0.0.1:3306/hlrcs`, MySQL `8.0.46`)  
> **Ngày tham chiếu (`referenceDate`)**: `2026-11-29` (`Asia/Ho_Chi_Minh`) — Tháng hiện tại: **`2026-11`**  
> **Tài khoản chủ trọ đăng nhập Host Portal**: `host@hlrcs.com` (`Chủ Nhà Trọ Mẫu`, `user_id = 3`)  
> **Hai email nhận hóa đơn kiểm thử (Allowlist)**:
> - **Test Tenant 01**: `Đào Duy Ninh` — `duyning28012004@gmail.com` (`user_id = 16`)
> - **Test Tenant 02**: `Duy Ninh` — `ninhddhe186113@fpt.edu.vn` (`user_id = 18`)

---

## 1. An toàn dữ liệu & Thiết lập thanh toán thử nghiệm

- **Bản sao lưu trước khi reset**: `backups/hlrcs_backup_20261129_015805.sql` (`237.631.831 bytes`, đã xác minh đọc được `86 CREATE TABLE` và `114 INSERT INTO`).
- **Dữ liệu bảo toàn 100%**: `users (10)`, `properties (2)`, `room_types (3)`, `rooms (16)`, `banks (76)`, `services (1)`, `service_categories (5)`, `capabilities (5)`, `user_capabilities (5)`. Không thay đổi ID, giá phòng gốc, mật khẩu hay phân quyền của bất kỳ tài khoản nào.
- **Tài khoản nhận tiền thử nghiệm (KHÔNG chuyển khoản tiền thật)**:
  - **Nhà trọ An Khang (`property_id = 1`)**: dùng tài khoản mặc định (`UPLOADED_QR`, ảnh `nesthub-test-qr-default.png` mã hóa chuỗi cảnh báo `"NESTHUB-TEST-QR-DEFAULT | KHONG CHUYEN TIEN"` — **không phải mã VietQR ngân hàng thật**).
  - **Nhà trọ Minh Phúc (`property_id = 2`)**: dùng tài khoản riêng của nhà trọ (`UPLOADED_QR`, ảnh `nesthub-test-qr-custom.png` mã hóa chuỗi cảnh báo `"NESTHUB-TEST-QR-PROP2 | KHONG CHUYEN TIEN"`).
  - Ngoài ra có 1 tài khoản nhập thủ công ở trạng thái **Ngừng sử dụng** (`TEST TAI KHOAN THU CONG KHONG CHUYEN TIEN`) để kiểm thử giao diện thiết lập thanh toán.
- **Bảo vệ Email kiểm thử (`config/mysql-local.properties`)**:
  - `app.billing.email.test-mode=true` → mọi email gửi ra đều có tiền tố **`[TEST]`** và banner cảnh báo: **`ĐÂY LÀ HÓA ĐƠN KIỂM THỬ. VUI LÒNG KHÔNG CHUYỂN TIỀN.`**
  - `app.billing.email.allowlist=duyning28012004@gmail.com,ninhddhe186113@fpt.edu.vn` → mọi địa chỉ ngoài allowlist bị chặn hoàn toàn ở backend.
  - `app.billing.email.send-payment-confirmation=true` → tự động gửi **Email Loại 4 (Xác nhận đã nhận thanh toán)** khi chủ trọ xác nhận thanh toán trên giao diện.
  - Quá trình reset/seed **không tự động gửi bất kỳ email nào** (`room_bill_notification_logs = 0`).

---

## 2. Bảng Mapping Toàn Bộ 16 Scenario Kiểm Thử (Theo Phòng Thực Tế)

### Nhà trọ 1: **Nhà trọ An Khang** (`property_id = 1`) — Điện `3.500 đ/kWh`, Nước đồng hồ mặc định `15.000 đ/m³`

| Mã | Phòng (`roomId`) | Người thuê & Email | Contract ID | Chu kỳ | Invoice ID | Loại hóa đơn | Kỳ xem chính | Trạng thái | Phải thu / Đã thu / Công nợ (VNĐ) |
|---|---|---|---:|---|---:|---|---|---|---|
| **SC-01** | **P.101** (`3`) | Đào Duy Ninh<br>`duyning28012004@gmail.com` | `11` | Mỗi 3 tháng (kèm PDF mẫu) | `#19` | `RENT_AND_SERVICE` | `2026-11` (HĐ gốc `2026-10`) | **Đã đóng trước** (`2026-11` & `2026-12`) + **Sẵn sàng ĐN** (`2026-11`) | `7.050.000` / `7.050.000` / `0`<br>(ĐN `2026-11`: `645.000`) |
| **SC-02** | **P.102** (`4`) | Đào Duy Ninh<br>`duyning28012004@gmail.com` | `12` | Hằng tháng (+3 dịch vụ: Internet, Vệ sinh 2 người, Gửi xe) | — (Sẵn sàng tạo) | `RENT_AND_SERVICE` & `UTILITIES` | `2026-11` | **Đến kỳ lập hóa đơn** (cả 2 tab — Test gửi Gmail) | Phòng+DV: `2.520.000` / `0` / `2.520.000`<br>ĐN: `380.000` (Nước theo người 2×50k) |
| **SC-03** | **P.103** (`5`) | Duy Ninh<br>`ninhddhe186113@fpt.edu.vn` | `13` | Mỗi 3 tháng | `#27` (Q1 nợ), `#28` (ĐN) | `RENT_AND_SERVICE` + `UTILITIES` | `2026-11` | **Nợ kỳ cũ (`4.050.000đ`) + Đến kỳ Q2 mới** + ĐN chưa gửi email FPT | Q1: `7.050.000` / `3.000.000` / `4.050.000`<br>ĐN `#28`: `475.000` (`NOT_SENT`) |
| **SC-04** | **P.104** (`14`) | Đào Duy Ninh<br>`duyning28012004@gmail.com` | `14` | Mỗi 3 tháng | `#29` | `RENT_AND_SERVICE` | `2026-11` (HĐ gốc `2026-10`) | **Chờ xác nhận** (`1 PENDING`, `1 REJECTED`) + **Thiếu chỉ số điện** | `10.050.000` / `0` / `10.050.000` |
| **SC-05** | **P.105** (`15`) | Duy Ninh<br>`ninhddhe186113@fpt.edu.vn` | `15` | Phòng **3 tháng** · Dịch vụ **1 tháng** | `#30` (Q1 đã đóng) | `RENT_AND_SERVICE` + `UTILITIES` | `2026-11` | **Phòng đã đóng trước + Lập HĐ dịch vụ lẻ (`220k`)** + Điện `0 kWh`, Nước cố định `30k` | Dịch vụ lẻ: `220.000`<br>ĐN: `30.000` |
| **SC-06** | **P.106** (`16`) | Đào Duy Ninh<br>`duyning28012004@gmail.com` | `16` | Mỗi 2 tháng | `#32` | `RENT_AND_SERVICE` | `2026-11` | **Quá hạn (`OVERDUE`) + Gửi email lỗi (`FAILED`)** + ĐN chưa chốt (`SAVED`) | `6.600.000` / `0` / `6.600.000` |
| **SC-07** | **P.203** (`6`) | Duy Ninh<br>`ninhddhe186113@fpt.edu.vn` | `17` | Mỗi 6 tháng (qua năm mới, không dịch vụ) | `#33` | `RENT_AND_SERVICE` | `2026-11` (HĐ gốc `2026-09`) | **Đã đóng trước 6 tháng** (đến `28/02/2027`) + ĐN `2026-11` đã thanh toán | `13.200.000` / `13.200.000` / `0` |
| **SC-08** | **P.204** (`7`) | Đào Duy Ninh<br>`duyning28012004@gmail.com` | `18` | Mỗi 12 tháng (1 năm, qua năm mới) | `#35` | `RENT_AND_SERVICE` | `2026-11` (HĐ gốc `2026-10`) | **Thanh toán một phần** (`paidThroughDate = Chưa có`) | `26.400.000` / `10.000.000` / `16.400.000` |
| **SC-09** | **P.302** (`17`) | Duy Ninh<br>`ninhddhe186113@fpt.edu.vn` | `19` | Hằng tháng (bắt đầu ngày 15) | `#37` (Nháp), `#36` (Hủy) | `RENT_AND_SERVICE` | `2026-11` | **Bản nháp (`DRAFT`)** tại `2026-11` + **Đã hủy (`CANCELLED`)** tại `2026-10` | `3.200.000` / `0` / `0` (nháp) |
| **SC-10** | **P.303** (`18`) | — (Phòng trống) | `20` (TERMINATED) | Đã trả phòng giữa kỳ (`15/09/2026`) | `#38` (lịch sử `2026-09`) | `UTILITIES` (lịch sử) | `2026-11` / `2026-09` | **Phòng trống (`VACANT`)** | `202.500` / `202.500` / `0` |

### Nhà trọ 2: **Nhà trọ Minh Phúc** (`property_id = 2`) — Điện `3.500 đ/kWh`, Nước theo người `50.000 đ/người`

| Mã | Phòng (`roomId`) | Người thuê & Email | Contract ID | Chu kỳ | Invoice ID | Loại hóa đơn | Kỳ xem chính | Trạng thái | Phải thu / Đã thu / Công nợ (VNĐ) |
|---|---|---|---:|---|---:|---|---|---|---|
| **SC-11** | **EX2510.301** (`8`) | Đào Duy Ninh<br>`duyning28012004@gmail.com` | `21` | **Chưa thiết lập chu kỳ** | — | `RENT` thiếu cấu hình / `UTILITIES` sẵn sàng | `2026-11` | **Thiếu cấu hình (`MISSING_CONFIGURATION`)** + ĐN sẵn sàng (`415.000đ`) | ĐN: `415.000` / `0` / `415.000` |
| **SC-12** | **EX2510.302** (`9`) | Duy Ninh<br>`ninhddhe186113@fpt.edu.vn` | `22` | Mỗi 3 tháng (sắp hết hạn `15/12/2026`) | — | `RENT_AND_SERVICE` | `2026-11` | **Đến kỳ lập hóa đơn (Hết hạn giữa chu kỳ — tính theo tỷ lệ)** | `3.561.290` (1 tháng + 15/31 tháng 12) |
| **SC-13** | **EX2510.303** (`10`) | Đào Duy Ninh<br>`duyning28012004@gmail.com` | `23` | Hằng tháng (bắt đầu cuối tháng `31/08/2026`, `dueDay=31`) | — | `RENT_AND_SERVICE` & `UTILITIES` | `2026-11` | **Sẵn sàng lập hóa đơn** + Đổi số người `1 → 2` (Nước `50k → 100k`) | Phòng: `2.400.000`<br>ĐN: `380.000` |
| **SC-14** | **EX2510.401** (`11`) | Duy Ninh<br>`ninhddhe186113@fpt.edu.vn` | `24` | Hằng tháng (vừa nhận khách `01/11/2026`) | — | `RENT_AND_SERVICE` | `2026-11` | **Vừa nhận khách** + Điện nước **Không áp dụng (`0đ`)** | Phòng: `2.400.000` / `0` / `2.400.000` |
| **SC-15** | **EX2510.402** (`12`) | Đào Duy Ninh<br>`duyning28012004@gmail.com` | `25` | **Đã đổi chu kỳ: 3 tháng → 1 tháng** (Gia hạn) | `#39` (3m), `#40` (1m) | `RENT_AND_SERVICE` | `2026-11` | **Sẵn sàng lập hóa đơn 1 tháng** (chu kỳ mới sau đổi chu kỳ) | `2.400.000` / `0` / `2.400.000` |
| **SC-16** | **EX2510.403** (`13`) | — (Phòng trống) | — | Chưa có hợp đồng | — | — | `2026-11` | **Phòng trống (`VACANT`)** — Test tạo hợp đồng mới | `0` |

---

## 3. Hướng dẫn thao tác kiểm thử nhanh trên giao diện (Host Portal)

1. **Kiểm thử Chu kỳ 3 tháng Đã đóng trước & Chống trùng doanh thu (`SC-01` — `P.101`, Nhà trọ An Khang)**:
   - Vào **Hóa đơn & công nợ** → chọn **Nhà trọ An Khang** → tháng **`2026-11`**.
   - Quan sát dòng **P.101**: hiện badge xanh **`Đã đóng trước`**, `Đã TT đến: 31/12/2026`, `Kỳ tiếp theo: 01/01/2027`, checkbox bị khóa (không chọn tạo trùng được), có nút **Xem hóa đơn gốc** (mở hóa đơn `#19` kỳ `10/2026` với 2 giao dịch thanh toán tổng `7.050.000đ`).
   - Kiểm tra KPI tháng `2026-11`: **Phát hành trong tháng** và **Tiền thực thu trong tháng** KHÔNG cộng lại `7.050.000đ` của tháng `10/2026`; thẻ KPI hiển thị số **phòng đã đóng trước**.
   - Chuyển sang tab **Tiền điện & nước** → dòng **P.101** vẫn hiển thị Điện `1.200 → 1.350 kWh = 525.000đ`, Nước `100 → 108 m³ = 120.000đ`, tổng `645.000đ` → bấm **Tạo & gửi** để lập hóa đơn điện nước độc lập!
   - Đổi tháng trên thanh chọn kỳ sang **`2026-12`** (vẫn `Đã đóng trước`) và **`2027-01`** (chuyển sang **`Đến kỳ lập hóa đơn`** cho chu kỳ mới `01/01/2027 – 31/03/2027`, `7.050.000đ`).

2. **Kiểm thử gửi 4 loại Email thực tế tới Gmail & FPT**:
   - **Email Loại 1 (Tiền phòng & dịch vụ → Gmail)**: Nhà trọ An Khang → tháng `2026-11` → tab **Tiền phòng & dịch vụ** → dòng **P.102 (`SC-02`)** → bấm **Tạo & gửi** → kiểm tra hộp thư `duyning28012004@gmail.com` (`[TEST] [NestHub] Hóa đơn tiền phòng & dịch vụ - Phòng P.102 - Tháng 11/2026`, kèm QR thử nghiệm & cảnh báo không chuyển tiền).
   - **Email Loại 2 (Tiền điện & nước → FPT)**: Nhà trọ An Khang → tháng `2026-11` → tab **Tiền điện & nước** → dòng **P.103 (`SC-03`, hóa đơn `#28`)** → bấm **Gửi email** → kiểm tra hộp thư `ninhddhe186113@fpt.edu.vn` (`[TEST] [NestHub] Hóa đơn điện nước - Phòng P.103 - Tháng 11/2026`).
   - **Email Loại 3 (Gửi lại & Nhắc thanh toán → Gmail)**: Nhà trọ An Khang → tháng `2026-11` → tab **Tiền phòng & dịch vụ** → dòng **P.106 (`SC-06`, hóa đơn `#32`)** → bấm **Gửi lại email**, sau đó bấm biểu tượng chuông **Gửi email nhắc thanh toán** (`[TEST] [NestHub] Nhắc thanh toán hóa đơn - Phòng P.106`).
   - **Email Loại 4 (Xác nhận đã nhận thanh toán → Gmail)**: Nhà trọ An Khang → tháng `2026-11` → mở chi tiết hóa đơn gốc **`#29` (P.104 — `SC-04`)** hoặc **`#35` (P.204 — `SC-08`)** → duyệt minh chứng / bấm **Thu tiền** → hệ thống tự động gửi `[TEST] [NestHub] Xác nhận đã nhận thanh toán - #029` về `duyning28012004@gmail.com`.

3. **Kiểm thử Dịch vụ chu kỳ ngắn hơn tiền phòng (`SC-05` — `P.105`)**:
   - Tại tháng `2026-11`, dòng **P.105** hiển thị `Phòng đã đóng trước` đồng thời có nút **Lập HĐ dịch vụ** (`220.000đ` = Internet `100k` + Gửi xe `120k`, tiền phòng `0đ`).

---

## 4. Lệnh chạy lại Reset, Seed & Kiểm tra toàn vẹn (Windows PowerShell)

Chạy tại thư mục `Code\HL-RCS\HL-RCS`:

```powershell
# 1. Xem trước phạm vi bảng & số bản ghi (KHÔNG thay đổi dữ liệu)
powershell -ExecutionPolicy Bypass -File .\scripts\billing-test-data.ps1 -Mode DRY_RUN

# 2. Tự động backup mysqldump -> Reset dữ liệu nghiệp vụ -> Seed lại toàn bộ 16 scenario -> Verify
powershell -ExecutionPolicy Bypass -File .\scripts\billing-test-data.ps1 -Mode RESET_AND_SEED

# 3. Chạy lại với ngày tham chiếu cố định (tái lập dữ liệu chính xác)
powershell -ExecutionPolicy Bypass -File .\scripts\billing-test-data.ps1 -Mode RESET_AND_SEED -ReferenceDate 2026-11-29

# 4. Chỉ seed (idempotent: nếu dữ liệu đã có sẽ tự bỏ qua, không tạo trùng)
powershell -ExecutionPolicy Bypass -File .\scripts\billing-test-data.ps1 -Mode SEED_ONLY

# 5. Chỉ reset sạch dữ liệu nghiệp vụ (tự động backup trước khi xóa)
powershell -ExecutionPolicy Bypass -File .\scripts\billing-test-data.ps1 -Mode RESET_ONLY

# 6. Kiểm tra toàn vẹn dữ liệu hiện có (15 quy tắc toàn vẹn)
powershell -ExecutionPolicy Bypass -File .\scripts\billing-test-data.ps1 -Mode VERIFY_DATA
```

---

## 5. Hướng dẫn phục hồi Backup MySQL nếu cần

```powershell
$mysql = "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"
$env:MYSQL_PWD = "<DB_PASSWORD_TRONG_config_mysql-local.properties>"
Get-Content "Code\HL-RCS\HL-RCS\backups\hlrcs_backup_20261129_015805.sql" -Raw | & $mysql -h 127.0.0.1 -P 3306 -u root
```
