/*
 * Module Dịch vụ và xét duyệt · Web React.
 * Cung cấp thành phần giao diện xử lý dịch vụ.
 * Phụ thuộc nội bộ gồm «Field.jsx», «service-areas.js».
 * Được tham chiếu từ «ServiceRegistrationModal.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServiceAreaSelect», «update».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * ServiceAreaSelect.jsx · F00241 · docs/modules/M12.md.
 */
import { useId } from 'react';
import Field from './common/Field.jsx';
import { ALL_SERVICE_AREAS, STANDARD_SERVICE_AREAS, areaList } from '../services/service-areas.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «error».
 * Nhận «{ value, customValue, otherEnabled, onChange, error, customError }» từ bên gọi.
 * Điểm gọi chính gồm «useId», «areaList», «selected.includes», «STANDARD_SERVICE_AREAS.map».
 * Trả về cây giao diện cho React render.
 */
export default function ServiceAreaSelect({ value, customValue, otherEnabled, onChange, error, customError }) {
  const id = useId();
  const selected = areaList(value);
  const all = selected.includes(ALL_SERVICE_AREAS);
  /*
   * Điểm gọi chính gồm «onChange».
   * Nhận «name» · tên, «next» từ bên gọi.
   * H01018 nhận thao tác từ E00992, E00993, E00994.
   */
  const update = (name, next) => onChange({ target: { name, value: next } });
  return <fieldset className="svc-area-select" tabIndex={-1} aria-invalid={!!error} aria-describedby={id}>
    <legend>Khu vực phục vụ<span className="svc-required" aria-hidden="true"> *</span></legend>
    <div className="svc-area-options">
      <Field className="svc-area-option"><input type="checkbox" name="serviceArea" checked={all} /* «serviceArea» · gọi tiếp onChange. E00992 → H01018. Tra nơi truyền E01108. */ onChange={event => {
        update('serviceArea', event.target.checked ? ALL_SERVICE_AREAS : '');
        update('otherAreasEnabled', false); update('customServiceAreas', '');
      }} /><span>{ALL_SERVICE_AREAS}</span></Field>
      {STANDARD_SERVICE_AREAS.map(area => <Field key={area} className="svc-area-option">
        <input type="checkbox" name="serviceArea" disabled={all} checked={!all && selected.includes(area)} /* «serviceArea» · khóa khi all. E00993 → H01018. Tra nơi truyền E01108. */ onChange={event => {
          const next = event.target.checked ? [...selected, area] : selected.filter(item => item !== area);
          update('serviceArea', next.join(', '));
        }} /><span>{area}</span>
      </Field>)}
      <Field className="svc-area-option"><input type="checkbox" disabled={all} checked={!all && otherEnabled} /* khóa khi all. E00994 → H01018. Tra nơi truyền E01108. */ onChange={event => {
        update('otherAreasEnabled', event.target.checked);
        if (!event.target.checked) update('customServiceAreas', '');
      }} /><span>Khu vực khác</span></Field>
    </div>
    {otherEnabled && !all && <Field label={<>Khu vực khác<span className="svc-required" aria-hidden="true"> *</span></>} error={customError} helper="Ngăn cách bằng dấu phẩy; tối đa 5 mục, mỗi mục 2–100 ký tự.">
      <input className="svc-text-input" type="text" name="customServiceAreas" required maxLength={2000} value={customValue} placeholder="VD: Yên Bình, Phú Cát"
        /* «VD: Yên Bình, Phú Cát» · hiển thị phụ thuộc otherEnabled && !all. E00995 → H01018. Tra nơi truyền E01108. */ onChange={event => update('customServiceAreas', event.target.value)} /* «VD: Yên Bình, Phú Cát» · hiển thị phụ thuộc otherEnabled && !all. E00996 → H01018, H03399. Tra nơi truyền E01108. */ onBlur={() => update('customServiceAreas', areaList(customValue).join(', '))} />
    </Field>}
    <small id={id} className={error ? 'svc-field-error' : 'svc-field-hint'} role={error ? 'alert' : undefined}>{error || 'Chọn một hoặc nhiều khu vực phục vụ.'}</small>
  </fieldset>;
}
