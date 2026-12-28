/*
 * Module Dịch vụ và xét duyệt · Web React.
 * Nút "Hủy hồ sơ" kèm hộp thoại xác nhận cho hồ sơ đang chờ xét duyệt (PENDING).
 *
 * Luồng xử lý:
 *   1. Click nút "Hủy hồ sơ" -> mở hộp thoại xác nhận "Xác nhận hủy hồ sơ?" (không hủy ngay).
 *   2. Click "Quay lại" hoặc X -> chỉ đóng dialog xác nhận, giữ nguyên trạng thái hồ sơ.
 *   3. Click "Xác nhận hủy" -> gọi serviceRegistrationApi.cancel(registrationId, revision), khóa nút chống gửi trùng,
 *      khi thành công đóng dialog và gọi onChanged(message) để tải lại trạng thái hồ sơ & hiện toast.
 */
import { useState } from 'react';
import Modal from './common/Modal.jsx';
import UIButton from './common/Button.jsx';
import { serviceRegistrationApi as api } from '../services/service-registration.js';

export default function ServiceCancellation({
  application,
  onChanged,
  disabled = false,
  buttonClassName = 'svc-btn svc-btn-danger',
  onModalStateChange,
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [stale, setStale] = useState(false);

  // Nghiệp vụ backend chỉ cho phép hủy hồ sơ đang ở trạng thái PENDING
  if (application?.status !== 'PENDING') return null;

  const updateOpen = next => {
    setOpen(next);
    onModalStateChange?.(next);
  };

  // Handler đóng hộp thoại xác nhận hủy (không ảnh hưởng dữ liệu hồ sơ)
  const handleCloseConfirm = () => {
    if (busy) return;
    updateOpen(false);
    if (stale) onChanged?.();
  };

  // Handler mở hộp thoại xác nhận hủy hồ sơ khi click nút "Hủy hồ sơ"
  const handleOpenConfirm = () => {
    setError('');
    setStale(false);
    updateOpen(true);
  };

  // Handler xác nhận hủy hồ sơ -> gọi API cancel hiện tại và thông báo kết quả
  async function handleConfirmCancel() {
    if (busy || stale) return;
    setBusy(true);
    setError('');
    try {
      await api.cancel(application.registrationId, application.revision);
      updateOpen(false);
      onChanged?.('Đã hủy hồ sơ cung cấp dịch vụ thành công.');
    } catch (err) {
      setError(err.message);
      setStale(err.status === 409 || err.status === 502);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <UIButton
        type="button"
        className={buttonClassName}
        disabled={disabled}
        onClick={handleOpenConfirm}
      >
        Hủy hồ sơ
      </UIButton>

      {open && (
        <Modal
          portal
          title="Xác nhận hủy hồ sơ?"
          maxWidth="460px"
          className="svc-cancel-confirm-modal"
          onClose={handleCloseConfirm}
          closeDisabled={busy}
          footer={
            <div className="svc-cancel-confirm-footer">
              <button
                type="button"
                className="svc-footer-cancel-btn"
                disabled={busy}
                onClick={handleCloseConfirm}
              >
                {stale ? 'Đóng' : 'Quay lại'}
              </button>
              <button
                type="button"
                className="svc-discard-confirm-btn"
                disabled={busy || stale}
                onClick={handleConfirmCancel}
              >
                {busy ? 'Đang hủy...' : 'Xác nhận hủy'}
              </button>
            </div>
          }
        >
          <div className="svc-cancel-confirm-body">
            <p className="svc-cancel-lead">
              Bạn có chắc chắn muốn hủy hồ sơ cung cấp dịch vụ <strong>{application.serviceName}</strong> này không?
            </p>
            <p className="svc-cancel-impact">
              Hồ sơ sẽ ngừng chờ xét duyệt và được lưu trong lịch sử với trạng thái <strong>Đã hủy</strong>.{' '}
              {application.targetServiceId
                ? 'Dịch vụ đang công khai hiện tại không bị thay đổi; bạn có thể gửi yêu cầu cập nhật mới sau khi hủy.'
                : 'Sau khi hủy, bạn vẫn có thể đăng ký hồ sơ mới bất cứ lúc nào.'}
            </p>
            {error && (
              <p role="alert" className="svc-cancel-error">
                {error}
              </p>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}
