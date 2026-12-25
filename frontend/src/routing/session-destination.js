/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp các định danh và thao tác dùng cho phiên.
 * Phụ thuộc nội bộ gồm «screens.js».
 * Được tham chiếu từ «AuthPage.jsx», «session-destination.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «sessionDestination».
 * session-destination.js · F00542 · docs/modules/M04.md.
 */
import {canAccess, landingFor, screens} from './screens.js';

// A remembered URL belongs to the new authenticated actor only if its route is allowed.
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ», «url.origin !== 'địa chỉ cấu hình «!screen || screen.kind === 'auth' || !canAccess(screen.portal, user)».
 * Nhận «user», «from» từ bên gọi.
 * Điểm gọi chính gồm «from.startsWith», «test», «landingFor», «url.pathname.replace», «screens.find», «canAccess».
 * Xử lý lỗi qua «catch».
 * H02616 được tham chiếu từ AuthPage.
 */
export function sessionDestination(user, from) {
  if (!user || typeof from !== 'string' || !from.startsWith('/') || /[\\\u0000-\u0020]/.test(from) || from.startsWith('//')) return landingFor(user);
  let url;
  try {url = new URL(from, 'https://hlrcs.local');} catch {return landingFor(user);}
  if (url.origin !== 'https://hlrcs.local') return landingFor(user);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const screen = screens.find(item => item.path === path || item.source && `/${item.source}` === path);
  if (!screen || screen.kind === 'auth' || !canAccess(screen.portal, user)) return landingFor(user);
  // Retain an authorized deep link, including the canonical source for legacy HTML routes.
  return `${screen.path}${url.search}${url.hash}`;
}
