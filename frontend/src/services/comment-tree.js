/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Cung cấp các thao tác bình luận cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «CommunityPostComments.jsx», «comment-tree.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «commentTree», «loadReplyThread».
 * comment-tree.js · F00552 · docs/modules/M08.md.
 */
// All replies share the root's single visual level; keep replyToId for mentions.
/*
 * Điểm gọi chính gồm «replies.map».
 * Nhận «replies» từ bên gọi.
 * H02681 được tham chiếu từ CommentThread.
 */
export function commentTree(replies) {
  return replies.map(reply => ({ ...reply, children: [] }));
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «signal.aborted».
 * Nhận «api», «postId», «rootId», «signal» · tín hiệu hủy từ bên gọi.
 * Điểm gọi chính gồm «api.replies», «content.push».
 * Xử lý lỗi qua «DOMException».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H02682 được tham chiếu từ useCommentPage.
 */
export async function loadReplyThread(api, postId, rootId, signal) {
  const first = await api.replies(postId, rootId, 0, signal);
  const content = [...first.content];
  let latest = first;
  for (let page = 1; page < first.totalPages; page++) {
    if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
    latest = await api.replies(postId, rootId, page, signal);
    content.push(...latest.content);
  }
  return { ...first, content, commentCount: latest.commentCount };
}
