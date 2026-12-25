/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Cung cấp thành phần giao diện xử lý cộng đồng · bài đăng.
 * Phụ thuộc nội bộ gồm «community.js».
 * Được tham chiếu từ «CommunityPostMedia.jsx», «CommunityPrototype.jsx», «CommunityPage.jsx», «StaffCommunityModerationDetailPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «LocalPostVideo», «CommunityPostVideo».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * CommunityPostVideo.jsx · F00163 · docs/modules/M08.md. Khi effect chạy, đối chiếu A00066.
 */
import { useEffect, useState } from 'react';
import { communityApi } from '../services/community.js';

/*
 * Điểm gọi chính gồm «useState», «URL.createObjectURL».
 * Nhận «{ file }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [file]».
 * Các lời gọi cập nhật gồm «setUrl».
 * Trả về cây giao diện cho React render.
 */
export function LocalPostVideo({ file }) {
  /* Trạng thái «url» · địa chỉ được cập nhật qua «setUrl» trong «LocalPostVideo». */
  const [url, setUrl] = useState('');
  /* Hiệu ứng liên quan đến «URL.createObjectURL», «setUrl», «URL.revokeObjectURL» khi phụ thuộc thay đổi, gồm «file». Hàm trả về phụ trách dọn dẹp. */
  useEffect(() => {
    const value = URL.createObjectURL(file);
    setUrl(value);
    return () => URL.revokeObjectURL(value);
  }, [file]);
  return <video src={url || undefined} controls playsInline preload="metadata" aria-label={`Xem trước ${file.name}`} />;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!controller.signal.aborted», «!state.url», «state.loading».
 * Nhận «{ postId, video }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [postId, video.id]».
 * Điểm gọi chính gồm «useState», «catch», «then», «communityApi.video», «URL.createObjectURL».
 * Các lời gọi cập nhật gồm «setState».
 * Trả về cây giao diện cho React render.
 */
export default function CommunityPostVideo({ postId, video }) {
  /* Trạng thái «state» được cập nhật qua «setState» trong «CommunityPostVideo». */
  const [state, setState] = useState({ url: '', loading: true });
  /* Hiệu ứng liên quan đến «setState», «catch», «then» khi phụ thuộc thay đổi, gồm «postId», «video.id». Hàm trả về phụ trách dọn dẹp. K00208 · Có nhánh dọn tài nguyên qua controller.abort. Đường gọi có thể tới A00066. */
  useEffect(() => {
    const controller = new AbortController();
    let url;
    setState({ url: '', loading: true });
    communityApi.video(postId, video.id, controller.signal).then(blob => {
      if (!controller.signal.aborted) { url = URL.createObjectURL(blob); setState({ url, loading: false }); }
    }).catch(() => { if (!controller.signal.aborted) setState({ url: '', loading: false }); });
    return () => { controller.abort(); if (url) URL.revokeObjectURL(url); };
  }, [postId, video.id]);
  if (!state.url) return <p role="status">{state.loading ? 'Đang tải video...' : 'Không tải được video. Vui lòng tải lại trang.'}</p>;
  return <video src={state.url} controls playsInline preload="metadata" aria-label={video.fileName || 'Video bài viết'}
    style={{ width: '100%', maxHeight: 360, borderRadius: 10, background: '#0f172a' }} /* «video.fileName || 'Video bài viết'» · cập nhật qua setState. E00172. Setter cục bộ, xem effect khi giá trị đổi. */ onError={() => setState({ url: '', loading: false })} />;
}
