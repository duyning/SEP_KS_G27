/*
 * Module Gói chủ trọ và quản trị · Web React.
 * Cấu hình điều hướng tập trung cho Admin Portal (tách biệt với Staff Portal).
 * Admin tập trung vào quản trị người dùng, điều phối nhân sự, giám sát vận hành và hệ thống.
 */
import {
  Activity,
  ClipboardCheck,
  ClipboardList,
  Flag,
  History,
  Layers,
  LayoutDashboard,
  ListChecks,
  Megaphone,
  MessageSquareWarning,
  UserRoundPlus,
  Users,
} from 'lucide-react';

export const ADMIN_SIDEBAR_STORAGE_KEY = 'nesthub.admin.sidebar.collapsed';

// Legacy view map kept intact so existing AdminDashboardPage & route helpers continue working seamlessly.
export const adminDashboardViews = {
  overview: ['Tổng quan', '/admin', LayoutDashboard],
  accounts: ['Quản lý tài khoản', '/admin?view=accounts', Users],
  'create-staff': ['Thêm tài khoản Staff', '/admin?view=create-staff', UserRoundPlus],
  assignment: ['Phân công xác minh', '/admin?view=assignment', ClipboardCheck],
  activity: ['Nhật ký kiểm duyệt', '/admin?view=activity', Activity],
};

export const adminReportsLink = ['Báo cáo bài viết', '/admin/community/reports', Flag];
export const adminCommentReportsLink = [
  'Báo cáo bình luận',
  '/admin/community/comment-reports',
  MessageSquareWarning,
];

/**
 * Centralized Admin Portal Sidebar navigation (5 groups, 8 primary items).
 * Operational Staff-level menus (Xác minh nhà trọ, Bài đăng tổng hợp, Hồ sơ dịch vụ,
 * Báo cáo dịch vụ, Kiểm duyệt tin đăng, Xác minh đánh giá, Yêu cầu hỗ trợ, Kiểm duyệt cộng đồng)
 * are removed from the Admin Sidebar to maintain clean Admin/Staff separation while keeping
 * all underlying routes and Admin supervisory access intact via "Hàng đợi vận hành" and "Phân công xác minh".
 */
export const ADMIN_NAV_GROUPS = [
  {
    // Nhóm 1: Tổng quan toàn hệ thống và chỉ số quản trị
    id: 'overview',
    label: 'TỔNG QUAN',
    items: [
      {
        id: 'overview',
        label: 'Tổng quan',
        to: '/admin',
        icon: LayoutDashboard,
        exactView: '',
      },
    ],
  },
  {
    // Nhóm 2: Quản trị tài khoản người dùng và cấp tài khoản Staff (hợp nhất từ "Thêm tài khoản Staff")
    id: 'user-management',
    label: 'QUẢN TRỊ NGƯỜI DÙNG',
    items: [
      {
        id: 'accounts',
        label: 'Quản lý tài khoản',
        to: '/admin?view=accounts',
        icon: Users,
        matchViews: ['accounts', 'create-staff'],
      },
    ],
  },
  {
    // Nhóm 3: Điều phối nhân sự Staff và giám sát hàng đợi vận hành
    id: 'coordination-operations',
    label: 'ĐIỀU PHỐI & VẬN HÀNH',
    items: [
      {
        id: 'assignment',
        label: 'Phân công xác minh',
        to: '/admin?view=assignment',
        icon: ClipboardList,
        matchViews: ['assignment'],
        badgeKey: 'assignment',
      },
      {
        id: 'operations',
        label: 'Hàng đợi vận hành',
        to: '/admin/operations',
        icon: ListChecks,
        badgeKey: 'operations',
        // Highlight when Admin inspects operational queues or drills into Staff work items
        matchOperationalRoutes: true,
      },
    ],
  },
  {
    // Nhóm 4: Xử lý báo cáo vi phạm cộng đồng (bài viết & bình luận)
    id: 'community-management',
    label: 'QUẢN LÝ CỘNG ĐỒNG',
    items: [
      {
        id: 'post-reports',
        label: 'Báo cáo bài viết',
        to: '/admin/community/reports',
        icon: Flag,
        badgeKey: 'postReports',
      },
      {
        id: 'comment-reports',
        label: 'Báo cáo bình luận',
        to: '/admin/community/comment-reports',
        icon: MessageSquareWarning,
        badgeKey: 'commentReports',
      },
    ],
  },
  {
    // Nhóm 5: Kiểm toán hệ thống (hợp nhất Nhật ký & Lịch sử kiểm duyệt) và cấu hình Gói chủ trọ
    id: 'system',
    label: 'HỆ THỐNG',
    items: [
      {
        id: 'activity',
        label: 'Nhật ký kiểm duyệt',
        to: '/admin?view=activity',
        icon: History,
        matchViews: ['activity'],
        matchOperationsHistory: true,
      },
      {
        id: 'host-plans',
        label: 'Gói chủ trọ',
        to: '/admin/host-plans',
        icon: Layers,
      },
      {
        id: 'advertisements',
        label: 'Quản lý quảng cáo',
        to: '/admin/advertisements',
        icon: Megaphone,
      },
    ],
  },
];

// Routes belonging to Admin operational drill-down (excluding dedicated community report screens)
const ADMIN_OPERATIONAL_PREFIXES = [
  '/admin/operations',
  '/admin/verifications',
  '/admin/host-registrations',
  '/admin/collected-posts',
  '/admin/service-applications',
  '/admin/service-complaints',
  '/admin/assistance',
  '/admin/community',
];

const DEDICATED_COMMUNITY_REPORT_PREFIXES = [
  '/admin/community/reports',
  '/admin/community/comment-reports',
];

export function getAdminDashboardView(params) {
  const view = params.get('view');
  return Object.hasOwn(adminDashboardViews, view) ? view : 'overview';
}

/**
 * Resolves active state for Admin Sidebar items across query-based views and nested routes.
 */
export function isAdminNavItemActive(item, pathname, search = '') {
  if (!item || !pathname) return false;
  const view = new URLSearchParams(search || '').get('view') || '';

  // Merged audit log covers both /admin?view=activity and legacy /admin/operations?view=history
  if (item.matchOperationsHistory && pathname === '/admin/operations' && view === 'history') {
    return true;
  }

  if (Array.isArray(item.matchViews) && item.matchViews.length > 0) {
    return pathname === '/admin' && item.matchViews.includes(view);
  }

  if (item.exactView !== undefined) {
    return pathname === item.to && view === item.exactView;
  }

  if (item.matchOperationalRoutes) {
    if (pathname === '/admin/operations' && view === 'history') return false;
    if (
      DEDICATED_COMMUNITY_REPORT_PREFIXES.some(
        prefix => pathname === prefix || pathname.startsWith(`${prefix}/`)
      )
    ) {
      return false;
    }
    return ADMIN_OPERATIONAL_PREFIXES.some(
      prefix => pathname === prefix || pathname.startsWith(`${prefix}/`)
    );
  }

  if (!item.to) return false;
  return pathname === item.to || pathname.startsWith(`${item.to}/`);
}

export function formatAdminSidebarBadge(count) {
  const numeric = Number(count);
  if (!Number.isFinite(numeric) || numeric <= 0) return null;
  const normalized = Math.floor(numeric);
  if (normalized <= 0) return null;
  return normalized > 99 ? '99+' : String(normalized);
}

export function readInitialAdminSidebarCollapsed() {
  if (typeof window === 'undefined') return false;
  try {
    const stored = window.localStorage.getItem(ADMIN_SIDEBAR_STORAGE_KEY);
    if (stored === '1' || stored === 'true') return true;
    if (stored === '0' || stored === 'false') return false;
  } catch {
    // Ignore storage read errors in restricted browsing contexts.
  }
  // Tablet viewport defaults to collapsed when user has not saved a preference.
  return window.innerWidth >= 901 && window.innerWidth <= 1199;
}

export function persistAdminSidebarCollapsed(collapsed) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ADMIN_SIDEBAR_STORAGE_KEY, collapsed ? '1' : '0');
  } catch {
    // Ignore storage write errors in restricted browsing contexts.
  }
}
