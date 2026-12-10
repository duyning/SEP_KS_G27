import { Plus } from 'lucide-react';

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
          onClick={onCreate}
          disabled={disabled}
        >
          <Plus size={16} aria-hidden="true" />
          <span>Tạo gói mới</span>
        </button>
      </div>
    </article>
  );
}
