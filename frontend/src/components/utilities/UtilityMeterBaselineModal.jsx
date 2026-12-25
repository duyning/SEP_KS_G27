/*
 * Module Điện, nước và phí dịch vụ · Web React.
 * Cung cấp thành phần giao diện xử lý điện nước.
 * Phụ thuộc nội bộ gồm «PortalUI.jsx», «MotionUI.jsx».
 * Được tham chiếu từ «ElectricityManagementPage.jsx», «WaterManagementPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «UtilityMeterBaselineModal», «handleSubmit».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * UtilityMeterBaselineModal.jsx · F00426 · docs/modules/M01.md. Các thao tác có thể đi qua A00403, A00407.
 */
import { useState } from 'react';
import { Gauge, LoaderCircle, RefreshCw } from 'lucide-react';
import { Modal } from '../PortalUI.jsx';
import { MotionButton } from '../motion/MotionUI.jsx';

const METER_SYNTAX = /^\d{1,9}(?:\.\d{1,3})?$/;

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «isElec», «room?.previousReading != null», «initialKind === 'INITIAL'».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useState», «slice», «toISOString», «String».
 * Trả về cây giao diện cho React render.
 */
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
  /* Trạng thái «kind» được cập nhật qua «setKind». */
  const [kind, setKind] = useState(initialKind);
  /* Trạng thái «effectiveDate» được cập nhật qua «setEffectiveDate». */
  const [effectiveDate, setEffectiveDate] = useState(defaultDate || new Date().toISOString().slice(0, 10));
  /* Trạng thái «oldMeterFinalReading» được cập nhật qua «setOldMeterFinalReading». */
  const [oldMeterFinalReading, setOldMeterFinalReading] = useState(
    room?.previousReading != null ? String(room.previousReading) : ''
  );
  /* Trạng thái «newMeterStartReading» được cập nhật qua «setNewMeterStartReading». */
  const [newMeterStartReading, setNewMeterStartReading] = useState('');
  /* Trạng thái «reason» · lý do được cập nhật qua «setReason». */
  const [reason, setReason] = useState(initialKind === 'INITIAL' ? 'Thiết lập chỉ số ban đầu' : '');
  /* Trạng thái «error» được cập nhật qua «setError». K02076 · Nơi đặt lại gồm handleSubmit. */
  const [error, setError] = useState('');

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!effectiveDate», «!METER_SYNTAX.test(cleanNew)», «isElec».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «replace», «newMeterStartReading.trim», «oldMeterFinalReading.trim», «METER_SYNTAX.test», «reason.trim».
   * Các lời gọi cập nhật gồm «setError».
   * H01862 nhận thao tác từ E02271.
   */
  const handleSubmit = event => {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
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
      /* onClose của Modal chuyển tới busy ? undefined : onClose. E02270. */ onClose={busy ? undefined : onClose}
      className="ut-baseline-modal"
    >
      <form className="ut-baseline-form" /* xét !effectiveDate · cập nhật qua setError. E02271 → H01862. Tra nơi truyền E02682, E03044. Đích có thể có A00403, A00407. */ onSubmit={handleSubmit} noValidate>
        <div className="ut-baseline-tabs" role="tablist" aria-label="Loại thao tác đồng hồ">
          <button
            type="button"
            role="tab"
            aria-selected={kind === 'INITIAL'}
            className={kind === 'INITIAL' ? 'is-active' : ''}
            /* cập nhật qua setKind, setReason, setError. E02272. */ onClick={() => {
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
            /* cập nhật qua setKind, setReason, setError. E02273. */ onClick={() => {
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
              /* khóa khi busy · cập nhật qua setEffectiveDate. E02274. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setEffectiveDate(e.target.value)}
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
                /* «Ví dụ: 1450» · khóa khi busy · hiển thị phụ thuộc kind === 'REPLACEMENT' · cập nhật qua setOldMeterFinalReading. E02275. */ onChange={e => setOldMeterFinalReading(e.target.value.replace(',', '.'))}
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
              /* «Ví dụ: 100» · khóa khi busy · cập nhật qua setNewMeterStartReading. E02276. */ onChange={e => setNewMeterStartReading(e.target.value.replace(',', '.'))}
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
              /* khóa khi busy · cập nhật qua setReason. E02277. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setReason(e.target.value)}
            />
          </label>
        </div>

        {error && (
          <p className="ut-inline-error" role="alert">
            {error}
          </p>
        )}

        <div className="ut-modal-actions">
          <button type="button" className="hm-btn" disabled={busy} /* «Hủy» · khóa khi busy. E02278. Tra nơi truyền E02681, E03043. */ onClick={onClose}>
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
