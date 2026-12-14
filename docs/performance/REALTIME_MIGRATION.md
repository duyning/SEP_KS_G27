# Kiểm kê và chuyển realtime sang đẩy — 10/12/2026

Kết quả triển khai, số liệu sau, sơ đồ, flag và các tiêu chí còn thiếu:
[Báo cáo 11/12/2026](IMPLEMENTATION_REPORT.md). Bản kiểm kê/baseline trước bên dưới
được giữ để đối chiếu; không xem nó là kết luận tất cả công việc đã hoàn thành.

## Trạng thái đo và giới hạn

Kiểm kê đối chiếu mã nguồn working tree nhánh VietNV, gồm các thay đổi đặt cọc/
SePay chưa commit có sẵn. Không dùng SYSTEM_OVERVIEW làm bằng chứng runtime.
Chưa sửa code ứng dụng tại thời điểm lưu kiểm kê/baseline trước.

- Mỗi route web trong screens.js (kể cả route Admin suy ra từ Staff), route QR
  riêng và mỗi file route Expo đều có dòng trong `screen-requests-before.csv`.
  Hai cột request lúc mở và 5 phút đứng yên **chưa đo**: chưa có bản ghi browser/
  thiết bị được phép trong môi trường này. Không thay bằng phép nhân từ chu kỳ.
- `timer-calls-before.csv` là danh sách nguồn đầy đủ từ tìm kiếm timer/AppState,
  gồm cả debounce, timeout hủy upload, countdown/OTP và animation không gọi API.
  Các loại này không được xem như polling dữ liệu chỉ dựa vào tên timer.
- `scheduled-jobs-before.csv` liệt kê từng khai báo @Scheduled và biểu thức.
- `query-baseline-before.json`: đo HTTP localhost + Hibernate statistics trên
  H2 MySQL mode, fixture 20 loại/80 phòng, 5 warmup + 40 request/endpoint. Đây
  **không** phải p95 MySQL/staging, không phải số liệu cho mọi màn hình.
- EXPLAIN MySQL, p95 commit → thiết bị, đo mạng ngắt 60 giây trên staging và số
  request 5 phút trên thiết bị: **chưa đo**. File báo cáo ghi trạng thái này rõ ràng.

## Polling dữ liệu đã xác nhận từ callback

| Màn/route | API hoặc service được gọi | Chu kỳ ở source trước | Dữ liệu | Sự kiện nguồn cần thay |
| --- | --- | --- | --- | --- |
| Chuông, /notifications, /bookings, /host/viewings, /host/rooms, /my-bills, hóa đơn chủ trọ | useViewingUpdates → callback loader từng màn | 15s + stream reconnect 2s | Lịch, badge, hóa đơn, phòng | booking.updated, notification.changed, invoice.*, room.* |
| Dịch vụ public/owner/staff/admin | useServiceLive → load/apply hiện có | 5s | Danh sách, hồ sơ, đánh giá, yêu cầu, báo cáo | service.*, notification.changed |
| Mọi màn host qua HostPlanProvider | GET /api/host/plan | 30s + timeout khi hết hạn | Quyền gói | host.plan.changed/expired |
| /host/plan | Danh mục gói public | 15s | Gói đang bán | host.plan.catalog.changed |
| /host/plan modal mua gói | GET /api/host/plan-purchases/{code} | 4s/8s; lỗi 6s | Trạng thái payOS | host.plan.purchase.updated từ webhook |
| /admin/host-plans | GET /api/admin/host-plans + overview | 15s | Gói/cấp gói | host.plan.catalog.changed, host.plan.changed |
| /viewing/:houseId | GET viewing-rooms; GET receipt có X-Receipt-Token | 15s; 3s | Tồn phòng, kết quả cọc | room.availability.changed, deposit.* |
| /host/rooms modal đơn cọc | GET /api/host/deposits | 5s | Các đơn cọc | deposit.* |
| /host/rooms hợp đồng hẹn ngày bắt đầu | hostApi.rooms | 30s khi có phòng tới hạn | Kích hoạt hợp đồng | contract.activated, room.availability.changed |
| /host/room-sheet | roomSheetApi.state | 15s khi đang liên kết | Kết quả sync | sheet.sync.completed/failed |
| /staff/verifications/detail và Admin tương ứng | staffApi.detail | 30s | Quyền phân công/trạng thái hồ sơ | property.verification.updated |
| BecomeHostPage cũ (kiểm kê cả file chưa chắc còn route) | hostApplicationApi.current | 30s khi chờ duyệt | Hồ sơ chủ trọ | host.application.updated |
| /staff/collected-posts, Admin tương ứng | worker auth/status qua backend | 2s khi mở cửa sổ đăng nhập | Phiên Python | worker callback có chứng thực; nếu chưa có, làm mới thủ công |
| Mobile host viewings | host.store.refreshViewingsOnly | 15s khi focus | Lịch chủ trọ | Expo signal booking.updated; mở/focus/foreground fetch có điều kiện |
| Mobile HostStore mutate | while loading + timeout 50ms, sau đó refresh mọi resource | Chờ vòng lặp; không phải API timer trực tiếp | Toàn bộ host store | Promise inflight + chỉ tải resource đang dùng |
| Community root stream | Fetch SSE, watchdog 15s, reconnect backoff | Kết nối lại gây resync toàn bộ | Community/chat/thông báo | Kết nối SSE dùng chung, cursor/replay, heartbeat không SQL |

## Ưu tiên và rủi ro

1. Đo trước/sau các endpoint phòng/QR/loại phòng. N+1 đã thấy: eligible/remaining/
   held theo từng phòng; summary loại phòng tải rooms/contracts/images theo loại.
   Dùng projection/batch, giữ nguyên public/ownership predicates. Rủi ro: quy tắc
   phòng sắp trống, hợp đồng scheduled, ảnh và snapshot công khai phải giữ đủ.
2. Event log/outbox có scope, cursor, heartbeat và replay 15 phút; một SSE root.
   Rủi ro: mất sự kiện khi rollback/restart, thay đổi quyền, replay lệch commit.
   Kiểm tra độc lập từng scope, idempotency và thứ tự commit.
3. Thay polling web bằng sự kiện tài nguyên, load lúc mở/foreground/manual.
   Flag tắt realtime quay về mở màn/foreground/manual, **không** bật lại polling
   vì ràng buộc cứng không cho giữ mã client hỏi dữ liệu theo chu kỳ.
4. Mobile nhận Expo signal chỉ mang type/id/version, fetch tài nguyên đang mở;
   không thêm native chat hoặc thư viện SSE chưa kiểm chứng. Push không bảo đảm
   giao tới mọi thiết bị, nên foreground/mở màn vẫn là đường đối chiếu bắt buộc.
5. Job hết hạn theo due_at có index; Sheets webhook ưu tiên, đối chiếu thưa.
   Không thay worker thu thập nguồn bằng worker nhanh hơn. Rà soát điều khoản
   nguồn là công việc riêng, không có kết luận pháp lý trong thay đổi này.

## Quyết định cần người phụ trách xác nhận trước triển khai production

- Số instance thực tế và yêu cầu giữ replay qua restart. Không giả định cần Redis;
  khi nhiều instance, phải có fan-out dùng chung (Pub/Sub) và event log để bù.
- Giới hạn page/payload trên client đang phụ thuộc dữ liệu trọn bộ theo tầng;
  keyset phải có UI load-more và không làm mất filter/floor totals.
- SePay cá nhân và Sheets đã cấu hình webhook công khai ở từng tài khoản chưa.
  Không ngắt đối soát dự phòng khi chưa xác nhận, cũng không tăng tần suất.
- Cửa sổ replay, retention, quyền scope và flag rollout; staging test thật cần
  tài khoản theo từng role/owner, thiết bị Expo development build và URL HTTPS.
- Môi trường đo MySQL/staging chưa được cấp trong task hiện tại; mọi kết quả H2
  phải ghi rõ, không suy ra cam kết p95 production.
