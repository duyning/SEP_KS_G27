/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Cung cấp thành phần giao diện xử lý sự cố.
 * Phụ thuộc nội bộ gồm «Modal.jsx», «messaging.js».
 * Được tham chiếu từ «MessagesPage.jsx», «HostMessagesPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «IncidentPhotoThumb», «IncidentDetailDrawer», «handleLandlordSubmit», «handleTenantAction», «handleAddPhotos».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * IncidentDetailDrawer.jsx · F00348 · docs/modules/M13.md. Các thao tác có thể đi qua A00211, A00212, A00213, A00214.
 */
import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Building2,
  Camera,
  CheckCircle2,
  Clock,
  Loader2,
  RotateCcw,
  ShieldAlert,
  X,
} from 'lucide-react';
import Modal from '../common/Modal.jsx';
import {
  formatDateTimeVi,
  INCIDENT_CATEGORY_META,
  INCIDENT_PRIORITY_META,
  INCIDENT_STATUS_META,
  incidentsApi,
} from '../../services/messaging.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «c.signal.aborted», «!c.signal.aborted», «failed».
 * Nhận «{ reportId, attachment }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [reportId, attachment.id]».
 * Điểm gọi chính gồm «useState», «catch», «then», «incidentsApi.attachment», «URL.createObjectURL».
 * Các lời gọi cập nhật gồm «setUrl», «setFailed».
 * Trả về cây giao diện cho React render.
 */
function IncidentPhotoThumb({ reportId, attachment }) {
  /* Trạng thái «url» · địa chỉ được cập nhật qua «setUrl» trong «IncidentPhotoThumb». */
  const [url, setUrl] = useState(null);
  /* Trạng thái «failed» được cập nhật qua «setFailed» trong «IncidentPhotoThumb». */
  const [failed, setFailed] = useState(false);

  /* Hiệu ứng liên quan đến «catch», «then», «incidentsApi.attachment» khi phụ thuộc thay đổi, gồm «reportId», «attachment.id». Hàm trả về phụ trách dọn dẹp. K01565 · Có nhánh dọn tài nguyên qua c.abort. */
  useEffect(() => {
    const c = new AbortController();
    let objectUrl = null;
    incidentsApi
      .attachment(reportId, attachment.id, c.signal)
      .then(blob => {
        if (c.signal.aborted) return;
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      })
      .catch(() => {
        if (!c.signal.aborted) setFailed(true);
      });
    return () => {
      c.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [reportId, attachment.id]);

  if (failed) return <span className="msg-photo-fallback">{attachment.fileName}</span>;
  if (!url) return <span className="msg-photo-fallback">Đang tải ảnh…</span>;
  return (
    <a /* Đích theo href. E01775. */ href={url} target="_blank" rel="noopener noreferrer" className="msg-incident-photo">
      <img src={url} alt={attachment.fileName} />
    </a>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!reportId», «c.signal.aborted», «data.summary.estimatedCompletionAt».
 * Nhận «{ reportId: reportIdProp, incidentId, onUpdated, onClose, }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [reportId]».
 * Điểm gọi chính gồm «useState», «useRef», «finally», «catch», «then», «incidentsApi.detail».
 * Các lời gọi cập nhật gồm «setLoading», «setError», «setActionError», «setNote», «setPhotos», «setDetail».
 * Trả về cây giao diện cho React render.
 */
export default function IncidentDetailDrawer({
  reportId: reportIdProp,
  incidentId,
  onUpdated,
  onClose,
}) {
  const reportId = reportIdProp ?? incidentId;
  /* Trạng thái «detail» được cập nhật qua «setDetail» trong «IncidentDetailDrawer». K01566 · Nơi đặt lại gồm handleLandlordSubmit, handleTenantAction. */
  const [detail, setDetail] = useState(null);
  /* Trạng thái «loading» được cập nhật qua «setLoading» trong «IncidentDetailDrawer». K01567 · Ban đầu true. true là đang chờ dữ liệu, false là đã ra khỏi trạng thái chờ. */
  const [loading, setLoading] = useState(true);
  /* Trạng thái «error» được cập nhật qua «setError» trong «IncidentDetailDrawer». */
  const [error, setError] = useState('');
  /* Trạng thái «busy» được cập nhật qua «setBusy». K01569 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm handleLandlordSubmit, handleTenantAction. */
  const [busy, setBusy] = useState(false);
  /* Trạng thái «actionError» được cập nhật qua «setActionError» trong «IncidentDetailDrawer». K01570 · Nơi đặt lại gồm handleLandlordSubmit, handleTenantAction. */
  const [actionError, setActionError] = useState('');

  // Landlord form
  /* Trạng thái «nextStatus» được cập nhật qua «setNextStatus» trong «IncidentDetailDrawer». K01571 · Nơi đặt lại gồm handleLandlordSubmit. */
  const [nextStatus, setNextStatus] = useState('');
  /* Trạng thái «note» được cập nhật qua «setNote» trong «IncidentDetailDrawer». K01572 · Nơi đặt lại gồm handleLandlordSubmit, handleTenantAction. */
  const [note, setNote] = useState('');
  /* Trạng thái «etaLocal» được cập nhật qua «setEtaLocal» trong «IncidentDetailDrawer». */
  const [etaLocal, setEtaLocal] = useState('');
  /* Trạng thái «photos» được cập nhật qua «setPhotos» trong «IncidentDetailDrawer». K01574 · Nơi đặt lại gồm handleLandlordSubmit, handleTenantAction, handleAddPhotos. */
  const [photos, setPhotos] = useState([]);
  /* Giữ «fileRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const fileRef = useRef(null);

  /* Hiệu ứng liên quan đến «setLoading», «setError», «setActionError» khi phụ thuộc thay đổi, gồm «reportId». Hàm trả về phụ trách dọn dẹp. K01576 · Có nhánh dọn tài nguyên qua c.abort. */
  useEffect(() => {
    if (!reportId) return;
    const c = new AbortController();
    setLoading(true);
    setError('');
    setActionError('');
    setNote('');
    setPhotos([]);
    incidentsApi
      .detail(reportId, c.signal)
      .then(data => {
        if (c.signal.aborted) return;
        setDetail(data);
        setNextStatus(data.summary.status);
        setEtaLocal(
          data.summary.estimatedCompletionAt
            ? new Date(data.summary.estimatedCompletionAt).toISOString().slice(0, 16)
            : ''
        );
      })
      .catch(err => {
        if (!c.signal.aborted) setError(err.message || 'Không tải được chi tiết báo cáo sự cố.');
      })
      .finally(() => {
        if (!c.signal.aborted) setLoading(false);
      });
    return () => c.abort();
  }, [reportId]);

  if (!reportId) return null;

  const s = detail?.summary;
  const statusMeta = s ? (INCIDENT_STATUS_META[s.status] || { label: s.status, tone: 'neutral' }) : null;
  const catMeta = s ? (INCIDENT_CATEGORY_META[s.category] || { label: s.category, tone: 'neutral' }) : null;
  const prioMeta = s ? (INCIDENT_PRIORITY_META[s.priority] || { label: s.priority, tone: 'neutral' }) : null;

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «busy || !s», «etaLocal».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «incidentsApi.hostUpdate», «note.trim», «toISOString», «onUpdated».
   * Các lời gọi cập nhật gồm «setBusy», «setActionError», «setDetail», «setNextStatus», «setNote», «setPhotos».
   * Xử lý lỗi qua «err».
   * H01443 nhận thao tác từ E01777.
   */
  async function handleLandlordSubmit(event) {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    event.preventDefault();
    if (busy || !s) return;
    setBusy(true);
    setActionError('');
    try {
      const updated = await incidentsApi.hostUpdate(
        s.id,
        {
          status: nextStatus,
          note: note.trim() || null,
          estimatedCompletionAt: etaLocal ? new Date(etaLocal).toISOString() : null,
        },
        photos
      );
      setDetail(updated);
      setNextStatus(updated.summary.status);
      setNote('');
      setPhotos([]);
      onUpdated?.(updated);
    } catch (err) {
      setActionError(err.message || 'Không thể cập nhật tiến độ xử lý.');
    } finally {
      setBusy(false);
    }
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «busy || !s».
   * Nhận «action» từ bên gọi.
   * Điểm gọi chính gồm «incidentsApi.tenantAction», «note.trim», «onUpdated».
   * Các lời gọi cập nhật gồm «setBusy», «setActionError», «setDetail», «setNote», «setPhotos».
   * Xử lý lỗi qua «err».
   * H01444 nhận thao tác từ E01786, E01787, E01788.
   */
  async function handleTenantAction(action) {
    if (busy || !s) return;
    setBusy(true);
    setActionError('');
    try {
      const updated = await incidentsApi.tenantAction(
        s.id,
        { action, note: note.trim() || null },
        photos
      );
      setDetail(updated);
      setNote('');
      setPhotos([]);
      onUpdated?.(updated);
    } catch (err) {
      setActionError(err.message || 'Không thể thực hiện thao tác.');
    } finally {
      setBusy(false);
    }
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!added.length».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «slice».
   * Các lời gọi cập nhật gồm «setPhotos».
   * H01445 nhận thao tác từ E01781, E01784.
   */
  function handleAddPhotos(event) {
    const added = [...(event.target.files || [])];
    event.target.value = '';
    if (!added.length) return;
    const merged = [...photos, ...added].slice(0, 6);
    setPhotos(merged);
  }

  return (
    <Modal
      title="Chi tiết báo cáo sự cố"
      subtitle={s ? s.title : 'Đang tải thông tin…'}
      icon={
        <span className="msg-modal-icon is-warn" aria-hidden="true">
          <ShieldAlert size={19} />
        </span>
      }
      maxWidth="700px"
      className="msg-modal"
      closeDisabled={busy}
      /* «Chi tiết báo cáo sự cố» · điểm xử lý onClose. E01776. Tra nơi truyền E02572, E03093. */ onClose={() => { if (!busy) onClose?.(); }}
    >
      {loading ? (
        <div className="msg-state" role="status">
          <Loader2 size={22} className="msg-spin" aria-hidden="true" />
          <p>Đang tải chi tiết báo cáo…</p>
        </div>
      ) : error ? (
        <div className="msg-alert is-danger" role="alert">
          <AlertCircle size={16} aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : detail && s ? (
        <div className="msg-incident-detail">
          <div className="msg-badge-row">
            <span className={`msg-pill is-${statusMeta.tone}`}>{statusMeta.label}</span>
            <span className={`msg-pill is-${catMeta.tone}`}>{catMeta.label}</span>
            <span className={`msg-pill is-${prioMeta.tone}`}>Ưu tiên: {prioMeta.label}</span>
          </div>

          <div className="msg-info-grid">
            <div>
              <span>Nhà trọ</span>
              <strong>
                <Building2 size={14} aria-hidden="true" /> {s.propertyName}
              </strong>
            </div>
            <div>
              <span>Phòng</span>
              <strong>{s.roomNumber}</strong>
            </div>
            <div>
              <span>Người báo cáo</span>
              <strong>{s.reporterName}</strong>
            </div>
            <div>
              <span>Thời gian tạo</span>
              <strong>{formatDateTimeVi(s.createdAt)}</strong>
            </div>
            {s.estimatedCompletionAt && (
              <div>
                <span>Dự kiến hoàn thành</span>
                <strong>{formatDateTimeVi(s.estimatedCompletionAt)}</strong>
              </div>
            )}
            {s.resolvedAt && (
              <div>
                <span>Hoàn thành lúc</span>
                <strong>{formatDateTimeVi(s.resolvedAt)}</strong>
              </div>
            )}
          </div>

          <div className="msg-detail-box">
            <h4>Mô tả sự cố</h4>
            <p>{detail.description}</p>
            {detail.resolutionNote && (
              <div className="msg-resolution-note">
                <strong>Phương án / kết quả xử lý:</strong> {detail.resolutionNote}
              </div>
            )}
          </div>

          {!detail.restrictedGroupView && detail.attachments?.length > 0 && (
            <div className="msg-detail-box">
              <h4>Hình ảnh đính kèm ({detail.attachments.length})</h4>
              <div className="msg-incident-photos">
                {detail.attachments.map(att => (
                  <div key={att.id} className="msg-incident-photo-card">
                    <IncidentPhotoThumb reportId={s.id} attachment={att} />
                    <span className="msg-photo-stage">
                      {att.stage === 'RESOLUTION' ? 'Ảnh kết quả' : 'Ảnh hiện trường'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Landlord management panel */}
          {detail.canLandlordManage && (
            <form className="msg-action-panel" /* hiển thị phụ thuộc detail.canLandlordManage · xét busy || !s · có thể gọi PATCH /api/incidents/{}/host-update · cập nhật qua setBusy, setActionError, setDetail. E01777 → H01443. Tra nơi truyền E02571, E03094. Đích có thể có A00211, A00212. */ onSubmit={handleLandlordSubmit}>
              <h4>Cập nhật xử lý sự cố (Chủ trọ)</h4>
              {actionError && (
                <div className="msg-alert is-danger" role="alert">
                  <AlertCircle size={15} />
                  <span>{actionError}</span>
                </div>
              )}
              <div className="msg-form-row-2">
                <div className="msg-form-group">
                  <label className="msg-label" htmlFor="host-inc-status">Trạng thái mới</label>
                  <select
                    id="host-inc-status"
                    className="msg-input"
                    value={nextStatus}
                    disabled={busy}
                    /* khóa khi busy · hiển thị phụ thuộc detail.canLandlordManage · cập nhật qua setNextStatus. E01778. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setNextStatus(e.target.value)}
                  >
                    {Object.entries(INCIDENT_STATUS_META).map(([key, meta]) => (
                      <option key={key} value={key}>{meta.label}</option>
                    ))}
                  </select>
                </div>
                <div className="msg-form-group">
                  <label className="msg-label" htmlFor="host-inc-eta">Dự kiến hoàn thành</label>
                  <input
                    id="host-inc-eta"
                    type="datetime-local"
                    className="msg-input"
                    value={etaLocal}
                    disabled={busy}
                    /* khóa khi busy · hiển thị phụ thuộc detail.canLandlordManage · cập nhật qua setEtaLocal. E01779. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setEtaLocal(e.target.value)}
                  />
                </div>
              </div>
              <div className="msg-form-group">
                <label className="msg-label" htmlFor="host-inc-note">Ghi chú phương án / kết quả xử lý</label>
                <textarea
                  id="host-inc-note"
                  className="msg-input msg-textarea"
                  rows={2}
                  value={note}
                  disabled={busy}
                  /* «Ví dụ: Thợ điện sẽ qua lúc 14h hôm nay để thay aptomat...» · khóa khi busy · hiển thị phụ thuộc detail.canLandlordManage · cập nhật qua setNote. E01780. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setNote(e.target.value)}
                  placeholder="Ví dụ: Thợ điện sẽ qua lúc 14h hôm nay để thay aptomat..."
                />
              </div>
              <div className="msg-action-bar">
                <input ref={fileRef} type="file" hidden multiple accept="image/jpeg,image/png,image/webp" /* hiển thị phụ thuộc detail.canLandlordManage · xét !added.length · cập nhật qua setPhotos. E01781 → H01445. */ onChange={handleAddPhotos} />
                <button type="button" className="msg-btn msg-btn-sm" disabled={busy} /* khóa khi busy · hiển thị phụ thuộc detail.canLandlordManage. E01782. */ onClick={() => fileRef.current?.click()}>
                  <Camera size={14} aria-hidden="true" />
                  <span>Ảnh kết quả ({photos.length})</span>
                </button>
                <button /* Gửi biểu mẫu bao ngoài qua handleLandlordSubmit. Nút bị khóa khi busy. Tra E01777 tại biểu mẫu. */ type="submit" className="msg-btn msg-btn-primary msg-btn-sm" disabled={busy}>
                  {busy ? <Loader2 size={14} className="msg-spin" /> : <CheckCircle2 size={14} />}
                  <span>Cập nhật tiến độ</span>
                </button>
              </div>
            </form>
          )}

          {/* Tenant action panel */}
          {detail.canTenantAct && (
            <div className="msg-action-panel">
              <h4>Phản hồi &amp; Xác nhận (Người thuê)</h4>
              {actionError && (
                <div className="msg-alert is-danger" role="alert">
                  <AlertCircle size={15} />
                  <span>{actionError}</span>
                </div>
              )}
              <textarea
                className="msg-input msg-textarea"
                rows={2}
                value={note}
                disabled={busy}
                /* «Bổ sung thông tin, ghi chú xác nhận hoặc lý do cần xử lý lại...» · khóa khi busy · hiển thị phụ thuộc detail.canTenantAct · cập nhật qua setNote. E01783. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setNote(e.target.value)}
                placeholder="Bổ sung thông tin, ghi chú xác nhận hoặc lý do cần xử lý lại..."
              />
              <div className="msg-action-bar">
                <input ref={fileRef} type="file" hidden multiple accept="image/jpeg,image/png,image/webp" /* hiển thị phụ thuộc detail.canTenantAct · xét !added.length · cập nhật qua setPhotos. E01784 → H01445. */ onChange={handleAddPhotos} />
                {s.status !== 'RESOLVED' && (
                  <>
                    <button type="button" className="msg-btn msg-btn-sm" disabled={busy} /* khóa khi busy · hiển thị phụ thuộc s.status !== 'RESOLVED'. E01785. */ onClick={() => fileRef.current?.click()}>
                      <Camera size={14} aria-hidden="true" />
                      <span>Thêm ảnh ({photos.length})</span>
                    </button>
                    <button type="button" className="msg-btn msg-btn-sm" disabled={busy} /* «Bổ sung thông tin» · khóa khi busy · hiển thị phụ thuộc s.status !== 'RESOLVED' · xét busy || !s · có thể gọi POST /api/incidents/{}/tenant-action · cập nhật qua setBusy, setActionError, setDetail. E01786 → H01444. Tra nơi truyền E02571, E03094. Đích có thể có A00213, A00214. */ onClick={() => handleTenantAction('ADD_INFO')}>
                      Bổ sung thông tin
                    </button>
                  </>
                )}
                {(s.status === 'WAITING_CONFIRMATION' || s.status === 'IN_PROGRESS') && (
                  <button
                    type="button"
                    className="msg-btn msg-btn-primary msg-btn-sm"
                    disabled={busy}
                    /* khóa khi busy · hiển thị phụ thuộc s.status === 'WAITING_CONFIRMATION' || s.status === 'IN_PROGRESS' · xét busy || !s · có thể gọi POST /api/incidents/{}/tenant-action · cập nhật qua setBusy, setActionError, setDetail. E01787 → H01444. Tra nơi truyền E02571, E03094. Đích có thể có A00213, A00214. */ onClick={() => handleTenantAction('CONFIRM_RESOLVED')}
                  >
                    <CheckCircle2 size={14} aria-hidden="true" />
                    <span>Xác nhận đã khắc phục</span>
                  </button>
                )}
                {(s.status === 'WAITING_CONFIRMATION' || s.status === 'RESOLVED') && (
                  <button
                    type="button"
                    className="msg-btn msg-btn-warn msg-btn-sm"
                    disabled={busy}
                    /* khóa khi busy · hiển thị phụ thuộc s.status === 'WAITING_CONFIRMATION' || s.status === 'RESOLVED' · xét busy || !s · có thể gọi POST /api/incidents/{}/tenant-action · cập nhật qua setBusy, setActionError, setDetail. E01788 → H01444. Tra nơi truyền E02571, E03094. Đích có thể có A00213, A00214. */ onClick={() => handleTenantAction('REOPEN')}
                  >
                    <RotateCcw size={14} aria-hidden="true" />
                    <span>Yêu cầu xử lý lại</span>
                  </button>
                )}
                {s.status === 'PENDING' && (
                  <button
                    type="button"
                    className="msg-btn msg-btn-danger msg-btn-sm"
                    disabled={busy}
                    /* khóa khi busy · hiển thị phụ thuộc s.status === 'PENDING' · xét busy || !s · có thể gọi POST /api/incidents/{}/tenant-action · cập nhật qua setBusy, setActionError, setDetail. E01789 → H01444. Tra nơi truyền E02571, E03094. Đích có thể có A00213, A00214. */ onClick={() => handleTenantAction('CANCEL')}
                  >
                    <X size={14} aria-hidden="true" />
                    <span>Hủy báo cáo</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Status history timeline */}
          <div className="msg-detail-box">
            <h4>Lịch sử xử lý ({detail.history?.length || 0})</h4>
            <ol className="msg-timeline">
              {(detail.history || []).map(h => {
                const nextMeta = INCIDENT_STATUS_META[h.newStatus] || { label: h.newStatus, tone: 'neutral' };
                return (
                  <li key={h.id}>
                    <div className="msg-timeline-head">
                      <span className={`msg-pill is-${nextMeta.tone}`}>{nextMeta.label}</span>
                      <span className="msg-timeline-actor">{h.changedByName}</span>
                      <time>
                        <Clock size={12} aria-hidden="true" /> {formatDateTimeVi(h.createdAt)}
                      </time>
                    </div>
                    {h.note && <p>{h.note}</p>}
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
