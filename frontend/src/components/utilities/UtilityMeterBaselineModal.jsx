import { useState } from 'react';
import { Gauge, LoaderCircle, RefreshCw } from 'lucide-react';
import { Modal } from '../PortalUI.jsx';
import { MotionButton } from '../motion/MotionUI.jsx';

const METER_SYNTAX = /^\d{1,9}(?:\.\d{1,3})?$/;

export default function UtilityMeterBaselineModal({
  utilityType = 'ELECTRICITY', // 'ELECTRICITY' | 'WATER'
  room,
  initialKind = 'INITIAL', // 'INITIAL' | 'REPLACEMENT'
  defaultDate,
  busy = false,
  onClose,
  onSubmit,
}) {
  const isElec = utilityType === 'ELECTRICITY';
  const unit = isElec ? 'kWh' : 'm³';
  const [kind, setKind] = useState(initialKind);
  const [effectiveDate, setEffectiveDate] = useState(defaultDate || new Date().toISOString().slice(0, 10));
  const [oldMeterFinalReading, setOldMeterFinalReading] = useState(
    room?.previousReading != null ? String(room.previousReading) : ''
  );
  const [newMeterStartReading, setNewMeterStartReading] = useState('');
  const [reason, setReason] = useState(initialKind === 'INITIAL' ? 'Thiết lập chỉ số ban đầu' : '');
  const [error, setError] = useState('');

  const handleSubmit = event => {
    event.preventDefault();
    const cleanNew = newMeterStartReading.trim().replace(',', '.');
    const cleanOld = oldMeterFinalReading.trim().replace(',', '.');

    if (!effectiveDate) {
      setError('Chọn ngày áp dụng.');
      return;
    }
    if (!METER_SYNTAX.test(cleanNew)) {
      setError(`Nhập chỉ số ${isElec ? 'điện' : 'nước'} khởi đầu hợp lệ (số không âm, tối đa 3 chữ số thập phân).`);
      return;
    }
    if (kind === 'REPLACEMENT' && cleanOld && !METER_SYNTAX.test(cleanOld)) {
      setError('Chỉ số cuối đồng hồ cũ không hợp lệ.');
      return;
    }
    if (kind !== 'INITIAL' && !reason.trim()) {
      setError('Vui lòng nhập lý do thay đồng hồ hoặc điều chỉnh chỉ số.');
      return;
    }

    setError('');
    onSubmit({
      roomId: room.roomId,
      tenancyKey: room.tenancyKey || null,
      kind,
      effectiveDate,
      oldMeterFinalReading: kind === 'REPLACEMENT' && cleanOld ? Number(cleanOld) : null,
      newMeterStartReading: Number(cleanNew),
      reason: reason.trim(),
    });
  };

  return (
    <Modal
      title={
        kind === 'INITIAL'
          ? `Bổ sung chỉ số ${isElec ? 'điện' : 'nước'} bàn giao — Phòng ${room.roomNumber}`
          : `Thay đồng hồ / Điều chỉnh chỉ số — Phòng ${room.roomNumber}`
      }
      onClose={busy ? undefined : onClose}
      className="ut-baseline-modal"
    >
      <form className="ut-baseline-form" onSubmit={handleSubmit} noValidate>
        <div className="ut-baseline-tabs" role="tablist" aria-label="Loại thao tác đồng hồ">
          <button
            type="button"
            role="tab"
            aria-selected={kind === 'INITIAL'}
            className={kind === 'INITIAL' ? 'is-active' : ''}
            onClick={() => {
              setKind('INITIAL');
              setReason('Bổ sung chỉ số bàn giao phòng');
              setError('');
            }}
          >
            <Gauge size={14} aria-hidden="true" />
            <span>Chỉ số bàn giao</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={kind === 'REPLACEMENT'}
            className={kind === 'REPLACEMENT' ? 'is-active' : ''}
            onClick={() => {
              setKind('REPLACEMENT');
              if (reason === 'Thiết lập chỉ số ban đầu' || reason === 'Bổ sung chỉ số bàn giao phòng') setReason('');
              setError('');
            }}
          >
            <RefreshCw size={14} aria-hidden="true" />
            <span>Thay đồng hồ mới</span>
          </button>
        </div>

        <p className="ut-baseline-desc">
          {kind === 'INITIAL'
            ? `Ghi nhận chỉ số ${isElec ? 'điện' : 'nước'} bàn giao cho đợt thuê hiện tại của phòng ${room.roomNumber} (lưu thành bản ghi lịch sử, không chỉnh sửa nội dung hợp đồng đã ký).`
            : `Lưu lại chỉ số cuối của đồng hồ cũ và chỉ số bắt đầu của đồng hồ mới. Toàn bộ thay đổi được ghi nhật ký lịch sử.`}
        </p>

        <div className="ut-baseline-grid">
          <label className="ut-form-field">
            <span>Ngày áp dụng *</span>
            <input
              type="date"
              value={effectiveDate}
              disabled={busy}
              onChange={e => setEffectiveDate(e.target.value)}
              required
            />
          </label>

          {kind === 'REPLACEMENT' && (
            <label className="ut-form-field">
              <span>Chỉ số cuối đồng hồ cũ ({unit})</span>
              <input
                type="text"
                inputMode="decimal"
                placeholder="Ví dụ: 1450"
                value={oldMeterFinalReading}
                disabled={busy}
                onChange={e => setOldMeterFinalReading(e.target.value.replace(',', '.'))}
              />
            </label>
          )}

          <label className="ut-form-field">
            <span>{kind === 'INITIAL' ? `Chỉ số ban đầu (${unit}) *` : `Chỉ số khởi đầu đồng hồ mới (${unit}) *`}</span>
            <input
              type="text"
              inputMode="decimal"
              placeholder="Ví dụ: 100"
              value={newMeterStartReading}
              disabled={busy}
              onChange={e => setNewMeterStartReading(e.target.value.replace(',', '.'))}
              autoFocus
              required
            />
          </label>

          <label className="ut-form-field is-full">
            <span>Lý do / Ghi chú {kind !== 'INITIAL' ? '*' : ''}</span>
            <input
              type="text"
              maxLength={300}
              placeholder={
                kind === 'INITIAL'
                  ? 'Ví dụ: Chỉ số bàn giao đầu kỳ'
                  : 'Ví dụ: Đồng hồ cũ hỏng, thay đồng hồ mới'
              }
              value={reason}
              disabled={busy}
              onChange={e => setReason(e.target.value)}
            />
          </label>
        </div>

        {error && (
          <p className="ut-inline-error" role="alert">
            {error}
          </p>
        )}

        <div className="ut-modal-actions">
          <button type="button" className="hm-btn" disabled={busy} onClick={onClose}>
            Hủy
          </button>
          <MotionButton type="submit" className="hm-btn hm-btn-primary" disabled={busy}>
            {busy && <LoaderCircle size={15} className="spin" aria-hidden="true" />}
            <span>{kind === 'INITIAL' ? 'Lưu chỉ số ban đầu' : 'Xác nhận thay đồng hồ'}</span>
          </MotionButton>
        </div>
      </form>
    </Modal>
  );
}
