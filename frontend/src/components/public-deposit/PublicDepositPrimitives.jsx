/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý đặt cọc.
 * Phụ thuộc nội bộ gồm «public-deposit-helpers.js».
 * Được tham chiếu từ «DepositBookingDialog.jsx», «PaymentCheckoutDialog.jsx», «RoomDetailDialog.jsx», «RoomDepositPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomStatusBadge», «BookingStepper», «PaymentStatusPill».
 * PublicDepositPrimitives.jsx · F00388 · docs/modules/M02.md.
 */
import { Check, CheckCircle2, Clock, DoorClosed, DoorOpen, Lock } from 'lucide-react';
import { getRoomStatusMeta } from './public-deposit-helpers.js';

/*
 * Điểm gọi chính gồm «getRoomStatusMeta».
 * Nhận «{ room, statusMeta = null }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function RoomStatusBadge({ room, statusMeta = null }) {
  const meta = statusMeta || getRoomStatusMeta(room);

  return (
    <span className={`pbd-status-badge is-${meta.tone}`}>
      {meta.key === 'available' && <DoorOpen size={13} aria-hidden="true" />}
      {meta.key === 'held' && <Clock size={13} aria-hidden="true" />}
      {meta.key === 'soon' && <Clock size={13} aria-hidden="true" />}
      {(meta.key === 'occupied' || meta.key === 'unavailable') && (
        <DoorClosed size={13} aria-hidden="true" />
      )}
      <span>{meta.label}</span>
    </span>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «canEdit», «isDone», «isActive».
 * Nhận «{ currentStep = 1, onEditInformation }» từ bên gọi.
 * Điểm gọi chính gồm «steps.map», «Boolean».
 * Trả về cây giao diện cho React render.
 */
export function BookingStepper({ currentStep = 1, onEditInformation }) {
  const steps = [
    { id: 1, label: 'Thông tin' },
    { id: 2, label: 'Thanh toán' },
    { id: 3, label: 'Hoàn tất' },
  ];

  return (
    <nav className="pbd-stepper" aria-label="Tiến trình đặt cọc">
      {steps.map((step, index) => {
        const isDone = currentStep > step.id || (currentStep === 3 && step.id === 3);
        const isActive = currentStep === step.id && !isDone;
        const canEdit = step.id === 1 && currentStep === 2 && Boolean(onEditInformation);
        const Step = canEdit ? 'button' : 'div';
        return (
          <div key={step.id} style={{ display: 'contents' }}>
            <Step
              className={`pbd-step ${isDone ? 'is-done' : isActive ? 'is-active' : ''}`}
              aria-current={currentStep === step.id ? 'step' : undefined}
              {...(canEdit ? { type: 'button', onClick: onEditInformation } : {})}
            >
              <span className="pbd-step-dot" aria-hidden="true">
                {isDone ? <Check size={13} strokeWidth={3} /> : step.id}
              </span>
              <span>{step.label}</span>
            </Step>
            {index < steps.length - 1 && (
              <span
                className={`pbd-step-line ${currentStep > step.id ? 'is-done' : ''}`}
                aria-hidden="true"
              />
            )}
          </div>
        );
      })}
    </nav>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!meta».
 * Nhận «{ meta }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function PaymentStatusPill({ meta }) {
  if (!meta) return null;
  return (
    <span className={`pbd-status-badge is-${meta.tone}`}>
      {meta.tone === 'success' && <CheckCircle2 size={13} aria-hidden="true" />}
      {meta.tone === 'warning' && <Clock size={13} aria-hidden="true" />}
      {meta.tone === 'danger' && <Clock size={13} aria-hidden="true" />}
      {meta.tone === 'muted' && <Lock size={13} aria-hidden="true" />}
      <span>{meta.label}</span>
    </span>
  );
}
