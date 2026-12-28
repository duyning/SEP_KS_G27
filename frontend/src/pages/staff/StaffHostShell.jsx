/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Màn hình hoặc route cho vận hành · chủ trọ.
 * Phụ thuộc nội bộ gồm «staff-host-applications.js», «staff-host-decision-modal.css», «staff-host-integration.css», «staff-host-prototype.css», «staff-host-workspace.css».
 * Được tham chiếu từ «StaffHostListTemplate.jsx», «StaffHostModalTemplate.jsx», «StaffHostRegistrationDetailPage.jsx», «StaffHostRegistrationsPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostApplicationStatus», «StaffHostShell».
 * StaffHostShell.jsx · F00529 · docs/modules/M04.md.
 */
import '../../styles/staff-host-prototype.css';
import '../../styles/staff-host-integration.css';
import '../../styles/staff-host-decision-modal.css';
import '../../styles/staff-host-workspace.css';
import { motion } from 'motion/react';
import { useMotionTokens, useShouldReduceMotion } from '@animate-ui/react/utils/motion';
import {
  applicationLabels,
  applicationBadgeTones,
  formatApplicationDate,
  formatRelativeTime,
  isLongPendingApplication,
  formatProcessedBreakdown,
  isKpiStatusActive
} from '../../services/staff-host-applications.js';

export {
  applicationLabels,
  applicationBadgeTones,
  formatApplicationDate as date,
  formatRelativeTime as relativeTime,
  isLongPendingApplication as isLongPending,
  formatProcessedBreakdown,
  isKpiStatusActive
};

/*
 * Trả về cây giao diện cho React render.
 * Nhận «{ status }» từ bên gọi.
 */
export function HostApplicationStatus({ status }) {
  const tone = applicationBadgeTones[status] || '';
  return (
    <span className={`shr-status-badge ${tone}`}>
      <span className="dot" />
      {applicationLabels[status] || status}
    </span>
  );
}

// Navigation and topbar come from PortalLayout, shared by every Staff screen.
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «reduce».
 * Nhận «{ children }» từ bên gọi.
 * Điểm gọi chính gồm «useMotionTokens», «useShouldReduceMotion».
 * Trả về cây giao diện cho React render.
 */
export default function StaffHostShell({ children }) {
  const { transition } = useMotionTokens();
  const reduce = useShouldReduceMotion();
  return (
    <motion.div
      initial={{ opacity: reduce ? 1 : 0.95 }}
      animate={{ opacity: 1, transition: transition.fade }}
      className="hr-staff staff-body hr-staff-content-only"
    >
      {children}
    </motion.div>
  );
}
