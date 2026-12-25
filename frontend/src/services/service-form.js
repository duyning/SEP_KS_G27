/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp các thao tác dịch vụ cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «ServiceMoneyInput.jsx», «ServiceRegistrationModal.jsx», «StaffServiceApplicationsPage.jsx», «service-form.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «parseServiceMoney», «formatServiceMoney», «serviceFileName».
 * service-form.js · F00622 · docs/modules/M04.md.
 */
// The form uses Vietnamese separators; API payloads keep an unformatted decimal.
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!/^\d{0,10}(,\d{0,2})?$/.test(text)».
 * Nhận «display» từ bên gọi.
 * Điểm gọi chính gồm «replace», «String», «test», «text.replace».
 * H03429 nhận thao tác từ E01064.
 */
export function parseServiceMoney(display) {
  const text = String(display).replace(/[.\s₫]/g, '').replace(/VNĐ/gi, '');
  if (!/^\d{0,10}(,\d{0,2})?$/.test(text)) return null;
  return text.replace(',', '.');
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «raw === '' || raw == null», «fraction !== undefined».
 * Nhận «raw» từ bên gọi.
 * Điểm gọi chính gồm «split», «String», «replace», «integer.replace».
 * H03430 được tham chiếu từ ServiceMoneyInput.
 */
export function formatServiceMoney(raw) {
  if (raw === '' || raw == null) return '';
  const [integer, fraction] = String(raw).split('.');
  const grouped = integer.replace(/^0+(?=\d)/, '').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return grouped + (fraction !== undefined ? ',' + fraction : '');
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «text.length > 42».
 * Nhận «name» · tên từ bên gọi.
 * Điểm gọi chính gồm «String», «text.slice».
 * H03431 được tham chiếu từ ServiceRegistrationModal, ReviewDocument.
 */
export function serviceFileName(name) {
  const text = String(name || 'Tệp đính kèm');
  return text.length > 42 ? text.slice(0, 28) + '…' + text.slice(-10) : text;
}
