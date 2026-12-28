/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý «Breadcrumb».
 * Phụ thuộc nội bộ gồm «OperationsLink.jsx», «operations-navigation.js».
 * Được tham chiếu từ «ServicesCatalog.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «useBreadcrumbTitle», «breadcrumbItems», «Breadcrumb».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * Breadcrumb.jsx · F00310 · docs/modules/M04.md.
 */
import { createContext, useContext, useEffect } from 'react';
import Link from '../OperationsLink.jsx';
import { operationsDestination } from '../../routing/operations-navigation.js';
import { ArrowLeft, ChevronRight } from 'lucide-react';
export const PageTitleContext = createContext(null);
/*
 * Điểm gọi chính gồm «useContext».
 * Nhận «title» · tiêu đề từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [setTitle, title]».
 * Các lời gọi cập nhật gồm «setTitle».
 * H01331 được tham chiếu từ ServicesCatalog.
 */
export function useBreadcrumbTitle(title) {
  /* Nhận «setTitle» từ «PageTitleContext». */
  const setTitle = useContext(PageTitleContext);
  useEffect(() => { setTitle?.(title || ''); return () => setTitle?.(''); }, [setTitle, title]);
}
const parents = {
  '/services/detail': ['/services', 'Dịch vụ'], '/properties/detail': ['/search', 'Tìm phòng'],
  '/host/property/new': ['/host/property', 'Nhà trọ của tôi'], '/host/property/edit': ['/host/property', 'Nhà trọ của tôi'],
  '/staff/verifications/detail': ['/staff/verifications', 'Hồ sơ xác minh nhà trọ'],
  '/staff/community/detail': ['/staff/community', 'Kiểm duyệt cộng đồng'], '/staff/assistance/detail': ['/staff/assistance', 'Yêu cầu hỗ trợ'],
};
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «screen.path === '/'», «portal !== 'public' && screen.path !== '/' + portal», «parent».
 * Nhận «screen», «portal», «title» · tiêu đề, «search = ''» từ bên gọi.
 * Điểm gọi chính gồm «items.push», «operationsDestination», «get».
 */
export function breadcrumbItems(screen, portal, title, search = '') {
  if (screen.path === '/') return [{ label: 'NestHub' }];
  const items = [{ label: 'NestHub', to: '/' }];
  if (portal !== 'public' && screen.path !== '/' + portal) items.push({ label: { host: 'Chủ trọ', staff: 'Nhân viên', admin: 'Quản trị hệ thống' }[portal], to: '/' + portal });
  const parent = parents[screen.componentPath || screen.path]; if (parent) items.push({ to: operationsDestination(portal === 'admin' ? 'ADMIN' : 'STAFF', parent[0]), label: parent[1] });
  const applicationId = new URLSearchParams(search).get('id');
  if ((screen.componentPath || screen.path) === '/staff/service-applications' && applicationId) items.push({ to: screen.path, label: screen.title });
  items.push({ label: title || ((screen.componentPath || screen.path) === '/staff/service-applications' && applicationId ? 'Hồ sơ #' + applicationId : screen.title) });
  return items;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «item.to».
 * Nhận «{ items, mobileBackTo }» từ bên gọi.
 * Điểm gọi chính gồm «items.map».
 * Trả về cây giao diện cho React render.
 */
export default function Breadcrumb({ items, mobileBackTo }) {
  return <nav className="portal-breadcrumbs" aria-label="Đường dẫn">
    {mobileBackTo && <Link className="breadcrumb-mobile-back" /* «Quay lại danh sách dịch vụ» · Đích theo to · hiển thị phụ thuộc mobileBackTo. E01533. */ to={mobileBackTo} aria-label="Quay lại danh sách dịch vụ"><ArrowLeft size={18} aria-hidden="true" /></Link>}
    <ol>{items.map((item, index) => <li key={index}>{index > 0 && <ChevronRight size={14} aria-hidden="true" />}{item.to ? <Link /* Đích theo to · hiển thị phụ thuộc nhánh của item.to. E01534. */ to={item.to}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}</li>)}</ol>
  </nav>;
}
