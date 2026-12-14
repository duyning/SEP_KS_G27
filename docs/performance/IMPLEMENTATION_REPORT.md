# Báo cáo triển khai realtime và truy vấn — 11/12/2026

Bổ sung 12/12/2026: [alarm đơn cho push/deadline và đối chiếu outbox 60 giây](SINGLE_WAKE_SCHEDULING.md).
Các số liệu baseline bên dưới giữ nguyên môi trường và thời điểm đo ban đầu.

## Phạm vi và trạng thái

Đã triển khai nền outbox/SSE/push, thay các cơ chế polling dữ liệu tìm thấy trên
web/mobile, tối ưu các truy vấn phòng/QR/dashboard/inbox và kiểm tra trên H2/local.
**Chưa đạt toàn bộ tiêu chí của nhiệm vụ.** Các phần còn thiếu được liệt kê riêng
ở cuối báo cáo; đặc biệt, chưa chuyển toàn bộ handler sang cập nhật item và chưa
chuyển danh sách phòng/hóa đơn sang keyset trên các giao diện hiện có.

Working tree có thay đổi SePay, hóa đơn, đặt cọc và tài liệu từ trước nhiệm vụ.
Các thay đổi đó được giữ lại. Không commit, push hoặc sửa dữ liệu MySQL thật.

## 1. Kiểm kê và bằng chứng đo

- [Kiểm kê trước khi sửa](REALTIME_MIGRATION.md): bảng màn/route/API/chu kỳ/nguồn sự kiện.
- [122 route trước](screen-requests-before.csv), [122 route sau](screen-requests-after.csv).
  Số request lúc mở màn và trong 5 phút của **từng route** vẫn là `NOT_MEASURED`.
  Test transport không thay thế phép đo browser/thiết bị từng màn.
- [Timer/AppState trước](timer-calls-before.csv), [sau](timer-calls-after.csv):
  có cả debounce, hủy request, toast, countdown và animation. Source hiện không
  còn `setInterval`, `refetchInterval`, `useInterval` trong web/mobile.
  Countdown dùng clock hiển thị chung qua requestAnimationFrame, không gọi API.
- [Job trước](scheduled-jobs-before.csv), [sau](scheduled-jobs-after.csv):
  danh sách từng khai báo `@Scheduled`. Heartbeat gateway chạy riêng mỗi 25 giây,
  chỉ kiểm tra hạn của grant trong bộ nhớ và gửi comment SSE, không truy vấn DB.

### Truy vấn HTTP localhost

Fixture H2 MySQL mode: 20 loại phòng, 80 phòng, 5 lượt warmup và 40 mẫu/endpoint.
Job được dừng trong phép đo. Không gửi tiền, email hay Expo push thật.

| Endpoint | SQL Hibernate trước → sau | SQL toàn bộ sau | p50 trước → sau (ms) | p95 trước → sau (ms) |
| --- | ---: | ---: | ---: | ---: |
| Public viewing-rooms | 246 → 5 | 5 | 69.0299 → 13.6748 | 104.1203 → 17.7284 |
| Host rooms, API tương thích | 130 → 10 | 10 | 124.8097 → 24.0046 | 177.2958 → 31.3865 |
| Host room-types | 127 → 10 | 10 | 92.8576 → 15.3401 | 192.6729 → 19.9437 |
| Host dashboard | 10 → 8 | 8 | 12.5922 → 9.1862 | 20.0109 → 12.1012 |
| Inbox rỗng | 5 → 3 | **5** | 7.2573 → 5.6786 | 8.6757 → 8.6571 |

**Cách đọc bộ đếm:** baseline trước chỉ dùng Hibernate statistics. Sau tối ưu,
inbox có thêm hai truy vấn JDBC; bộ đếm DataSource đo được tổng cộng 5 câu,
không phải 3. Không kết luận inbox giảm tổng SQL từ các số Hibernate. Lợi ích
đã triển khai ở inbox là đọc projection và giới hạn 21 dòng theo cursor, thay
việc tải toàn bộ lịch sử rồi lọc trong Java. Fixture rỗng chưa đo lợi ích với
hộp thư lớn. Bộ đếm DataSource cho baseline trước **chưa đo**.

Web và mobile quản lý phòng dùng `compact=true`: không lặp lại từng phòng trong
cả `rooms` và `roomTypes[].rooms`. Mẫu compact đo được 89.103 byte, p50 12.3483 ms,
p95 17.3983 ms, 10 câu SQL. API tương thích trước có 128.276 byte. Các trường
giá, phí, tiện ích, loại phòng và thông tin hợp đồng cần cho màn vẫn được giữ.

Số liệu gốc: [trước](query-baseline-before.json), [sau với bộ đếm JDBC](query-after-final.json).
`sqlMin/sqlMax` là Hibernate; `totalSqlMin/totalSqlMax` là DataSource.

Đo lại sau khi chạy backend tests:

```powershell
./scripts/performance/run-h2-baseline.ps1 -Output docs/performance/query-after-local.json
node scripts/performance/realtime-inventory.mjs --after
```

Script probe luôn khởi tạo H2 riêng; không lấy cấu hình DB của người dùng làm fixture.
ETag được kiểm tra sau quyền/visibility và hỗ trợ 304. ETag hiện tính từ DTO sau
truy vấn: giảm truyền JSON, **không** được tính là giảm SQL. Cache web tìm phòng
được invalidation theo sự kiện; mỗi lần mở/foreground vẫn đối chiếu máy chủ.
Không dùng TTL 45 giây cũ để bỏ qua việc kiểm tra trạng thái phòng.

### Độ trễ và kết nối lại

[Số liệu local commit → SSE](local-commit-to-sse.json) lấy từ 40 transaction và
thời điểm frame đến HTTP client. Đây là H2/local, không phải p95 staging hay Expo.
Test thực sự đóng stream 60 giây và xác minh replay theo thứ tự, không gọi API
danh sách từ HTTP client kiểm thử đó. Chưa có phép đo tương đương trên tất cả
component đang mount trong trình duyệt; một số component còn refetch danh sách
khi nhận sự kiện, được ghi rõ ở mục 6.

## 2. Thay đổi theo ưu tiên

| Ưu tiên | Đã thay đổi | Tác động | Rủi ro/giới hạn |
| --- | --- | --- | --- |
| P0 | Projection phòng công khai, metadata ảnh theo batch, projection hợp đồng, room mapping theo batch | Bỏ N+1 trên các API đã đo; không lấy blob ảnh hoặc JSON hợp đồng cho danh sách phòng | MySQL EXPLAIN và fixture lớn hơn chưa đo |
| P0 | Event log/outbox trong transaction; dispatcher sau commit; update trạng thái dispatch theo lô | Rollback không phát; giảm thao tác DB khi đánh dấu nhiều event | Fan-out chỉ cho một JVM |
| P0 | SSE chung, grant cookie HttpOnly, cursor theo scope, replay 15 phút | Không đưa JWT/receipt token vào URL; reconnect không cần vòng REST | Cần cấu hình forwarded headers tin cậy khi chạy HTTPS qua proxy |
| P0 | Bỏ các polling web/mobile đã kiểm kê, tự retry API đọc và vòng chờ store 50 ms | Không có timer client để lấy dữ liệu mới | Một số handler sự kiện còn đọc lại danh sách |
| P1 | Push metadata cho mobile, subscription chỉ khi focus, tải đúng booking/invoice/request/report đang mở | Không thêm SSE hoặc chat native; giảm tải toàn bộ HostStore | Expo device delivery chưa đo |
| P1 | Query/dashboard aggregate, inbox keyset + count riêng cho chuông, payload rooms compact, ETag | Giảm SQL và payload ở các endpoint đã đo | Keyset phòng/hóa đơn chưa triển khai |
| P1 | Deadline gói; index due cho booking/deposit/contract/SePay; Sheets webhook đánh thức worker sau commit | Job đọc hàng đến hạn; webhook Sheets có đối chiếu dự phòng theo giờ khi watch còn hiệu lực | SePay chưa xác nhận cấu hình webhook vẫn có đối soát server dự phòng |
| P1 | Drive message-number high-watermark theo channel; kiểm tra token/resource/expiration | Callback trùng hoặc cũ không đánh thức xử lý lần nữa | Callback legacy không có message-number chỉ được coalesce như trước |

Worker Python thu thập bài không được tăng tần suất. Phiên đăng nhập worker có nút
kiểm tra thủ công; callback realtime từ worker chưa được triển khai.

## 3. Danh mục và luồng sự kiện

```mermaid
flowchart LR
  S[Service nghiệp vụ] --> T[Transaction: dữ liệu + realtime_event_log]
  H[SePay / bank / payOS webhook] --> V[Xác thực và chống trùng hiện có]
  V --> S
  G[Drive callback: channel token + message number] --> D[Đặt next_sync_at sau xác thực]
  D --> W[Worker Sheets sau commit]
  W --> S
  T -->|AFTER_COMMIT| O[Dispatcher + due index dự phòng]
  O --> A[Gateway một JVM: kiểm tra scope]
  A --> E[Một SSE trên web]
  O --> P[Expo push: metadata riêng người nhận]
  P --> M[Màn mobile đang focus]
  E --> C[Áp dụng item hoặc invalidation theo màn]
  A --> R[Replay từ event log trong 15 phút]
```

Envelope cố định: `event_id`, `type`, `resource_id`, `version`, `scope`,
`occurred_at`. Version tăng đơn điệu theo scope; một thay đổi qua nhiều scope
có chung event UUID. Client so version theo scope/resource và bỏ event đã nhận.
Không có cột payload tự do trong event log. Push gồm `type`, `resource_id`,
`version`, `event_id`; tiêu đề/nội dung push là câu thông báo chung.

| Nhóm sự kiện | Resource | Người nhận |
| --- | --- | --- |
| room.availability.changed | Phòng | Chủ trọ; house scope khi phòng/nhà trọ công khai |
| room.type.updated / room.catalog.changed / room.inventory.changed | Loại phòng, `catalog` hoặc nhà trọ | Chủ trọ; public/house khi phù hợp. Invalidation toàn catalog không mang id hồ sơ riêng tư |
| deposit.updated / confirmed / expired | Đơn cọc | Chủ trọ và receipt scope đã chứng minh token |
| booking.updated | Lịch hẹn | Người thuê và chủ trọ của lịch |
| contract.updated / signed | Hợp đồng | Chủ trọ; người ký khi luồng ký xác định tài khoản |
| invoice.updated / issued / payment.recorded / paid | Hóa đơn | Chủ trọ; người thuê khi hóa đơn đã phát hành |
| utility.reading.recorded | Bản ghi điện/nước | Chủ trọ |
| service.application.updated | Hồ sơ | Người đăng ký và operations |
| service.listing.updated / catalog.changed | Dịch vụ hoặc `catalog` | Provider/operations; public theo điều kiện công khai |
| service.request.updated | Yêu cầu | Customer và provider |
| service.complaint.updated | Báo cáo | Reporter, provider, operations |
| service.rating.updated | Dịch vụ | Tác giả/provider; public khi dịch vụ công khai |
| community.post/comment/report.updated | Bài | Recipient/author, operations/admin hoặc public theo nguồn và visibility |
| message.created | Cuộc hội thoại | Hai người tham gia; không Expo chat native |
| notification.changed | Thông báo hoặc invalidation inbox | Đúng recipient |
| property.verification.updated | Hồ sơ nhà trọ | Chủ hồ sơ, staff cũ/mới được phân công, admin |
| host.application.updated | Hồ sơ chủ trọ | Người đăng ký và operations |
| host.plan.changed / usage.changed | Chủ trọ | Chủ trọ; admin cho thay đổi cấp gói |
| host.plan.catalog.changed | Gói | Public/admin; provider Free đối chiếu lại quyền |
| host.plan.purchase.updated | Đơn mua gói | Chủ trọ mua gói |
| sheet.updated / payment.connection.updated / payment.transaction.updated | Kết nối/tài nguyên liên quan | Chủ sở hữu |

Scope `operations` gồm STAFF và ADMIN. Quyền đọc/ghi nghiệp vụ được giữ ở endpoint;
việc nhận id sự kiện không cấp quyền truy cập DTO. Các nguyên tắc service owner,
không tự duyệt hồ sơ của mình, public snapshot và host ownership được giữ nguyên.

SSE grant có hạn 30 phút, cookie HttpOnly/SameSite=Strict/path=/api/live.
Heartbeat yêu cầu cấp lại grant khi hết hạn mà không đọc DB. Browser dùng
Last-Event-ID hoặc cursor đã lưu; quá 15 phút/1.000 event mỗi scope sẽ nhận
`reload.required`. Replay log giữ 24 giờ. Queue gửi chậm và session/scope đều có
giới hạn. Các con số này là cấu hình/giới hạn triển khai, không phải benchmark tải.

## 4. Kiểm thử

- Hồi quy H2: 432 test đạt ở lần chạy gồm billing, viewing, Sheets, service,
  host plan và admin. Sau thay đổi cuối, các nhóm liên quan được chạy lại riêng;
  không cộng các lượt chạy trùng thành một tổng mới.
- RealtimeDeliveryTests: HTTP SSE thật, cookie/receipt scope, user/operations/admin/
  public/house isolation, rollback, ghi đồng thời, thu hồi session, 60 giây mất
  kết nối, hết cửa sổ replay, ETag/ownership, inbox cursor và literal search,
  bài ẩn không phát public; thêm kiểm tra signal community riêng recipient.
- BillingSettingsAndWebhookTests xác minh webhook lặp không ghi tiền hoặc enqueue
  thêm sự kiện. RoomSheetSyncTests kiểm tra message-number trùng/cũ/sai secret.
- Frontend: 527 test đạt; có 5 phút mock idle không đọc API, một EventSource cho
  nhiều subscriber, cursor/version/scope, cookie bị chặn không tạo vòng cấp session,
  ETag 304 và đổi tài khoản không dùng lại cache riêng tư.
- Mobile: 61 test đạt ở nhóm host/viewing/realtime/service/community. Có kiểm tra
  push metadata, bỏ version cũ, focus/foreground, idle 5 phút và cleanup listener.
- Mobile lint: không còn lỗi sau khi tách template skill/generated files khỏi
  scope lint và khai báo môi trường Node cho script; còn hai warning unused biến
  ở login-view/global-loading có trước thay đổi realtime. TypeScript, build web
  và đóng gói JAR backend đã đạt sau sửa cuối. Lần package cuối chạy 13 test
  RealtimeDeliveryTests và 7 test gói chủ trọ, tổng 20 test đạt. Các nhóm này
  trùng với những lần chạy trước, không cộng thành một tổng hồi quy mới.

Chưa có staging/thiết bị theo xác nhận của người dùng: **MySQL EXPLAIN, p95
production, Expo delivery, thử mất mạng thực 60 giây và request từng route trên
thiết bị đều chưa đo**. Không suy ra chúng từ số liệu H2 hoặc từ mock timers.

## 5. Flag và cách vận hành

Các biến môi trường trong application.properties:

```text
NESTHUB_REALTIME_ENABLED
NESTHUB_REALTIME_ROOM / DEPOSIT / BOOKING / CONTRACT / INVOICE / UTILITY
NESTHUB_REALTIME_COMMUNITY / MESSAGE / SERVICE / HOST / PROPERTY
NESTHUB_REALTIME_SHEET / NOTIFICATION / PAYMENT
```

Mặc định true; chúng ánh xạ đến `app.realtime.enabled` và `app.realtime.flows.*`.
Tắt từng family khi rollout gặp lỗi; nghiệp vụ ghi DB, job hết hạn và endpoint
đọc vẫn chạy. Mở màn, foreground và làm mới thủ công là đường đối chiếu dự phòng.
Không khôi phục client polling, vì ràng buộc cứng của nhiệm vụ cấm giữ cơ chế đó.

DDL bổ sung nằm ở `sql/migrations/20261210_realtime_outbox.sql`: event log,
sequence scope, deadline, due/inbox indexes và Drive message-number. H2 tests
dùng JPA create-drop; script MySQL này **chưa được chạy trên MySQL**.

Không thêm Redis/broker. Chạy fan-out hiện tại với **một instance**. Trước khi
triển khai nhiều instance cần chọn fan-out dùng chung và kiểm tra claim/delivery
giữa các instance; event log SQL vẫn cần cho replay. Không coi trạng thái hiện
tại là đã hỗ trợ horizontal scaling realtime.

HTTPS qua Vite/proxy/Cloudflare cần cấu hình forwarded headers chỉ từ proxy tin
cậy; gateway lấy Secure theo request đã được Spring xử lý. Kiểm tra cookie Secure
trên môi trường HTTPS trước rollout. Không bật tin cậy forwarded header từ client
công khai chưa qua proxy được kiểm soát.

## 6. Phần chưa hoàn tất và quyết định tiếp theo

1. **Keyset phòng và hóa đơn trên UI/API hiện tại chưa triển khai.** Đã keyset
   inbox; community/chat có các luồng cursor hiện có. Các bảng phòng theo tầng,
   tổng số và chọn hàng loạt đang dùng snapshot trọn bộ. Cần chuyển đồng thời
   filter/sort/count/selection phía server và UI phân trang để giữ đủ hành vi.
2. **Chưa loại hết refetch danh sách khi có sự kiện.** QR và host booking/mobile
   invoice/request/report có cập nhật mục; các màn dùng useServiceLive, bảng
   phòng/hóa đơn và một phần inbox còn invalidation rồi tải lại danh sách.
   Vì vậy tiêu chí “reconnect không gọi API danh sách” mới được chứng minh ở
   transport/replay test, chưa đạt cho toàn bộ ứng dụng đang mount.
3. Cache catalog phía server theo version chưa triển khai. Cache web được
   invalidation và revalidate; ETag vẫn tính sau truy vấn. Chưa đo/tối ưu mọi
   endpoint billing/service/chat hoặc toàn bộ 122 route.
4. SePay/bank tiếp tục đối soát trong transaction webhook hiện có; fan-out/push
   đã tách khỏi request. Chưa chuyển mọi provider sang durable webhook inbox
   nhận nhanh rồi xử lý nặng bất đồng bộ. Cần quyết định SLA ACK/retry và kiểm
   chứng với provider trước thay đổi luồng tiền. SePay server fallback còn giữ
   cho kết nối chưa xác nhận webhook; không có client polling dự phòng.
5. Callback Drive có token và message-number theo
   [tài liệu Google Drive](https://developers.google.com/workspace/drive/api/guides/push).
   Google không gửi HMAC body ở giao thức này; không gọi token channel là chữ
   ký HMAC. Kiểm tra watch renewal và endpoint HTTPS thật trước rollout.
6. Các job đã được kiểm kê và tối ưu phần due liên quan; chưa chuyển toàn bộ
   các job cũ như phân công/AI/cleanup sang một cơ chế deadline thống nhất.
   Chưa có benchmark công suất outbox, connection limit hoặc nhiều instance.
7. Cần người phụ trách chốt: số instance, tải đồng thời, giới hạn page và cách
   chọn tất cả kết quả khi phân trang, cửa sổ replay/retention, cấu hình webhook
   thật và staging/thiết bị. Không có số liệu ước lượng cho các mục này.
