/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Cung cấp thành phần giao diện xử lý sự cố · báo cáo.
 * Phụ thuộc nội bộ gồm «Modal.jsx», «messaging.js».
 * Được tham chiếu từ «MessagesPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «IncidentReportModal», «selectedRoom», «handleSelectPhotos», «handleSubmit».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * IncidentReportModal.jsx · F00350 · docs/modules/M13.md. Các thao tác có thể đi qua A00208, A00209.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Building2,
  Camera,
  Loader2,
  Lock,
  Users,
  X,
} from 'lucide-react';
import Modal from '../common/Modal.jsx';
import {
  INCIDENT_CATEGORY_META,
  INCIDENT_PRIORITY_META,
  incidentsApi,
} from '../../services/messaging.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!isOpen», «eligibleRooms.length > 0», «submitting».
 * Nhận «{ isOpen, eligibleRooms = [], defaultPropertyId = null, onCreated, onClose, }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [isOpen, eligibleRooms, defaultPropertyId]», «useMemo [eligibleRooms, selectedKey]».
 * Điểm gọi chính gồm «useState», «useRef», «eligibleRooms.find», «Number», «eligibleRooms.map», «map».
 * Các lời gọi cập nhật gồm «setError», «setTitle», «setDescription», «setCategory», «setPriority», «setVisibility».
 * Trả về cây giao diện cho React render.
 */
export default function IncidentReportModal({
  isOpen,
  eligibleRooms = [],
  defaultPropertyId = null,
  onCreated,
  onClose,
}) {
  /* Trạng thái «selectedKey» được cập nhật qua «setSelectedKey» trong «IncidentReportModal». */
  const [selectedKey, setSelectedKey] = useState('');
  /* Trạng thái «category» được cập nhật qua «setCategory» trong «IncidentReportModal». */
  const [category, setCategory] = useState('ELECTRICITY');
  /* Trạng thái «priority» được cập nhật qua «setPriority» trong «IncidentReportModal». */
  const [priority, setPriority] = useState('MEDIUM');
  /* Trạng thái «title» · tiêu đề được cập nhật qua «setTitle» trong «IncidentReportModal». */
  const [title, setTitle] = useState('');
  /* Trạng thái «description» · mô tả được cập nhật qua «setDescription» trong «IncidentReportModal». */
  const [description, setDescription] = useState('');
  /* Trạng thái «visibility» được cập nhật qua «setVisibility» trong «IncidentReportModal». */
  const [visibility, setVisibility] = useState('PRIVATE_LANDLORD');
  /* Trạng thái «photos» được cập nhật qua «setPhotos» trong «IncidentReportModal». K01586 · Nơi đặt lại gồm handleSelectPhotos. */
  const [photos, setPhotos] = useState([]);
  /* Trạng thái «submitting» được cập nhật qua «setSubmitting». K01587 · Ban đầu false. true là đang gửi biểu mẫu, false là biểu mẫu không trong lượt gửi. Nơi đặt lại gồm handleSubmit. */
  const [submitting, setSubmitting] = useState(false);
  /* Trạng thái «error» được cập nhật qua «setError» trong «IncidentReportModal». K01588 · Nơi đặt lại gồm handleSelectPhotos, handleSubmit. */
  const [error, setError] = useState('');
  /* Giữ «fileInputRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const fileInputRef = useRef(null);

  /* Hiệu ứng liên quan đến «setError», «setTitle», «setDescription» khi phụ thuộc thay đổi, gồm «isOpen», «eligibleRooms», «defaultPropertyId». */
  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setTitle('');
    setDescription('');
    setCategory('ELECTRICITY');
    setPriority('MEDIUM');
    setVisibility('PRIVATE_LANDLORD');
    setPhotos([]);
    if (eligibleRooms.length > 0) {
      const preferred =
        (defaultPropertyId != null &&
          eligibleRooms.find(r => Number(r.propertyId) === Number(defaultPropertyId))) ||
        eligibleRooms[0];
      setSelectedKey(`${preferred.propertyId}:${preferred.roomId}`);
    } else {
      setSelectedKey('');
    }
  }, [isOpen, eligibleRooms, defaultPropertyId]);

  /* Tính lại «selectedRoom» khi phụ thuộc thay đổi, gồm «eligibleRooms», «selectedKey». */
  /* Điểm gọi chính gồm «eligibleRooms.find». */
  const selectedRoom = useMemo(
    () => eligibleRooms.find(r => `${r.propertyId}:${r.roomId}` === selectedKey) || null,
    [eligibleRooms, selectedKey]
  );

  if (!isOpen) return null;

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!added.length», «merged.length > 6», «!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «includes».
   * Các lời gọi cập nhật gồm «setError», «setPhotos».
   * H01451 nhận thao tác từ E01803.
   */
  function handleSelectPhotos(event) {
    const added = [...(event.target.files || [])];
    event.target.value = '';
    if (!added.length) return;
    const merged = [...photos, ...added];
    if (merged.length > 6) {
      setError('Tối đa 6 hình ảnh minh họa cho mỗi báo cáo.');
      return;
    }
    for (const file of added) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        setError('Chỉ hỗ trợ ảnh định dạng JPG, PNG hoặc WEBP.');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError(`Ảnh "${file.name}" vượt quá giới hạn 5 MB.`);
        return;
      }
    }
    setError('');
    setPhotos(merged);
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «submitting || !selectedRoom», «title.trim().length < 3», «description.trim().length < 5».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «title.trim», «description.trim», «incidentsApi.create», «onCreated», «onClose».
   * Các lời gọi cập nhật gồm «setError», «setSubmitting».
   * Xử lý lỗi qua «err».
   * H01452 nhận thao tác từ E01794.
   */
  async function handleSubmit(event) {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    event.preventDefault();
    if (submitting || !selectedRoom) return;
    if (title.trim().length < 3) {
      setError('Tiêu đề sự cố phải có ít nhất 3 ký tự.');
      return;
    }
    if (description.trim().length < 5) {
      setError('Vui lòng mô tả chi tiết sự cố (tối thiểu 5 ký tự).');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const created = await incidentsApi.create(
        {
          propertyId: selectedRoom.propertyId,
          roomId: selectedRoom.roomId,
          category,
          priority,
          title: title.trim(),
          description: description.trim(),
          visibility,
        },
        photos
      );
      onCreated?.(created);
      onClose?.();
    } catch (err) {
      setError(err.message || 'Không gửi được báo cáo sự cố. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      title="Báo cáo sự cố"
      subtitle="Gửi yêu cầu xử lý sự cố điện, nước, thiết bị hoặc an ninh trực tiếp tới chủ trọ."
      icon={
        <span className="msg-modal-icon is-warn" aria-hidden="true">
          <AlertTriangle size={19} />
        </span>
      }
      maxWidth="620px"
      className="msg-modal"
      closeDisabled={submitting}
      closeOnBackdrop={!submitting}
      closeOnEscape={!submitting}
      /* «Báo cáo sự cố» · điểm xử lý onClose. E01792. Tra nơi truyền E02570. */ onClose={() => { if (!submitting) onClose?.(); }}
      footer={
        <div className="msg-modal-footer">
          <button
            type="button"
            className="msg-btn"
            disabled={submitting}
            /* «Hủy» · khóa khi submitting. E01793. Tra nơi truyền E02570. */ onClick={onClose}
          >
            Hủy
          </button>
          <button /* Gửi biểu mẫu liên kết qua thuộc tính form qua handleSubmit. Nút bị khóa khi submitting || !selectedRoom. Tra E01794 tại biểu mẫu. */
            type="submit"
            form="incident-report-form"
            className="msg-btn msg-btn-primary"
            disabled={submitting || !selectedRoom}
          >
            {submitting ? (
              <>
                <Loader2 size={15} className="msg-spin" aria-hidden="true" />
                <span>Đang gửi báo cáo…</span>
              </>
            ) : (
              <span>Gửi báo cáo sự cố</span>
            )}
          </button>
        </div>
      }
    >
      <form id="incident-report-form" className="msg-form-stack" /* xét submitting || !selectedRoom · có thể gọi POST /api/incidents · cập nhật qua setError, setSubmitting. E01794 → H01452. Tra nơi truyền E02569, E02570. Đích có thể có A00208, A00209. */ onSubmit={handleSubmit}>
        {error && (
          <div className="msg-alert is-danger" role="alert">
            <AlertCircle size={16} aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {eligibleRooms.length === 0 ? (
          <div className="msg-alert is-warn" role="status">
            <AlertTriangle size={16} aria-hidden="true" />
            <span>Bạn cần có hợp đồng thuê phòng đang hiệu lực để gửi báo cáo sự cố.</span>
          </div>
        ) : (
          <>
            {/* Auto-resolved Property & Room from Active Contract */}
            <div className="msg-form-group">
              <label className="msg-label" htmlFor="incident-room-select">
                Nhà trọ &amp; Phòng (tự động từ hợp đồng)
              </label>
              {eligibleRooms.length === 1 && selectedRoom ? (
                <div className="msg-contract-chip">
                  <Building2 size={16} aria-hidden="true" />
                  <div>
                    <strong>{selectedRoom.propertyName}</strong>
                    <span>Phòng {selectedRoom.roomNumber} · Chủ trọ: {selectedRoom.landlordName}</span>
                  </div>
                </div>
              ) : (
                <select
                  id="incident-room-select"
                  className="msg-input"
                  value={selectedKey}
                  disabled={submitting}
                  /* khóa khi submitting · hiển thị phụ thuộc nhánh của eligibleRooms.length === 1 && selectedRoom · cập nhật qua setSelectedKey. E01795. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setSelectedKey(e.target.value)}
                >
                  {eligibleRooms.map(r => (
                    <option key={`${r.propertyId}:${r.roomId}`} value={`${r.propertyId}:${r.roomId}`}>
                      {r.propertyName} — Phòng {r.roomNumber} (Chủ trọ: {r.landlordName})
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="msg-form-row-2">
              <div className="msg-form-group">
                <label className="msg-label" htmlFor="incident-category">
                  Loại sự cố
                </label>
                <select
                  id="incident-category"
                  className="msg-input"
                  value={category}
                  disabled={submitting}
                  /* khóa khi submitting · hiển thị phụ thuộc nhánh của eligibleRooms.length === 0 · cập nhật qua setCategory. E01796. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setCategory(e.target.value)}
                >
                  {Object.entries(INCIDENT_CATEGORY_META).map(([key, meta]) => (
                    <option key={key} value={key}>{meta.label}</option>
                  ))}
                </select>
              </div>

              <div className="msg-form-group">
                <label className="msg-label" htmlFor="incident-priority">
                  Mức độ ưu tiên
                </label>
                <select
                  id="incident-priority"
                  className="msg-input"
                  value={priority}
                  disabled={submitting}
                  /* khóa khi submitting · hiển thị phụ thuộc nhánh của eligibleRooms.length === 0 · cập nhật qua setPriority. E01797. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setPriority(e.target.value)}
                >
                  {Object.entries(INCIDENT_PRIORITY_META).map(([key, meta]) => (
                    <option key={key} value={key}>{meta.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="msg-form-group">
              <label className="msg-label" htmlFor="incident-title">
                Tiêu đề sự cố <span className="msg-req">*</span>
              </label>
              <input
                id="incident-title"
                className="msg-input"
                type="text"
                required
                minLength={3}
                maxLength={180}
                disabled={submitting}
                value={title}
                /* «Ví dụ: Vòi nước nhà vệ sinh bị rò rỉ» · khóa khi submitting · hiển thị phụ thuộc nhánh của eligibleRooms.length === 0 · cập nhật qua setTitle. E01798. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setTitle(e.target.value)}
                placeholder="Ví dụ: Vòi nước nhà vệ sinh bị rò rỉ"
              />
            </div>

            <div className="msg-form-group">
              <label className="msg-label" htmlFor="incident-description">
                Mô tả chi tiết <span className="msg-req">*</span>
              </label>
              <textarea
                id="incident-description"
                className="msg-input msg-textarea"
                rows={4}
                required
                minLength={5}
                maxLength={3000}
                disabled={submitting}
                value={description}
                /* «Mô tả rõ tình trạng, vị trí hư hỏng và thời điểm bạn có mặt tại phòng để chủ trọ hỗ trợ sửa chữa...» · khóa khi submitting · hiển thị phụ thuộc nhánh của eligibleRooms.length === 0 · cập nhật qua setDescription. E01799. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setDescription(e.target.value)}
                placeholder="Mô tả rõ tình trạng, vị trí hư hỏng và thời điểm bạn có mặt tại phòng để chủ trọ hỗ trợ sửa chữa..."
              />
            </div>

            {/* Sharing scope */}
            <div className="msg-form-group">
              <span className="msg-label">Phạm vi hiển thị</span>
              <div className="msg-radio-grid" role="radiogroup" aria-label="Phạm vi hiển thị báo cáo">
                <button
                  type="button"
                  role="radio"
                  aria-checked={visibility === 'PRIVATE_LANDLORD'}
                  disabled={submitting}
                  className={`msg-radio-card ${visibility === 'PRIVATE_LANDLORD' ? 'is-selected' : ''}`}
                  /* khóa khi submitting · hiển thị phụ thuộc nhánh của eligibleRooms.length === 0 · cập nhật qua setVisibility. E01800. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setVisibility('PRIVATE_LANDLORD')}
                >
                  <Lock size={16} aria-hidden="true" />
                  <div>
                    <strong>Riêng tư với chủ trọ (Khuyên dùng)</strong>
                    <span>Chỉ hiển thị trong tin nhắn riêng giữa bạn và chủ trọ.</span>
                  </div>
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={visibility === 'SHARED_GROUP'}
                  disabled={submitting}
                  className={`msg-radio-card ${visibility === 'SHARED_GROUP' ? 'is-selected' : ''}`}
                  /* khóa khi submitting · hiển thị phụ thuộc nhánh của eligibleRooms.length === 0 · cập nhật qua setVisibility. E01801. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setVisibility('SHARED_GROUP')}
                >
                  <Users size={16} aria-hidden="true" />
                  <div>
                    <strong>Chia sẻ sự cố chung vào nhóm</strong>
                    <span>Thông báo tóm tắt cho nhóm nhà trọ (ảnh riêng tư phòng vẫn được bảo mật).</span>
                  </div>
                </button>
              </div>
            </div>

            {/* Photo evidence */}
            <div className="msg-form-group">
              <div className="msg-label-row">
                <span className="msg-label">Hình ảnh minh họa ({photos.length}/6)</span>
                <button
                  type="button"
                  className="msg-btn msg-btn-sm"
                  disabled={submitting || photos.length >= 6}
                  /* khóa khi submitting || photos.length >= 6 · hiển thị phụ thuộc nhánh của eligibleRooms.length === 0. E01802. */ onClick={() => fileInputRef.current?.click()}
                >
                  <Camera size={14} aria-hidden="true" />
                  <span>Chọn ảnh</span>
                </button>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                hidden
                multiple
                accept="image/jpeg,image/png,image/webp"
                /* hiển thị phụ thuộc nhánh của eligibleRooms.length === 0 · xét !added.length · cập nhật qua setError, setPhotos. E01803 → H01451. */ onChange={handleSelectPhotos}
              />
              {photos.length > 0 && (
                <div className="msg-photo-chips">
                  {photos.map((file, idx) => (
                    <span key={`${file.name}-${idx}`} className="msg-photo-chip">
                      <span>{file.name}</span>
                      <button
                        type="button"
                        aria-label={`Bỏ ảnh ${file.name}`}
                        /* hiển thị phụ thuộc photos.length > 0 · cập nhật qua setPhotos. E01804. */ onClick={() => setPhotos(prev => prev.filter((_, i) => i !== idx))}
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </form>
    </Modal>
  );
}
