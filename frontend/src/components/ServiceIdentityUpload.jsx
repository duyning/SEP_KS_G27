/*
 * Module Dịch vụ và xét duyệt · Web React.
 * Thành phần tải lên / thay thế ảnh CCCD 2 mặt độc lập (Mặt trước & Mặt sau) cho Modal Đăng ký & Chỉnh sửa hồ sơ dịch vụ.
 *
 * Luồng bảo mật & giữ dữ liệu cũ:
 *   - Không hiển thị trực tiếp ảnh CCCD đã lưu qua URL công khai; chỉ hiển thị trạng thái "Đã tải lên" và nút tải riêng tư cho chủ hồ sơ.
 *   - Cho phép thay thế độc lập từng mặt (mặt trước hoặc mặt sau) mà không ép tải lại mặt còn lại.
 *   - Ảnh mới chọn được tạo object URL tạm để xem trước và luôn gọi URL.revokeObjectURL khi đổi ảnh hoặc unmount.
 *   - Nhấn "Hủy thay đổi" sẽ xóa ảnh mới chọn ở client và khôi phục ngay trạng thái "Đã tải lên" của ảnh CCCD cũ.
 */
import { useEffect, useId, useRef, useState } from 'react';
import { CheckCircle2, Download, LockKeyhole, RotateCcw, ShieldCheck, Upload, X } from 'lucide-react';
import { identitySides } from '../services/service-registration.js';
import { serviceFileName } from '../services/service-form.js';

/**
 * Thẻ quản lý một mặt CCCD (Mặt trước hoặc Mặt sau).
 */
function IdentitySideCard({ side, file, existing, error, isEditMode, disabled, onChange, onDownload }) {
  const [preview, setPreview] = useState('');
  const inputId = useId();
  const inputRef = useRef(null);

  // Tạo preview tạm thời chỉ cho tệp ảnh mới chọn ở máy người dùng và dọn sạch bộ nhớ khi thay đổi / unmount.
  useEffect(() => {
    if (!file || !['image/jpeg', 'image/png'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setPreview('');
      return undefined;
    }
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  const openFilePicker = () => {
    if (!disabled) inputRef.current?.click();
  };

  const handleFileChange = event => {
    const chosen = event.target.files?.[0];
    if (chosen) onChange(chosen);
    event.target.value = '';
  };

  const shortSideName = side.label.replace('Mặt', 'mặt');

  return (
    <div
      className={`svc-cccd-card${error ? ' is-error' : ''}${file ? ' has-new-file' : existing ? ' has-saved-file' : ''}`}
    >
      <div className="svc-cccd-card-title">
        <span>{side.label}</span>
        <span className="svc-required" aria-hidden="true"> *</span>
      </div>

      {/* Input file ẩn để giữ tương thích form & accessibility, kích hoạt qua nút thao tác của thẻ */}
      <input
        ref={inputRef}
        id={inputId}
        name={side.name}
        type="file"
        accept="image/jpeg,image/png"
        className="svc-sr-only"
        disabled={disabled}
        required={!existing}
        aria-invalid={!!error}
        aria-describedby={error ? `${inputId}-error` : undefined}
        onChange={handleFileChange}
      />

      {file ? (
        /* Trạng thái vừa chọn ảnh CCCD mới (chưa gửi lên server) */
        <div className="svc-cccd-new-state">
          <div className="svc-cccd-preview-box">
            {preview ? (
              <img src={preview} alt={`Ảnh mới chọn cho ${shortSideName}`} className="svc-cccd-preview-img" />
            ) : (
              <div className="svc-cccd-preview-fallback">
                <ShieldCheck size={24} aria-hidden="true" />
                <span>Tệp đã chọn</span>
              </div>
            )}
            <span className="svc-cccd-new-badge">Ảnh mới</span>
          </div>
          <small className="svc-cccd-filename" title={file.name}>
            {serviceFileName(file.name)}
          </small>
          <div className="svc-cccd-actions-row">
            <button
              type="button"
              className="svc-cccd-outline-btn"
              disabled={disabled}
              onClick={openFilePicker}
            >
              <Upload size={14} aria-hidden="true" />
              <span>Đổi ảnh</span>
            </button>
            <button
              type="button"
              className="svc-cccd-ghost-btn"
              disabled={disabled}
              onClick={() => onChange(null)}
            >
              {existing ? <RotateCcw size={14} aria-hidden="true" /> : <X size={14} aria-hidden="true" />}
              <span>{existing ? 'Hủy thay đổi' : 'Bỏ ảnh'}</span>
            </button>
          </div>
        </div>
      ) : existing ? (
        /* Trạng thái đã có ảnh CCCD đã lưu trên hệ thống — không phơi URL công khai */
        <div className="svc-cccd-saved-state">
          <span className="svc-cccd-shield-emblem" aria-hidden="true">
            <ShieldCheck size={30} strokeWidth={1.75} />
          </span>
          <span className="svc-cccd-uploaded-pill">
            <CheckCircle2 size={14} aria-hidden="true" />
            <span>Đã tải lên</span>
          </span>
          <button
            type="button"
            className="svc-cccd-outline-btn"
            disabled={disabled}
            onClick={openFilePicker}
          >
            <Upload size={14} aria-hidden="true" />
            <span>Thay ảnh</span>
          </button>
          {onDownload && (
            <button
              type="button"
              className="svc-cccd-download-link"
              disabled={disabled}
              onClick={() => onDownload(existing)}
              aria-label={`Tải ${shortSideName} đã nộp`}
            >
              <Download size={13} aria-hidden="true" />
              <span>Tải bản đã nộp</span>
            </button>
          )}
        </div>
      ) : (
        /* Trạng thái chưa có ảnh CCCD (thường ở chế độ đăng ký mới) */
        <button
          type="button"
          className="svc-cccd-empty-trigger"
          disabled={disabled}
          onClick={openFilePicker}
        >
          <span className="svc-cccd-upload-circle" aria-hidden="true">
            <Upload size={18} />
          </span>
          <strong>Tải ảnh {shortSideName}</strong>
          <small>JPG, PNG · Tối đa 5 MB</small>
        </button>
      )}

      {error && (
        <small id={`${inputId}-error`} className="svc-field-error svc-cccd-error" role="alert">
          {error}
        </small>
      )}
    </div>
  );
}

/**
 * Khối Xác minh danh tính (CCCD 2 mặt) dùng chung cho cả CREATE và EDIT.
 */
export default function ServiceIdentityUpload({
  identity = {},
  documents = [],
  errors = {},
  onChange,
  onDownload,
  isEditMode = false,
  disabled = false,
}) {
  return (
    <section className="svc-identity-section" aria-label="Xác minh danh tính">
      <div className="svc-identity-header">
        <span className="svc-identity-header-icon" aria-hidden="true">
          <ShieldCheck size={20} />
        </span>
        <div className="svc-identity-header-copy">
          <h4>Xác minh danh tính</h4>
          <p>
            {isEditMode
              ? 'Chỉ tải ảnh mới nếu bạn muốn thay đổi giấy tờ đã nộp.'
              : 'Tải rõ hai mặt CCCD đủ bốn góc, không bị lóa để nhân viên xét duyệt.'}
          </p>
        </div>
      </div>

      <div className="svc-cccd-grid">
        {identitySides.map(side => (
          <IdentitySideCard
            key={side.name}
            side={side}
            file={identity[side.name] || null}
            existing={documents.find(doc => doc.documentType === side.type) || null}
            error={errors[side.name]}
            isEditMode={isEditMode}
            disabled={disabled}
            onChange={file => onChange(side.name, file)}
            onDownload={onDownload}
          />
        ))}
      </div>

      <div className="svc-identity-note" role="note">
        <LockKeyhole size={15} aria-hidden="true" />
        <span>
          {isEditMode
            ? 'Ảnh CCCD hiện tại sẽ được giữ nguyên nếu bạn không thay đổi.'
            : 'Ảnh CCCD được lưu riêng tư, chỉ chủ hồ sơ và nhân viên xét duyệt có quyền xem.'}
        </span>
      </div>
    </section>
  );
}
