/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Màn hình hoặc route cho cộng đồng · báo cáo.
 * Phụ thuộc nội bộ gồm «CommunityFeedCard.jsx», «CommunityPostFooter.jsx», «CommunityReportAiPanel.jsx», «PortalUI.jsx», «useCommunityLive.js», «community-reports.js», «admin-dashboard.css».
 * Được tham chiếu từ «PortalScreens.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «reasonLabel», «reasonKey», «ReportEvidence», «ReportStatus», «AdminReportTime», «AdminReportQueue», «AdminReportDetail».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * CommunityReportsPage.jsx · F00464 · docs/modules/M08.md. Mở qua /community/reports, /admin/community/reports. USER, ROOM_HOST, STAFF, ADMIN, ADMIN. Khi effect chạy, đối chiếu A00088, A00085, A00084. Các thao tác có thể đi qua A00087.
 */
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Download, EyeOff, FileText, Flag, Inbox, ShieldCheck, Clock3, Layers3, ShieldAlert, Copy, FileWarning, MessageSquare, ListFilter, Check } from 'lucide-react';
import { Modal, StateView, useToast } from '../components/PortalUI.jsx';
import { communityReportsApi, reportDate, reportPage, reportReasons, reportStatuses } from '../services/community-reports.js';
import CommunityFeedCard from '../components/CommunityFeedCard.jsx';
import CommunityPostFooter from '../components/CommunityPostFooter.jsx';
import CommunityReportAiPanel from '../components/CommunityReportAiPanel.jsx';
import useCommunityLive from '../components/useCommunityLive.js';
// Route chunks must include their own shared styles when opened directly.
import '../styles/admin-dashboard.css';
import '../styles/community-feed.css';
import '../styles/community-prototype-integration.css';
import '../styles/community-reports.css';

const adminPath = '/admin/community/reports';
const minePath = '/community/reports';

const queueFilters = { OPEN: reportStatuses.OPEN, RESOLVED: reportStatuses.RESOLVED, DISMISSED: reportStatuses.DISMISSED, ALL: 'Tất cả' };
const statusIcons = { ALL: Layers3, OPEN: Clock3, RESOLVED: ShieldCheck, DISMISSED: Inbox };
const reasonOptions = {
  ALL: ['Tất cả lý do', ListFilter], FRAUD: ['Lừa đảo', ShieldAlert], SPAM: ['Spam / đăng trùng', Copy],
  INAPPROPRIATE: ['Không phù hợp', EyeOff], MISLEADING: ['Sai thông tin', FileWarning], OTHER: ['Lý do khác', MessageSquare], LEGACY: ['Báo cáo cũ', FileText],
};
/*
 * Xử lý «reasonLabel» trong phạm vi cộng đồng · báo cáo.
 * Nhận «report» từ bên gọi.
 * Điểm gọi trong mã gồm «AdminReportDetail».
 * H02008 được tham chiếu từ AdminReportDetail.
 */
const reasonLabel = report => reportReasons[report.reasonCode] || 'Báo cáo cũ';
const legacyReason = 'LEGACY';
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Object.hasOwn(reportReasons, report.reasonCode)».
 * Nhận «report» từ bên gọi.
 * Điểm gọi trong mã gồm «AdminReportDetail».
 * H02009 được tham chiếu từ AdminReportDetail.
 */
const reasonKey = report => Object.hasOwn(reportReasons, report.reasonCode) ? report.reasonCode : legacyReason;
const reportTime = new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit' });
const reportDay = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
const decisions = [
  { value: 'DISMISS', label: 'Giữ bài viết', detail: 'Đóng mọi báo cáo đang chờ và giữ nguyên trạng thái bài viết.', icon: ShieldCheck },
  { value: 'HIDE_POST', label: 'Ẩn bài viết', detail: 'Gỡ bài khỏi Cộng đồng công khai và đóng mọi báo cáo đang mở về bài này.', icon: EyeOff },
];
const decisionReasons = {
  DISMISS: [
    'Nội dung bài viết phù hợp với quy định cộng đồng.',
    'Thông tin trong bài đã được kiểm tra và xác nhận là chính xác.',
    'Thông tin và bằng chứng hiện có chưa đủ để xác định vi phạm.',
    'Bài viết đã được cập nhật để khắc phục vấn đề được báo cáo.',
  ],
  HIDE_POST: [
    'Bài viết có dấu hiệu lừa đảo.',
    'Bài viết là nội dung spam hoặc đăng trùng.',
    'Bài viết chứa nội dung không phù hợp với quy định cộng đồng.',
    'Bài viết chứa thông tin sai lệch hoặc gây hiểu nhầm.',
  ],
};
const customDecisionReason = 'CUSTOM';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «controller.signal.aborted», «blob.type === 'image/png'», «!controller.signal.aborted».
 * Nhận «{ id }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [id]».
 * Điểm gọi chính gồm «useState», «catch», «then», «communityReportsApi.evidence», «URL.createObjectURL».
 * Các lời gọi cập nhật gồm «setState».
 * Trả về cây giao diện cho React render.
 */
function ReportEvidence({ id }) {
  /* Trạng thái «state» được cập nhật qua «setState» trong «ReportEvidence». K02280 · Nơi đặt lại gồm CommunityReportsPage. */
  const [state, setState] = useState({ loading: true });
  /* Hiệu ứng liên quan đến «catch», «then», «communityReportsApi.evidence» khi phụ thuộc thay đổi, gồm «id». Hàm trả về phụ trách dọn dẹp. K02281 · Có nhánh dọn tài nguyên qua controller.abort. Đường gọi có thể tới A00088. */
  useEffect(() => {
    const controller = new AbortController();
    let objectUrl;
    communityReportsApi.evidence(id, controller.signal).then(blob => {
      if (controller.signal.aborted) return;
      objectUrl = URL.createObjectURL(blob);
      setState({ url: objectUrl, extension: blob.type === 'image/png' ? 'png' : 'jpg' });
    }).catch(error => {
      if (!controller.signal.aborted) setState({ error: error.message });
    });
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [id]);
  if (state.loading) return <p role="status">Đang tải ảnh bằng chứng…</p>;
  if (state.error) return <p role="alert">{state.error}</p>;
  return <>
    <img className="community-report-evidence" src={state.url} alt="Ảnh bằng chứng do người báo cáo gửi" />
    <a className="p-button" /* «Tải ảnh bằng chứng» · Đích theo href. E02477. */ href={state.url} download={`bao-cao-${id}.${state.extension}`}><Download size={16} aria-hidden="true" />Tải ảnh bằng chứng</a>
  </>;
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
 * Các điều kiện ảnh hưởng đến kết quả gồm «value && !Number.isNaN(date.getTime())».
 * Nhận «{ value }» từ bên gọi.
 * Điểm gọi chính gồm «date.getTime», «reportTime.format», «reportDay.format».
 */
function AdminReportTime({ value }) {
  const date = new Date(value);
  return value && !Number.isNaN(date.getTime()) ? <time dateTime={value}>{reportTime.format(date)} · {reportDay.format(date)}</time> : '—';
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «data.content.length», «row.openCount > 0», «status === 'OPEN' && data.totalElements === 0».
 * Nhận «{ data, status, reportUrl, onReset }» từ bên gọi.
 * Điểm gọi chính gồm «data.totalElements.toLocaleString», «data.content.map», «reportUrl».
 * Trả về cây giao diện cho React render.
 */
function AdminReportQueue({ data, status, reportUrl, onReset }) {
  return <section className="ad-panel report-queue" aria-labelledby="report-queue-title">
    <header className="report-queue-heading">
      <h2 id="report-queue-title">Bài viết được báo cáo</h2>
      <span role="status">{data.totalElements.toLocaleString('vi-VN')} bài viết</span>
    </header>
    {data.content.length ? <>
      <div className="report-queue-grid report-queue-columns" aria-hidden="true">
        <span>Bài viết</span><span>Báo cáo gần nhất</span><span>Tình trạng báo cáo</span><span>Thao tác</span>
      </div>
      <ul className="report-queue-list">
        {data.content.map(row => <li key={row.postId} className="report-queue-grid report-queue-row">
          <div className="report-queue-post">
            <span className="report-panel-icon"><FileText size={18} aria-hidden="true" /></span>
            <div><strong>{row.postTitle || `Bài viết #${row.postId}`}</strong><small>{row.reportCount} báo cáo</small></div>
          </div>
          <div className="report-queue-date"><small>Báo cáo gần nhất</small><AdminReportTime value={row.latestAt} /></div>
          <div>{row.openCount > 0 ? <span className="report-status is-open">{row.openCount} chờ xử lý</span>
            : <span className="report-status">Đã đóng tất cả</span>}</div>
          <Link className={`p-button report-queue-link${row.openCount > 0 ? ' is-open' : ''}`} /* Đích theo to · hiển thị phụ thuộc nhánh của data.content.length. E02478 → H02021. */ to={reportUrl(row.selectedReportId)}
            aria-label={`Xem chi tiết báo cáo của bài #${row.postId}`}>
            Xem chi tiết<ArrowRight size={16} aria-hidden="true" />
          </Link>
        </li>)}
      </ul>
    </> : <div className="report-queue-empty">
      <span className="report-panel-icon"><Inbox size={23} aria-hidden="true" /></span>
      <h3>{status === 'OPEN' && data.totalElements === 0 ? 'Chưa có báo cáo chờ xử lý' : 'Không có báo cáo ở trang này'}</h3>
      {status !== 'ALL' && <button type="button" className="p-button" /* «Xem tất cả báo cáo» · hiển thị phụ thuộc status !== 'ALL'. E02479. */ onClick={onReset}>Xem tất cả báo cáo</button>}
    </div>}
  </section>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «reasonFilter === 'ALL'», «action === 'HIDE_POST' && !canHide», «post».
 * Nhận «{ data, onRefresh, reportUrl, reasonFilter, onReasonFilterChange }» từ bên gọi.
 * Điểm gọi chính gồm «useToast», «useState», «data.relatedReports.filter», «reasonKey», «reasonCounts.set», «reasonCounts.get».
 * Trả về cây giao diện cho React render.
 */
function AdminReportDetail({ data, onRefresh, reportUrl, reasonFilter, onReasonFilterChange }) {
  const notify = useToast();
  const { report, post } = data;
  /* Trạng thái «action» được cập nhật qua «setAction». */
  const [action, setAction] = useState('');
  /* Trạng thái «selectedReason» được cập nhật qua «setSelectedReason». */
  const [selectedReason, setSelectedReason] = useState('');
  /* Trạng thái «note» được cập nhật qua «setNote». */
  const [note, setNote] = useState('');
  /* Trạng thái «decisionOpen» được cập nhật qua «setDecisionOpen». K02286 · Nơi đặt lại gồm closeDecision. */
  const [decisionOpen, setDecisionOpen] = useState(false);
  /* Trạng thái «busy» được cập nhật qua «setBusy». K02287 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm submit. */
  const [busy, setBusy] = useState(false);
  /* Trạng thái «error» được cập nhật qua «setError». K02288 · Nơi đặt lại gồm submit. */
  const [error, setError] = useState('');
  const canHide = !data.postDeleted && post?.status === 'APPROVED';
  const openReports = data.relatedReports.filter(item => item.status === 'OPEN');
  const reasonCounts = new Map();
  for (const item of data.relatedReports) {
    const key = reasonKey(item);
    reasonCounts.set(key, (reasonCounts.get(key) ?? 0) + 1);
  }
  const filteredReports = reasonFilter === 'ALL' ? data.relatedReports
    : data.relatedReports.filter(item => reasonKey(item) === reasonFilter);
  const showSelected = reasonFilter === 'ALL' || reasonKey(report) === reasonFilter;
  const chosenAction = action === 'HIDE_POST' && !canHide ? '' : action;

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «busy || !chosenAction || !openReports.length», «selectedReason === customDecisionReason», «!resolutionReason».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «note.trim», «communityReportsApi.resolve», «onRefresh», «notify».
   * Các lời gọi cập nhật gồm «setError», «setBusy».
   * Xử lý lỗi qua «err».
   * H02015 nhận thao tác từ E02485.
   */
  async function submit(event) {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    event.preventDefault();
    if (busy || !chosenAction || !openReports.length) return;
    const resolutionReason = selectedReason === customDecisionReason ? note.trim() : selectedReason;
    if (!resolutionReason) {
      setError({ message: 'Vui lòng chọn hoặc nhập lý do xử lý.' });
      return;
    }
    setBusy(true);
    setError('');
    try {
      await communityReportsApi.resolve(openReports[0].id, chosenAction, resolutionReason);
      onRefresh();
      notify('Đã lưu quyết định cho bài viết và đóng các báo cáo đang chờ.');
    } catch (err) {
      setError({ message: err.fields?.reason || err.message, conflict: err.status === 409 });
    } finally {
      setBusy(false);
    }
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!busy».
   * Các lời gọi cập nhật gồm «setDecisionOpen».
   * H02016 nhận thao tác từ E02484.
   */
  function closeDecision() {
    if (!busy) setDecisionOpen(false);
  }

  return <div className="report-detail-grid">
    {openReports.length > 0 && <button type="button" className="p-button primary report-save report-decision-shortcut"
      aria-haspopup="dialog" /* «Ra quyết định» · hiển thị phụ thuộc openReports.length > 0 · cập nhật qua setDecisionOpen. E02480. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setDecisionOpen(true)}>
      <ShieldCheck size={16} aria-hidden="true" />Ra quyết định
    </button>}
    <div className="prototype-community report-post-preview">
      {data.postDeleted && <div className="report-deleted-banner" role="status"><span className="report-deleted-tag">Bài viết đã bị xóa</span><p>Đang xem nội dung được lưu phục vụ xử lý báo cáo. Ảnh/video gốc đã xóa không còn khả dụng.</p></div>}
      {post ? <CommunityFeedCard post={post} showStatus>
        {!data.postDeleted && <CommunityPostFooter post={post} preview />}
      </CommunityFeedCard> : <section className="ad-panel community-report-panel">
        <h2>Bài viết #{report.postId}</h2>
        <p>{report.postTitle && <strong>{report.postTitle}. </strong>}Bài viết đã bị xóa.</p>
      </section>}
    </div>
    <section className="ad-panel report-detail-sidebar" aria-labelledby="related-reports-title">
      <header className="report-sidebar-header">
        <h2 id="related-reports-title"><Flag size={19} aria-hidden="true" />Các lượt báo cáo ({data.relatedReports.length})</h2>
        {openReports.length > 0 && <button type="button" className="p-button primary report-save" aria-haspopup="dialog"
          /* «Ra quyết định» · hiển thị phụ thuộc openReports.length > 0 · cập nhật qua setDecisionOpen. E02481. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setDecisionOpen(true)}>
          <ShieldCheck size={16} aria-hidden="true" />Ra quyết định
        </button>}
      </header>
      <div className="report-sidebar-content">
        <CommunityReportAiPanel key={report.postId} reportId={report.id} postId={report.postId} />
        <div className="report-reason-control">
          <div className="report-filter-title"><h3><ListFilter size={16} aria-hidden="true" />Loại báo cáo</h3>
            <span>{openReports.length} chờ · {data.relatedReports.length-openReports.length} đã đóng</span></div>
          <div className="report-reason-chips" role="group" aria-label="Lọc theo lý do báo cáo">
            {Object.entries(reasonOptions).filter(([code]) => code !== legacyReason || reasonCounts.has(legacyReason) || reasonFilter === legacyReason).map(([code,[label,Icon]]) => {
              const count=code==='ALL'?data.relatedReports.length:reasonCounts.get(code)??0;
              return <button className="report-reason-chip" type="button" key={code} data-reason={code} aria-pressed={reasonFilter===code}
                disabled={!count&&reasonFilter!==code} /* khóa khi !count&&reasonFilter!==code. E02482. */ onClick={()=>onReasonFilterChange(code)}
                aria-label={`${reportReasons[code]||label}, ${count} lượt báo cáo`}>
                <Icon size={16} aria-hidden="true" /><span>{label}</span><strong>{count}</strong>
                {reasonFilter===code&&<Check className="report-filter-selected" size={14} aria-hidden="true" />}
              </button>;
            })}
          </div>
          <p className="report-filter-result" role="status">Hiển thị <strong>{filteredReports.length}/{data.relatedReports.length}</strong> lượt báo cáo.
            <span> Quyết định vẫn áp dụng cho toàn bộ báo cáo đang chờ.</span></p>
        </div>
        {filteredReports.length > 0 ? <ul className="report-related-list">
          {filteredReports.map(item => <li key={item.id} className={`report-inline-card${showSelected && item.id === report.id ? ' is-selected' : ''}`}>
            <Link /* Đích theo to · hiển thị phụ thuộc nhánh của filteredReports.length > 0. E02483 → H02021. */ to={reportUrl(item.id, true)} aria-current={showSelected && item.id === report.id ? 'page' : undefined}>
              <div><strong>#{item.id} · {reasonLabel(item)}</strong>
                <small>Người gửi: {item.reporter} · <AdminReportTime value={item.createdAt} /></small></div>
              <ReportStatus status={item.status} />
            </Link>
            {showSelected && item.id === report.id && <div className="report-inline-body">
              <p className="community-report-description"><strong>Nội dung báo cáo:</strong> {data.details || 'Không có mô tả bổ sung.'}</p>
              {data.hasEvidence && <details className="report-inline-evidence"><summary>Xem ảnh bằng chứng</summary><ReportEvidence key={report.id} id={report.id} /></details>}
              {report.status !== 'OPEN' && <dl className="report-inline-resolution">
                <div><dt>Người xử lý</dt><dd>{data.handler || '—'}</dd></div>
                <div><dt>Thời điểm xử lý</dt><dd><AdminReportTime value={data.resolvedAt} /></dd></div>
                <div><dt>Kết quả xử lý</dt><dd className="community-report-description">{data.resolutionNote || '—'}</dd></div>
              </dl>}
            </div>}
          </li>)}
        </ul> : <p className="report-reason-empty">Không có báo cáo thuộc lý do này.</p>}
      </div>
    </section>
    {decisionOpen && openReports.length > 0 && (
      <Modal title="Quyết định cho bài viết" /* «Quyết định cho bài viết» · hiển thị phụ thuộc decisionOpen && openReports.length > 0 · xét !busy · cập nhật qua setDecisionOpen. E02484 → H02016. */ onClose={closeDecision} className="report-decision-dialog">
        <p>Quyết định áp dụng cho {openReports.length} báo cáo đang chờ.</p>
        <form className="community-report-form" /* hiển thị phụ thuộc decisionOpen && openReports.length > 0 · xét busy || !chosenAction || !openReports.length · có thể gọi POST /api/admin/community/reports/{}/decision · cập nhật qua setError, setBusy. E02485 → H02015. Đích có thể có A00087. */ onSubmit={submit} aria-busy={busy}>
          <fieldset className="report-decision-options" disabled={busy}>
            <legend>Chọn hành động</legend>
            {decisions.filter(option => canHide || option.value !== 'HIDE_POST').map(({ value, label, detail, icon: Icon }) => (
              <label className="report-decision-option" key={value}>
                <input type="radio" name="report-action" value={value} checked={chosenAction === value} required
                  aria-labelledby={`report-action-${value}`} aria-describedby={`report-description-${value}`}
                  /* «report-action» · hiển thị phụ thuộc decisionOpen && openReports.length > 0 · cập nhật qua setAction, setSelectedReason, setNote. E02486. */ onChange={() => { setAction(value); setSelectedReason(''); setNote(''); setError(''); }} />
                <span><strong id={`report-action-${value}`}><Icon size={16} aria-hidden="true" />{label}</strong>
                  <small id={`report-description-${value}`}>{detail}</small></span>
              </label>
            ))}
          </fieldset>
          {!canHide && <small>Chỉ có thể ẩn bài đang hiển thị công khai. Bạn vẫn có thể đóng các báo cáo đang chờ.</small>}
          <label htmlFor="community-report-decision-reason">Lý do xử lý (bắt buộc)</label>
          <select id="community-report-decision-reason" value={selectedReason} required disabled={busy || !chosenAction}
            /* khóa khi busy || !chosenAction · hiển thị phụ thuộc decisionOpen && openReports.length > 0 · cập nhật qua setSelectedReason, setError. E02487. */ onChange={event => { setSelectedReason(event.target.value); setError(''); }}>
            <option value="">{chosenAction ? 'Chọn lý do xử lý' : 'Chọn hành động trước'}</option>
            {decisionReasons[chosenAction]?.map(reason => <option key={reason} value={reason}>{reason}</option>)}
            {chosenAction && <option value={customDecisionReason}>Lý do khác</option>}
          </select>
          {selectedReason === customDecisionReason && <>
            <label htmlFor="community-report-decision-note">Nhập lý do khác (bắt buộc)</label>
            <textarea id="community-report-decision-note" rows={3} value={note} maxLength={1000} required
              /* «Ghi căn cứ cho quyết định của bạn…» · khóa khi busy · hiển thị phụ thuộc selectedReason === customDecisionReason · cập nhật qua setNote, setError. E02488. */ onChange={event => { setNote(event.target.value); setError(''); }} disabled={busy}
              placeholder="Ghi căn cứ cho quyết định của bạn…" />
          </>}
          {error && <div role="alert" className="portal-form-alert">
            <p>{error.message}</p>{error.conflict && <button type="button" className="p-button" /* «Tải lại báo cáo» · hiển thị phụ thuộc error.conflict. E02489. */ onClick={onRefresh}>Tải lại báo cáo</button>}
          </div>}
          <button /* Gửi biểu mẫu bao ngoài qua submit. Nút bị khóa khi busy. Tra E02485 tại biểu mẫu. */ type="submit" className={`p-button primary report-save${chosenAction === 'HIDE_POST' ? ' is-danger' : ''}`} disabled={busy}>
            {busy ? 'Đang lưu…' : chosenAction === 'HIDE_POST' ? 'Ẩn bài và đóng báo cáo' : 'Lưu quyết định cho bài viết'}
          </button>
        </form>
      </Modal>
    )}
  </div>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «params.get('status') === 'ALL' || Object.hasOwn(reportStatuses, params.get('status'))», «admin», «reason === legacyReason || Object.hasOwn(reportReasons, reason)».
 * Nhận «{ admin = false }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [admin, id, status, page, requestKey]», «useEffect [id, page, data?.totalPages]».
 * Điểm gọi chính gồm «useSearchParams», «params.get», «reportPage», «useState», «useCommunityLive», «communityReportsApi.detail».
 * Các lời gọi cập nhật gồm «setRevision», «setStats», «setState», «setParams».
 * Trả về cây giao diện cho React render.
 */
export default function CommunityReportsPage({ admin = false }) {
  const [params, setParams] = useSearchParams();
  const status = params.get('status') === 'ALL' || Object.hasOwn(reportStatuses, params.get('status')) ? params.get('status') : 'OPEN';
  const page = reportPage(params.get('page'));
  const id = admin ? reportPage(params.get('id')) : 0;

  const reason = params.get('reason');
  const reasonFilter = reason === legacyReason || Object.hasOwn(reportReasons, reason) ? reason : 'ALL';
  const base = admin ? adminPath : minePath;
  /* Trạng thái «revision» được cập nhật qua «setRevision» trong «CommunityReportsPage». K02290 · Nơi đặt lại gồm refresh. */
  const [revision, setRevision] = useState(0);
  /* Trạng thái «state» được cập nhật qua «setState» trong «ReportEvidence», «CommunityReportsPage». K02291 · Nơi đặt lại gồm ReportEvidence. */
  const [state, setState] = useState({});
  /* Trạng thái «stats» được cập nhật qua «setStats» trong «CommunityReportsPage». */
  const [stats, setStats] = useState(null);
  const requestKey = `${admin}:${id}:${status}:${page}:${revision}`;
  const dataScope = `${admin}:${id}:${status}:${page}`;
  useCommunityLive(admin ? 'reports,posts' : 'my-reports', () => setRevision(value => value + 1));

  /* Hiệu ứng liên quan đến «communityReportsApi.detail», «then», «Promise.all» khi phụ thuộc thay đổi, gồm «admin», «id», «status», «page», «requestKey». Hàm trả về phụ trách dọn dẹp. K02294 · Có nhánh dọn tài nguyên qua controller.abort. Đường gọi có thể tới A00085, A00084, A00086. */
  useEffect(() => {
    const controller = new AbortController();
    const load = id ? communityReportsApi.detail(id, controller.signal)
      : admin ? Promise.all([communityReportsApi.queue(status, page, controller.signal), communityReportsApi.stats(controller.signal)])
          .then(([queue, counts]) => { if (!controller.signal.aborted) setStats(counts); return queue; })
        : communityReportsApi.mine(page, controller.signal);
    load.then(data => {
      if (!controller.signal.aborted) setState({ key: requestKey, scope: dataScope, data });
    }).catch(error => {
      if (!controller.signal.aborted) setState(current => ({ ...([401,403,404].includes(error.status) ? {} : current), key: requestKey, error: error.message }));
    });
    return () => controller.abort();
  }, [admin, id, status, page, requestKey]);

  /*
   * Đồng bộ hoặc cập nhật «refresh» trong phạm vi cộng đồng · báo cáo.
   * Các lời gọi cập nhật gồm «setRevision».
   * H02018 nhận thao tác từ E02493, E02494.
   */
  const refresh = () => setRevision(value => value + 1);
  const data = state.scope === dataScope ? state.data : null;
  /* Hiệu ứng liên quan đến «Math.max», «next.delete», «setParams» khi phụ thuộc thay đổi, gồm «id», «page», «data.totalPages». */
  useEffect(() => {
    if (!id && data && page >= Math.max(1, data.totalPages)) {
      const next = new URLSearchParams(params); next.delete('page'); setParams(next, { replace: true });
    }
  }, [id, page, data?.totalPages]);
  const error = state.key === requestKey ? state.error : null;
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «nextPage».
   * Nhận «nextPage» từ bên gọi.
   * Điểm gọi chính gồm «next.set», «String», «next.delete».
   * Các lời gọi cập nhật gồm «setParams».
   * H02019 nhận thao tác từ E02497, E02498.
   */
  function changePage(nextPage) {
    const next = new URLSearchParams(params);
    nextPage ? next.set('page', String(nextPage)) : next.delete('page');
    setParams(next);
  }
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «nextStatus !== 'OPEN'».
   * Nhận «nextStatus» từ bên gọi.
   * Điểm gọi chính gồm «next.set».
   * Các lời gọi cập nhật gồm «setParams».
   * H02020 nhận thao tác từ E02492, E02496.
   */
  function changeStatus(nextStatus) {
    const next = new URLSearchParams();
    if (nextStatus !== 'OPEN') next.set('status', nextStatus);
    setParams(next);
  }
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «reportId», «review», «!reportId».
   * Nhận «reportId», «review = false» từ bên gọi.
   * Điểm gọi chính gồm «next.set», «String», «next.delete».
   * Điểm gọi trong mã gồm «AdminReportQueue», «AdminReportDetail», «CommunityReportsPage».
   * H02021 nhận thao tác từ E02478, E02483, E02490.
   */
  function reportUrl(reportId, review = false) {
    const next = new URLSearchParams(params);
    reportId ? next.set('id', String(reportId)) : next.delete('id');
    review ? next.set('review', '1') : next.delete('review');
    if (!reportId) next.delete('reason');
    return next.size ? `${base}?${next}` : base;
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «value === 'ALL'».
   * Nhận «value» từ bên gọi.
   * Điểm gọi chính gồm «next.delete», «next.set».
   * Các lời gọi cập nhật gồm «setParams».
   * H02022 nhận thao tác từ E02495.
   */
  function changeReasonFilter(value) {
    const next = new URLSearchParams(params);
    value === 'ALL' ? next.delete('reason') : next.set('reason', value);
    setParams(next, { preventScrollReset: true });
  }

  return <div className={`community-report-page ad-page${admin ? ' admin-report-page' : ''}`}>
    {id > 0 && <Link className="report-back-link" /* «Quay lại danh sách báo cáo» · Đích theo to · hiển thị phụ thuộc id > 0. E02490 → H02021. */ to={reportUrl(null)}><ArrowLeft size={17} aria-hidden="true" />Quay lại danh sách báo cáo</Link>}
    {!admin && <Link /* «Quay lại Cộng đồng» · Đích «/community» · hiển thị phụ thuộc !admin. E02491. */ to="/community">Quay lại Cộng đồng</Link>}
    {admin ? <header className="report-page-heading">
      <span className="report-panel-icon"><Flag size={24} aria-hidden="true" /></span>
      <div>
        <h1>{id ? 'Chi tiết bài viết bị báo cáo' : 'Báo cáo bài viết cộng đồng'}</h1>
      </div>
    </header> : <h1>Báo cáo của tôi</h1>}
    {admin && !id && <div className="report-queue-toolbar">
      <div className="report-status-filters" role="group" aria-label="Lọc theo trạng thái" aria-busy={!stats}>
        {Object.entries(queueFilters).map(([key, label]) => {
          const Icon=statusIcons[key], count=stats?.[key];
          return <button className="report-status-filter" data-status={key} key={key} type="button"
            aria-pressed={status===key} /* hiển thị phụ thuộc admin && !id · xét nextStatus !== 'OPEN' · cập nhật qua setParams. E02492 → H02020. */ onClick={()=>changeStatus(key)}>
            <span className="report-status-filter-label"><span className="report-status-icon"><Icon size={19} aria-hidden="true" /></span>{label}
              {status===key&&<Check size={16} aria-hidden="true" />}</span>
            <span className="report-status-total"><strong>{count?.posts??'—'}</strong> bài viết</span>
            <span className="report-status-subtotal">{count?.reports??'—'} lượt báo cáo</span>
          </button>;
        })}
      </div>
      <p className="report-live-caption"><span aria-hidden="true" />Tự động cập nhật theo thời gian thực</p>
    </div>}
    {error && <StateView kind="error" message={error}><button className="p-button" type="button" /* «Thử lại» · hiển thị phụ thuộc error · cập nhật qua setRevision. E02493 → H02018. */ onClick={refresh}>Thử lại</button></StateView>}
    {!error && !data && <StateView kind="loading" message="Đang tải báo cáo…" />}
    {id > 0 && data && <AdminReportDetail key={id} data={data} /* hiển thị phụ thuộc id > 0 && data · cập nhật qua setRevision. E02494 → H02018. */ onRefresh={refresh} reportUrl={reportUrl}
      reasonFilter={reasonFilter} /* hiển thị phụ thuộc id > 0 && data · xét value === 'ALL' · cập nhật qua setParams. E02495 → H02022. */ onReasonFilterChange={changeReasonFilter} />}
    {!id && data && <>
      {admin ? <AdminReportQueue data={data} status={status} reportUrl={reportUrl} /* hiển thị phụ thuộc nhánh của admin · xét nextStatus !== 'OPEN' · cập nhật qua setParams. E02496 → H02020. */ onReset={() => changeStatus('ALL')} /> :
      <section className="ad-panel community-report-panel" aria-label="Danh sách báo cáo">
        {data.content.length === 0 ? <p role="status">Không có báo cáo ở trang này.</p> : <ul className="community-report-list">
          {data.content.map(row => <li key={row.id}>
            <strong>{row.postTitle || `Báo cáo #${row.id}`}</strong><span>Đã gửi báo cáo thành công</span>
            <time dateTime={row.createdAt}>{reportDate(row.createdAt)}</time>
          </li>)}
        </ul>}
      </section>}
      {(page > 0 || data.totalPages > 1) && <div className="community-report-actions" aria-label="Phân trang">
        <button className="p-button" type="button" disabled={!page} /* «Trang trước» · khóa khi !page · hiển thị phụ thuộc page > 0 || data.totalPages > 1 · xét nextPage · cập nhật qua setParams. E02497 → H02019. */ onClick={() => changePage(page - 1)}><ChevronLeft size={16} aria-hidden="true" />Trang trước</button>
        {data.totalPages > 0 && page < data.totalPages && <span>Trang {page + 1} / {data.totalPages}</span>}
        <button className="p-button" type="button" disabled={page + 1 >= data.totalPages} /* «Trang sau» · khóa khi page + 1 >= data.totalPages · hiển thị phụ thuộc page > 0 || data.totalPages > 1 · xét nextPage · cập nhật qua setParams. E02498 → H02019. */ onClick={() => changePage(page + 1)}>Trang sau<ChevronRight size={16} aria-hidden="true" /></button>
      </div>}
    </>}
  </div>;
}
