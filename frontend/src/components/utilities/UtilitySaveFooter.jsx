import { CheckCircle2, LoaderCircle, RotateCcw, Save } from 'lucide-react';
import { MotionButton } from '../motion/MotionUI.jsx';
import { money } from '../../services/room-types.js';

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
            onClick={onDiscard}
          >
            <RotateCcw size={15} aria-hidden="true" />
            <span>Bỏ thay đổi</span>
          </button>
        )}

        <MotionButton
          type="button"
          className="hm-btn"
          disabled={busy || validSaveCount === 0}
          onClick={onSaveDraft}
        >
          {busy ? <LoaderCircle size={15} className="spin" aria-hidden="true" /> : <Save size={15} aria-hidden="true" />}
          <span>Lưu chỉ số{validSaveCount > 0 ? ` (${validSaveCount})` : ''}</span>
        </MotionButton>

        <MotionButton
          type="button"
          className="hm-btn hm-btn-primary"
          disabled={busy || finalizableCount === 0}
          onClick={onFinalize}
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
