/*
 * Module Dịch vụ và xét duyệt · Web React.
 * Cung cấp thành phần giao diện xử lý dịch vụ.
 * Phụ thuộc nội bộ gồm «PortalUI.jsx», «Button.jsx», «Field.jsx», «Modal.jsx», «StatusBadge.jsx», «AuthContext.jsx», «useServiceLive.js».
 * Được tham chiếu từ «ServiceRequestModal.jsx», «ServicesCatalog.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «vietnamMinute», «requiredLabel», «ServiceRequestForm», «validate», «update», «blur», «setSchedule».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * ServiceRequests.jsx · F00258 · docs/modules/M12.md. Khi effect chạy, đối chiếu A00022. Các thao tác có thể đi qua A00377, A00378.
 */
import useServiceLive from '../hooks/useServiceLive.js';
import { useToast } from './PortalUI.jsx';
import { CalendarDays, Inbox, LoaderCircle } from 'lucide-react';
import StatusBadge from './common/StatusBadge.jsx';
import UIField from './common/Field.jsx';
import UIButton from './common/Button.jsx';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { authApi } from '../services/auth.js';
import Modal from './common/Modal.jsx';
import { serviceRequestsApi as api, vietnamSchedule, requestTime } from '../services/service-requests.js';
import '../styles/service-requests.css';

const labels = { PENDING: 'Chờ phản hồi', ACCEPTED: 'Đã nhận', REJECTED: 'Đã từ chối' };
/* Điểm gọi chính gồm «slice», «toISOString», «Date.now». H01080 nhận thao tác từ E01130. */
const vietnamMinute = () => new Date(Date.now() + 7 * 60 * 60 * 1000 + 60000).toISOString().slice(0, 16);
/*
 * Trả về cây giao diện cho React render.
 * Nhận «text» từ bên gọi.
 * Điểm gọi trong mã gồm «ServiceRequestForm».
 * H01081 được tham chiếu từ ServiceRequestForm.
 */
const requiredLabel = text => <>{text}<span className="svc-required" aria-hidden="true"> *</span></>;
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!user?.userId», «controller.signal.aborted || profile.userId !== user.userId», «!editedFields.current.has(name)».
 * Nhận «{ service, onBusyChange, onDirtyChange, onSuccess, onCancel }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [user?.userId]».
 * Điểm gọi chính gồm «useAuth», «useState», «useRef», «catch», «then», «authApi.me».
 * Các lời gọi cập nhật gồm «setForm», «setProfileHint».
 * Trả về cây giao diện cho React render.
 */
export function ServiceRequestForm({ service, onBusyChange, onDirtyChange, onSuccess, onCancel }) {
  const { user } = useAuth();
  /* Trạng thái «form» được cập nhật qua «setForm» trong «ServiceRequestForm». K01166 · Nơi đặt lại gồm update. */
  const [form, setForm] = useState({ contactName: user?.fullName || '', contactPhone: user?.phoneNumber || '', description: '', address: '', scheduledAt: '' });
  /* Trạng thái «busy» được cập nhật qua «setBusy». K01167 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm submit, respond. */
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [result, setResult] = useState(null);
  /* Giữ «initialForm» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const initialForm = useRef(form);
  /* Giữ «editedFields» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const editedFields = useRef(new Set());
  /* Trạng thái «profileHint» được cập nhật qua «setProfileHint» trong «ServiceRequestForm». */
  const [profileHint, setProfileHint] = useState('');
  /* Hiệu ứng liên quan đến «catch», «then», «authApi.me» khi phụ thuộc thay đổi, gồm «user.userId». Hàm trả về phụ trách dọn dẹp. K01173 · Có nhánh dọn tài nguyên qua controller.abort. Đường gọi có thể tới A00022. */
  useEffect(() => {
    if (!user?.userId) return;
    const controller = new AbortController();
    authApi.me(controller.signal).then(profile => {
      if (controller.signal.aborted || profile.userId !== user.userId) return;
      const contact = { contactName: profile.fullName || '', contactPhone: profile.phoneNumber || '' };
      setForm(previous => {
        const next = { ...previous };
        for (const [name, value] of Object.entries(contact)) {
          if (!editedFields.current.has(name)) {
            next[name] = value;
            initialForm.current = { ...initialForm.current, [name]: value };
          }
        }
        return next;
      });
      setProfileHint(profile.phoneNumber ? '' : 'Tài khoản chưa lưu số điện thoại. Vui lòng bổ sung số liên hệ cho yêu cầu này.');
    }).catch(() => {
      if (!controller.signal.aborted) setProfileHint('Chưa tải được hồ sơ mới nhất. Vui lòng kiểm tra lại thông tin liên hệ.');
    });
    return () => controller.abort();
  }, [user?.userId]);
  /* Trạng thái «fieldErrors» được cập nhật qua «setFieldErrors». K01174 · Nơi đặt lại gồm update, blur, submit. */
  const [fieldErrors, setFieldErrors] = useState({});
  /* Trạng thái «minimum» được cập nhật qua «setMinimum». */
  const [minimum, setMinimum] = useState(vietnamMinute);
  /* Giữ «lock» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const lock = useRef(false);
  const [date = '', time = ''] = form.scheduledAt.split('T');
  const [hour = '', minute = ''] = time.split(':');
  const hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
  const minutes = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!value.contactName.trim()», «!/^(0|\+84)[35789][0-9]{8}$/.test(value.contactPhone.trim())», «value.description.trim().length < 10».
   * Nhận «value = form» từ bên gọi.
   * Điểm gọi chính gồm «value.contactName.trim», «test», «value.contactPhone.trim», «value.description.trim», «vietnamSchedule».
   * Xử lý lỗi qua «err».
   * Điểm gọi trong mã gồm «update», «blur», «submit».
   * H01083 được tham chiếu từ update, blur.
   */
  const validate = (value = form) => {
    const errors = {};
    if (!value.contactName.trim()) errors.contactName = 'Vui lòng nhập người liên hệ.';
    if (!/^(0|\+84)[35789][0-9]{8}$/.test(value.contactPhone.trim())) errors.contactPhone = 'Vui lòng nhập số điện thoại Việt Nam hợp lệ.';
    if (value.description.trim().length < 10) errors.description = 'Vui lòng mô tả yêu cầu ít nhất 10 ký tự.';
    try { vietnamSchedule(value.scheduledAt); } catch (err) { errors.scheduledAt = err.message; }
    return errors;
  };
  /*
   * Điểm gọi chính gồm «editedFields.current.add», «onDirtyChange», «some», «validate».
   * Nhận «name» · tên, «value» từ bên gọi.
   * Các lời gọi cập nhật gồm «setForm», «setFieldErrors».
   * Điểm gọi trong mã gồm «setSchedule».
   * H01084 nhận thao tác từ E01125, E01127, E01129.
   */
  const update = (name, value) => { editedFields.current.add(name); const next = { ...form, [name]: value }; setForm(next); onDirtyChange?.(Object.keys(next).some(key => next[key] !== initialForm.current[key])); setFieldErrors(previous => ({ ...previous, [name]: validate(next)[name] })); };
  /*
   * Điểm gọi chính gồm «validate».
   * Nhận «name» · tên từ bên gọi.
   * Các lời gọi cập nhật gồm «setFieldErrors».
   * H01085 nhận thao tác từ E01124, E01126, E01128.
   */
  const blur = name => setFieldErrors(previous => ({ ...previous, [name]: validate()[name] }));
  /*
   * Điểm gọi chính gồm «update».
   * Nhận «day», «hh», «mm» từ bên gọi.
   * H01086 nhận thao tác từ E01132, E01133, E01134.
   */
  const setSchedule = (day, hh, mm) => update('scheduledAt', day + 'T' + hh + ':' + mm);
  if (!user) return <p><Link /* «Đăng nhập» · Đích «/login». E01122. */ to="/login">Đăng nhập</Link> để gửi yêu cầu sử dụng dịch vụ.</p>;
  if (user.userId === service.providerId) return null;
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «lock.current», «Object.keys(errors).length», «onSuccess».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «validate», «onBusyChange», «api.submit», «vietnamSchedule», «onDirtyChange».
   * Các lời gọi cập nhật gồm «setFieldErrors», «setError», «setBusy», «setResult».
   * Xử lý lỗi qua «err».
   * H01087 nhận thao tác từ E01123.
   */
  async function submit(event) {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    event.preventDefault(); if (lock.current) return;
    const errors = validate(); setFieldErrors(errors); setError('');
    if (Object.keys(errors).length) return;
    lock.current = true; setBusy(true); onBusyChange?.(true);
    try { const saved = await api.submit({ ...form, serviceId: service.serviceId, scheduledAt: vietnamSchedule(form.scheduledAt) }); onDirtyChange?.(false); if (onSuccess) onSuccess(saved); else setResult(saved); }
    catch (err) { setError(err.message); }
    finally { lock.current = false; setBusy(false); onBusyChange?.(false); }
  }
  return <section className="service-request-panel">
    {result ? <p className="service-request-success" role="status">Đã gửi yêu cầu thành công — Chờ chủ dịch vụ phản hồi. Bạn có thể theo dõi tại “Yêu cầu dịch vụ”.</p> : <form noValidate className="service-request-form" /* hiển thị phụ thuộc nhánh của result · xét lock.current · cập nhật qua setFieldErrors, setError, setBusy. E01123 → H01087. Tra nơi truyền E01120, E01119. Đích có thể có A00377. */ onSubmit={submit} aria-busy={busy}>
      <p>Lịch hẹn theo giờ Việt Nam (UTC+7), định dạng 24 giờ. Các mục có dấu <span className="svc-required">*</span> là bắt buộc.</p>
      {error && <p role="alert" className="service-error">{error}</p>}
      <fieldset disabled={busy}>
        <UIField label={requiredLabel('Người liên hệ')} error={fieldErrors.contactName}><input required maxLength={100} value={form.contactName} /* hiển thị phụ thuộc nhánh của result · cập nhật qua setFieldErrors. E01124 → H01085. */ onBlur={() => blur('contactName')} /* hiển thị phụ thuộc nhánh của result · cập nhật qua setForm, setFieldErrors. E01125 → H01084. Tra nơi truyền E01119. */ onChange={e => update('contactName', e.target.value)}/></UIField>
        <UIField label={requiredLabel('Số điện thoại')} error={fieldErrors.contactPhone} helper={!form.contactPhone ? profileHint : undefined}><input required type="tel" autoComplete="tel" maxLength={20} value={form.contactPhone} /* hiển thị phụ thuộc nhánh của result · cập nhật qua setFieldErrors. E01126 → H01085. */ onBlur={() => blur('contactPhone')} /* hiển thị phụ thuộc nhánh của result · cập nhật qua setForm, setFieldErrors. E01127 → H01084. Tra nơi truyền E01119. */ onChange={e => update('contactPhone', e.target.value)}/></UIField>
        <UIField label={requiredLabel('Nội dung yêu cầu')} error={fieldErrors.description}><textarea required minLength={10} maxLength={2000} value={form.description} /* hiển thị phụ thuộc nhánh của result · cập nhật qua setFieldErrors. E01128 → H01085. */ onBlur={() => blur('description')} /* hiển thị phụ thuộc nhánh của result · cập nhật qua setForm, setFieldErrors. E01129 → H01084. Tra nơi truyền E01119. */ onChange={e => update('description', e.target.value)}/></UIField>
        <div className="service-request-schedule" /* hiển thị phụ thuộc nhánh của result · cập nhật qua setMinimum. E01130 → H01080. */ onFocus={() => setMinimum(vietnamMinute())} /* hiển thị phụ thuộc nhánh của result · cập nhật qua setFieldErrors. E01131 → H01085. */ onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) blur('scheduledAt'); }}>
          <UIField label={requiredLabel('Ngày hẹn')} error={fieldErrors.scheduledAt}><input type="date" required min={minimum.slice(0,10)} value={date} /* hiển thị phụ thuộc nhánh của result · cập nhật qua setSchedule. E01132 → H01086. */ onChange={e => setSchedule(e.target.value, hour, minute)}/></UIField>
          <UIField label={requiredLabel('Giờ (00–23)')}><select required value={hour} aria-invalid={!!fieldErrors.scheduledAt} /* hiển thị phụ thuộc nhánh của result · cập nhật qua setSchedule. E01133 → H01086. */ onChange={e => setSchedule(date, e.target.value, minute)}><option value="">Giờ</option>{hours.map(h => <option key={h} value={h} disabled={date === minimum.slice(0,10) && h < minimum.slice(11,13)}>{h}</option>)}</select></UIField>
          <UIField label={requiredLabel('Phút')}><select required value={minute} aria-invalid={!!fieldErrors.scheduledAt} /* hiển thị phụ thuộc nhánh của result · cập nhật qua setSchedule. E01134 → H01086. */ onChange={e => setSchedule(date, hour, e.target.value)}><option value="">Phút</option>{minutes.map(m => <option key={m} value={m} disabled={date === minimum.slice(0,10) && hour === minimum.slice(11,13) && m < minimum.slice(14,16)}>{m}</option>)}</select></UIField>
        </div>
        <UIField label="Địa chỉ thực hiện (nếu cần)"><input maxLength={500} value={form.address} /* hiển thị phụ thuộc nhánh của result · cập nhật qua setForm, setFieldErrors. E01135 → H01084. Tra nơi truyền E01119. */ onChange={e => update('address', e.target.value)}/></UIField>
      </fieldset>
      <footer className="service-request-submit-footer">
        {onCancel && <UIButton type="button" className="svc-btn" disabled={busy} /* «Hủy» · khóa khi busy · hiển thị phụ thuộc onCancel. E01136. Tra nơi truyền E01118, E01174. */ onClick={onCancel}>Hủy</UIButton>}
        <UIButton type="submit" className="svc-btn svc-btn-primary" disabled={busy}>{busy && <LoaderCircle className="spin" size={18} aria-hidden="true" />}{busy ? 'Đang gửi…' : 'Gửi yêu cầu'}</UIButton>
      </footer>
    </form>}
  </section>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!controller.signal.aborted», «loading», «!error && !rows.length».
 * Nhận «{ onClose }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [mode, revision]».
 * Điểm gọi chính gồm «useToast», «useState», «useRef», «finally», «catch», «then».
 * Các lời gọi cập nhật gồm «setLoading», «setRows», «setError», «setChoice».
 * Trả về cây giao diện cho React render.
 */
export default function ServiceRequests({ onClose }) {
  const notify = useToast();
  /* Trạng thái «responseError» được cập nhật qua «setResponseError». K01178 · Nơi đặt lại gồm respond. */
  const [responseError, setResponseError] = useState('');
  /* Trạng thái «mode» được cập nhật qua «setMode». */
  const [mode, setMode] = useState('mine'), [rows, setRows] = useState([]), [loading, setLoading] = useState(true);
  /* Trạng thái «error» được cập nhật qua «setError» trong «submit», «ServiceRequests». K01182 · Nơi đặt lại gồm submit, respond. */
  const [error, setError] = useState(''), [revision, setRevision] = useState(0), [busy, setBusy] = useState(false);
  /* Trạng thái «choice» được cập nhật qua «setChoice» trong «ServiceRequests». K01185 · Nơi đặt lại gồm respond. */
  const [choice, setChoice] = useState(null), [reason, setReason] = useState('');
  /* Giữ «lock» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const lock = useRef(false);
  /* Hiệu ứng liên quan đến «setLoading», «setRows», «setError» khi phụ thuộc thay đổi, gồm «mode», «revision». Hàm trả về phụ trách dọn dẹp. K01188 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    const controller = new AbortController(); setLoading(true); setRows([]); setError(''); setChoice(null);
    api[mode](controller.signal).then(data => { if (!controller.signal.aborted) setRows(data); })
      .catch(err => { if (!controller.signal.aborted) setError(err.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [mode, revision]);
  useServiceLive(signal => api[mode](signal), data => { setRows(data); setError(''); setLoading(false); }, { enabled: !busy, identity: mode });
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «lock.current || !choice», «choice.decision === 'REJECTED'», «reason.trim()».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «api.respond», «reason.trim», «previous.map», «notify».
   * Các lời gọi cập nhật gồm «setBusy», «setError», «setRows», «setChoice», «setResponseError».
   * Xử lý lỗi qua «err».
   * H01089 nhận thao tác từ E01146.
   */
  async function respond(event) {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    event.preventDefault(); if (lock.current || !choice) return;
    lock.current = true; setBusy(true); setError('');
    try {
      const updated = await api.respond(choice.row.requestId, { decision: choice.decision, reason: choice.decision === 'REJECTED' ? (reason.trim() ? (reason.trim().length < 10 ? 'Lý do từ chối: ' + reason.trim() : reason.trim()) : 'Nhà cung cấp không nhận yêu cầu này.') : reason, revision: choice.row.revision });
      setRows(previous => previous.map(row => row.requestId === updated.requestId ? updated : row)); setChoice(null); notify(updated.status === 'ACCEPTED' ? 'Đã nhận yêu cầu dịch vụ.' : 'Đã từ chối yêu cầu dịch vụ.', 'success');
    } catch (err) { setResponseError(err.message); setError(err.message); if (err.status === 409) setChoice(null); }
    finally { lock.current = false; setBusy(false); }
  }
  return <Modal title="Yêu cầu dịch vụ" maxWidth="900px" /* «Yêu cầu dịch vụ» · điểm xử lý onClose. E01137. Tra nơi truyền E01172. */ onClose={() => { if (!busy) onClose(); }}>
    <div className="service-request-panel">
      <div className="service-request-toolbar"><div className="svc-actions service-request-tabs" role="group" aria-label="Loại yêu cầu">
        <UIButton className="svc-btn" aria-pressed={mode === 'mine'} disabled={busy} /* «Tôi đã gửi» · khóa khi busy · cập nhật qua setMode. E01138. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setMode('mine')}>Tôi đã gửi</UIButton>
        <UIButton className="svc-btn" aria-pressed={mode === 'incoming'} disabled={busy} /* «Khách gửi cho tôi» · khóa khi busy · cập nhật qua setMode. E01139. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setMode('incoming')}>Khách gửi cho tôi</UIButton>
        </div>
      </div>

      {error && <p role="alert" className="service-error">{error} Hãy tải lại để kiểm tra trạng thái mới nhất.</p>}
      {loading ? <p role="status">Đang tải yêu cầu…</p> : !error && !rows.length ? <div className="service-request-empty"><Inbox size={36} aria-hidden="true" /><h3>{mode === 'mine' ? 'Bạn chưa gửi yêu cầu nào' : 'Chưa có yêu cầu từ khách'}</h3><p>{mode === 'mine' ? 'Chọn dịch vụ phù hợp và gửi yêu cầu để nhà cung cấp liên hệ với bạn.' : 'Yêu cầu mới sẽ xuất hiện tại đây khi khách gửi đến dịch vụ của bạn.'}</p><Link className="svc-btn" /* «Xem danh sách dịch vụ» · Đích «/services» · hiển thị phụ thuộc nhánh của !error && !rows.length. E01140. */ to="/services" /* «Xem danh sách dịch vụ» · hiển thị phụ thuộc nhánh của !error && !rows.length. E01141. Tra nơi truyền E01172. */ onClick={onClose}>Xem danh sách dịch vụ</Link></div> : rows.map(row => <article className="service-request-card" key={row.requestId}>
        <header className="request-card-heading"><h3>#{row.requestId} · {row.serviceName}</h3><StatusBadge status={row.status} label={labels[row.status]}/></header><p className="request-card-calendar"><CalendarDays size={16} aria-hidden="true" />{new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(row.scheduledAt)).replace(', ', ' ').replace(/^(\d{2}:\d{2}) (.*)$/, '$2 $1')}</p>
        <dl className="request-card-facts"><dt>Khách hàng</dt><dd>{row.contactName}</dd><dt>Điện thoại</dt><dd><a /* Đích theo href · hiển thị phụ thuộc nhánh của !error && !rows.length. E01142. */ href={'tel:' + row.contactPhone.replace(/[^+0-9]/g, '')}>{row.contactPhone}</a></dd><dt>Nội dung</dt><dd className="service-text">{row.description}</dd></dl>{row.address && <p>Địa chỉ: {row.address}</p>}
        {row.handledAt && <p>Phản hồi lúc {requestTime(row.handledAt)} · Người xử lý #{row.handledBy}</p>}
        {row.responseReason && <p className="service-text">Phản hồi: {row.responseReason}</p>}
        {mode === 'incoming' && row.status === 'PENDING' && <>
          {!row.canAccept && <p>Dịch vụ hoặc quyền đã ngừng, hoặc lịch đã qua. Bạn vẫn có thể từ chối kèm lý do.</p>}
          <div className="svc-actions request-card-actions"><UIButton className="svc-btn svc-btn-primary" disabled={busy || !row.canAccept} /* «Nhận yêu cầu» · khóa khi busy || !row.canAccept · hiển thị phụ thuộc mode === 'incoming' && row.status === 'PENDING' · cập nhật qua setChoice, setReason, setResponseError. E01143. */ onClick={() => { setChoice({ row, decision: 'ACCEPTED' }); setReason(''); setResponseError(''); }}>Nhận yêu cầu</UIButton><UIButton className="svc-btn request-reject" disabled={busy} /* «Từ chối» · khóa khi busy · hiển thị phụ thuộc mode === 'incoming' && row.status === 'PENDING' · cập nhật qua setChoice, setReason. E01144. */ onClick={() => { setChoice({ row, decision: 'REJECTED' }); setReason(''); }}>Từ chối</UIButton></div>
        </>}
      </article>)}
      <p className="request-timezone-note">Thời gian theo giờ Việt Nam (UTC+7).</p>
      {choice && <Modal title={choice.decision === 'ACCEPTED' ? 'Nhận yêu cầu dịch vụ?' : 'Từ chối yêu cầu dịch vụ?'} maxWidth="480px" closeDisabled={busy} /* hiển thị phụ thuộc choice · cập nhật qua setChoice. E01145. */ onClose={() => { if (!busy) setChoice(null); }}>
        <form className="service-request-form" /* hiển thị phụ thuộc choice · xét lock.current || !choice · cập nhật qua setBusy, setError, setRows. E01146 → H01089. Đích có thể có A00378. */ onSubmit={respond}><p>#{choice.row.requestId} · {choice.row.serviceName}</p>
        {responseError && <p role="alert" className="service-error">{responseError}</p>}
        {choice.decision === 'REJECTED' && <UIField label="Lý do từ chối (tùy chọn)"><textarea maxLength={2000} value={reason} disabled={busy} /* khóa khi busy · hiển thị phụ thuộc choice.decision === 'REJECTED' · cập nhật qua setReason. E01147. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setReason(e.target.value)} /><small>Nếu để trống, khách sẽ nhận thông báo: “Nhà cung cấp không nhận yêu cầu này.”</small></UIField>}
        <div className="svc-actions request-card-actions"><UIButton type="button" className="svc-btn" disabled={busy} /* «Hủy» · khóa khi busy · hiển thị phụ thuộc choice · cập nhật qua setChoice. E01148. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setChoice(null)}>Hủy</UIButton><UIButton type="submit" className={'svc-btn ' + (choice.decision === 'REJECTED' ? 'request-reject' : 'svc-btn-primary')} disabled={busy}>{busy && <LoaderCircle className="spin" size={16} aria-hidden="true" />}{busy ? 'Đang lưu…' : 'Xác nhận'}</UIButton></div></form>
      </Modal>}
    </div>
  </Modal>;
}
