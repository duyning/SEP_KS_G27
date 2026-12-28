/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Cung cấp thành phần giao diện xử lý cộng đồng.
 * Được tham chiếu từ «CommunityCommentHistoryDialog.jsx», «CommunityNotificationInbox.jsx», «CommunityPostComments.jsx», «CommunityPostFooter.jsx», «CommunityPrototype.jsx», «CommunityReportAiPanel.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «useCommunityLive», «receive».
 * useCommunityLive.js · F00422 · docs/modules/M08.md.
 */
import { useEffect, useRef } from 'react';

/*
 * Điểm gọi chính gồm «useRef», «window.addEventListener».
 * Nhận «types», «refresh», «postId = null» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [types, postId]».
 * H01853 được tham chiếu từ CommunityCommentHistoryDialog, CommunityNotificationInbox.
 */
export default function useCommunityLive(types, refresh, postId = null) {
  /* Giữ «latest» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const latest = useRef(refresh);
  latest.current = refresh;
  /* Hiệu ứng liên quan đến «includes», «types.split», «Number» khi phụ thuộc thay đổi, gồm «types», «postId». Hàm trả về phụ trách dọn dẹp. K02064 · Có nhánh dọn tài nguyên qua clearTimeout, window.removeEventListener. */
  useEffect(() => {
    let timer;
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
     * Nhận «{ detail }» từ bên gọi.
     * Điểm gọi chính gồm «includes», «types.split», «Number», «clearTimeout», «latest.current».
     * Các lời gọi cập nhật gồm «setTimeout».
     */
    const receive = ({ detail }) => {
      if (detail?.type !== 'resync' && (!types.split(',').includes(detail?.type)
          || postId != null && detail.postId != null && Number(postId) !== detail.postId)) return;
      clearTimeout(timer);
      timer = setTimeout(() => latest.current(detail), 150);
    };
    window.addEventListener('hlrcs:community-live', receive);
    return () => { clearTimeout(timer); window.removeEventListener('hlrcs:community-live', receive); };
  }, [types, postId]);
}
