import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Bell,
  Building2,
  Loader2,
  Megaphone,
  Paperclip,
  Pin,
  X,
} from 'lucide-react';
import { ANNOUNCEMENT_CATEGORY_META, messagingHubApi } from '../../services/messaging.js';

const CATEGORY_OPTIONS = Object.entries(ANNOUNCEMENT_CATEGORY_META).map(([value, meta]) => ({
  value,
  label: meta.label,
}));

export default function AnnouncementModal({
  open,
  group,
  onClose,
  onPublished,
}) {
  const [category, setCategory] = useState('GENERAL');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [pinOnSend, setPinOnSend] = useState(true);
  const [notifyMembers, setNotifyMembers] = useState(true);
  const [files, setFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const filePickerRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setCategory('GENERAL');
    setTitle('');
    setContent('');
    setPinOnSend(true);
    setNotifyMembers(true);
    setFiles([]);
    setError('');
  }, [open, group?.id]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = e => {
      if (e.key === 'Escape' && !submitting) onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, submitting, onClose]);

  if (!open || !group) return null;

  function handleSelectFiles(event) {
    const added = [...(event.target.files || [])];
    event.target.value = '';
    if (!added.length) return;
    const merged = [...files, ...added];
    if (merged.length > 6) {
      setError('Tối đa 6 ảnh hoặc tệp đính kèm cho mỗi thông báo.');
      return;
    }
    setError('');
    setFiles(merged);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    const cleanTitle = title.trim();
    const cleanContent = content.trim();
    if (!cleanTitle) {
      setError('Vui lòng nhập tiêu đề thông báo.');
      return;
    }
    if (!cleanContent) {
      setError('Vui lòng nhập nội dung thông báo.');
      return;
    }
    if (cleanContent.length > 1800) {
      setError('Nội dung thông báo không vượt quá 1.800 ký tự.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const created = await messagingHubApi.sendGroup(
        group.id,
        {
          clientMessageId: crypto.randomUUID(),
          content: cleanContent,
          messageType: 'ANNOUNCEMENT',
          pin: pinOnSend,
          announcementCategory: category,
          announcementTitle: cleanTitle,
          notifyMembers,
        },
        undefined,
        files
      );
      onPublished?.(created);
      onClose?.();
    } catch (err) {
      setError(err.message || 'Không thể đăng thông báo nhà trọ. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="msg-modal-backdrop"
      role="presentation"
      onClick={e => {
        if (e.target === e.currentTarget && !submitting) onClose?.();
      }}
    >
      <div
        className="msg-modal hmsg-ann-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="hmsg-ann-modal-title"
      >
        <header className="msg-modal-head">
          <div className="msg-modal-head-copy">
            <span className="msg-modal-icon" aria-hidden="true">
              <Megaphone size={18} />
            </span>
            <div>
              <h3 id="hmsg-ann-modal-title">Đăng thông báo nhà trọ</h3>
              <p>Gửi thông báo chính thức đến toàn bộ thành viên trong nhóm.</p>
            </div>
          </div>
          <button
            type="button"
            className="msg-icon-btn"
            aria-label="Đóng hộp thoại"
            disabled={submitting}
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </header>

        <form className="msg-modal-body msg-form-stack" onSubmit={handleSubmit}>
          <div className="hmsg-ann-target">
            <Building2 size={15} aria-hidden="true" />
            <span>Nhà trọ nhận thông báo:</span>
            <strong>{group.propertyName || group.title}</strong>
          </div>

          <div className="msg-form-row-2">
            <div className="msg-form-group">
              <label className="msg-label" htmlFor="hmsg-ann-category">
                Loại thông báo <span className="msg-req">*</span>
              </label>
              <select
                id="hmsg-ann-category"
                className="msg-select"
                value={category}
                disabled={submitting}
                onChange={e => setCategory(e.target.value)}
              >
                {CATEGORY_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="msg-form-group">
              <label className="msg-label" htmlFor="hmsg-ann-title">
                Tiêu đề <span className="msg-req">*</span>
              </label>
              <input
                id="hmsg-ann-title"
                className="msg-input"
                type="text"
                maxLength={160}
                placeholder="Ví dụ: Lịch bảo trì hệ thống điện nước"
                value={title}
                disabled={submitting}
                onChange={e => setTitle(e.target.value)}
                autoFocus
              />
            </div>
          </div>

          <div className="msg-form-group">
            <div className="msg-label-row">
              <label className="msg-label" htmlFor="hmsg-ann-content">
                Nội dung thông báo <span className="msg-req">*</span>
              </label>
              <small className="msg-muted">{content.length}/1.800</small>
            </div>
            <textarea
              id="hmsg-ann-content"
              className="msg-textarea"
              rows={5}
              maxLength={1800}
              placeholder="Nhập chi tiết thời gian, khu vực ảnh hưởng và lưu ý dành cho người thuê..."
              value={content}
              disabled={submitting}
              onChange={e => setContent(e.target.value)}
            />
          </div>

          <div className="msg-form-group">
            <div className="msg-label-row">
              <span className="msg-label">Hình ảnh hoặc tệp đính kèm (tùy chọn)</span>
              <button
                type="button"
                className="msg-btn msg-btn-sm"
                disabled={submitting || files.length >= 6}
                onClick={() => filePickerRef.current?.click()}
              >
                <Paperclip size={14} aria-hidden="true" />
                <span>Chọn tệp ({files.length}/6)</span>
              </button>
            </div>
            <input
              ref={filePickerRef}
              type="file"
              hidden
              multiple
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={handleSelectFiles}
            />
            {files.length > 0 && (
              <div className="msg-photo-chips">
                {files.map((f, idx) => (
                  <span key={`${f.name}-${idx}`} className="msg-photo-chip">
                    <span>{f.name}</span>
                    <button
                      type="button"
                      aria-label={`Bỏ tệp ${f.name}`}
                      disabled={submitting}
                      onClick={() => setFiles(prev => prev.filter((_, i) => i !== idx))}
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="hmsg-ann-options">
            <label className="hmsg-check-row">
              <input
                type="checkbox"
                checked={pinOnSend}
                disabled={submitting}
                onChange={e => setPinOnSend(e.target.checked)}
              />
              <Pin size={14} aria-hidden="true" />
              <span>Ghim lên đầu nhóm</span>
            </label>

            <label className="hmsg-check-row">
              <input
                type="checkbox"
                checked={notifyMembers}
                disabled={submitting}
                onChange={e => setNotifyMembers(e.target.checked)}
              />
              <Bell size={14} aria-hidden="true" />
              <span>Gửi thông báo đến thành viên</span>
            </label>
          </div>

          {error && (
            <div className="msg-alert is-danger" role="alert">
              <AlertCircle size={15} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <footer className="msg-modal-footer">
            <button type="button" className="msg-btn" disabled={submitting} onClick={onClose}>
              Hủy
            </button>
            <button type="submit" className="msg-btn msg-btn-primary" disabled={submitting}>
              {submitting ? <Loader2 size={15} className="msg-spin" /> : <Megaphone size={15} />}
              <span>{submitting ? 'Đang đăng…' : 'Đăng thông báo'}</span>
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}
