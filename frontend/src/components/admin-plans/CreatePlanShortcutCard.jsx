/*
 * Module Gói chủ trọ và quản trị · Web React.
 * Cung cấp thành phần giao diện xử lý gói sử dụng.
 * Được tham chiếu từ «AdminHostPlansPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CreatePlanShortcutCard».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * CreatePlanShortcutCard.jsx · F00275 · docs/modules/M07.md.
 */
import { Plus } from 'lucide-react';

/*
 * Trả về cây giao diện cho React render.
 * Nhận «{ onCreate, disabled }» từ bên gọi.
 */
export default function CreatePlanShortcutCard({ onCreate, disabled }) {
  return (
    <article className="ahp-create-card" aria-label="Lối tắt tạo gói dịch vụ mới">
      <div className="ahp-create-card-body">
        <div className="ahp-create-icon" aria-hidden="true">
          <Plus size={22} />
        </div>
        <h3>Tạo thêm gói dịch vụ</h3>
        <p>
          Thiết lập gói trả phí mới với giá, thời hạn, hạn mức và nhóm tính năng phù hợp cho chủ trọ.
        </p>
        <button
          type="button"
          className="ahp-btn ahp-btn-secondary"
          /* khóa khi disabled. E01228. Tra nơi truyền E02646. */ onClick={onCreate}
          disabled={disabled}
        >
          <Plus size={16} aria-hidden="true" />
          <span>Tạo gói mới</span>
        </button>
      </div>
    </article>
  );
}
