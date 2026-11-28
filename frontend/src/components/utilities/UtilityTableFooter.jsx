import { Calculator, CheckCircle2, LoaderCircle, Trash2 } from 'lucide-react';
import { MotionButton } from '../motion/MotionUI.jsx';
import { money } from '../../services/room-types.js';

export default function UtilityTableFooter({
  selectedCount = 0,
  selectedSubtotal = 0n,
  canSave = false,
  canFinalize = false,
  finalizeCount = 0,
  primaryLabel = 'Lưu chỉ số & tính tiền',
  finalizeLabel = 'Chốt kỳ',
  primaryIsFinalize = false,
  busy = false,
  editable = true,
  onClearSelection,
  onSave,
  onFinalize,
}) {
  return (
    <footer className="ut-table-footer" aria-label="Hành động lưu chỉ số">
      <div className="ut-table-footer-left">
        <span className="ut-selected-count">
          Đã chọn <strong>{selectedCount} phòng</strong>
        </span>
        {selectedSubtotal > 0n && (
          <span className="ut-selected-subtotal">
            · Tạm tính: <strong>{money(selectedSubtotal)}</strong>
          </span>
        )}
      </div>

      <div className="ut-table-footer-right">
        <button
          type="button"
          className="ut-btn-secondary"
          disabled={busy || selectedCount === 0}
          onClick={onClearSelection}
        >
          <Trash2 size={15} aria-hidden="true" />
          <span>Xóa lựa chọn</span>
        </button>

        {!primaryIsFinalize && canFinalize && editable && (
          <MotionButton
            type="button"
            className="ut-btn-tonal-teal"
            disabled={busy || finalizeCount === 0}
            onClick={onFinalize}
          >
            {busy ? <LoaderCircle size={15} className="spin" aria-hidden="true" /> : <CheckCircle2 size={15} aria-hidden="true" />}
            <span>{finalizeLabel}{finalizeCount > 0 ? ` (${finalizeCount})` : ''}</span>
          </MotionButton>
        )}

        <MotionButton
          type="button"
          className="ut-btn-primary"
          disabled={busy || !editable || (primaryIsFinalize ? !canFinalize : !canSave)}
          onClick={primaryIsFinalize ? onFinalize : onSave}
        >
          {busy ? (
            <LoaderCircle size={15} className="spin" aria-hidden="true" />
          ) : primaryIsFinalize ? (
            <CheckCircle2 size={15} aria-hidden="true" />
          ) : (
            <Calculator size={15} aria-hidden="true" />
          )}
          <span>{busy ? 'Đang xử lý…' : primaryLabel}</span>
        </MotionButton>
      </div>
    </footer>
  );
}
