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

export default function CreateSupportTicketModal({
  isOpen,
  onClose,
  onSubmit,
  properties = [],
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const inFlightRef = useRef(false);

  useEffect(() => {
    if (!isOpen) {
      setForm(EMPTY_FORM);
      setErrors({});
      setSubmitting(false);
      inFlightRef.current = false;
    }
  }, [isOpen]);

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

  const handleSubmit = async event => {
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
      onClose={onClose}
      closeDisabled={submitting}
      maxWidth="560px"
      title="Gửi yêu cầu hỗ trợ"
      subtitle="Đội ngũ NestHub sẽ tiếp nhận và phản hồi trong giờ làm việc."
      icon={<Headset size={20} color="#0f766e" />}
      initialFocus="#hsc-ticket-category"
    >
      <form className="hsc-form" onSubmit={handleSubmit} noValidate>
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
            onChange={e => updateField('category', e.target.value)}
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
              onChange={e => updateField('propertyId', e.target.value)}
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
            onChange={e => updateField('subject', e.target.value)}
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
            onChange={e => updateField('content', e.target.value)}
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
            onClick={onClose}
            disabled={submitting}
          >
            Hủy bỏ
          </button>
          <button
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
