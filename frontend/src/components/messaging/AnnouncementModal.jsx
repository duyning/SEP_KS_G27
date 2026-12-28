/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Cung cấp thành phần giao diện xử lý «AnnouncementModal».
 * Phụ thuộc nội bộ gồm «messaging.js».
 * Được tham chiếu từ «GroupChatThread.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «AnnouncementModal», «onKey», «handleSelectFiles», «handleSubmit».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * AnnouncementModal.jsx · F00342 · docs/modules/M13.md. Các thao tác có thể đi qua A00236, A00237.
 */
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!open», «!open || !group», «submitting».
 * Nhận «{ open, group, onClose, onPublished, }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [open, group?.id]», «useEffect [open, submitting, onClose]».
 * Điểm gọi chính gồm «useState», «useRef», «window.addEventListener», «CATEGORY_OPTIONS.map», «files.map».
 * Các lời gọi cập nhật gồm «setCategory», «setTitle», «setContent», «setPinOnSend», «setNotifyMembers», «setFiles».
 * Trả về cây giao diện cho React render.
 */
export default function AnnouncementModal({
  open,
  group,
  onClose,
  onPublished,
}) {
  /* Trạng thái «category» được cập nhật qua «setCategory» trong «AnnouncementModal». */
  const [category, setCategory] = useState('GENERAL');
  /* Trạng thái «title» · tiêu đề được cập nhật qua «setTitle» trong «AnnouncementModal». */
  const [title, setTitle] = useState('');
  /* Trạng thái «content» được cập nhật qua «setContent» trong «AnnouncementModal». */
  const [content, setContent] = useState('');
  /* Trạng thái «pinOnSend» được cập nhật qua «setPinOnSend» trong «AnnouncementModal». */
  const [pinOnSend, setPinOnSend] = useState(true);
  /* Trạng thái «notifyMembers» được cập nhật qua «setNotifyMembers» trong «AnnouncementModal». */
  const [notifyMembers, setNotifyMembers] = useState(true);
  /* Trạng thái «files» · các tệp được cập nhật qua «setFiles» trong «AnnouncementModal». K01496 · Nơi đặt lại gồm handleSelectFiles. */
  const [files, setFiles] = useState([]);
  /* Trạng thái «submitting» được cập nhật qua «setSubmitting». K01497 · Ban đầu false. true là đang gửi biểu mẫu, false là biểu mẫu không trong lượt gửi. Nơi đặt lại gồm handleSubmit. */
  const [submitting, setSubmitting] = useState(false);
  /* Trạng thái «error» được cập nhật qua «setError» trong «AnnouncementModal». K01498 · Nơi đặt lại gồm handleSelectFiles, handleSubmit. */
  const [error, setError] = useState('');
  /* Giữ «filePickerRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const filePickerRef = useRef(null);

  /* Hiệu ứng liên quan đến «setCategory», «setTitle», «setContent» khi phụ thuộc thay đổi, gồm «open», «group.id». */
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

  /* Hiệu ứng liên quan đến «window.addEventListener», «window.removeEventListener» khi phụ thuộc thay đổi, gồm «open», «submitting», «onClose». Hàm trả về phụ trách dọn dẹp. K01501 · Có nhánh dọn tài nguyên qua window.removeEventListener. */
  useEffect(() => {
    if (!open) return undefined;
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «e.key === 'Escape' && !submitting».
     * Nhận «e» từ bên gọi.
     * Điểm gọi chính gồm «onClose».
     */
    const onKey = e => {
      if (e.key === 'Escape' && !submitting) onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, submitting, onClose]);

  if (!open || !group) return null;

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!added.length», «merged.length > 6».
   * Nhận «event» · sự kiện từ bên gọi.
   * Các lời gọi cập nhật gồm «setError», «setFiles».
   * H01420 nhận thao tác từ E01711.
   */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «submitting», «!cleanTitle», «!cleanContent».
   * Nhận «e» từ bên gọi.
   * Điểm gọi chính gồm «e.preventDefault», «title.trim», «content.trim», «messagingHubApi.sendGroup», «crypto.randomUUID», «onPublished».
   * Các lời gọi cập nhật gồm «setError», «setSubmitting».
   * Xử lý lỗi qua «err».
   * H01421 nhận thao tác từ E01706.
   */
  async function handleSubmit(e) {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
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
      /* onClick của div chuyển tới onClose. E01704. Tra nơi truyền E01764. */ onClick={e => {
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
            /* «Đóng hộp thoại» · khóa khi submitting. E01705. Tra nơi truyền E01764. */ onClick={onClose}
          >
            <X size={18} />
          </button>
        </header>

        <form className="msg-modal-body msg-form-stack" /* xét submitting · có thể gọi POST /api/messaging/groups/{}/messages · cập nhật qua setError, setSubmitting. E01706 → H01421. Tra nơi truyền E01765, E02554. Đích có thể có A00236, A00237. */ onSubmit={handleSubmit}>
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
                /* khóa khi submitting · cập nhật qua setCategory. E01707. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setCategory(e.target.value)}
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
                /* «Ví dụ: Lịch bảo trì hệ thống điện nước» · khóa khi submitting · cập nhật qua setTitle. E01708. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setTitle(e.target.value)}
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
              /* «Nhập chi tiết thời gian, khu vực ảnh hưởng và lưu ý dành cho người thuê...» · khóa khi submitting · cập nhật qua setContent. E01709. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setContent(e.target.value)}
            />
          </div>

          <div className="msg-form-group">
            <div className="msg-label-row">
              <span className="msg-label">Hình ảnh hoặc tệp đính kèm (tùy chọn)</span>
              <button
                type="button"
                className="msg-btn msg-btn-sm"
                disabled={submitting || files.length >= 6}
                /* khóa khi submitting || files.length >= 6. E01710. */ onClick={() => filePickerRef.current?.click()}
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
              /* xét !added.length · cập nhật qua setError, setFiles. E01711 → H01420. */ onChange={handleSelectFiles}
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
                      /* khóa khi submitting · hiển thị phụ thuộc files.length > 0 · cập nhật qua setFiles. E01712. */ onClick={() => setFiles(prev => prev.filter((_, i) => i !== idx))}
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
                /* khóa khi submitting · cập nhật qua setPinOnSend. E01713. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setPinOnSend(e.target.checked)}
              />
              <Pin size={14} aria-hidden="true" />
              <span>Ghim lên đầu nhóm</span>
            </label>

            <label className="hmsg-check-row">
              <input
                type="checkbox"
                checked={notifyMembers}
                disabled={submitting}
                /* khóa khi submitting · cập nhật qua setNotifyMembers. E01714. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setNotifyMembers(e.target.checked)}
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
            <button type="button" className="msg-btn" disabled={submitting} /* «Hủy» · khóa khi submitting. E01715. Tra nơi truyền E01764. */ onClick={onClose}>
              Hủy
            </button>
            <button /* Gửi biểu mẫu bao ngoài qua handleSubmit. Nút bị khóa khi submitting. Tra E01706 tại biểu mẫu. */ type="submit" className="msg-btn msg-btn-primary" disabled={submitting}>
              {submitting ? <Loader2 size={15} className="msg-spin" /> : <Megaphone size={15} />}
              <span>{submitting ? 'Đang đăng…' : 'Đăng thông báo'}</span>
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}
