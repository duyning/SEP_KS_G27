/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp các thao tác dịch vụ cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «service-areas.js».
 * Được tham chiếu từ «ServicesCatalog.jsx», «service-catalog.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «normalize», «serviceAreas», «filterPublicServices», «serviceAreaOptions».
 * service-catalog.js · F00618 · docs/modules/M04.md.
 */
import { ALL_SERVICE_AREAS, areaList, serviceAreaText } from './service-areas.js';

/*
 * Điểm gọi chính gồm «trim», «replace», «toLowerCase», «normalize», «String».
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «serviceAreas», «filterPublicServices».
 * H03403 được tham chiếu từ serviceAreas, filterPublicServices.
 */
const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/\s+/g, ' ').trim();

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «area && normalize(area) !== normalize(ALL_SERVICE_AREAS) && !areas.has(normalize(area))».
 * Nhận «rows = []» từ bên gọi.
 * Điểm gọi chính gồm «areaList», «serviceAreaText», «part.trim», «normalize», «areas.has», «areas.set».
 * Điểm gọi trong mã gồm «serviceAreaOptions».
 * H03404 được tham chiếu từ serviceAreaOptions.
 */
export function serviceAreas(rows = []) {
  const areas = new Map();
  for (const row of rows) for (const part of areaList(serviceAreaText(row))) {
    const area = part.trim();
    if (area && normalize(area) !== normalize(ALL_SERVICE_AREAS) && !areas.has(normalize(area))) areas.set(normalize(area), area);
  }
  return [...areas.values()].sort((a, b) => a.localeCompare(b, 'vi'));
}

/*
 * Điểm gọi chính gồm «filter», «split», «normalize», «rows.filter», «serviceAreaText», «String».
 * Nhận «rows», «{ category = 'all', area = 'all', query = '' } = {}» từ bên gọi.
 * H03405 được tham chiếu từ ServicesCatalog.
 */
export function filterPublicServices(rows, { category = 'all', area = 'all', query = '' } = {}) {
  const terms = normalize(query).split(' ').filter(Boolean);
  return rows.filter(row => {
    const searchable = normalize(`${row.serviceName || ''} ${row.providerName || ''} ${row.description || ''} ${serviceAreaText(row)}`);
    return (category === 'all' || String(row.categoryId) === String(category))
      && (area === 'all' || normalize(row.serviceArea) === normalize(ALL_SERVICE_AREAS) || areaList(serviceAreaText(row)).some(value => normalize(value) === normalize(area)))
      && terms.every(term => searchable.includes(term));
  });
}


// Derive options from approved public data, including custom areas.
/*
 * Điểm gọi chính gồm «serviceAreas».
 * Nhận «rows = []» từ bên gọi.
 * H03406 được tham chiếu từ ServicesCatalog.
 */
export const serviceAreaOptions = (rows = []) => serviceAreas(rows);
