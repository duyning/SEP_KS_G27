/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý «SupplementRequestFields».
 * Phụ thuộc nội bộ gồm «supplement-request.js», «supplement-checklist.css».
 * Được tham chiếu từ «StaffPropertyVerificationDetailPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «SupplementRequestFields».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * SupplementRequestFields.jsx · F00263 · docs/modules/M04.md.
 */
import { SUPPLEMENT_FIELD_META, composeSupplementNote, supplementGroups } from '../services/supplement-request.js';
import '../styles/supplement-checklist.css';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «isSelected», «error», «composedLength > 2000».
 * Nhận «{ detail, selected, onChange, fieldNotes = {}, onFieldNoteChange, note, onNoteChange, busy, error }» từ bên gọi.
 * Điểm gọi chính gồm «supplementGroups», «composeSupplementNote», «groups.map», «group.items.map», «selected.includes», «Boolean».
 * Trả về cây giao diện cho React render.
 */
export default function SupplementRequestFields({ detail, selected, onChange, fieldNotes = {}, onFieldNoteChange, note, onNoteChange, busy, error }) {
  const groups = supplementGroups(detail);
  const composedLength = composeSupplementNote(groups, selected, note, fieldNotes).length;
  return <div className="ssc-body">
    <p>Tích chọn các mục cần bổ sung và nhập ghi chú trực tiếp tại từng mục để chủ trọ thấy ngay ở nội dung tương ứng.</p>
    <div className="ssc-summary"><span>Danh sách trường theo đơn đăng ký nhà trọ:</span><strong>Đã chọn {selected.length} mục</strong></div>
    {groups.map((group, index) => <fieldset className="ssc-group" key={group.title} disabled={busy}>
      <legend>{index + 1}. {group.title}<small>{group.items.length} trường</small></legend>
      {group.items.map(([key, label, value]) => {
        const isSelected = selected.includes(key);
        return <div className={`ssc-item ${isSelected ? 'selected' : ''}`} key={key}>
          <label className={isSelected ? 'selected' : ''}>
            <input type="checkbox" checked={isSelected} /* onChange của input chuyển tới onChange, selected.filter. E01189. Tra nơi truyền E03576. */ onChange={event => onChange(event.target.checked ? [...selected, key] : selected.filter(item => item !== key))} />
            <span>{label}</span>
            <small title={value || 'Chưa có thông tin'}>Hiện tại: {value || 'Chưa có thông tin'}</small>
          </label>
          {isSelected && <div className="ssc-item-note">
            <input
              type="text"
              maxLength={500}
              disabled={busy}
              aria-label={`Ghi chú bổ sung cho ${label}`}
              placeholder={SUPPLEMENT_FIELD_META[key]?.placeholder || 'Nhập hướng dẫn bổ sung cụ thể cho mục này...'}
              value={fieldNotes[key] || ''}
              /* khóa khi busy · hiển thị phụ thuộc isSelected. E01190. Tra nơi truyền E03577. */ onChange={event => onFieldNoteChange?.(key, event.target.value)}
            />
          </div>}
        </div>;
      })}
    </fieldset>)}
    <label className="sw-review-label" htmlFor="staff-review-note">Ghi chú chung của Staff (Tùy chọn):</label>
    <textarea id="staff-review-note" rows={3} maxLength={1000} disabled={busy} value={note} /* «Nhận xét tổng quan thêm cho chủ trọ (nếu có)...» · khóa khi busy. E01191. Tra nơi truyền E03578. */ onChange={event => onNoteChange(event.target.value)} placeholder="Nhận xét tổng quan thêm cho chủ trọ (nếu có)..." aria-invalid={Boolean(error)} aria-describedby={error ? 'staff-review-error' : undefined} />
    <small className={composedLength > 2000 ? 'ssc-over-limit' : undefined}>Tổng độ dài phản hồi: {composedLength}/2000 ký tự · Chọn ít nhất một mục cần bổ sung.</small>
    {error && <p id="staff-review-error" className="sw-error" role="alert">{error}</p>}
  </div>;
}
