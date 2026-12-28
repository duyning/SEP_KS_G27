/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Cung cấp thành phần giao diện xử lý hỗ trợ.
 * Phụ thuộc nội bộ gồm «Modal.jsx», «support-helpers.js».
 * Được tham chiếu từ «HostSupportPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CreateSupportTicketModal», «updateField», «handleSubmit».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * CreateSupportTicketModal.jsx · F00411 · docs/modules/M13.md.
 */
import { useEffect, useRef, useState } from 'react';
import { Headset, Loader2, ShieldAlert } from 'lucide-react';
import Modal from '../common/Modal.jsx';
import {
  SUPPORT_CATEGORIES,
  validateSupportTicketForm,
} from './support-helpers.js';

const EMPTY_FORM = {
  category: '',
  propertyId: '',
  subject: '',
  content: '',
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!isOpen», «errors.category», «errors.subject».
 * Nhận «{ isOpen, onClose, onSubmit, properties = [], }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [isOpen]».
 * Điểm gọi chính gồm «useState», «useRef», «Boolean», «SUPPORT_CATEGORIES.map», «properties.map».
 * Các lời gọi cập nhật gồm «setForm», «setErrors», «setSubmitting».
 * Trả về cây giao diện cho React render.
 */
export default function CreateSupportTicketModal({
  isOpen,
  onClose,
  onSubmit,
  properties = [],
}) {
  /* Trạng thái «form» được cập nhật qua «setForm» trong «CreateSupportTicketModal». K01995 · Nơi đặt lại gồm updateField, handleSubmit. */
  const [form, setForm] = useState(EMPTY_FORM);
  /* Trạng thái «errors» được cập nhật qua «setErrors» trong «CreateSupportTicketModal». K01996 · Nơi đặt lại gồm updateField, handleSubmit. */
  const [errors, setErrors] = useState({});
  /* Trạng thái «submitting» được cập nhật qua «setSubmitting» trong «CreateSupportTicketModal». K01997 · Ban đầu false. true là đang gửi biểu mẫu, false là biểu mẫu không trong lượt gửi. Nơi đặt lại gồm handleSubmit. */
  const [submitting, setSubmitting] = useState(false);
  /* Giữ «inFlightRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const inFlightRef = useRef(false);

  /* Hiệu ứng liên quan đến «setForm», «setErrors», «setSubmitting» khi phụ thuộc thay đổi, gồm «isOpen». */
  useEffect(() => {
    if (!isOpen) {
      setForm(EMPTY_FORM);
      setErrors({});
      setSubmitting(false);
      inFlightRef.current = false;
    }
  }, [isOpen]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «errors[field]».
   * Nhận «field», «value» từ bên gọi.
   * Các lời gọi cập nhật gồm «setForm», «setErrors».
   * H01789 nhận thao tác từ E02195, E02196, E02197.
   */
  const updateField = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «inFlightRef.current || submitting», «Object.keys(validationErrors).length > 0», «selectedProperty».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «validateSupportTicketForm», «properties.find», «String», «onSubmit», «form.subject.trim».
   * Các lời gọi cập nhật gồm «setErrors», «setSubmitting», «setForm».
   * H01790 nhận thao tác từ E02194.
   */
  const handleSubmit = async event => {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    event.preventDefault();
    if (inFlightRef.current || submitting) return;

    const validationErrors = validateSupportTicketForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    inFlightRef.current = true;
    setSubmitting(true);
    try {
      const selectedProperty = properties.find(
        p => String(p.propertyId ?? p.id) === String(form.propertyId)
      );
      await onSubmit({
        category: form.category,
        subject: form.subject.trim(),
        content: form.content.trim(),
        propertyId: selectedProperty ? (selectedProperty.propertyId ?? selectedProperty.id) : null,
        propertyName: selectedProperty?.name || '',
      });
      setForm(EMPTY_FORM);
      setErrors({});
    } finally {
      inFlightRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      /* «Gửi yêu cầu hỗ trợ» · điểm xử lý onClose. E02193. Tra nơi truyền E02961. */ onClose={onClose}
      closeDisabled={submitting}
      maxWidth="560px"
      title="Gửi yêu cầu hỗ trợ"
      subtitle="Đội ngũ NestHub sẽ tiếp nhận và phản hồi trong giờ làm việc."
      icon={<Headset size={20} color="#0f766e" />}
      initialFocus="#hsc-ticket-category"
    >
      <form className="hsc-form" /* xét inFlightRef.current || submitting · cập nhật qua setErrors, setSubmitting, setForm. E02194 → H01790. Tra nơi truyền E02962. */ onSubmit={handleSubmit} noValidate>
        <div className="hsc-form-notice" role="note">
          <ShieldAlert size={16} aria-hidden="true" />
          <span>
            Không chia sẻ mật khẩu, mã OTP hoặc thông tin thẻ ngân hàng trong nội dung yêu cầu hỗ trợ.
          </span>
        </div>

        <div className="hsc-field-group">
          <label className="hsc-field-label" htmlFor="hsc-ticket-category">
            Loại vấn đề <span className="hsc-required">*</span>
          </label>
          <select
            id="hsc-ticket-category"
            className={`hsc-modal-select${errors.category ? ' is-error' : ''}`}
            value={form.category}
            /* khóa khi submitting · xét errors[field] · cập nhật qua setForm, setErrors. E02195 → H01789. */ onChange={e => updateField('category', e.target.value)}
            disabled={submitting}
            aria-invalid={Boolean(errors.category)}
          >
            <option value="">Chọn loại vấn đề</option>
            {SUPPORT_CATEGORIES.map(cat => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="hsc-field-error" role="alert">
              {errors.category}
            </p>
          )}
        </div>

        {properties.length > 0 && (
          <div className="hsc-field-group">
            <label className="hsc-field-label" htmlFor="hsc-ticket-property">
              Nhà trọ liên quan
            </label>
            <select
              id="hsc-ticket-property"
              className="hsc-modal-select"
              value={form.propertyId}
              /* khóa khi submitting · hiển thị phụ thuộc properties.length > 0 · xét errors[field] · cập nhật qua setForm, setErrors. E02196 → H01789. */ onChange={e => updateField('propertyId', e.target.value)}
              disabled={submitting}
            >
              <option value="">Không gắn nhà trọ cụ thể</option>
              {properties.map(prop => {
                const pid = prop.propertyId ?? prop.id;
                return (
                  <option key={pid} value={pid}>
                    {prop.name}
                  </option>
                );
              })}
            </select>
          </div>
        )}

        <div className="hsc-field-group">
          <div className="hsc-field-label-row">
            <label className="hsc-field-label" htmlFor="hsc-ticket-subject">
              Tiêu đề <span className="hsc-required">*</span>
            </label>
            <span className="hsc-char-count">{form.subject.length}/120</span>
          </div>
          <input
            id="hsc-ticket-subject"
            type="text"
            maxLength={120}
            className={`hsc-input${errors.subject ? ' is-error' : ''}`}
            placeholder="Ví dụ: Cần kiểm tra lại hồ sơ PCCC của nhà trọ"
            value={form.subject}
            /* «Ví dụ: Cần kiểm tra lại hồ sơ PCCC của nhà trọ» · khóa khi submitting · xét errors[field] · cập nhật qua setForm, setErrors. E02197 → H01789. */ onChange={e => updateField('subject', e.target.value)}
            disabled={submitting}
            aria-invalid={Boolean(errors.subject)}
          />
          {errors.subject && (
            <p className="hsc-field-error" role="alert">
              {errors.subject}
            </p>
          )}
        </div>

        <div className="hsc-field-group">
          <div className="hsc-field-label-row">
            <label className="hsc-field-label" htmlFor="hsc-ticket-content">
              Nội dung chi tiết <span className="hsc-required">*</span>
            </label>
            <span className="hsc-char-count">{form.content.length}/1000</span>
          </div>
          <textarea
            id="hsc-ticket-content"
            rows={4}
            maxLength={1000}
            className={`hsc-textarea${errors.content ? ' is-error' : ''}`}
            placeholder="Mô tả cụ thể vấn đề bạn đang gặp phải để Staff hỗ trợ nhanh nhất..."
            value={form.content}
            /* «Mô tả cụ thể vấn đề bạn đang gặp phải để Staff hỗ trợ nhanh nhất...» · khóa khi submitting · xét errors[field] · cập nhật qua setForm, setErrors. E02198 → H01789. */ onChange={e => updateField('content', e.target.value)}
            disabled={submitting}
            aria-invalid={Boolean(errors.content)}
          />
          {errors.content && (
            <p className="hsc-field-error" role="alert">
              {errors.content}
            </p>
          )}
        </div>

        <div className="hsc-modal-footer">
          <button
            type="button"
            className="hsc-btn"
            /* «Hủy bỏ» · khóa khi submitting. E02199. Tra nơi truyền E02961. */ onClick={onClose}
            disabled={submitting}
          >
            Hủy bỏ
          </button>
          <button /* Gửi biểu mẫu bao ngoài qua handleSubmit. Nút bị khóa khi submitting. Tra E02194 tại biểu mẫu. */
            type="submit"
            className="hsc-btn hsc-btn-primary"
            disabled={submitting}
          >
            {submitting && <Loader2 size={15} className="hsc-spin" aria-hidden="true" />}
            <span>{submitting ? 'Đang gửi...' : 'Gửi yêu cầu'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
}
