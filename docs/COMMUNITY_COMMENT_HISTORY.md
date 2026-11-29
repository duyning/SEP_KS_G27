# Lịch sử chỉnh sửa bình luận (2026-11-29)

- Bình luận cha và mọi phản hồi dùng chung luồng. Chỉ hiện nút **Đã chỉnh sửa**
  khi updatedAt khác null và bình luận chưa bị gỡ. Bấm nút mở Modal lịch sử,
  không mở một trang mới. Tên/menu ở trên bong bóng, thời gian/nút lịch sử ở dưới.
- `GET /api/community/posts/{postId}/comments/{commentId}/history?page=0` cho phép
  khách xem khi bài APPROVED, comment tồn tại và chưa bị gỡ. Không có ngoại lệ
  cho tác giả khi comment bị gỡ/xóa; bài ẩn cũng trả 404. Đúng postId là bắt buộc.
- Mỗi thay đổi nội dung lưu trong cùng transaction với comment update. Lần đầu
  lưu bản trước thay đổi và bản mới; các lần sau chỉ thêm bản mới. Lưu không đổi
  nội dung không tạo version, không đổi thời gian đăng ban đầu. Cùng khóa post
  như edit/delete/moderation hiện có nên các lần sửa được tuần tự hóa.
- Bảng `community_comment_revisions`: id tăng dần, commentId/postId tham chiếu
  mềm, content, contentAt và original. Phân trang 20 bản từ mới tới cũ bằng id
  để không mất thứ tự khi nhiều lần sửa trong cùng giây. Không có public API
  đọc trực tiếp revisionId; truy cập luôn kiểm tra comment/post hiện tại.
- Bình luận đã được sửa từ trước khi bổ sung tính năng không có bản gốc đầy đủ:
  API trả partial và UI thông báo thiếu lịch sử. Không giả lập bản gốc. Từ lần
  chỉnh sửa tiếp theo lưu những bản thực sự quan sát được.
- Khi realtime cập nhật bình luận, popup tải lại, xóa nội dung cũ khỏi state
  trong lúc tải. Nếu comment đã bị gỡ/xóa thì hiện lỗi thay vì giữ lịch sử cũ.
- Với cấu hình local ddl-auto=update, khởi động lại backend để tạo bảng mới.
  Kiểm thử trong `CommunityCommentTests` bao phủ no-op, thứ tự, reply, phân trang,
  legacy, postId sai, comment ẩn/xóa và bài ẩn.
