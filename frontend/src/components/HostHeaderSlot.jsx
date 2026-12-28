/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý chủ trọ.
 * Được tham chiếu từ «PortalLayout.jsx», «HostDashboardPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostHeaderSlot».
 * HostHeaderSlot.jsx · F00186 · docs/modules/M04.md.
 */
import { createContext, useContext } from 'react';
import { createPortal } from 'react-dom';

export const HostHeaderTarget = createContext(null);

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «target».
 * Nhận «{children}» từ bên gọi.
 * Điểm gọi chính gồm «useContext», «createPortal».
 */
/** The page owns its data/actions; the portal layout owns header placement. */
export default function HostHeaderSlot({children}) {
  /* Nhận «target» từ «HostHeaderTarget». */
  const target=useContext(HostHeaderTarget);
  return target?createPortal(children,target):null;
}
