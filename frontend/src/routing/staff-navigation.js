/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp các định danh và thao tác dùng cho vận hành.
 * Được tham chiếu từ «StaffSidebar.jsx», «PortalLayout.jsx», «staff-sidebar-redesign.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «isStaffNavItemActive», «formatStaffSidebarBadge», «readInitialStaffSidebarCollapsed», «persistStaffSidebarCollapsed».
 * staff-navigation.js · F00543 · docs/modules/M04.md.
 */
import {
  BriefcaseBusiness,
  FileCheck,
  Flag,
  History,
  LayoutDashboard,
  MessagesSquare,
  Newspaper,
  ShieldCheck,
  Star,
  Users,
} from 'lucide-react';

export const STAFF_SIDEBAR_STORAGE_KEY = 'nesthub.staff.sidebar.collapsed';

/**
 * Centralized Staff Portal sidebar navigation configuration.
 * Group verification, moderation, services and support separately from account actions.
 */
export const STAFF_NAV_GROUPS = [
  {
    id: 'overview',
    label: 'TỔNG QUAN',
    items: [
      {
        id: 'dashboard',
        label: 'Bảng điều khiển',
        to: '/staff',
        icon: LayoutDashboard,
        exactView: '',
      },
    ],
  },
  {
    id: 'verification-moderation',
    label: 'XÁC MINH & KIỂM DUYỆT',
    items: [
      {
        id: 'verifications',
        label: 'Xác minh nhà trọ',
        to: '/staff/verifications',
        icon: ShieldCheck,
        badgeKey: 'verifications',
        matchPaths: ['/staff/verifications', '/staff/host-registrations'],
      },
      {
        id: 'content-moderation',
        label: 'Kiểm duyệt tin đăng',
        to: '/staff?view=content-moderation',
        icon: FileCheck,
        badgeKey: 'reports',
      },
      {
        id: 'community',
        label: 'Kiểm duyệt cộng đồng',
        to: '/staff/community',
        icon: Users,
        badgeKey: 'community',
      },
      {
        id: 'feedback-verification',
        label: 'Xác minh đánh giá',
        to: '/staff?view=feedback-verification',
        icon: Star,
        badgeKey: 'feedback',
      },
      {
        id: 'collected-posts',
        label: 'Bài đăng tổng hợp',
        to: '/staff/collected-posts',
        icon: Newspaper,
      },
    ],
  },
  {
    id: 'services-support',
    label: 'DỊCH VỤ & HỖ TRỢ',
    items: [
      {
        id: 'service-applications',
        label: 'Hồ sơ dịch vụ',
        to: '/staff/service-applications',
        icon: BriefcaseBusiness,
      },
      {
        id: 'service-complaints',
        label: 'Báo cáo dịch vụ',
        to: '/staff/service-complaints',
        icon: Flag,
        badgeKey: 'serviceComplaints',
      },
      {
        id: 'assistance',
        label: 'Yêu cầu hỗ trợ',
        to: '/staff/assistance',
        icon: MessagesSquare,
        badgeKey: 'support',
      },
    ],
  },
  {
    id: 'system',
    label: 'HỆ THỐNG',
    items: [
      {
        id: 'history',
        label: 'Lịch sử kiểm duyệt',
        to: '/staff?view=history',
        icon: History,
      },
    ],
  },
];

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!item || !pathname», «item.to && item.to.includes('?')», «item.exactView !== undefined».
 * Nhận «item», «pathname», «search = ''» từ bên gọi.
 * Điểm gọi chính gồm «get», «item.to.includes», «item.to.split», «item.matchPaths.some», «pathname.startsWith».
 * H02617 được tham chiếu từ StaffSidebarItem.
 */
export function isStaffNavItemActive(item, pathname, search = '') {
  if (!item || !pathname) return false;
  const currentView = new URLSearchParams(search || '').get('view') || '';

  if (item.to && item.to.includes('?')) {
    const [targetPath, targetQuery] = item.to.split('?');
    const targetView = new URLSearchParams(targetQuery).get('view') || '';
    return pathname === targetPath && currentView === targetView;
  }

  if (item.exactView !== undefined) {
    return pathname === item.to && currentView === item.exactView;
  }

  if (Array.isArray(item.matchPaths) && item.matchPaths.length > 0) {
    return item.matchPaths.some(
      path => pathname === path || pathname.startsWith(`${path}/`)
    );
  }

  if (!item.to) return false;
  return pathname === item.to || pathname.startsWith(`${item.to}/`);
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!Number.isFinite(numeric) || numeric <= 0», «normalized <= 0», «normalized > 99».
 * Nhận «count» từ bên gọi.
 * Điểm gọi chính gồm «Number», «String».
 * H02618 được tham chiếu từ StaffSidebarItem.
 */
export function formatStaffSidebarBadge(count) {
  const numeric = Number(count);
  if (!Number.isFinite(numeric) || numeric <= 0) return null;
  const normalized = Math.floor(numeric);
  if (normalized <= 0) return null;
  return normalized > 99 ? '99+' : String(normalized);
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «typeof window === 'undefined'», «stored === '1' || stored === 'true'», «stored === '0' || stored === 'false'».
 * Điểm gọi chính gồm «window.localStorage.getItem».
 * Xử lý lỗi qua «catch».
 * H02619 được tham chiếu từ OperationsLayout.
 */
export function readInitialStaffSidebarCollapsed() {
  if (typeof window === 'undefined') return false;
  try {
    const stored = window.localStorage.getItem(STAFF_SIDEBAR_STORAGE_KEY);
    if (stored === '1' || stored === 'true') return true;
    if (stored === '0' || stored === 'false') return false;
  } catch {
    // Ignore storage read errors in restricted browsing contexts.
  }
  // Tablet viewport defaults to collapsed when user has not saved a preference.
  return window.innerWidth >= 901 && window.innerWidth <= 1199;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «typeof window === 'undefined'», «collapsed».
 * Nhận «collapsed» từ bên gọi.
 * Điểm gọi chính gồm «window.localStorage.setItem».
 * Xử lý lỗi qua «catch».
 * H02620 được tham chiếu từ toggleStaffSidebarCollapsed.
 */
export function persistStaffSidebarCollapsed(collapsed) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STAFF_SIDEBAR_STORAGE_KEY, collapsed ? '1' : '0');
  } catch {
    // Ignore storage write errors in restricted browsing contexts.
  }
}
