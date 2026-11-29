import { useId, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Modal, useToast } from './PortalUI.jsx';
import { communityReportsApi, reportReasons } from '../services/community-reports.js';
import '../styles/community-reports.css';

export default function CommunityReportDialog({ post, user, onClose, onReported }) {
  const fieldId = useId();
  const notify = useToast();
  const detailsRef = useRef(null);
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useLayoutEffect(() => {
    const el = detailsRef.current;
    if (!el) return;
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

  async function submit(event) {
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

  return <Modal title="Báo cáo bài viết" className="community-report-dialog" onClose={() => { if (!busy) onClose(); }}>
    {!user ? <>
      <p>Bạn cần đăng nhập để gửi báo cáo.</p>
      <div className="community-report-actions">
        <Link className="p-button primary" to="/login" state={{ from: `/community#post-${post.id}` }}>Đăng nhập</Link>
      </div>
    </> : <form className="community-report-form" onSubmit={submit} aria-busy={busy}>
      <label htmlFor={`${fieldId}-reason`}>Lý do báo cáo</label>
      <select id={`${fieldId}-reason`} required value={reason} onChange={event => { setReason(event.target.value); setError(''); }} disabled={busy}>
        <option value="" disabled>Chọn lý do</option>
        {Object.entries(reportReasons).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select>
      {reason === 'OTHER' && <>
        <label htmlFor={`${fieldId}-details`}>Nhập lý do khác</label>
        <textarea id={`${fieldId}-details`} ref={detailsRef} className="community-report-autogrow" rows={2} maxLength={1000} required placeholder="Nhập lý do báo cáo..."
          value={details} onChange={event => { setDetails(event.target.value); setError(''); }} disabled={busy} />
      </>}
      {error && <p role="alert" className="portal-form-alert">{error}</p>}
      <div className="community-report-actions">
        <button type="button" className="p-button" onClick={onClose} disabled={busy}>Hủy</button>
        <button type="submit" className="p-button primary" disabled={busy}>{busy ? 'Đang gửi…' : 'Gửi báo cáo'}</button>
      </div>
    </form>}
  </Modal>;
}
