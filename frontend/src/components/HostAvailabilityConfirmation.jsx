/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý chủ trọ.
 * Phụ thuộc nội bộ gồm «AvailabilityNotice.jsx», «PortalUI.jsx», «MotionUI.jsx», «availability.js», «host.js».
 * Được tham chiếu từ «HostRoomTypesPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostAvailabilityConfirmation», «confirm».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * HostAvailabilityConfirmation.jsx · F00182 · docs/modules/M04.md. Các thao tác có thể đi qua A00176.
 */
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { hostApi } from '../services/host.js';
import AvailabilityNotice from './AvailabilityNotice.jsx';
import { Modal } from './PortalUI.jsx';
import { Clock3, CircleCheck, RefreshCw, TriangleAlert, DoorOpen, ArrowUpRight, Info } from 'lucide-react';
import { AnimatePresence, MotionButton } from './motion/MotionUI.jsx';
import { availabilityPresentation } from '../services/availability.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «state === 'CURRENT'», «state === 'STALE'», «state === 'UNCONFIRMED'».
 * Nhận «{ type, onConfirmed }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect []».
 * Điểm gọi chính gồm «useState», «useRef», «availabilityPresentation».
 * Trả về cây giao diện cho React render.
 */
export default function HostAvailabilityConfirmation({ type, onConfirmed }) {
  /* Trạng thái «open» được cập nhật qua «setOpen». K00402 · Ban đầu false. true là đang mở, false là đang đóng. Nơi đặt lại gồm confirm. */
  const [open, setOpen] = useState(false);
  /* Trạng thái «busy» được cập nhật qua «setBusy». K00403 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm confirm. */
  const [busy, setBusy] = useState(false);
  /* Trạng thái «error» được cập nhật qua «setError». K00404 · Nơi đặt lại gồm confirm. */
  const [error, setError] = useState('');
  /* Trạng thái «success» được cập nhật qua «setSuccess». K00405 · Nơi đặt lại gồm confirm. */
  const [success, setSuccess] = useState('');
  /* Giữ «lock» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const lock = useRef(false);
  /* Giữ «request» · yêu cầu giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const request = useRef(null);
  useEffect(() => () => request.current?.abort(), []);
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «lock.current», «!controller.signal.aborted».
   * Điểm gọi chính gồm «hostApi.confirmAvailability», «onConfirmed».
   * Các lời gọi cập nhật gồm «setBusy», «setError», «setOpen», «setSuccess».
   * Xử lý lỗi qua «failure».
   * H00568 nhận thao tác từ E00339.
   */
  async function confirm() {
    if (lock.current) return;
    lock.current = true; setBusy(true); setError('');
    const controller = new AbortController(); request.current = controller;
    try {
      const saved = await hostApi.confirmAvailability(type.roomTypeId, controller.signal);
      if (!controller.signal.aborted) {
        onConfirmed(saved); setOpen(false);
        setSuccess('Đã xác nhận tình trạng phòng.');
      }
    } catch (failure) {
      if (!controller.signal.aborted) setError(failure.message || 'Không thể xác nhận. Vui lòng thử lại.');
    } finally {
      lock.current = false;
      if (!controller.signal.aborted) setBusy(false);
    }
  }
  const { state } = availabilityPresentation(type);
  const Icon = state === 'CURRENT' ? CircleCheck : state === 'STALE' ? TriangleAlert : Clock3;
  return <div className="host-availability-confirmation" data-state={state}>
    <div className="host-availability-summary">
      <span className="host-availability-icon"><Icon size={19} aria-hidden="true"/></span>
      <div className="host-availability-copy"><span className="host-availability-label">Thông tin phòng trống</span>
        <strong>{state === 'CURRENT' ? 'Đã xác nhận' : state === 'STALE' ? 'Cần xác nhận lại' : 'Chưa được xác nhận'}</strong>
        {state === 'UNCONFIRMED' ? <p>Kiểm tra danh sách phòng và xác nhận để cập nhật thông tin cho người thuê.</p> : <AvailabilityNotice value={type}/>}
      </div>
    </div>
    <button type="button" className="hm-btn hm-btn-ghost host-availability-button" disabled={!type.totalRooms || busy}
      /* «Xác nhận tình trạng phòng» · khóa khi !type.totalRooms || busy · cập nhật qua setOpen, setError, setSuccess. E00334. */ onClick={() => {setOpen(true); setError(''); setSuccess('');}}><RefreshCw size={15} aria-hidden="true"/>Xác nhận tình trạng phòng</button>
    {!type.totalRooms && <small>Cần có phòng thực tế trước khi xác nhận.</small>}
    <span role="status">{success}</span>
    <AnimatePresence>{open && <Modal className="availability-confirm-modal" title="Xác nhận tình trạng phòng" /* «Xác nhận tình trạng phòng» · hiển thị phụ thuộc open · cập nhật qua setOpen. E00335. */ onClose={() => {if (!busy) setOpen(false);}}>
      <div className="acm-body">
        <div className="acm-context"><span className="acm-icon"><DoorOpen size={21} aria-hidden="true"/></span><div><span>Loại phòng</span><h3>{type.roomType}</h3></div></div>
        <dl className="acm-stats"><div><dt>Phòng còn trống</dt><dd>{type.vacantRooms}<span>phòng</span></dd></div><div><dt>Tổng số phòng</dt><dd>{type.totalRooms}<span>phòng</span></dd></div></dl>
        <div className="acm-note"><Info size={17} aria-hidden="true"/><p>Xác nhận sẽ cập nhật thời gian kiểm tra cho loại phòng và các phòng bên trong. Trạng thái từng phòng được giữ nguyên.</p></div>
        <Link className="acm-room-link" /* «Kiểm tra danh sách phòng» · Đích theo to · hiển thị phụ thuộc open. E00336. */ to={`/host/rooms?propertyId=${type.propertyId}&roomTypeId=${type.roomTypeId}`} /* «Kiểm tra danh sách phòng» · hiển thị phụ thuộc open. E00337. */ onClick={event => {if (busy) event.preventDefault();}} aria-disabled={busy || undefined}>Kiểm tra danh sách phòng<ArrowUpRight size={16} aria-hidden="true"/></Link>
      {error && <p role="alert" className="availability-error">{error}</p>}
      </div>
      <div className="availability-actions acm-footer">
        <MotionButton type="button" className="hm-btn hm-btn-ghost" disabled={busy} /* «Hủy» · khóa khi busy · hiển thị phụ thuộc open · cập nhật qua setOpen. E00338. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setOpen(false)}>Hủy</MotionButton>
        <MotionButton type="button" className="hm-btn hm-btn-primary" disabled={busy} aria-busy={busy} /* khóa khi busy · hiển thị phụ thuộc open · xét lock.current · có thể gọi POST /api/host/room-types/{}/availability-confirmation · cập nhật qua setBusy, setError, setOpen. E00339 → H00568. Tra nơi truyền E02847, E02865. Đích có thể có A00176. */ onClick={confirm}><CircleCheck size={17} aria-hidden="true"/>{busy ? 'Đang xác nhận…' : 'Thông tin hiện tại chính xác'}</MotionButton>
      </div>
    </Modal>}</AnimatePresence>
  </div>;
}
