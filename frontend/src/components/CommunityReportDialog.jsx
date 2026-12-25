/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Cung cấp thành phần giao diện xử lý cộng đồng · báo cáo.
 * Phụ thuộc nội bộ gồm «PortalUI.jsx», «community-reports.js», «community-reports.css».
 * Được tham chiếu từ «CommunityPrototype.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityReportDialog», «resize», «submit».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * CommunityReportDialog.jsx · F00167 · docs/modules/M08.md. Các thao tác có thể đi qua A00082.
 */
import { useId, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Modal, useToast } from './PortalUI.jsx';
import { communityReportsApi, reportReasons } from '../services/community-reports.js';
import '../styles/community-reports.css';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!el», «!parent || typeof ResizeObserver === 'undefined'», «!user».
 * Nhận «{ post, user, onClose, onReported }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useLayoutEffect [reason, details]».
 * Điểm gọi chính gồm «useId», «useToast», «useRef», «useState», «resize», «observer.observe».
 * Trả về cây giao diện cho React render.
 */
export default function CommunityReportDialog({ post, user, onClose, onReported }) {
  const fieldId = useId();
  const notify = useToast();
  /* Giữ «detailsRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const detailsRef = useRef(null);
  /* Trạng thái «reason» · lý do được cập nhật qua «setReason». */
  const [reason, setReason] = useState('');
  /* Trạng thái «details» được cập nhật qua «setDetails». */
  const [details, setDetails] = useState('');
  /* Trạng thái «error» được cập nhật qua «setError». K00239 · Nơi đặt lại gồm submit. */
  const [error, setError] = useState('');
  /* Trạng thái «busy» được cập nhật qua «setBusy». K00240 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm submit. */
  const [busy, setBusy] = useState(false);

  /* Hiệu ứng liên quan đến «Math.min», «Math.max», «resize» khi phụ thuộc thay đổi, gồm «reason», «details». Hàm trả về phụ trách dọn dẹp. K00241 · Có nhánh dọn tài nguyên qua observer.disconnect. */
  useLayoutEffect(() => {
    const el = detailsRef.current;
    if (!el) return;
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «el.scrollHeight > el.clientHeight».
     * Điểm gọi trong mã gồm «CommunityReportDialog».
     * H00464 được tham chiếu từ CommunityReportDialog.
     */
    const resize = () => {
      el.style.height = '0px';
      const height = Math.min(180, Math.max(76, el.scrollHeight + 2));
      el.style.height = `${height}px`;
      el.style.overflowY = el.scrollHeight > el.clientHeight ? 'auto' : 'hidden';
    };
    resize();
    const parent = el.parentElement;
    if (!parent || typeof ResizeObserver === 'undefined') return;
    let width = parent.clientWidth;
    const observer = new ResizeObserver(() => {
      if (parent.clientWidth !== width) { width = parent.clientWidth; resize(); }
    });
    observer.observe(parent);
    return () => observer.disconnect();
  }, [reason, details]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «busy», «reason === 'OTHER' && !details.trim()», «reason === 'OTHER'».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «details.trim», «communityReportsApi.submit», «onReported», «onClose», «notify».
   * Các lời gọi cập nhật gồm «setError», «setBusy».
   * Xử lý lỗi qua «err».
   * H00465 nhận thao tác từ E00209.
   */
  async function submit(event) {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    event.preventDefault();
    if (busy) return;
    if (reason === 'OTHER' && !details.trim()) {
      setError('Vui lòng nhập lý do khác.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await communityReportsApi.submit(post.id, reason, reason === 'OTHER' ? details.trim() : '', null);
      onReported?.(post.id);
      onClose();
      notify('Đã gửi báo cáo thành công.');
    } catch (err) {
      setError(err.fields?.reason || err.fields?.details || err.message);
    } finally {
      setBusy(false);
    }
  }

  return <Modal title="Báo cáo bài viết" className="community-report-dialog" /* «Báo cáo bài viết» · điểm xử lý onClose. E00207. Tra nơi truyền E00197. */ onClose={() => { if (!busy) onClose(); }}>
    {!user ? <>
      <p>Bạn cần đăng nhập để gửi báo cáo.</p>
      <div className="community-report-actions">
        <Link className="p-button primary" /* «Đăng nhập» · Đích «/login» · hiển thị phụ thuộc nhánh của !user. E00208. */ to="/login" state={{ from: `/community#post-${post.id}` }}>Đăng nhập</Link>
      </div>
    </> : <form className="community-report-form" /* hiển thị phụ thuộc nhánh của !user · xét busy · có thể gọi POST /api/community/posts/{}/reports · cập nhật qua setError, setBusy. E00209 → H00465. Tra nơi truyền E00196, E00197. Đích có thể có A00082. */ onSubmit={submit} aria-busy={busy}>
      <label htmlFor={`${fieldId}-reason`}>Lý do báo cáo</label>
      <select id={`${fieldId}-reason`} required value={reason} /* khóa khi busy · hiển thị phụ thuộc nhánh của !user · cập nhật qua setReason, setError. E00210. */ onChange={event => { setReason(event.target.value); setError(''); }} disabled={busy}>
        <option value="" disabled>Chọn lý do</option>
        {Object.entries(reportReasons).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select>
      {reason === 'OTHER' && <>
        <label htmlFor={`${fieldId}-details`}>Nhập lý do khác</label>
        <textarea id={`${fieldId}-details`} ref={detailsRef} className="community-report-autogrow" rows={2} maxLength={1000} required placeholder="Nhập lý do báo cáo..."
          value={details} /* «Nhập lý do báo cáo...» · khóa khi busy · hiển thị phụ thuộc reason === 'OTHER' · cập nhật qua setDetails, setError. E00211. */ onChange={event => { setDetails(event.target.value); setError(''); }} disabled={busy} />
      </>}
      {error && <p role="alert" className="portal-form-alert">{error}</p>}
      <div className="community-report-actions">
        <button type="button" className="p-button" /* «Hủy» · khóa khi busy · hiển thị phụ thuộc nhánh của !user. E00212. Tra nơi truyền E00197. */ onClick={onClose} disabled={busy}>Hủy</button>
        <button /* Gửi biểu mẫu bao ngoài qua submit. Nút bị khóa khi busy. Tra E00209 tại biểu mẫu. */ type="submit" className="p-button primary" disabled={busy}>{busy ? 'Đang gửi…' : 'Gửi báo cáo'}</button>
      </div>
    </form>}
  </Modal>;
}
