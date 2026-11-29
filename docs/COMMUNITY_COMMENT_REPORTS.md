# Báo cáo và gỡ bình luận Community

Cập nhật 2026-11-29. Bình luận và phản hồi vẫn được công khai ngay sau khi qua
validation. Không tự động tiền kiểm mọi bình luận và chưa tích hợp AI cho báo cáo
bình luận. Luồng AI hỗ trợ báo cáo bài viết vẫn tách riêng.

## Nội dung đã bị tác giả xóa

Admin vẫn thấy snapshot bình luận và bản lưu chữ của bài viết, kèm nhãn
**Bình luận đã bị xóa** / **Bài viết đã bị xóa**. Không phục hồi ra public và không
cho gỡ lần nữa; có thể đóng các báo cáo đang chờ. Bản lưu bài gồm tiêu đề, mô tả,
giá, thông tin liên hệ và định dạng, không sao lưu ảnh/video gốc. UI ghi rõ media
đã xóa không còn khả dụng. Snapshot chỉ trả qua API Admin.

Report và CommunityCommentReport thêm postSnapshot (MEDIUMTEXT), được ghi khi gửi
báo cáo. Trước khi tác giả xóa bài, cùng giao dịch sẽ điền snapshot còn thiếu cho
báo cáo cũ. Nội dung đã xóa trước lần nâng cấp này mà chưa có snapshot không thể
khôi phục; vẫn giữ tiêu đề và snapshot bình luận/bằng chứng đã có.

## Thành viên

- Menu ba chấm của bình luận người khác có **Báo cáo bình luận**; khách được mời
  đăng nhập. Không cho báo cáo bình luận của chính mình.
- Chỉ tài khoản ACTIVE được gửi khi bài đang APPROVED và bình luận chưa bị gỡ.
- Một thành viên chỉ gửi một lần cho mỗi commentId, kể cả báo cáo đã đóng.
- Chọn FRAUD, SPAM, INAPPROPRIATE, MISLEADING hoặc OTHER. Mô tả tối đa 1.000
  ký tự, bắt buộc khi chọn OTHER. Không thu thập ảnh bằng chứng ở luồng này;
  server lưu bản chụp nội dung bình luận cùng thời điểm sửa lúc gửi báo cáo.
- Người gửi chỉ nhận xác nhận thành công, không có API đọc kết quả/danh tính
  người xử lý. Nội dung báo cáo và bản chụp chỉ Admin truy cập được.

`POST /api/community/posts/{postId}/comments/{commentId}/reports`
nhận JSON `{reason, details}`, trả receipt `{id, createdAt}`.

## Admin

Route `/admin/community/comment-reports` gộp theo bài viết: mỗi postId chỉ có một
hàng, gồm số bình luận bị báo cáo, tổng lượt và số lượt đang chờ; 15 bài mỗi trang.
Bấm vào bài mở thẳng màn hình xem xét một bình luận và các báo cáo của nó
(`?post=...&id=...&review=1`), không qua trang danh sách bình luận trung gian.
Dropdown ngay trên màn hình xử lý cho phép chuyển bình luận trong cùng bài,
15 lựa chọn mỗi nhóm với nút chuyển nhóm. Link cũ chỉ có postId tự tìm báo cáo
phù hợp và mở review; nếu không còn OPEN thì có thể xem lịch sử ALL. Bộ đếm
trạng thái ở trang ngoài gồm số bài, số bình luận và số lượt báo cáo. Back về
thẳng danh sách bài viết, giữ trang và bộ lọc ban đầu.
Chi tiết hiển thị nội dung hiện tại, bản chụp của từng báo cáo, người gửi, lý do,
bộ lọc lý do có số đếm và kết quả xử lý.
Màn hình review dùng lại `CommunityFeedCard` và cây `CommunityPostComments` ở chế
độ chỉ đọc. Bình luận đang xét có nền/viền đỏ và nhãn, mở đúng trang gốc và nhánh
phản hồi. Admin đọc ngữ cảnh qua API riêng để vẫn xem được bài HIDDEN; public API
giữ nguyên giới hạn APPROVED. Cột quyết định dùng dropdown lý do và phần chi tiết
để giảm các chip/nội dung trùng lặp.

- `GET /api/admin/community/comment-reports?status=OPEN&page=0`
- `GET /api/admin/community/comment-reports/posts?status=OPEN&page=0`
- `GET /api/admin/community/comment-reports?postId=16&status=OPEN&page=0`
- `GET /api/admin/community/comment-reports/stats`
- `GET /api/admin/community/comment-reports/{id}`
- `GET /api/admin/community/comment-reports/context/{postId}/comments?page=0`
- `GET /api/admin/community/comment-reports/context/{postId}/comments?parentId=238&page=0`
- `POST /api/admin/community/comment-reports/{id}/decision`
  nhận `{action: HIDE_COMMENT | DISMISS, reason, version}`.

Lý do xử lý bắt buộc 10–1.000 ký tự; form có danh sách gợi ý và lý do khác.
Một quyết định đóng tất cả báo cáo OPEN của cùng bình luận: gỡ → RESOLVED,
bỏ qua → DISMISSED. Báo cáo đã đóng không xử lý lại. Quyết định, người xử lý,
thời điểm và `moderation_logs` được ghi cùng giao dịch.
Gộp danh sách theo bài không gộp quyết định: xử lý một bình luận không đóng các
báo cáo của bình luận khác trong cùng bài và không tự gỡ cả bài viết.

Gỡ là soft hide: lưu hiddenAt/hiddenBy/hiddenReason, public API chỉ trả thông báo
“Bình luận đã bị gỡ do vi phạm quy định cộng đồng.”, không trả nội dung cũ hoặc
lý do nội bộ. Giữ node và mọi phản hồi khác để không làm mất cây hội thoại.
Không cho sửa hoặc trả lời trực tiếp node đã gỡ; vẫn trả lời được phản hồi hợp lệ
bên dưới. Không thay đổi trạng thái bài viết. Thao tác xóa do tác giả thực hiện
giữ hành vi cũ (xóa bình luận gốc có thể xóa cả nhánh); báo cáo vẫn giữ bản chụp.

## Đồng thời và realtime

Mọi ghi bình luận/báo cáo/quyết định dùng khóa bài trước; báo cáo dùng current
locking reads và unique(comment_id,reporter_id). Hash version bao gồm nội dung,
updatedAt và hiddenAt. Bản admin đã xem bị sửa/xóa trước lúc quyết định trả 409;
không được ghi đè hoặc quyết định trên bản cũ. Hai quyết định đồng thời chỉ một
thành công; lần sau trả 409.

SSE `comment-reports` chỉ gửi cho Admin; `comments` công khai cập nhật node sau
khi gỡ. Sự kiện chỉ chứa ID, không mang nội dung/báo cáo/danh tính người gửi.

## Database và kiểm tra

Entity mới `CommunityCommentReport` tạo bảng `community_comment_reports`; các ID
bài/bình luận là tham chiếu mềm để giữ bằng chứng khi nội dung bị xóa. User reporter
và handler là FK. Entity Comment thêm hiddenAt, hiddenBy, hiddenReason nullable.
Với cấu hình local hiện tại `spring.jpa.hibernate.ddl-auto=update`, khởi động lại
backend để Hibernate tạo bảng/cột mới. Không sửa/xóa dữ liệu báo cáo bài viết.

`CommunityCommentReportTests` kiểm tra quyền, đầu vào, nhóm/phân trang, xử lý
đồng thời, sửa/xóa sau báo cáo, redaction và giữ phản hồi. Chạy kèm các kiểm thử
bình luận, báo cáo bài viết và thông báo để kiểm tra hồi quy.
