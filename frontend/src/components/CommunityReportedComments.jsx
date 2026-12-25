/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Cung cấp thành phần giao diện xử lý cộng đồng.
 * Phụ thuộc nội bộ gồm «useCommunityLive.js», «community-comment-reports.js», «community-reports.js».
 * Được tham chiếu từ «CommunityCommentReportsPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityReportedComments», «changePage».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * CommunityReportedComments.jsx · F00168 · docs/modules/M08.md. Khi effect chạy, đối chiếu A00049.
 */
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, ChevronLeft, ChevronRight, MessageSquare } from 'lucide-react';
import { commentReportsApi, commentReportReviewUrl } from '../services/community-comment-reports.js';
import { reportPage } from '../services/community-reports.js';
import useCommunityLive from './useCommunityLive.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!controller.signal.aborted», «previous.scope === scope», «state.scope === scope».
 * Nhận «{ postId, commentId, currentReports }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [postId, page, revision, scope]».
 * Điểm gọi chính gồm «useSearchParams», «reportPage», «params.get», «useState», «useCommunityLive», «catch».
 * Các lời gọi cập nhật gồm «setRevision», «setState».
 * Trả về cây giao diện cho React render.
 */
export default function CommunityReportedComments({ postId, commentId, currentReports }) {
  const [params, setParams] = useSearchParams();
  const page = reportPage(params.get('reportedPage'));
  /* Trạng thái «revision» được cập nhật qua «setRevision» trong «CommunityReportedComments». */
  const [revision, setRevision] = useState(0);
  /* Trạng thái «state» được cập nhật qua «setState» trong «CommunityReportedComments». */
  const [state, setState] = useState({});
  const scope = `${postId}:${page}`;
  useCommunityLive('comment-reports,comments,posts', () => setRevision(value => value + 1), postId);
  /* Hiệu ứng liên quan đến «catch», «then», «commentReportsApi.queue» khi phụ thuộc thay đổi, gồm «postId», «page», «revision», «scope». Hàm trả về phụ trách dọn dẹp. K00246 · Có nhánh dọn tài nguyên qua controller.abort. Đường gọi có thể tới A00049. */
  useEffect(() => {
    const controller = new AbortController();
    commentReportsApi.queue('ALL', page, controller.signal, postId).then(data => {
      if (!controller.signal.aborted) setState({ scope, data });
    }).catch(error => {
      if (!controller.signal.aborted) setState(previous => ({ scope, data: previous.scope === scope ? previous.data : null, error: error.message }));
    });
    return () => controller.abort();
  }, [postId, page, revision, scope]);
  const data = state.scope === scope ? state.data : null;
  const error = state.scope === scope ? state.error : null;
  const currentListed = data?.content.some(row => row.commentId === commentId);
  const pending = currentReports.filter(report => report.status === 'OPEN').length;
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «value».
   * Nhận «value» từ bên gọi.
   * Điểm gọi chính gồm «next.set», «String», «next.delete».
   * Các lời gọi cập nhật gồm «setParams».
   * H00467 nhận thao tác từ E00215, E00216.
   */
  function changePage(value) {
    const next = new URLSearchParams(params);
    value ? next.set('reportedPage', String(value)) : next.delete('reportedPage');
    setParams(next, { preventScrollReset: true });
  }
  return <section className="ccr-comment-navigator" aria-label="Bình luận bị báo cáo trong bài viết">
    <header><h3><MessageSquare size={16} aria-hidden="true" />Bình luận bị báo cáo</h3><span>{data ? `${data.totalElements} bình luận` : '…'}</span></header>
    {!data && !error && <p role="status">Đang tải danh sách bình luận…</p>}
    {error && <div className="ccr-navigator-error" role="alert"><p>{error}</p><button type="button" className="p-button" /* «Thử lại» · hiển thị phụ thuộc error · cập nhật qua setRevision. E00213. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setRevision(value => value + 1)}>Thử lại</button></div>}
    {data && <>
      {!currentListed && <p className="ccr-navigator-current">Đang xem bình luận #{commentId}: <strong>{currentReports.length} lượt báo cáo</strong> · {pending} chờ xử lý.</p>}
      {data.content.length ? <ul>{data.content.map(row => <li key={row.commentId}>
        <Link /* Đích theo to · hiển thị phụ thuộc nhánh của data.content.length. E00214 → H02683. */ to={commentReportReviewUrl(params, postId, row.selectedId)} preventScrollReset aria-current={row.commentId === commentId ? 'page' : undefined}>
          <span className="ccr-navigator-author"><strong>{row.authorName}</strong><span>#{row.commentId}</span>{row.commentId === commentId && <Check size={15} aria-label="Đang xem" />}</span>
          <span className="ccr-navigator-excerpt">{row.excerpt || 'Không có nội dung để xem trước.'}</span>
          <span className="ccr-navigator-counts"><strong>{row.reportCount} lượt báo cáo</strong><span className={row.openCount ? 'has-pending' : 'is-closed'}>{row.openCount ? `${row.openCount} chờ xử lý` : 'Đã đóng'}</span></span>
        </Link>
      </li>)}</ul> : <p>Không có bình luận bị báo cáo ở trang này.</p>}
      {(page > 0 || data.totalPages > 1) && <nav className="ccr-navigator-pagination" aria-label="Phân trang bình luận bị báo cáo">
        <button type="button" aria-label="Trang bình luận trước" disabled={page === 0} /* «Trang bình luận trước» · khóa khi page === 0 · hiển thị phụ thuộc page > 0 || data.totalPages > 1 · xét value · cập nhật qua setParams. E00215 → H00467. */ onClick={() => changePage(page - 1)}><ChevronLeft size={17} aria-hidden="true" /></button>
        <span>Trang {page + 1} / {Math.max(1, data.totalPages)}</span>
        <button type="button" aria-label="Trang bình luận sau" disabled={page + 1 >= data.totalPages} /* «Trang bình luận sau» · khóa khi page + 1 >= data.totalPages · hiển thị phụ thuộc page > 0 || data.totalPages > 1 · xét value · cập nhật qua setParams. E00216 → H00467. */ onClick={() => changePage(page + 1)}><ChevronRight size={17} aria-hidden="true" /></button>
      </nav>}
    </>}
  </section>;
}
