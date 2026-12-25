/*
 * Component Modal Báo cáo thông tin nhà trọ (NestHub Public Property Detail).
 * Tái sử dụng Modal dùng chung (../common/Modal.jsx) với React Portal vào document.body:
 *   - Đóng modal bằng phím Escape và click backdrop.
 *   - Focus trap bàn phím (Tab / Shift+Tab) và khôi phục focus khi đóng modal.
 *   - Header & Footer cố định, vùng thân modal cuộn độc lập.
 * Luồng gửi báo cáo:
 *   - Nút "Gửi báo cáo" -> handleSubmitReport() -> validatePropertyReport() ->
 *     accommodationApi.report(propertyId, { roomTypeId, reasonCode, note }) ->
 *     POST /api/properties/{propertyId}/reports -> lưu vào bảng reports (target_type = PROPERTY)
 *     để đội ngũ kiểm duyệt Staff/Admin tiếp nhận xử lý.
 */
import { useEffect, useId, useRef, useState } from 'react';
import {
  AlertCircle,
  Banknote,
  Building2,
  Ellipsis,
  Flag,
  Image as ImageIcon,
  Info,
  LoaderCircle,
  LogIn,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import Modal from '../common/Modal.jsx';
import { MotionButton } from '../motion/MotionUI.jsx';
import { BRAND } from '../../config/brand.js';
import { accommodationApi } from '../../services/accommodations.js';
import {
  PROPERTY_REPORT_MAX_LENGTH,
  PROPERTY_REPORT_REASONS,
  formatHotlineHref,
  formatPropertySummaryTitle,
  validatePropertyReport,
} from './property-report-utils.js';
import '../../styles/property-report-modal.css';

const REASON_ICONS = {
  Banknote,
  MapPin,
  Image: ImageIcon,
  Phone,
  Ellipsis,
};

export default function PropertyReportModal({
  isOpen = false,
  propertyId = null,
  roomTypeId = null,
  propertyName = '',
  roomTypeName = '',
  fallbackTitle = '',
  user = null,
  onNotify,
  onRequireLogin,
  onClose,
}) {
  const noteInputId = useId();
  const noteErrorId = useId();
  const noteRef = useRef(null);

  // Mặc định chọn lý do đầu tiên; chỉ cho phép chọn 1 loại phản ánh tại một thời điểm
  const [selectedReasonId, setSelectedReasonId] = useState(
    PROPERTY_REPORT_REASONS[0].id
  );
  const [note, setNote] = useState('');
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Đặt lại trạng thái lỗi mỗi lần mở modal; đặt lại nội dung khi chuyển sang nhà trọ/loại phòng khác
  useEffect(() => {
    if (isOpen) {
      setTouched(false);
      setSubmitError('');
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedReasonId(PROPERTY_REPORT_REASONS[0].id);
    setNote('');
    setTouched(false);
    setSubmitError('');
  }, [propertyId, roomTypeId, propertyName, roomTypeName]);

  const validation = validatePropertyReport({
    reasonId: selectedReasonId,
    note,
  });

  const showNoteError = touched && Boolean(validation.noteError);
  const propertySummary = formatPropertySummaryTitle({
    propertyName,
    roomTypeName,
    fallbackTitle,
  });
  const hotlineHref = formatHotlineHref(BRAND.hotline);

  /*
   * Sự kiện chọn Radio Card: cập nhật loại thông tin cần phản ánh (single-select).
   * Click vào bất kỳ vị trí nào trên card hoặc điều hướng bàn phím đều kích hoạt hàm này.
   */
  function handleSelectReason(reasonId) {
    if (submitting) return;
    setSelectedReasonId(reasonId);
    setSubmitError('');
  }

  /*
   * Sự kiện nhập textarea Nội dung phản ánh:
   * - Cắt giới hạn tối đa 1.000 ký tự đúng với bộ đếm và validation backend.
   * - Xóa thông báo lỗi gửi trước đó khi người dùng chỉnh sửa lại.
   */
  function handleNoteChange(event) {
    const nextValue = event.target.value.slice(0, PROPERTY_REPORT_MAX_LENGTH);
    setNote(nextValue);
    if (submitError) setSubmitError('');
  }

  /*
   * Sự kiện click nút "Gửi báo cáo":
   * 1. Nếu khách chưa đăng nhập -> điều hướng sang trang đăng nhập (onRequireLogin).
   * 2. Chạy validatePropertyReport({ reasonId, note }). Nếu chưa hợp lệ -> báo lỗi dưới textarea và focus ô nhập.
   * 3. Gọi accommodationApi.report(propertyId, { roomTypeId, reasonCode, note }) -> POST /api/properties/{propertyId}/reports.
   * 4. Thành công -> hiện toast xác nhận, đặt lại nội dung và đóng modal.
   * 5. Thất bại -> hiển thị thông báo lỗi cụ thể ngay trong modal để người dùng xử lý.
   */
  async function handleSubmitReport() {
    if (submitting) return;

    if (!user) {
      onRequireLogin?.();
      return;
    }

    setTouched(true);
    setSubmitError('');

    const result = validatePropertyReport({
      reasonId: selectedReasonId,
      note,
    });

    if (!result.valid) {
      noteRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      await accommodationApi.report(propertyId, {
        roomTypeId,
        reasonCode: result.reasonCode,
        note: result.trimmedNote,
      });
      setNote('');
      setTouched(false);
      onNotify?.('Đã gửi báo cáo thông tin nhà trọ. Cảm ơn bạn đã phản ánh!');
      onClose?.();
    } catch (error) {
      const message =
        error?.message || 'Không thể gửi báo cáo lúc này. Vui lòng thử lại sau.';
      setSubmitError(message);
      onNotify?.(message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      portal
      closeDisabled={submitting}
      maxWidth="620px"
      initialFocus="input[name='property-report-reason']:checked"
      className="prm-modal-overlay"
      title="Báo cáo thông tin nhà trọ"
      subtitle="Phản ánh thông tin chưa chính xác về nhà trọ."
      icon={
        <span className="prm-header-icon">
          <Flag size={20} aria-hidden="true" />
        </span>
      }
      footer={
        <div className="prm-footer">
          {/* Nút Secondary "Hotline hỗ trợ": gọi trực tiếp số hotline từ cấu hình BRAND.hotline (không hardcode) */}
          <a
            className="prm-btn prm-btn-secondary"
            href={hotlineHref}
            title={`Gọi hotline hỗ trợ ${BRAND.hotline}`}
          >
            <Phone size={16} aria-hidden="true" />
            <span>Hotline hỗ trợ</span>
          </a>

          {/* Nút Primary "Gửi báo cáo": gọi handleSubmitReport -> accommodationApi.report -> POST /api/properties/{propertyId}/reports */}
          <MotionButton
            type="button"
            className="prm-btn prm-btn-primary"
            disabled={submitting}
            onClick={handleSubmitReport}
          >
            {submitting ? (
              <>
                <LoaderCircle size={16} className="prm-spin" aria-hidden="true" />
                <span>Đang gửi...</span>
              </>
            ) : !user ? (
              <>
                <LogIn size={16} aria-hidden="true" />
                <span>Đăng nhập để gửi</span>
              </>
            ) : (
              <>
                <Send size={16} aria-hidden="true" />
                <span>Gửi báo cáo</span>
              </>
            )}
          </MotionButton>
        </div>
      }
    >
      <div className="prm-content">
        {/* Information Card hiển thị dữ liệu thực tế của nhà trọ & loại phòng đang xem */}
        {propertySummary && (
          <div className="prm-property-card" aria-label="Thông tin nhà trọ đang phản ánh">
            <span className="prm-property-icon" aria-hidden="true">
              <Building2 size={18} />
            </span>
            <div className="prm-property-text">
              <strong>{propertySummary}</strong>
            </div>
          </div>
        )}

        {/* Danh sách 5 lựa chọn Selectable Radio Card (chọn duy nhất 1 loại phản ánh) */}
        <fieldset className="prm-reason-group" disabled={submitting}>
          <legend className="prm-section-label">Thông tin cần phản ánh</legend>
          <div className="prm-reason-list">
            {PROPERTY_REPORT_REASONS.map(option => {
              const Icon = REASON_ICONS[option.icon] || Ellipsis;
              const isSelected = selectedReasonId === option.id;

              return (
                <label
                  key={option.id}
                  className={`prm-reason-card${isSelected ? ' is-selected' : ''}`}
                >
                  <input
                    type="radio"
                    name="property-report-reason"
                    value={option.id}
                    checked={isSelected}
                    className="prm-reason-radio"
                    onChange={() => handleSelectReason(option.id)}
                  />
                  <span className="prm-reason-icon" aria-hidden="true">
                    <Icon size={18} />
                  </span>
                  <span className="prm-reason-copy">
                    <span className="prm-reason-title">{option.label}</span>
                    <span className="prm-reason-desc">{option.description}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Ô nhập Nội dung phản ánh bắt buộc kèm bộ đếm ký tự và thông báo validation */}
        <div className="prm-note-field">
          <label className="prm-section-label" htmlFor={noteInputId}>
            <span>Nội dung phản ánh</span>
            <span className="prm-required" aria-hidden="true">
              *
            </span>
          </label>
          <div className="prm-textarea-wrap">
            <textarea
              ref={noteRef}
              id={noteInputId}
              className={`prm-textarea${showNoteError ? ' is-invalid' : ''}`}
              rows={4}
              maxLength={PROPERTY_REPORT_MAX_LENGTH}
              value={note}
              disabled={submitting}
              required
              aria-invalid={showNoteError || undefined}
              aria-describedby={showNoteError ? noteErrorId : undefined}
              placeholder="Mô tả chi tiết thông tin chưa chính xác mà bạn muốn phản ánh..."
              onChange={handleNoteChange}
              onFocus={event => {
                // Đảm bảo trên mobile bàn phím ảo không che khu vực nhập nội dung
                if (typeof event.target?.scrollIntoView === 'function') {
                  event.target.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
              }}
              onBlur={() => setTouched(true)}
            />
            <span
              className={`prm-char-counter${note.length >= PROPERTY_REPORT_MAX_LENGTH ? ' is-limit' : ''}`}
              aria-live="polite"
            >
              {note.length.toLocaleString('vi-VN')}/
              {PROPERTY_REPORT_MAX_LENGTH.toLocaleString('vi-VN')} ký tự
            </span>
          </div>
          {showNoteError && (
            <p id={noteErrorId} className="prm-field-error" role="alert">
              {validation.noteError}
            </p>
          )}
        </div>

        {/* Hiển thị lỗi trả về từ API khi gửi báo cáo thất bại */}
        {submitError && (
          <div className="prm-submit-error" role="alert">
            <AlertCircle size={16} aria-hidden="true" />
            <span>{submitError}</span>
          </div>
        )}

        {/* Thông báo hỗ trợ Information Alert (nền xanh mint nhạt) */}
        <div className="prm-support-alert" role="note">
          <Info size={17} className="prm-support-alert-icon" aria-hidden="true" />
          <p>
            {user
              ? 'Báo cáo của bạn sẽ được gửi trực tiếp tới đội ngũ kiểm duyệt NestHub để xác minh thông tin nhà trọ.'
              : 'Vui lòng đăng nhập để gửi báo cáo trực tuyến tới đội ngũ kiểm duyệt NestHub, hoặc gọi hotline để được hỗ trợ ngay.'}
          </p>
        </div>
      </div>
    </Modal>
  );
}
