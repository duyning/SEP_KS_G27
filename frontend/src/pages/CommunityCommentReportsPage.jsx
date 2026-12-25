/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Màn hình hoặc route cho cộng đồng · bình luận · báo cáo.
 * Phụ thuộc nội bộ gồm «CommunityFeedCard.jsx», «CommunityPostComments.jsx», «CommunityReportAiPanel.jsx», «CommunityReportedComments.jsx», «PortalUI.jsx», «useCommunityLive.js», «community-comment-reports.js».
 * Được tham chiếu từ «PortalScreens.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «DateTime», «ReportStatus», «DecisionDialog», «submit», «Detail», «CommunityCommentReportsPage», «refresh».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * CommunityCommentReportsPage.jsx · F00463 · docs/modules/M08.md. Mở qua /admin/community/comment-reports. ADMIN. Khi effect chạy, đối chiếu A00052, A00050, A00051. Các thao tác có thể đi qua A00053.
 */
import { useEffect, useId, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import CommunityReportAiPanel from '../components/CommunityReportAiPanel.jsx';
import CommunityReportedComments from '../components/CommunityReportedComments.jsx';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, MessageSquare, EyeOff, ShieldCheck, Clock3, Layers3, Inbox, ListFilter, Check, ShieldAlert, Copy, FileWarning } from 'lucide-react';
import { Modal, StateView, useToast } from '../components/PortalUI.jsx';
import useCommunityLive from '../components/useCommunityLive.js';
import { commentReportsApi, openPostCommentReview, commentReviewContextApi } from '../services/community-comment-reports.js';
import { reportReasons, reportStatuses, reportPage } from '../services/community-reports.js';
import CommunityFeedCard from '../components/CommunityFeedCard.jsx';
import CommunityPostComments from '../components/CommunityPostComments.jsx';
import '../styles/community-feed.css';
import '../styles/community-prototype-integration.css';
import '../styles/admin-dashboard.css';
import '../styles/community-reports.css';
import '../styles/community-comment-reports.css';

const path = '/admin/community/comment-reports';
const labels = { ALL: 'Tất cả', OPEN: reportStatuses.OPEN, RESOLVED: reportStatuses.RESOLVED, DISMISSED: reportStatuses.DISMISSED };
const statusIcons = { ALL: Layers3, OPEN: Clock3, RESOLVED: ShieldCheck, DISMISSED: Inbox };
const reasons = {
  ALL: ['Tất cả lý do', ListFilter], FRAUD: ['Lừa đảo', ShieldAlert], SPAM: ['Spam / đăng trùng', Copy],
  INAPPROPRIATE: ['Không phù hợp', EyeOff], MISLEADING: ['Sai thông tin', FileWarning], OTHER: ['Lý do khác', MessageSquare],
};
const decisionReasons = {
  HIDE_COMMENT: ['Bình luận có dấu hiệu lừa đảo hoặc dụ chuyển tiền đặt cọc.', 'Bình luận chứa nội dung giả mạo hoặc thông tin sai lệch.', 'Bình luận spam hoặc quảng cáo không liên quan.', 'Bình luận xúc phạm, quấy rối hoặc chứa nội dung không phù hợp.'],
  DISMISS: ['Chưa có đủ căn cứ xác định bình luận vi phạm.', 'Nội dung bình luận phù hợp với quy định cộng đồng.', 'Bình luận đã được tác giả sửa để khắc phục nội dung bị báo cáo.', 'Bình luận đã bị tác giả xóa, không còn hiển thị công khai.'],
};
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!value || Number.isNaN(date.getTime())».
 * Nhận «{ value }» từ bên gọi.
 * Điểm gọi chính gồm «date.getTime», «date.toLocaleTimeString», «date.toLocaleDateString».
 * Trả về cây giao diện cho React render.
 */
function DateTime({ value }) {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return '—';
  return <time dateTime={value}>{date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })} · {date.toLocaleDateString('vi-VN')}</time>;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «status === 'OPEN'», «status === 'RESOLVED'».
 * Nhận «{ status }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
function ReportStatus({ status }) {
  return <span className={`report-status${status === 'OPEN' ? ' is-open' : status === 'RESOLVED' ? ' is-resolved' : ''}`}>{reportStatuses[status]}</span>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «action === 'HIDE_COMMENT'», «busy».
 * Nhận «{ data, onClose, onDone }» từ bên gọi.
 * Điểm gọi chính gồm «useId», «useToast», «useRef», «useState», «data.reports.find», «data.reports.filter».
 * Trả về cây giao diện cho React render.
 */
function DecisionDialog({ data, onClose, onDone }) {
  /* Giữ «request» · yêu cầu giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const id = useId(), notify = useToast(), request = useRef(false);
  /* Trạng thái «action» được cập nhật qua «setAction». */
  const [action, setAction] = useState('DISMISS'), [choice, setChoice] = useState(''), [note, setNote] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState(null);
  const selected = data.reports.find(r => r.status === 'OPEN');
  const canHide = data.comment.available && !data.comment.hidden;
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «request.current || !selected || !choice || note.trim().length < 10».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «note.trim», «commentReportsApi.resolve», «notify», «onDone».
   * Các lời gọi cập nhật gồm «setBusy», «setError».
   * Xử lý lỗi qua «failure».
   * H01999 nhận thao tác từ E02457.
   */
  async function submit(event) {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    event.preventDefault();
    if (request.current || !selected || !choice || note.trim().length < 10) return;
    request.current = true; setBusy(true); setError(null);
    try {
      await commentReportsApi.resolve(selected.id, action, note.trim(), data.comment.version);
      notify?.('Đã xử lý các báo cáo đang chờ của bình luận.'); onDone();
    } catch (failure) { setError({ message: failure.fields?.reason || failure.message, conflict: failure.status === 409 }); }
    finally { request.current = false; setBusy(false); }
  }
  return <Modal title="Quyết định cho bình luận" className="report-decision-dialog" /* «Quyết định cho bình luận» · điểm xử lý onClose. E02456. */ onClose={() => { if (!busy) onClose(); }}>
    <p>Quyết định áp dụng cho {data.reports.filter(r => r.status === 'OPEN').length} báo cáo đang chờ. Bài viết và các phản hồi khác được giữ nguyên.</p>
    <form className="community-report-form" /* xét request.current || !selected || !choice || note.trim().length < 10 · có thể gọi POST /api/admin/community/comment-reports/{}/decision · cập nhật qua setBusy, setError. E02457 → H01999. Đích có thể có A00053. */ onSubmit={submit} aria-busy={busy}>
      <fieldset className="report-decision-options" disabled={busy}>
        <legend>Chọn hành động</legend>
        {[['DISMISS', 'Giữ bình luận', 'Đóng mọi báo cáo đang chờ và giữ nguyên trạng thái bình luận.', ShieldCheck],
          ['HIDE_COMMENT', 'Gỡ bình luận', 'Gỡ riêng nội dung vi phạm và đóng mọi báo cáo đang chờ về bình luận này.', EyeOff]]
          .filter(([value]) => value !== 'HIDE_COMMENT' || canHide).map(([value, label, description, Icon]) => <label className="report-decision-option" key={value}>
            <input type="radio" name={`${id}-action`} value={value} checked={action === value} required
              /* cập nhật qua setAction, setChoice, setNote. E02458. */ onChange={() => { setAction(value); setChoice(''); setNote(''); setError(null); }} />
            <span><strong><Icon size={16} aria-hidden="true" />{label}</strong><small>{description}</small></span>
          </label>)}
      </fieldset>
      {!canHide && <small>Bình luận không còn công khai. Bạn vẫn có thể đóng các báo cáo đang chờ.</small>}
      <label htmlFor={`${id}-reason`}>Lý do xử lý (bắt buộc)</label>
      <select id={`${id}-reason`} required value={choice} disabled={busy} /* khóa khi busy · cập nhật qua setChoice, setNote, setError. E02459. */ onChange={e => { setChoice(e.target.value); setNote(e.target.value === 'CUSTOM' ? '' : e.target.value); setError(null); }}>
        <option value="" disabled>Chọn lý do xử lý</option>{decisionReasons[action].map(reason => <option key={reason}>{reason}</option>)}<option value="CUSTOM">Lý do khác</option>
      </select>
      {choice === 'CUSTOM' && <><label htmlFor={`${id}-note`}>Nhập lý do khác (10–1.000 ký tự)</label>
        <textarea id={`${id}-note`} rows={3} minLength={10} maxLength={1000} required value={note} disabled={busy} placeholder="Ghi căn cứ cho quyết định của bạn…" /* «Ghi căn cứ cho quyết định của bạn…» · khóa khi busy · hiển thị phụ thuộc choice === 'CUSTOM' · cập nhật qua setNote. E02460. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setNote(e.target.value)} /></>}
      {error && <div role="alert" className="portal-form-alert"><p>{error.message}</p>{error.conflict && <button type="button" className="p-button" /* «Xem nội dung mới» · hiển thị phụ thuộc error.conflict. E02461. */ onClick={onDone}>Xem nội dung mới</button>}</div>}
      <button /* Gửi biểu mẫu bao ngoài qua submit. Nút bị khóa khi busy || note.trim().length < 10. Tra E02457 tại biểu mẫu. */ className={`p-button primary report-save${action === 'HIDE_COMMENT' ? ' is-danger' : ''}`} disabled={busy || note.trim().length < 10}>
        {busy ? 'Đang lưu…' : action === 'HIDE_COMMENT' ? 'Gỡ và đóng báo cáo' : 'Giữ và đóng báo cáo'}
      </button>
    </form>
  </Modal>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «data.post», «data.focus», «code==='ALL'».
 * Nhận «{ data, onDone, id, selected, filter, onFilter, reportUrl }» từ bên gọi.
 * Điểm gọi chính gồm «useState», «data.reports.filter», «data.reports.reduce», «map», «shown.map», «reportUrl».
 * Trả về cây giao diện cho React render.
 */
function Detail({ data, onDone, id, selected, filter, onFilter, reportUrl }) {
  /* Trạng thái «decision» được cập nhật qua «setDecision». */
  const [decision, setDecision] = useState(null);
  const open = data.reports.filter(r => r.status === 'OPEN').length;
  const counts = data.reports.reduce((result, r) => ({ ...result, [r.reason]: (result[r.reason] || 0) + 1 }), {});
  const shown = data.reports.filter(r => filter === 'ALL' || r.reason === filter);
  return <div className="report-detail-grid">
    {open > 0 && <button type="button" className="p-button primary report-save report-decision-shortcut" aria-haspopup="dialog" /* «Ra quyết định» · hiển thị phụ thuộc open > 0 · cập nhật qua setDecision. E02462. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setDecision(data)}><ShieldCheck size={16} aria-hidden="true" />Ra quyết định</button>}
    <div className="prototype-community report-post-preview ccr-community-preview">
      {data.postDeleted && <div className="report-deleted-banner" role="status"><span className="report-deleted-tag">Bài viết đã bị xóa</span><p>Đang xem nội dung lưu trong báo cáo. Ảnh/video gốc đã xóa không còn khả dụng.</p></div>}
      {data.post ? <CommunityFeedCard post={data.post} showStatus>
        {data.focus ? <CommunityPostComments key={data.comment.id} postId={data.comment.postId} panelId="ccr-post-comments" focus={data.focus}
          review={{api:commentReviewContextApi,commentId:data.comment.id,reportCount:data.reports.length}}/> : <section className="ccr-deleted-comment">
          <span className="report-deleted-tag">Bình luận đã bị xóa</span><p><strong>{data.comment.authorName}</strong></p>
          <blockquote className="ccr-snapshot community-report-description">{data.reports[0]?.contentSnapshot || data.comment.content}</blockquote><small>Nội dung tại thời điểm báo cáo</small>
        </section>}
      </CommunityFeedCard> : <section className="ad-panel community-report-panel"><h2>{data.comment.postTitle}</h2><span className="report-deleted-tag">Bình luận đã bị xóa</span><p>Không có bản lưu đầy đủ của bài viết cũ.</p><blockquote className="ccr-snapshot community-report-description">{data.comment.content || data.reports[0]?.contentSnapshot}</blockquote></section>}
    </div>
    <section className="ad-panel report-detail-sidebar" aria-labelledby="ccr-reports-title">
      <header className="report-sidebar-header"><h2 id="ccr-reports-title"><ShieldCheck size={19} aria-hidden="true" />Xử lý bình luận</h2>
        {open > 0 && <button type="button" className="p-button primary report-save" aria-haspopup="dialog" /* «Ra quyết định» · hiển thị phụ thuộc open > 0 · cập nhật qua setDecision. E02463. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setDecision(data)}><ShieldCheck size={16} aria-hidden="true" />Ra quyết định</button>}
      </header>
      <div className="report-sidebar-content">
        <CommunityReportedComments postId={data.comment.postId} commentId={data.comment.id} currentReports={data.reports} />
        <CommunityReportAiPanel key={data.comment.id} target="comment" reportId={id} postId={data.comment.postId} />
        <div className="report-reason-control">
          <div className="report-filter-title"><h3><ListFilter size={16} aria-hidden="true" />Loại báo cáo</h3></div>
          <div className="report-reason-chips" role="group" aria-label="Lọc theo lý do báo cáo">
            {Object.entries(reasons).map(([code,[label,Icon]])=>{
              const count=code==='ALL'?data.reports.length:counts[code]||0;
              return <button className="report-reason-chip" type="button" key={code} data-reason={code} aria-pressed={filter===code}
                disabled={!count&&filter!==code} /* khóa khi !count&&filter!==code. E02464. */ onClick={()=>onFilter(code)} aria-label={`${reportReasons[code]||label}, ${count} lượt báo cáo`}>
                <Icon size={16} aria-hidden="true"/><span>{label}</span><strong>{count}</strong>{filter===code&&<Check size={14} aria-hidden="true"/>}
              </button>;
            })}
          </div>
          <p className="report-filter-result" role="status">Hiển thị <strong>{shown.length}/{data.reports.length}</strong> lượt báo cáo.</p>
        </div>
        {shown.length ? <ul className="report-related-list">{shown.map(item => <li key={item.id}><Link /* Đích theo to · hiển thị phụ thuộc nhánh của shown.length. E02465 → H02006. */ to={reportUrl(item.id, true)} aria-current={id === item.id ? 'page' : undefined}>
          <div><strong>#{item.id} · {reportReasons[item.reason]}</strong><small>{item.reporter} · <DateTime value={item.createdAt} /></small></div><ReportStatus status={item.status} />
        </Link></li>)}</ul> : <p className="report-reason-empty">Không có báo cáo thuộc lý do này.</p>}

      </div>
    </section>
    {decision && <DecisionDialog data={decision} /* hiển thị phụ thuộc decision · cập nhật qua setDecision. E02466. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setDecision(null)} /* hiển thị phụ thuộc decision · cập nhật qua setDecision. E02467. */ onDone={() => { setDecision(null); onDone(); }} />}
  </div>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Object.hasOwn(labels, params.get('status'))», «Object.hasOwn(reasons, params.get('reason'))», «current.scope === scope».
 * Hook và phụ thuộc trực tiếp gồm «useEffect [id, postId, status, page, revision, scope]», «useEffect [postId, id, data?.selectedReportId, params, setParams]», «useEffect [id, postId, data, page, params, setParams]».
 * Điểm gọi chính gồm «useSearchParams», «reportPage», «params.get», «useState», «useCommunityLive», «commentReportsApi.detail».
 * Các lời gọi cập nhật gồm «setState», «setStats», «setParams».
 * Trả về cây giao diện cho React render.
 */
export default function CommunityCommentReportsPage() {
  const [params, setParams] = useSearchParams(), id = reportPage(params.get('id')), postId = reportPage(params.get('post'));
  const page = reportPage(params.get('page'));
  const status = Object.hasOwn(labels, params.get('status')) ? params.get('status') : 'OPEN';
  const filter = Object.hasOwn(reasons, params.get('reason')) ? params.get('reason') : 'ALL';
  /* Trạng thái «revision» được cập nhật qua «setRevision». K02273 · Nơi đặt lại gồm refresh. */
  const [revision, setRevision] = useState(0), [state, setState] = useState({}), [stats, setStats] = useState(null);
  /*
   * Đồng bộ hoặc cập nhật «refresh» trong phạm vi cộng đồng · bình luận · báo cáo.
   * Các lời gọi cập nhật gồm «setRevision».
   * H02002 nhận thao tác từ E02470, E02472.
   */
  const refresh = () => setRevision(value => value + 1), scope = `${id}:${postId}:${status}:${page}`;
  useCommunityLive('comment-reports', refresh);
  /* Hiệu ứng liên quan đến «setState», «commentReportsApi.detail», «openPostCommentReview» khi phụ thuộc thay đổi, gồm «id», «postId», «status», «page», «revision», «scope». Hàm trả về phụ trách dọn dẹp. K02277 · Có nhánh dọn tài nguyên qua controller.abort. Đường gọi có thể tới A00052, A00050, A00051. */
  useEffect(() => {
    const controller = new AbortController();
    setState(current => current.scope === scope ? { ...current, error: '' } : { scope, loading: true });
    const read = id ? commentReportsApi.detail(id, controller.signal)
      : postId ? openPostCommentReview(postId, status, controller.signal) : commentReportsApi.posts(status, page, controller.signal);
    read.then(data => { if (!controller.signal.aborted) setState({ scope, data }); }).catch(error => { if (!controller.signal.aborted) setState(current => ({ ...current, loading: false, error: error.message })); });
    commentReportsApi.stats(controller.signal).then(data => { if (!controller.signal.aborted) setStats(data); }).catch(() => {});
    return () => controller.abort();
  }, [id, postId, status, page, revision, scope]);
  const data = state.scope === scope ? state.data : null;
  /* Hiệu ứng liên quan đến «next.set», «String», «setParams» khi phụ thuộc thay đổi, gồm «postId», «id», «data.selectedReportId», «params», «setParams». */
  useEffect(() => {
    if (!postId || id || !data?.selectedReportId) return;
    const next = new URLSearchParams(params); next.set('id', String(data.selectedReportId)); next.set('review', '1');
    setParams(next, {replace:true, preventScrollReset:true});
  }, [postId, id, data?.selectedReportId, params, setParams]);
  /* Hiệu ứng liên quan đến «next.set», «String», «Math.max» khi phụ thuộc thay đổi, gồm «id», «postId», «data», «page», «params», «setParams». */
  useEffect(() => { if (!id && !postId && data && page > 0 && page >= data.totalPages) { const next = new URLSearchParams(params); next.set(postId ? 'commentPage' : 'page', String(Math.max(0, data.totalPages - 1))); setParams(next, { replace: true }); } }, [id, postId, data, page, params, setParams]);
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «postId».
   * Nhận «value» từ bên gọi.
   * Điểm gọi chính gồm «next.set», «next.delete».
   * Các lời gọi cập nhật gồm «setParams».
   * H02003 nhận thao tác từ E02469, E02474.
   */
  function changeStatus(value) { const next = new URLSearchParams(params); next.set('status', value); next.delete(postId ? 'commentPage' : 'page'); setParams(next); }
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «postId».
   * Nhận «value» từ bên gọi.
   * Điểm gọi chính gồm «next.set», «String».
   * Các lời gọi cập nhật gồm «setParams».
   * H02004 nhận thao tác từ E02475, E02476.
   */
  function changePage(value) { const next = new URLSearchParams(params); next.set(postId ? 'commentPage' : 'page', String(value)); setParams(next); }
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «value === 'ALL'».
   * Nhận «value» từ bên gọi.
   * Điểm gọi chính gồm «next.delete», «next.set».
   * Các lời gọi cập nhật gồm «setParams».
   * H02005 nhận thao tác từ E02471.
   */
  function changeFilter(value) { const next = new URLSearchParams(params); value === 'ALL' ? next.delete('reason') : next.set('reason', value); setParams(next, { preventScrollReset: true }); }
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «reportId», «review», «query».
   * Nhận «reportId», «review = false» từ bên gọi.
   * Điểm gọi chính gồm «next.delete», «next.set», «String», «next.toString».
   * Điểm gọi trong mã gồm «Detail», «CommunityCommentReportsPage».
   * H02006 nhận thao tác từ E02465, E02473.
   */
  function reportUrl(reportId, review = false) { const next = new URLSearchParams(params); next.delete('id'); next.delete('review'); if (reportId) { next.set('id', String(reportId)); if (review) next.set('review', '1'); } else next.delete('reason'); const query = next.toString(); return path + (query ? `?${query}` : ''); }
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «value», «selectedReportId», «next.size».
   * Nhận «value», «selectedReportId» từ bên gọi.
   * Điểm gọi chính gồm «next.delete», «next.set», «String».
   * Điểm gọi trong mã gồm «CommunityCommentReportsPage».
   * H02007 nhận thao tác từ E02468, E02473.
   */
  function postUrl(value, selectedReportId) { const next = new URLSearchParams(params); for (const key of ['post', 'id', 'review', 'reason', 'commentPage', 'reportedPage']) next.delete(key); if (value) {next.set('post', String(value)); if(selectedReportId){next.set('id',String(selectedReportId));next.set('review','1');}} return path + (next.size ? `?${next}` : ''); }
  return <div className="community-report-page ad-page admin-report-page ccr-page">
    {(id > 0 || postId > 0) && <Link className="report-back-link" /* «Quay lại danh sách bài viết» · Đích theo to · hiển thị phụ thuộc id > 0 || postId > 0. E02468 → H02007. */ to={postUrl(null)}><ArrowLeft size={17} aria-hidden="true" />Quay lại danh sách bài viết</Link>}
    <header className={`report-page-heading${!id && !postId ? ' ccr-queue-page-heading' : ''}`}><span className="report-panel-icon"><MessageSquare size={22} aria-hidden="true" /></span><div><h1>{id || postId ? 'Xem xét và xử lý bình luận' : 'Báo cáo bình luận cộng đồng'}</h1></div>
      {!id && !postId && <span className="ccr-live-indicator" title="Danh sách tự động cập nhật theo thời gian thực" aria-label="Tự động cập nhật theo thời gian thực"><span aria-hidden="true" />Trực tiếp</span>}
    </header>
    {!id && !postId && <div className="report-status-filters ccr-status-cards" role="group" aria-label="Lọc trạng thái, số lượng tính theo lượt báo cáo" aria-busy={!stats}>
      {['OPEN','RESOLVED','DISMISSED','ALL'].map(key => {const Icon=statusIcons[key];return <button type="button" key={key} className="report-status-filter" data-status={key} aria-pressed={status === key} /* hiển thị phụ thuộc !id && !postId · xét postId · cập nhật qua setParams. E02469 → H02003. */ onClick={() => changeStatus(key)}
        aria-label={`${labels[key]}, ${stats?.[key]?.reports ?? 'đang tải'} lượt báo cáo`}>
        <span className="report-status-filter-label"><span className="report-status-icon"><Icon size={19} aria-hidden="true" /></span>{labels[key]}{status === key && <Check size={16} aria-hidden="true" />}</span>
        <span className="report-status-total"><strong>{stats?.[key]?.reports ?? '—'}</strong> lượt báo cáo</span>
        <span className="report-status-subtotal">{stats?.[key]?.posts ?? '—'} bài viết · {stats?.[key]?.comments ?? '—'} bình luận</span>
      </button>})}
    </div>}
    {state.error && <div role="alert" className="portal-form-alert">{state.error}<button type="button" className="p-button" /* «Thử lại» · hiển thị phụ thuộc state.error · cập nhật qua setRevision. E02470 → H02002. */ onClick={refresh}>Thử lại</button></div>}
    {!data && !state.error && !('data' in state && state.scope === scope) && <StateView kind="loading" message="Đang tải báo cáo bình luận…" />}
    {(id > 0 || postId > 0) && data?.comment && <Detail key={data.comment.id} data={data} id={id || data.selectedReportId} selected={postId > 0 || params.get('review') === '1'} filter={filter} /* hiển thị phụ thuộc (id > 0 || postId > 0) && data?.comment · xét value === 'ALL' · cập nhật qua setParams. E02471 → H02005. */ onFilter={changeFilter} reportUrl={reportUrl} /* hiển thị phụ thuộc (id > 0 || postId > 0) && data?.comment · cập nhật qua setRevision. E02472 → H02002. */ onDone={refresh} />}
    {postId > 0 && state.scope === scope && state.data === null && <StateView kind="empty" message="Bài viết không còn báo cáo bình luận để xem xét."/>}
    {!id && !postId && data && <>
      <section className="ad-panel report-queue" aria-labelledby="ccr-queue-title"><header className="report-queue-heading"><h2 id="ccr-queue-title">{postId ? (data.content[0]?.postTitle || `Bài viết #${postId}`) : 'Bài viết có bình luận bị báo cáo'}</h2><span role="status">{data.totalElements.toLocaleString('vi-VN')} {postId ? 'bình luận' : 'bài viết'}</span></header>
        {data.content.length ? <><div className="report-queue-grid report-queue-columns" aria-hidden="true"><span>{postId ? 'Bình luận' : 'Bài viết'}</span><span>Báo cáo gần nhất</span><span>Báo cáo chờ</span><span>Thao tác</span></div>
          <ul className="report-queue-list">{data.content.map(row => <li key={postId ? row.commentId : row.postId} className="report-queue-grid report-queue-row">
            <div className="report-queue-post"><span className="report-panel-icon"><MessageSquare size={18} aria-hidden="true" /></span>
              <dl className="ccr-queue-summary">
                {postId ? <><div><dt>Người gửi:</dt><dd><strong>{row.authorName}</strong></dd></div>
                <div><dt>Bình luận:</dt><dd className="ccr-excerpt">{row.excerpt}</dd></div>
                <div><dt>Báo cáo:</dt><dd>{row.reportCount} lượt</dd></div></> : <>
                  <div className="ccr-post-title"><dt className="ccr-sr-only">Bài viết:</dt><dd><strong>{row.postTitle || `Bài viết #${row.postId}`}</strong></dd></div>
                  <div className="ccr-post-counts"><dt className="ccr-sr-only">Tổng số:</dt><dd>{row.commentCount} bình luận bị báo cáo <span aria-hidden="true">·</span> {row.reportCount} lượt báo cáo</dd></div>
                </>}
              </dl>
            </div>
            <div className="report-queue-date"><small>Báo cáo gần nhất</small><DateTime value={row.latestAt} /></div>
            <div>{row.openCount > 0 ? <span className="report-status is-open">{row.openCount} báo cáo chờ</span> : <span className="report-status">Đã đóng</span>}</div>
            <Link className={`p-button report-queue-link${row.openCount > 0 ? ' is-open' : ''}`} /* «Xem xét» · Đích theo to · hiển thị phụ thuộc nhánh của data.content.length. E02473 → H02006, H02007. */ to={postId ? reportUrl(row.selectedId) : postUrl(row.postId, row.selectedReportId)} aria-label={postId ? `Xem chi tiết báo cáo của bình luận #${row.commentId}` : `Xem bình luận bị báo cáo của bài viết #${row.postId}`}>Xem xét<ArrowRight size={16} aria-hidden="true" /></Link>
          </li>)}</ul></> : <div className="report-queue-empty"><span className="report-panel-icon"><Inbox size={23} aria-hidden="true" /></span><h3>{status === 'OPEN' ? 'Chưa có báo cáo chờ xử lý' : 'Không có báo cáo ở trang này'}</h3>{status !== 'ALL' && <button type="button" className="p-button" /* «Xem tất cả báo cáo» · hiển thị phụ thuộc status !== 'ALL' · xét postId · cập nhật qua setParams. E02474 → H02003. */ onClick={() => changeStatus('ALL')}>Xem tất cả báo cáo</button>}</div>}
      </section>
      {(page > 0 || data.totalPages > 1) && <div className="community-report-actions" aria-label="Phân trang"><button type="button" className="p-button" disabled={!page} /* «Trang trước» · khóa khi !page · hiển thị phụ thuộc page > 0 || data.totalPages > 1 · xét postId · cập nhật qua setParams. E02475 → H02004. */ onClick={() => changePage(page - 1)}><ChevronLeft size={17} aria-hidden="true" />Trang trước</button><span>Trang {page + 1} / {Math.max(1, data.totalPages)}</span><button type="button" className="p-button" disabled={page + 1 >= data.totalPages} /* «Trang sau» · khóa khi page + 1 >= data.totalPages · hiển thị phụ thuộc page > 0 || data.totalPages > 1 · xét postId · cập nhật qua setParams. E02476 → H02004. */ onClick={() => changePage(page + 1)}>Trang sau<ChevronRight size={17} aria-hidden="true" /></button></div>}
    </>}
  </div>;
}
