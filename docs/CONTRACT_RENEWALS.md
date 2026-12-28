# Gia hạn hợp đồng và mở nhận cọc lượt thuê tiếp theo

Luồng ngày 22/12/2026. Chưa triển khai lên staging hoặc xác minh SMTP thật.

- Hợp đồng `ACTIVE` phải thuộc chủ trọ hiện tại, khớp đợt thuê đang hoạt động.
  Mốc nhắc là **ngày kết thúc trừ một tháng lịch, 08:00 giờ Việt Nam** (31/03 →
  28/02 hoặc 29/02). Khi nâng cấp, hợp đồng đã vào cửa sổ này được nhắc ngay;
  không gửi cho hợp đồng đã hết hạn/đóng. Hợp đồng tạo từ hệ thống, upload hay
  quản lý từ Sheets dùng chung kiểm tra này.
- Email lấy từ email nhận hóa đơn của đợt thuê, sau đó email người thuê trong
  snapshot hợp đồng/Sheets. Không suy đoán email qua số điện thoại hoặc chủ trọ.
  Thiếu email hợp lệ: báo chủ trọ bổ sung ở Hóa đơn & công nợ; **không tự mở phòng**.
- Gửi bằng cấu hình JavaMail/BillingEmailService hiện có, giữ allowlist/test mode.
  Hai nút email mở `/contracts/renewal#token=...&choice=...`; trang yêu cầu bấm xác
  nhận cuối cùng. GET hoặc POST `/open` không ghi nhận quyết định, tránh trình quét
  liên kết email xác nhận hộ người thuê.
- **7 ngày tính từ khi SMTP chấp nhận email**, không phải lúc tạo job. Chưa có
  webhook bounce/delivery từ nhà cung cấp email: SMTP nhận thư chưa bảo đảm người
  thuê đã nhận/đọc. Lỗi gửi được thử lại có backoff, chưa bắt đầu hạn phản hồi.
- `RENEW_REQUESTED`: chỉ ghi nhận ý định, thông báo chủ trọ qua chuông/push hiện
  có để liên hệ hoàn tất hợp đồng. Không tự gia hạn, sửa giá, đóng hợp đồng hay
  tạo khoản thu. Chặn công khai phòng đang thuê/nhận cọc khác trong luồng QR.
- `DECLINED` hoặc `NO_RESPONSE`: thông báo chủ trọ, cho **chủ trọ tự bật công khai**
  trong Danh sách phòng. Không tự bật công khai khi hết hạn phản hồi. Khi lên lịch
  lời mời mới, cờ công khai cũ của phòng đang thuê được tắt để tránh tự nhận khách
  kế tiếp ngay khi được phép. Nhà trọ vẫn phải ACTIVE, được duyệt, không yêu cầu
  xác minh lại; chủ tài khoản ACTIVE, đúng sở hữu và gói được phép nhận cọc.
- QR xem phòng chỉ hiển thị phòng trống hoặc phòng đang thuê có kết quả cho phép
  ở trên, hợp đồng chưa hết hạn và không có hợp đồng tương lai. Thay thế điều kiện
  cũ cố định còn tối đa 7 ngày. Phòng sắp trống vẫn hiển thị số ngày còn lại; nhận
  cọc tiếp theo giữ nguyên người thuê, hợp đồng, điện nước và công nợ hiện tại.

## Lưu trữ và đồng thời

`contract_renewals` là snapshot riêng tư, một dòng mỗi hợp đồng: contract/room/owner/
tenancy, ngày kết thúc, email, trạng thái, nonce/hash token, lịch gửi, thời điểm gửi,
hạn phản hồi, phản hồi, lease gửi và số lần thử. Không đưa entity này vào API public.
Token HMAC-SHA256 có domain separator và nonce ngẫu nhiên, lưu hash; sinh lại cùng
liên kết khi retry mà không lưu bearer token rõ. Khóa dùng cấu hình `app.jwt.secret`
hiện có. Liên kết đã gửi được kiểm tra bằng hash lưu trong DB và giữ nguyên hạn;
job retry sinh token theo khóa hiện tại và cập nhật hash trước khi gửi lại. Không
đưa JWT vào URL.

Ghi nhận phản hồi dùng khóa phòng chung với tạo/xác nhận cọc và công khai, sau đó
khóa và refresh lời mời. Gửi lại cùng quyết định chỉ trả biên nhận; quyết định đối
nghịch bị từ chối. Đổi tenant/email/ngày kết thúc/chủ sở hữu hoặc đóng hợp đồng
làm liên kết cũ vô hiệu. Nếu đã có cọc khác, không nhận quyết định trái ngược.

`ContractRenewalWorker` dùng một `SingleDueWakeup`, index `(next_due_at,contract_id)`.
Claim gửi có lease 5 phút, thực hiện SMTP ngoài transaction, commit kết quả chỉ
khi claim/nonce vẫn khớp. Sự kiện hợp đồng/email billing **AFTER_COMMIT** tính lại
lịch bằng transaction mới; thông báo và outbox realtime commit cùng quyết định.
Khởi động và đối chiếu thưa mỗi giờ sửa job bị bỏ sót; không có polling client hoặc
quét hạn mỗi giây. SQL lấy id ứng viên có phân trang; chỉ đọc snapshot đầy đủ trong
job, không gắn N+1 vào API danh sách phòng công khai.

SMTP không hỗ trợ exactly-once: nếu tiến trình dừng sau khi gửi nhưng trước khi
lưu kết quả, retry có thể gửi lại cùng lời mời. Quyết định, thông báo kết quả và
chuyển trạng thái trong DB vẫn được chống trùng. Khi có nhiều instance, claim DB
chặn gửi đồng thời trong lease; giới hạn timeout SMTP phải ngắn hơn lease 5 phút.
SSE vẫn dùng hạ tầng/phạm vi hiện có, không thêm broker hay payload chứa hợp đồng.

## API và vận hành

- `POST /api/contract-renewals/open` `{token}`: dữ liệu tối thiểu để phản hồi;
  không trả email, CCCD, nội dung hợp đồng. Không cần đăng nhập, cần token hợp lệ.
- `POST /api/contract-renewals/respond` `{token,decision:"RENEW"|"DECLINE"}`.
- `GET /api/host/rooms/{roomId}/renewal`: chỉ chủ sở hữu hiện tại.
- Header `Cache-Control: no-store`, `Referrer-Policy: no-referrer`; token nằm trong
  fragment, không nằm trong request URL. Sau xác nhận, web xóa fragment khỏi URL.
- Trang xác nhận vẫn mở khi phiên tài khoản đang tải, lỗi hoặc tài khoản cần đổi
  mật khẩu; chỉ token lời mời quyết định quyền phản hồi. Không bỏ bảo vệ các trang
  quản lý hoặc API dùng tài khoản.
- UI trạng thái ở hồ sơ người thuê và trình đọc hợp đồng đang hiệu lực. Dùng chung
  SSE hiện có, chỉ fetch khi mở màn hoặc có sự kiện liên quan; không thêm timer.
- `app.public-base-url`: HTTPS frontend công khai (cùng domain Cloudflare dùng
  đặt cọc), được kiểm tra khi gửi; không fallback localhost. Cần cập nhật khi đổi
  tunnel. Email đã gửi giữ domain cũ; cần domain ổn định cho lời mời kéo dài 7 ngày.
- `app.contract-renewal.enabled` (mặc định true): bật/tắt worker nhắc/tính hạn.
  Khi tắt, không tự quay lại mở nhận cọc phòng đang thuê theo luật 7 ngày cũ;
  giữ chặn để tránh nhận cọc trùng với người muốn gia hạn. Lời mời đã gửi vẫn có
  thể phản hồi trước deadline. `app.contract-renewal.reconcile-delay=PT1H`.
- Khi `ddl-auto=update` đang bật, Hibernate tạo bảng/index. Với môi trường quản lý
  schema thủ công, chạy [migration](../sql/migrations/20261222_contract_renewals.sql)
  trước khi chạy phiên bản mới. Chưa thực thi migration trên MySQL thật.

Giới hạn: email yêu cầu bên nhận bảo vệ liên kết cá nhân, chưa xác minh OTP bổ sung.
Người thuê thay đổi quyết định sau khi đã xác nhận cần liên hệ chủ trọ để xử lý
hợp đồng; không tự rút cọc hoặc hoàn tiền. Luồng hợp đồng gia hạn pháp lý tiếp tục
qua quy trình hợp đồng hiện có; không thêm chức năng ký gia hạn tự động.

## Kiểm tra local ngày 22/12/2026

- H2: `ContractRenewalWorkflowTests` 14/14, `RentalContractTests` 25/25 đạt.
  Bao gồm phản hồi đồng thời, rollback, claim/reclaim gửi, phản hồi lặp, email thay
  đổi, hết hạn, kiểm tra sở hữu và giữ nguyên đợt thuê cũ khi nhận cọc tiếp theo.
- `pnpm test`: 595/595 đạt. `pnpm build` và `mvn -DskipTests package` thành công.
  Build frontend vẫn cảnh báo một số chunk lớn có sẵn.
- Bộ kiểm tra ký hợp đồng cô lập sender mời nhóm nhà trọ để không trộn hai hộp
  thư giả lập; không đổi hành vi gửi lời mời nhóm trong production.
- Chưa xác minh trên trình duyệt, MySQL thật, SMTP thật hoặc domain tunnel đang
  chạy. Không có email thật hay giao dịch thật được gửi/tạo trong quá trình kiểm tra.
