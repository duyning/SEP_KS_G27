/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp các thao tác dịch vụ cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «property-registration.js».
 * Được tham chiếu từ «ServiceAreaSelect.jsx», «ServiceRegistrationModal.jsx», «ServiceCard.jsx», «ServiceContactModal.jsx», «ServiceDetailView.jsx», «StaffServiceApplicationsPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «clean», «key», «formatServiceArea», «areaList», «splitServiceAreas», «serviceAreaText», «serviceAreaErrors».
 * service-areas.js · F00617 · docs/modules/M04.md.
 */
import { AREAS } from './property-registration.js';

export const ALL_SERVICE_AREAS = 'Tất cả các khu vực';
export const STANDARD_SERVICE_AREAS = [...AREAS];
/*
 * Điểm gọi chính gồm «trim», «replace», «normalize», «String».
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «key», «formatServiceArea».
 * H03396 được tham chiếu từ key, formatServiceArea.
 */
const clean = value => String(value || '').normalize('NFC').replace(/\s+/gu, ' ').trim();
/*
 * Điểm gọi chính gồm «toLowerCase», «clean».
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «formatServiceArea», «areaList», «splitServiceAreas».
 * H03397 được tham chiếu từ formatServiceArea, areaList.
 */
const key = value => clean(value).toLowerCase();
/*
 * Điểm gọi chính gồm «clean», «find», «key», «replace», «text.toLocaleLowerCase», «letter.toLocaleUpperCase».
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «areaList».
 * H03398 được tham chiếu từ areaList.
 */
export const formatServiceArea = value => {
  const text = clean(value);
  const canonical = [ALL_SERVICE_AREAS, ...STANDARD_SERVICE_AREAS].find(area => key(area) === key(text));
  return canonical || text.toLocaleLowerCase('vi-VN').replace(/(^|[\s-])(\p{L})/gu, (_, prefix, letter) => prefix + letter.toLocaleUpperCase('vi-VN'));
};
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!unique.has(key(item))».
 * Nhận «value», «separator = /,/» từ bên gọi.
 * Điểm gọi chính gồm «filter», «map», «split», «String», «unique.has», «key».
 * Điểm gọi trong mã gồm «splitServiceAreas», «serviceAreaText», «serviceAreaErrors».
 * H03399 nhận thao tác từ E00996.
 */
export const areaList = (value, separator = /,/) => {
  const unique = new Map();
  for (const item of String(value || '').split(separator).map(clean).filter(Boolean)) {
    if (!unique.has(key(item))) unique.set(key(item), formatServiceArea(item));
  }
  return [...unique.values()];
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «key(area) === key(ALL_SERVICE_AREAS)», «canonical».
 * Nhận «row» từ bên gọi.
 * Điểm gọi chính gồm «areaList», «key», «STANDARD_SERVICE_AREAS.find», «push», «join», «custom.join».
 * Điểm gọi trong mã gồm «serviceAreaText».
 * H03400 được tham chiếu từ ServiceRegistrationModal, serviceAreaText.
 */
export function splitServiceAreas(row) {
  const standard = [], custom = areaList(row.customServiceAreas);
  for (const area of areaList(row.serviceArea, /[,;|/\n]+/)) {
    if (key(area) === key(ALL_SERVICE_AREAS)) return { serviceArea: ALL_SERVICE_AREAS, customServiceAreas: '', otherAreasEnabled: false };
    const canonical = STANDARD_SERVICE_AREAS.find(item => key(item) === key(area));
    (canonical ? standard : custom).push(canonical || area);
  }
  const customServiceAreas = areaList(custom.join(', ')).join(', ');
  return { serviceArea: areaList(standard.join(', ')).join(', '), customServiceAreas, otherAreasEnabled: !!customServiceAreas };
}

/*
 * Điểm gọi chính gồm «splitServiceAreas», «join», «areaList», «filter».
 * Nhận «row» từ bên gọi.
 * H03401 được tham chiếu từ ServiceRegistrationModal, ServiceCard.
 */
export function serviceAreaText(row) {
  const areas = splitServiceAreas(row);
  return areaList([areas.serviceArea, areas.customServiceAreas].filter(Boolean).join(', ')).join(', ');
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «all && (standard.length > 1 || form.otherAreasEnabled || custom.length)», «!all && !standard.length && !custom.length && !form.otherAreasEnabled», «form.otherAreasEnabled && !custom.length».
 * Nhận «form» từ bên gọi.
 * Điểm gọi chính gồm «areaList», «standard.some», «key», «custom.some».
 * H03402 được tham chiếu từ validateServiceRegistrationFields.
 */
export function serviceAreaErrors(form) {
  const errors = {}, standard = areaList(form.serviceArea), custom = areaList(form.customServiceAreas);
  const all = standard.some(item => key(item) === key(ALL_SERVICE_AREAS));
  if (all && (standard.length > 1 || form.otherAreasEnabled || custom.length)) errors.serviceArea = 'Tất cả các khu vực không được chọn cùng khu vực khác.';
  if (!all && !standard.length && !custom.length && !form.otherAreasEnabled) errors.serviceArea = 'Vui lòng chọn ít nhất một khu vực phục vụ.';
  if (form.otherAreasEnabled && !custom.length) errors.customServiceAreas = 'Vui lòng nhập ít nhất một khu vực khác.';
  else if (custom.length > 5) errors.customServiceAreas = 'Chỉ được nhập tối đa 5 khu vực khác.';
  else if (custom.some(item => item.length < 2 || item.length > 100)) errors.customServiceAreas = 'Mỗi khu vực phải có từ 2 đến 100 ký tự.';
  else if (custom.some(item => key(item) === key(ALL_SERVICE_AREAS))) errors.customServiceAreas = 'Hãy chọn ô Tất cả các khu vực ở phía trên.';
  return errors;
}
