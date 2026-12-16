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

export default function IncidentReportModal({
  isOpen,
  eligibleRooms = [],
  defaultPropertyId = null,
  onCreated,
  onClose,
}) {
  const [selectedKey, setSelectedKey] = useState('');
  const [category, setCategory] = useState('ELECTRICITY');
  const [priority, setPriority] = useState('MEDIUM');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [visibility, setVisibility] = useState('PRIVATE_LANDLORD');
  const [photos, setPhotos] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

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

  const selectedRoom = useMemo(
    () => eligibleRooms.find(r => `${r.propertyId}:${r.roomId}` === selectedKey) || null,
    [eligibleRooms, selectedKey]
  );

  if (!isOpen) return null;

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

  async function handleSubmit(event) {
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
      onClose={() => { if (!submitting) onClose?.(); }}
      footer={
        <div className="msg-modal-footer">
          <button
            type="button"
            className="msg-btn"
            disabled={submitting}
            onClick={onClose}
          >
            Hủy
          </button>
          <button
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
      <form id="incident-report-form" className="msg-form-stack" onSubmit={handleSubmit}>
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
                  onChange={e => setSelectedKey(e.target.value)}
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
                  onChange={e => setCategory(e.target.value)}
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
                  onChange={e => setPriority(e.target.value)}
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
                onChange={e => setTitle(e.target.value)}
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
                onChange={e => setDescription(e.target.value)}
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
                  onClick={() => setVisibility('PRIVATE_LANDLORD')}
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
                  onClick={() => setVisibility('SHARED_GROUP')}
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
                  onClick={() => fileInputRef.current?.click()}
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
                onChange={handleSelectPhotos}
              />
              {photos.length > 0 && (
                <div className="msg-photo-chips">
                  {photos.map((file, idx) => (
                    <span key={`${file.name}-${idx}`} className="msg-photo-chip">
                      <span>{file.name}</span>
                      <button
                        type="button"
                        aria-label={`Bỏ ảnh ${file.name}`}
                        onClick={() => setPhotos(prev => prev.filter((_, i) => i !== idx))}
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
