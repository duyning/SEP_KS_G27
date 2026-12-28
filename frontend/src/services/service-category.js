/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp các thao tác dịch vụ cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «ServiceCard.jsx», «ServiceDetailView.jsx», «StaffServiceApplicationsPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «serviceCategoryStyle».
 * service-category.js · F00619 · docs/modules/M04.md.
 */
// Shared semantic palette for every service category surface.
export const SERVICE_CATEGORY_COLORS = {
  moving: { background: '#eff6ff', color: '#1e40af', borderColor: '#93c5fd' },
  laundry: { background: '#ecfeff', color: '#155e75', borderColor: '#67e8f9' },
  cleaning: { background: '#faf5ff', color: '#6b21a8', borderColor: '#d8b4fe' },
  repair: { background: '#fff7ed', color: '#9a3412', borderColor: '#fdba74' },
  other: { background: '#f1f5f9', color: '#475569', borderColor: '#cbd5e1' },
};
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «/chuyển/i.test(name)», «/giặt/i.test(name)», «/dọn|vệ sinh/i.test(name)».
 * Nhận «name = ''» từ bên gọi.
 * Điểm gọi chính gồm «test».
 * H03407 được tham chiếu từ ServiceCard, ServiceDetailView.
 */
export function serviceCategoryStyle(name = '') {
  const key = /chuyển/i.test(name) ? 'moving' : /giặt/i.test(name) ? 'laundry' : /dọn|vệ sinh/i.test(name) ? 'cleaning' : /sửa/i.test(name) ? 'repair' : 'other';
  return SERVICE_CATEGORY_COLORS[key];
}
