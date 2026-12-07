# Giờ rảnh, phản hồi người đặt và SMS nhắc chủ trọ — 2026-11-29

## Luồng web

Chủ trọ mở `/host/viewings`, chọn ngày/nhà trọ, chọn khoảng giờ rảnh và các lịch
phù hợp cần duyệt. **Áp dụng giờ rảnh** mở danh sách xem trước: các lịch được chọn
trong khoảng giờ được APPROVED; các lịch PENDING ngoài khoảng giờ nhận đề xuất.
Danh sách ngoài giờ lấy theo ngày/nhà trọ, không theo ô tìm kiếm hoặc trạng thái
đang lọc. Không tự tác động yêu cầu mới phát sinh ngoài snapshot đã xem trước.
Mỗi lượt tối đa 50 lịch duyệt và tổng cộng 100 lịch; không cắt bớt âm thầm.

Chủ trọ phải xác nhận đã đối chiếu phòng thực tế, có liên kết tới quản lý phòng.
Đây là xác nhận của chủ trọ, không phải bằng chứng hệ thống đã quan sát phòng thực tế.
Máy chủ vẫn kiểm tra VACANT + publicVisible khi duyệt, gửi đề xuất và khi khách đồng ý.
Lịch xem không giữ chỗ/không trừ phòng trống, không tự đổi trạng thái phòng.

Đề xuất chứa khoảng giờ và một giờ hẹn cụ thể là **đầu khoảng giờ rảnh**. Khoảng giờ
phải cùng ngày và bắt đầu cách hiện tại hơn 30 phút, tối đa 30 ngày tới (giờ Việt Nam).
Người đặt nhận thông báo và trả lời ngay trong phần Thông báo. Khối đề xuất và hai
nút trả lời không hiển thị trong chi tiết `/bookings`; danh sách lịch và hồ sơ có
liên kết **Mở thông báo để trả lời**. Hai lựa chọn trong thông báo:

- **Chấp nhận giờ mới**: đổi cùng request sang giờ đầu khoảng, APPROVED ngay,
  thông báo cả hai bên. Máy chủ kiểm tra quyền, revision, phòng còn công khai/trống,
  lịch trùng và thời hạn. Retry cùng kết quả đã thành công không tạo thêm thông báo.
- **Từ chối, chọn ngày khác**: CANCELLED yêu cầu cũ với lý do, thông báo chủ trọ,
  mở form gửi lịch mới. Không tự gửi lịch khi chưa chọn giờ/xác nhận form.

Đề xuất hết hạn trước giờ mới 30 phút. Trong khi chờ phản hồi, deadline này thay
deadline của giờ cũ, tránh hủy nhầm khi giờ cũ đã qua. Job tự hủy đề xuất hết hạn;
API từ chối xử lý ngay khi hết hạn kể cả job chưa chạy. Cập nhật/hủy lịch hay chủ trọ
từ chối đều vô hiệu đề xuất. Chủ trọ không được approve giờ cũ khi đang chờ khách trả lời.
Các thay đổi tiếp tục phát SSE sau commit cho đúng người đặt và chủ sở hữu.

## API bổ sung

- `POST /api/host/viewings/availability` (ROOM_HOST):
  `{from,to,approvals:[{bookingId,expectedScheduledDate,expectedOfferRevision}],offers:[...],vacanciesConfirmed:true}`.
  Các ID khác nhau, cùng ngày, đúng chủ; snapshot stale trả 409, toàn bộ transaction rollback.
- `POST /api/viewings/{id}/offer-response` (người đặt USER/ROOM_HOST):
  `{revision,accept:true|false}`. Không có `accept` trả 400; sai quyền trả 404.
- DTO lịch thêm `offerFrom`, `offerTo`, `offerExpiresAt`, `offerRevision`.
- Notifications thêm `TIME_OFFERED`, `OFFER_DECLINED`, `OFFER_ACCEPTED`.

Không đổi các endpoint tạo/cập nhật/hủy/duyệt đơn lẻ và `/batch-approval` cũ.
Unique notification chuyển thành `(booking_id,event_key,occurrence)` để lưu nhiều
đợt đề xuất mà vẫn tránh thông báo trùng; occurrence=0 với các event cũ.

## SMS nhắc chủ trọ

Khi tạo request mới, lưu một `viewing_sms_reminders` cùng transaction. Gửi lại cùng
request không sinh SMS nữa. Dispatcher lấy tối đa 20/lượt, khóa row và commit SENDING
trước khi gọi `EsmsSmsClient`; chỉ dùng SĐT tài khoản của **chủ sở hữu**, không dùng
contactPhone do người đặt nhập. Nội dung có link duyệt lịch và link cập nhật phòng.
Yêu cầu cập nhật giờ không tạo SMS mới; web/in-app vẫn cập nhật bằng SSE.

Lỗi SMS không rollback booking/thông báo. Trạng thái SENT nghĩa là provider tiếp nhận,
không chứng minh giao tới điện thoại. FAILED là không xác nhận gửi; SKIPPED khi thiếu
cấu hình/SĐT, account inactive hoặc lịch đã xử lý. Không tự retry lỗi/timeout; SENDING
còn lại sau crash là kết quả chưa rõ, không tự gửi lại để tránh trùng tin/tính phí.
Không lưu/log nội dung credentials hoặc lỗi thô của nhà cung cấp.

Tái sử dụng khóa, Brandname của eSMS hiện có. **Không dùng mẫu OTP để gửi nhắc lịch.**
Đặt cấu hình backend (hoặc file local được Git bỏ qua), restart backend:

```properties
app.viewing.sms-enabled=true
app.viewing.public-url=https://your-public-domain.example
app.viewing.sms-template=<mẫu được eSMS/nhà mạng chấp thuận, chứa {bookingId}, {viewingsUrl}, {roomsUrl}>
```

Biến môi trường tương ứng `VIEWING_SMS_ENABLED`, `VIEWING_PUBLIC_URL`,
`VIEWING_SMS_TEMPLATE`. URL phải HTTPS origin, không chứa token đăng nhập.
Khách bấm link phải đăng nhập; link không cấp quyền duyệt/cập nhật phòng.
Mặc định template/URL trống nên SKIPPED, không giả báo đã gửi. Cần mẫu được duyệt
và URL triển khai thực tế để bật gửi tin thật; chưa gửi SMS thật trong kiểm thử.

## Schema và kiểm thử

Migration thủ công: `sql/migrations/20261129_viewing_availability_offers.sql`.
Development `ddl-auto=update` thêm cột/bảng/index; `ViewingOfferSchema` bỏ index unique
hai cột cũ trên MySQL sau khi index ba cột đã có. Không sửa SQL tham chiếu lịch sử.

Kiểm thử H2/MockMvc: nghiệp vụ cũ, duyệt và đề xuất theo khoảng, phân quyền, stale
revision/snapshot, atomic rollback, hết phòng, hết hạn, cập nhật vô hiệu đề xuất,
hai lần đồng ý đồng thời, SMS chỉ một lượt gửi, lỗi/thiếu cấu hình/SĐT không mất request.
SMS trong test là mock, không dùng khóa thật. Browser dùng API giả lập để kiểm tra
layout/keyboard/tương tác; không chứng minh SMS đến thiết bị hoặc MySQL migration đã chạy.
