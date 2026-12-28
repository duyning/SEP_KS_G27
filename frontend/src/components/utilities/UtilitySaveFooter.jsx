/*
 * Module Điện, nước và phí dịch vụ · Web React.
 * Cung cấp thành phần giao diện xử lý điện nước.
 * Phụ thuộc nội bộ gồm «MotionUI.jsx», «room-types.js».
 * Điểm đọc đầu tiên gồm «UtilitySaveFooter».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * UtilitySaveFooter.jsx · F00430 · docs/modules/M01.md.
 */
import { CheckCircle2, LoaderCircle, RotateCcw, Save } from 'lucide-react';
import { MotionButton } from '../motion/MotionUI.jsx';
import { money } from '../../services/room-types.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!showFooter», «isElec», «busy».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «money».
 * Trả về cây giao diện cho React render.
 */
export default function UtilitySaveFooter({
  kind = 'electricity', // 'electricity' | 'water'
  dirtyCount = 0,
  validSaveCount = 0,
  finalizableCount = 0,
  invalidCount = 0,
  estimatedAmount = 0n,
  busy = false,
  editable = true,
  onDiscard,
  onSaveDraft,
  onFinalize,
}) {
  const isElec = kind === 'electricity';
  const showFooter = editable && (dirtyCount > 0 || finalizableCount > 0);
  if (!showFooter) return null;

  return (
    <div className={`ut-sticky-footer is-${kind}`} role="region" aria-label="Thao tác lưu và chốt kỳ">
      <div className="ut-footer-metrics">
        <div className="ut-footer-stat">
          <span>Chưa lưu</span>
          <strong>{dirtyCount} phòng</strong>
        </div>
        <div className="ut-footer-divider" aria-hidden="true" />
        <div className="ut-footer-stat">
          <span>Tổng tiền {isElec ? 'điện' : 'nước'} tạm tính</span>
          <strong className="ut-footer-money">{money(estimatedAmount)}</strong>
        </div>
        {invalidCount > 0 && (
          <span className="ut-footer-err-pill" role="status">
            {invalidCount} dòng chưa hợp lệ
          </span>
        )}
      </div>

      <div className="ut-footer-actions">
        {dirtyCount > 0 && (
          <button
            type="button"
            className="hm-btn"
            disabled={busy}
            /* khóa khi busy · hiển thị phụ thuộc dirtyCount > 0. E02292. */ onClick={onDiscard}
          >
            <RotateCcw size={15} aria-hidden="true" />
            <span>Bỏ thay đổi</span>
          </button>
        )}

        <MotionButton
          type="button"
          className="hm-btn"
          disabled={busy || validSaveCount === 0}
          /* khóa khi busy || validSaveCount === 0. E02293. */ onClick={onSaveDraft}
        >
          {busy ? <LoaderCircle size={15} className="spin" aria-hidden="true" /> : <Save size={15} aria-hidden="true" />}
          <span>Lưu chỉ số{validSaveCount > 0 ? ` (${validSaveCount})` : ''}</span>
        </MotionButton>

        <MotionButton
          type="button"
          className="hm-btn hm-btn-primary"
          disabled={busy || finalizableCount === 0}
          /* khóa khi busy || finalizableCount === 0. E02294. */ onClick={onFinalize}
        >
          {busy ? <LoaderCircle size={15} className="spin" aria-hidden="true" /> : <CheckCircle2 size={15} aria-hidden="true" />}
          <span>
            {isElec ? 'Chốt kỳ điện' : 'Chốt kỳ nước'}
            {finalizableCount > 0 ? ` (${finalizableCount})` : ''}
          </span>
        </MotionButton>
      </div>
    </div>
  );
}
