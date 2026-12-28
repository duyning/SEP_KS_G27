import {
  Bell,
  CalendarDays,
  ClipboardCheck,
  DoorOpen,
  Droplet,
  Gauge,
  Globe,
  House,
  Landmark,
  Layers,
  LayoutDashboard,
  LifeBuoy,
  MessagesSquare,
  Receipt,
  Zap,
} from 'lucide-react';

export const HOST_SIDEBAR_STORAGE_KEY = 'nesthub.host.sidebar.collapsed';

export const HOST_SCOPED_PROPERTY_PATHS = new Set([
  '/host/room-types',
  '/host/rooms',
  '/host/utilities/electricity',
  '/host/utilities/water',
  '/host/utilities/settings',
  '/host/billing',
]);

/**
 * Centralized Host Portal sidebar navigation structure.
 * Keeps all routes and permissions intact while grouping related workflows
 * into 4 compact sections + 1 pinned bottom link.
 */
export const HOST_NAV_GROUPS = [
  {
    id: 'overview',
    label: 'TỔNG QUAN',
    items: [
      {
        id: 'dashboard',
        label: 'Bảng điều khiển',
        to: '/host',
        icon: LayoutDashboard,
        exact: true,
      },
      {
        id: 'plan',
        label: 'Gói sử dụng',
        to: '/host/plan',
        icon: Layers,
      },
    ],
  },
  {
    id: 'properties',
    label: 'QUẢN LÝ NHÀ TRỌ',
    items: [
      {
        id: 'property',
        label: 'Nhà trọ của tôi',
        to: '/host/property',
        icon: House,
        matchPaths: ['/host/property', '/host/property/new', '/host/property/edit'],
      },
      {
        id: 'rooms-and-pricing',
        label: 'Phòng & giá',
        icon: DoorOpen,
        children: [
          {
            id: 'rooms',
            label: 'Danh sách phòng',
            to: '/host/rooms',
            icon: ClipboardCheck,
          },
          {
            id: 'room-types',
            label: 'Loại phòng & giá',
            to: '/host/room-types',
            icon: Layers,
          },
        ],
      },
      {
        id: 'viewings',
        label: 'Lịch xem phòng',
        // Mục yêu cầu xem phòng dẫn tới lịch của các nhà trọ thuộc tài khoản chủ trọ.
        to: '/host/viewings',
        icon: CalendarDays,
        badgeKey: 'viewings',
      },
    ],
  },
  {
    id: 'finance-utilities',
    label: 'TÀI CHÍNH & TIỆN ÍCH',
    items: [
      {
        id: 'utilities',
        label: 'Điện & nước',
        icon: Gauge,
        children: [
          {
            id: 'electricity',
            label: 'Điện',
            to: '/host/utilities/electricity',
            icon: Zap,
            matchPaths: ['/host/utilities/electricity', '/host/utilities/electricity/settings'],
          },
          {
            id: 'water',
            label: 'Nước',
            to: '/host/utilities/water',
            icon: Droplet,
            matchPaths: ['/host/utilities/water', '/host/utilities/water/settings'],
          },
        ],
      },
      {
        id: 'billing',
        label: 'Hóa đơn & công nợ',
        to: '/host/billing',
        icon: Receipt,
        exact: true,
      },
      {
        id: 'billing-settings',
        label: 'Thiết lập thanh toán',
        to: '/host/billing/settings',
        icon: Landmark,
        matchPaths: ['/host/billing/settings', '/host/billing/accounts'],
      },
    ],
  },
  {
    id: 'communication-support',
    label: 'TRAO ĐỔI & HỖ TRỢ',
    items: [
      {
        id: 'messages',
        label: 'Tin nhắn',
        to: '/host/messages',
        icon: MessagesSquare,
        badgeKey: 'messages',
      },
      {
        id: 'notifications',
        label: 'Thông báo',
        to: '/host/notifications',
        icon: Bell,
        badgeKey: 'notifications',
      },
      {
        id: 'support',
        label: 'Hỗ trợ',
        to: '/host/support',
        icon: LifeBuoy,
        badgeKey: 'support',
      },
    ],
  },
];

export const HOST_BOTTOM_NAV_ITEMS = [
  {
    id: 'tenant-portal',
    label: 'Trang người thuê',
    to: '/',
    icon: Globe,
    exact: true,
  },
];

export function isHostNavItemActive(item, pathname) {
  if (!item || !pathname) return false;
  if (Array.isArray(item.children) && item.children.length > 0) {
    return item.children.some(child => isHostNavItemActive(child, pathname));
  }
  if (Array.isArray(item.matchPaths) && item.matchPaths.length > 0) {
    return item.matchPaths.some(
      path => pathname === path || pathname.startsWith(`${path}/`)
    );
  }
  if (!item.to) return false;
  if (item.exact || item.to === '/' || item.to === '/host') {
    return pathname === item.to;
  }
  return pathname === item.to || pathname.startsWith(`${item.to}/`);
}

export function resolveHostScopedLink(to, search = '', rememberedPropertyId = null) {
  if (!to || !HOST_SCOPED_PROPERTY_PATHS.has(to)) return to;
  const params = new URLSearchParams(search || '');
  const selectedPropertyId =
    params.get('propertyId') || params.get('id') || rememberedPropertyId || null;
  if (!selectedPropertyId) return to;
  return `${to}?propertyId=${encodeURIComponent(selectedPropertyId)}`;
}

export function formatSidebarBadge(count) {
  const numeric = Number(count);
  if (!Number.isFinite(numeric) || numeric <= 0) return null;
  const normalized = Math.floor(numeric);
  if (normalized <= 0) return null;
  return normalized > 99 ? '99+' : String(normalized);
}

export function readInitialHostSidebarCollapsed() {
  if (typeof window === 'undefined') return false;
  try {
    const stored = window.localStorage.getItem(HOST_SIDEBAR_STORAGE_KEY);
    if (stored === '1' || stored === 'true') return true;
    if (stored === '0' || stored === 'false') return false;
  } catch {
    // Ignore storage read errors in restricted browsing contexts.
  }
  // Tablet viewport defaults to collapsed when user has not saved a preference.
  return window.innerWidth >= 901 && window.innerWidth <= 1199;
}

export function persistHostSidebarCollapsed(collapsed) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(HOST_SIDEBAR_STORAGE_KEY, collapsed ? '1' : '0');
  } catch {
    // Ignore storage write errors in restricted browsing contexts.
  }
}
