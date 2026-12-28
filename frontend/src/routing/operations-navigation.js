/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp các định danh và thao tác dùng cho «operations-navigation».
 * Được tham chiếu từ «App.jsx», «OperationsLink.jsx», «Breadcrumb.jsx», «PortalLayout.jsx», «screens.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «operationsDestination».
 * operations-navigation.js · F00540 · docs/modules/M04.md.
 */
// Shared operations keep the same components/API while staying in the caller's portal.
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «role !== 'ADMIN' || !to», «typeof to === 'object'», «!/^\/staff(?=\/|[?#]|$)/.test(to)».
 * Nhận «role», «to» từ bên gọi.
 * Điểm gọi chính gồm «operationsDestination», «test», «replace», «to.replace».
 * H02610 nhận thao tác từ E00003, E00490.
 */
export function operationsDestination(role, to) {
  if (role !== 'ADMIN' || !to) return to;
  if (typeof to === 'object') return { ...to, pathname: operationsDestination(role, to.pathname) };
  if (!/^\/staff(?=\/|[?#]|$)/.test(to)) return to;
  return to.replace(/^\/staff(?=\/|[?#]|$)/, '/admin').replace(/^\/admin(?=[?#]|$)/, '/admin/operations');
}
