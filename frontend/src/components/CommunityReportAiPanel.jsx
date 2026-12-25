/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Cung cấp thành phần giao diện xử lý cộng đồng · báo cáo · AI.
 * Phụ thuộc nội bộ gồm «useCommunityLive.js», «community-comment-reports.js», «community-reports.js», «community-report-ai.css».
 * Được tham chiếu từ «CommunityCommentReportsPage.jsx», «CommunityReportsPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityReportAiPanel».
 * CommunityReportAiPanel.jsx · F00166 · docs/modules/M08.md.
 */
import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { communityReportsApi } from '../services/community-reports.js';
import { commentReportsApi } from '../services/community-comment-reports.js';
import useCommunityLive from './useCommunityLive.js';
import '../styles/community-report-ai.css';

const recommendations = {
  SUGGEST_HIDE: 'Đề xuất xem xét ẩn bài',
  SUGGEST_KEEP: 'Chưa thấy căn cứ ẩn bài',
  ADMIN_REVIEW: 'Cần Admin xác minh thêm',
  INCOMPLETE: 'Chưa đủ kết quả phân tích',
  CLOSED: 'Báo cáo đã đóng',
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «target === 'comment'», «!controller.signal.aborted», «state.reportId === reportId && state.target === target».
 * Nhận «{ reportId, postId, target = 'post' }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [reportId, revision, target]».
 * Điểm gọi chính gồm «useState», «useCommunityLive», «catch», «then», «ai», «data.items.some».
 * Các lời gọi cập nhật gồm «setRevision», «setState».
 * Trả về cây giao diện cho React render.
 */
export default function CommunityReportAiPanel({ reportId, postId, target = 'post' }) {
  /* Trạng thái «revision» được cập nhật qua «setRevision» trong «CommunityReportAiPanel». */
  const [revision, setRevision] = useState(0);
  /* Trạng thái «state» được cập nhật qua «setState» trong «CommunityReportAiPanel». */
  const [state, setState] = useState({});
  useCommunityLive(target === 'comment' ? 'comment-reports,comments,posts' : 'reports,posts', () => setRevision(value => value + 1), postId);
  /* Hiệu ứng liên quan đến «catch», «then», «ai» khi phụ thuộc thay đổi, gồm «reportId», «revision», «target». Hàm trả về phụ trách dọn dẹp. K00233 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    const controller = new AbortController();
    (target === 'comment' ? commentReportsApi : communityReportsApi).ai(reportId, controller.signal).then(data => {
      if (!controller.signal.aborted) setState({ reportId, target, data });
    }).catch(() => {
      if (!controller.signal.aborted) setState({ reportId, target, error: true });
    });
    return () => controller.abort();
  }, [reportId, revision, target]);
  const data = state.reportId === reportId && state.target === target ? state.data : null;
  // Stay invisible until the backend confirms this specific assistant is active.
  // This also prevents an AI loading badge flashing when the feature is disabled.
  if (!data?.enabled || !data?.configured) return null;
  const working = data?.items?.some(item => ['QUEUED', 'RUNNING'].includes(item.state));
  const label = working ? 'AI: Đang phân tích' : `AI: ${target === 'comment' && data.recommendation === 'SUGGEST_HIDE' ? 'Đề xuất xem xét gỡ bình luận' : target === 'comment' && data.recommendation === 'SUGGEST_KEEP' ? 'Chưa thấy căn cứ gỡ bình luận' : recommendations[data.recommendation] || 'Chưa có kết quả'}`;
  return <div className="report-ai-status-row">
    <span className="report-ai-status-label" role="status"><Sparkles size={14} aria-hidden="true" />{label}</span>
  </div>;
}
