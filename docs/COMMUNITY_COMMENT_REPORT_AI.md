# AI hỗ trợ báo cáo bình luận

AI chỉ tư vấn cho Admin, không gỡ bình luận, đóng báo cáo, khóa tài khoản hoặc
thay đổi quyết định kiểm duyệt. Không dùng AI của bài viết để kết luận về bình
luận mà không xác định đúng đối tượng. Dùng chung transport/key/model Gemini,
nhưng prompt, schema, bộ quy tắc, bảng kết quả và công tắc là riêng.

## Cấu hình tại config/mysql-local.properties

```properties
COMMUNITY_AI_MODE=OFF
COMMUNITY_REPORT_AI_ENABLED=false
COMMUNITY_COMMENT_REPORT_AI_ENABLED=false
```

Đổi dòng cuối thành `true` để bật, khởi động lại backend. Cần GEMINI_API_KEY như
cấu hình AI hiện có; không đưa key vào frontend hoặc commit. Hai AI báo cáo luôn
là hỗ trợ; không có chế độ tự quyết định. Worker mặc định kiểm tra mỗi 3 giây,
mỗi lần nhận tối đa một báo cáo để phân tích. Báo cáo OPEN trước lúc bật cũng
được xem xét, quét theo ID và quay vòng, không chỉ 50 báo cáo đầu.

Tắt: không gọi Gemini và không hiển thị nhãn hoặc khối AI trên giao diện.
Khi chưa tải được cấu hình hoặc chưa có key, cũng không hiện nhãn chờ/lỗi AI.
Không xóa kết quả lịch sử trong database.
Thay đổi này không tự bật AI của môi trường local đang tắt.

Bảng mới được Hibernate tạo khi khởi động với `ddl-auto=update` như cấu hình
local hiện tại. Môi trường tự quản lý schema dùng migration
`sql/migrations/20261130_comment_report_ai.sql`. Không cần seed lại hoặc xóa
dữ liệu cũ. Bình luận/nhánh bị chủ bài ẩn không được gửi tới Gemini; nếu bị ẩn
trong lúc phân tích, kết quả bị bỏ qua.

## Dữ liệu và quy tắc COMMENT_REPORT_ASSIST_V1

Gửi: văn bản bình luận hiện tại, bản lưu lúc báo cáo, lý do/mô tả báo cáo, tiêu
đề/mô tả/thể loại bài, nội dung bình luận gốc/đích trả lời nếu còn được phép xem.
Không gửi riêng tên, tài khoản, email, số điện thoại của hồ sơ, private post
snapshot hoặc tài liệu người dùng. Nội dung văn bản vẫn có thể chứa dữ liệu cá
nhân do người dùng nhập; chính sách bảo mật phải bao phủ việc chuyển nội dung
này tới Gemini. Không gửi ảnh/video hoặc tự truy cập URL trong văn bản.

Mọi nội dung là dữ liệu không đáng tin; prompt cấm làm theo chỉ dẫn trong bình
luận/báo cáo, cấm suy diễn ảnh, danh tính hoặc lịch sử giao dịch chưa có dữ liệu.

1. THREATS_HARASSMENT: lời đe dọa, xúc phạm/quấy rối có mục tiêu rõ ràng.
2. EXPLICIT_SEXUAL: nội dung tình dục dung tục/chào mời rõ ràng trong ngữ cảnh.
3. ILLEGAL_TRADE: lời chào bán hàng hóa/dịch vụ bị cấm rõ ràng.
4. EXPLICIT_SCAM: thủ đoạn gian dối trực tiếp; cọc/giá thấp/URL/số điện thoại
   đơn lẻ chưa chứng minh lừa đảo.
5. SPAM: quảng cáo rác/lặp vô nghĩa nhìn thấy trong nội dung cung cấp; không
   xác nhận đăng trùng chỉ từ một bình luận.
6. UNVERIFIABLE_CLAIM: tranh chấp danh tính/đặt cọc/hàng hóa cần Admin xác minh.
7. INSUFFICIENT_EVIDENCE: thiếu bằng chứng/ngữ cảnh, AI không chắc, trích sai.
8. NO_VISIBLE_VIOLATION: chưa thấy vấn đề trực tiếp, không kết luận báo cáo sai.

Chỉ 1–5 cùng trích dẫn khớp chính xác bình luận HIỆN TẠI mới được SUGGEST_HIDE.
Vi phạm chỉ xuất hiện ở bình luận cha hoặc bản lưu cũ không đủ để gỡ bình luận
đang xem. Nếu bản lưu và hiện tại khác nhau, server hạ kết quả thành ADMIN_REVIEW.
Cáo buộc FRAUD/SPAM/MISLEADING không được tự kết luận SUGGEST_KEEP từ việc không
nhìn thấy vi phạm. AI phải trả đúng schema, tên quy tắc, giới hạn độ dài; kết
quả sai hoặc lỗi nhà cung cấp không gây quyết định tự động.

## Trạng thái và chống xung đột

Bảng `community_comment_report_analyses` giữ một hàng cho mỗi report ID, không
có FK tới comment để không cản luồng xóa. Lưu state, fingerprint SHA-256,
generation, model, rulesVersion, finding, recommendation, requestedAt/finishedAt.

Nhận việc khóa theo thứ tự bài → các báo cáo của bình luận → bình luận → đọc job.
Gọi Gemini ngoài transaction, sau đó khóa/đọc lại. Báo cáo đã đóng, bài/bình luận
đã gỡ/xóa hoặc fingerprint thay đổi thì SKIPPED; không ghi đè quyết định Admin.
Generation bảo vệ kết quả của lần chạy cũ. Nội dung/ngữ cảnh thay đổi được xem
là STALE ngay trên API đọc, không tổng hợp kết quả cũ. Worker phân tích lại sau
khoảng nghỉ tối thiểu 60 giây cho cùng báo cáo khi dữ liệu thay đổi.

READY/FAILED cùng dữ liệu không bị gọi lặp mỗi 3 giây. RUNNING treo quá 10 phút
chuyển FAILED. Admin có thể yêu cầu lại qua API, giới hạn ít nhất 60 giây; nhãn
UI không có nút phân tích hay phần mở rộng theo yêu cầu giao diện.

API Admin:

- `GET /api/admin/community/comment-reports/{id}/ai`: kết quả/quy tắc và trạng
  thái từng lượt, tổng hợp trên các báo cáo OPEN của đúng bình luận.
- `POST /api/admin/community/comment-reports/{id}/ai/retry`: xếp hàng lại một
  báo cáo còn OPEN và có đích công khai; lỗi 409 nếu tắt, chưa cấu hình, đang
  chạy, chưa hết cooldown hoặc đích không còn khả dụng.

Chưa đủ mọi lượt READY → INCOMPLETE. Đủ kết quả: có đề xuất gỡ → SUGGEST_HIDE;
còn lượt cần xác minh → ADMIN_REVIEW; còn lại SUGGEST_KEEP. Báo cáo CLOSED không
tham gia tổng hợp. Worker phát SSE `comment-reports` chỉ dành Admin khi nhận
việc/hoàn tất; frontend giữ nhãn nhỏ và không gọi API ra quyết định từ kết quả AI.

## Kiểm chứng

`CommunityCommentReportAiTests`: H2, scanner giả lập, không gọi Gemini thật;
kiểm tra quyền, backlog, trích dẫn, cáo buộc, sửa/xóa/đóng trong lúc AI chạy,
lỗi provider, cooldown, tắt/chưa cấu hình. Kiểm thử hồi quy đi cùng
`CommunityCommentReportTests`, `CommunityReportAiTests` và frontend tests/build.
