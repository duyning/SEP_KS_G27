/*
 * Module Điện, nước và phí dịch vụ · Web React.
 * Cung cấp thành phần giao diện xử lý điện nước.
 * Phụ thuộc nội bộ gồm «MotionUI.jsx», «room-types.js».
 * Được tham chiếu từ «ElectricityManagementPage.jsx», «WaterManagementPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «UtilityTableFooter».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * UtilityTableFooter.jsx · F00433 · docs/modules/M01.md.
 */
import { Calculator, CheckCircle2, LoaderCircle, Trash2 } from 'lucide-react';
import { MotionButton } from '../motion/MotionUI.jsx';
import { money } from '../../services/room-types.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «busy», «finalizeCount > 0», «primaryIsFinalize».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «money».
 * Trả về cây giao diện cho React render.
 */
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
          /* khóa khi busy || selectedCount === 0. E02296. Tra nơi truyền E02678, E03024. */ onClick={onClearSelection}
        >
          <Trash2 size={15} aria-hidden="true" />
          <span>Xóa lựa chọn</span>
        </button>

        {!primaryIsFinalize && canFinalize && editable && (
          <MotionButton
            type="button"
            className="ut-btn-tonal-teal"
            disabled={busy || finalizeCount === 0}
            /* khóa khi busy || finalizeCount === 0 · hiển thị phụ thuộc !primaryIsFinalize && canFinalize && editable. E02297. Tra nơi truyền E02680, E03026. */ onClick={onFinalize}
          >
            {busy ? <LoaderCircle size={15} className="spin" aria-hidden="true" /> : <CheckCircle2 size={15} aria-hidden="true" />}
            <span>{finalizeLabel}{finalizeCount > 0 ? ` (${finalizeCount})` : ''}</span>
          </MotionButton>
        )}

        <MotionButton
          type="button"
          className="ut-btn-primary"
          disabled={busy || !editable || (primaryIsFinalize ? !canFinalize : !canSave)}
          /* khóa khi busy || !editable || (primaryIsFinalize ? !canFinalize : !canSave). E02298. */ onClick={primaryIsFinalize ? onFinalize : onSave}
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
