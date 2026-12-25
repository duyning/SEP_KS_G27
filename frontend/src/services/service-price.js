/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp các thao tác dịch vụ cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «ServicePrice.jsx», «ServiceRegistrationModal.jsx», «service-registration.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «normalizePriceUnit», «suggestedPriceUnit», «servicePriceText».
 * service-price.js · F00624 · docs/modules/M04.md.
 */
export const PRICE_UNITS = ['lần', 'giờ', 'kg', 'chuyến', 'm²'];
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «PRICE_UNITS.includes(text)».
 * Nhận «value = ''» từ bên gọi.
 * Điểm gọi chính gồm «toLocaleLowerCase», «replace», «trim», «value.normalize», «PRICE_UNITS.includes», «toLocaleUpperCase».
 * H03433 được tham chiếu từ submit, onBlur.
 */
export function normalizePriceUnit(value = '') {
 const text = value.normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('vi-VN');
 return PRICE_UNITS.includes(text) ? text : text.charAt(0).toLocaleUpperCase('vi-VN') + text.slice(1);
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «/giặt/i.test(name)», «/chuyển/i.test(name)», «/dọn|vệ sinh/i.test(name)».
 * Nhận «name» · tên từ bên gọi.
 * Điểm gọi chính gồm «test».
 * H03434 được tham chiếu từ update.
 */
export const suggestedPriceUnit = name => /giặt/i.test(name) ? 'kg' : /chuyển/i.test(name) ? 'chuyến' : /dọn|vệ sinh/i.test(name) ? 'giờ' : /sửa/i.test(name) ? 'lần' : '';
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «row.pricingType === 'NEGOTIABLE'», «row.price == null», «row.pricingType === 'FROM'».
 * Nhận «row» từ bên gọi.
 * Điểm gọi chính gồm «toLocaleString», «Number».
 * H03435 được tham chiếu từ ServicePrice.
 */
export function servicePriceText(row) {
 if (row.pricingType === 'NEGOTIABLE') return 'Thỏa thuận';
 if (row.price == null) return 'Liên hệ báo giá';
 return (row.pricingType === 'FROM' ? 'Từ ' : '') + Number(row.price).toLocaleString('vi-VN') + ' VNĐ';
}
