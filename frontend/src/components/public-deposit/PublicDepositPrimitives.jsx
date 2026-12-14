import { Check, CheckCircle2, Clock, DoorClosed, DoorOpen, Lock } from 'lucide-react';
import { getRoomStatusMeta } from './public-deposit-helpers.js';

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

export function BookingStepper({ currentStep = 1 }) {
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
        return (
          <div key={step.id} style={{ display: 'contents' }}>
            <div className={`pbd-step ${isDone ? 'is-done' : isActive ? 'is-active' : ''}`}>
              <span className="pbd-step-dot" aria-hidden="true">
                {isDone ? <Check size={13} strokeWidth={3} /> : step.id}
              </span>
              <span>{step.label}</span>
            </div>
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
