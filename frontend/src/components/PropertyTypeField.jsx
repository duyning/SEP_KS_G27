/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp thành phần giao diện xử lý nhà trọ · loại.
 * Phụ thuộc nội bộ gồm «property-registration.js».
 * Được tham chiếu từ «PropertyBasicInfoStep.jsx», «HostPropertyEditForm.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PropertyTypeField».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * PropertyTypeField.jsx · F00214 · docs/modules/M05.md.
 */
import {PROPERTY_TYPES} from '../services/property-registration.js';
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «other», «error».
 * Nhận «{value,onChange,disabled=false,error}» từ bên gọi.
 * Điểm gọi chính gồm «PROPERTY_TYPES.includes», «PROPERTY_TYPES.map».
 * Trả về cây giao diện cho React render.
 */
export default function PropertyTypeField({value,onChange,disabled=false,error}){
 const other=!PROPERTY_TYPES.includes(value);
 return <div className="registration-field property-type-field"><label htmlFor="propertyType">Loại hình nhà trọ <span className="registration-required">*</span></label><select id="propertyType" value={other?'__other__':value} disabled={disabled} aria-invalid={!!error} aria-describedby={error?'propertyType-error':undefined} /* khóa khi disabled. E00533. Tra nơi truyền E01976, E02021. */ onChange={event=>onChange(event.target.value==='__other__'?'':event.target.value)}>{PROPERTY_TYPES.map(type=><option key={type}>{type}</option>)}<option value="__other__">Khác — tự nhập loại hình</option></select>{other&&<><label htmlFor="propertyTypeCustom">Tên loại hình khác <span className="registration-required">*</span></label><input id="propertyTypeCustom" value={value} /* «Ví dụ: Ký túc xá tư nhân» · khóa khi disabled · hiển thị phụ thuộc other. E00534. Tra nơi truyền E01976, E02021. */ onChange={event=>onChange(event.target.value)} disabled={disabled} maxLength={100} placeholder="Ví dụ: Ký túc xá tư nhân" aria-invalid={!!error} aria-describedby="propertyType-custom-hint"/><small id="propertyType-custom-hint">Nhập từ 2 đến 100 ký tự.</small></>}{error&&<p id="propertyType-error" className="registration-error" role="alert">{error}</p>}</div>;
}
