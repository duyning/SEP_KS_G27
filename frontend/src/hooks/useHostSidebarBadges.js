/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Quản lý dữ liệu hoặc vòng đời React dùng trong chủ trọ.
 * Phụ thuộc nội bộ gồm «useCommunityLive.js», «host.js», «messaging.js», «notification-summary.js».
 * Được tham chiếu từ «PortalLayout.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «safeCount», «useHostSidebarBadges», «refresh».
 * useHostSidebarBadges.js · F00451 · docs/modules/M04.md. Khi effect chạy, đối chiếu A00228, A00250, A00074.
 */
import { useEffect, useState } from 'react';
import { hostApi } from '../services/host.js';
import { messagingApi, messagingHubApi } from '../services/messaging.js';
import { notificationSummary } from '../services/notification-summary.js';
import useCommunityLive from '../components/useCommunityLive.js';

const EMPTY_BADGES = {
  messages: 0,
  notifications: 0,
  viewings: 0,
  support: 0,
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Number.isFinite(num) && num > 0».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «Number».
 * Điểm gọi trong mã gồm «useHostSidebarBadges».
 * H01930 được tham chiếu từ useHostSidebarBadges.
 */
function safeCount(value) {
  const num = Number(value);
  return Number.isFinite(num) && num > 0 ? Math.floor(num) : 0;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «enabled», «!enabled», «!enabled || !user?.userId».
 * Nhận «{ enabled, user, pathname }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [enabled]», «useEffect [enabled, user?.userId, includeCommunity, pathname, revision]».
 * Điểm gọi chính gồm «useState», «includes», «useCommunityLive», «window.addEventListener», «then», «Promise.allSettled».
 * Các lời gọi cập nhật gồm «setRevision», «setBadges».
 */
/**
 * Loads live Host Sidebar notification counts from backend APIs.
 * Never hardcodes counts; hides badge when 0 or when an endpoint is unavailable.
 */
export function useHostSidebarBadges({ enabled, user, pathname }) {
  /* Trạng thái «badges» được cập nhật qua «setBadges» trong «useHostSidebarBadges». K02147 · Nơi đặt lại gồm useHostSidebarBadges. */
  const [badges, setBadges] = useState(EMPTY_BADGES);
  /* Trạng thái «revision» được cập nhật qua «setRevision» trong «useHostSidebarBadges». K02148 · Nơi đặt lại gồm useHostSidebarBadges, refresh. */
  const [revision, setRevision] = useState(0);

  const includeCommunity = ['USER', 'ROOM_HOST'].includes(user?.role);

  useCommunityLive('messages', () => {
    if (enabled) setRevision(value => value + 1);
  });

  /* Hiệu ứng liên quan đến «setRevision», «window.addEventListener», «window.removeEventListener» khi phụ thuộc thay đổi, gồm «enabled». Hàm trả về phụ trách dọn dẹp. K02150 · Có nhánh dọn tài nguyên qua window.removeEventListener. */
  useEffect(() => {
    if (!enabled) return undefined;
    /*
     * Đồng bộ hoặc cập nhật «refresh» trong phạm vi chủ trọ.
     * Các lời gọi cập nhật gồm «setRevision».
     */
    const refresh = () => setRevision(value => value + 1);
    window.addEventListener('hlrcs:notifications', refresh);
    window.addEventListener('hlrcs:community-notifications', refresh);
    window.addEventListener('hlrcs:host-sidebar-badges', refresh);
    window.addEventListener('hlrcs:viewings-updated', refresh);
    return () => {
      window.removeEventListener('hlrcs:notifications', refresh);
      window.removeEventListener('hlrcs:community-notifications', refresh);
      window.removeEventListener('hlrcs:host-sidebar-badges', refresh);
      window.removeEventListener('hlrcs:viewings-updated', refresh);
    };
  }, [enabled]);

  /* Hiệu ứng liên quan đến «setBadges», «then», «Promise.allSettled» khi phụ thuộc thay đổi, gồm «enabled», «user.userId», «includeCommunity», «pathname», «revision». Hàm trả về phụ trách dọn dẹp. K02151 · Có nhánh dọn tài nguyên qua controller.abort. Đường gọi có thể tới A00228, A00250, A00074. */
  useEffect(() => {
    if (!enabled || !user?.userId) {
      setBadges(EMPTY_BADGES);
      return undefined;
    }

    const controller = new AbortController();
    const { signal } = controller;

    Promise.allSettled([
      notificationSummary(includeCommunity, signal),
      hostApi.dashboard(signal),
      messagingHubApi.hub(signal),
      messagingApi.inbox(0, '', signal),
    ]).then(([notifRes, dashRes, hubRes, inboxRes]) => {
      if (signal.aborted) return;

      const notifications =
        notifRes.status === 'fulfilled' ? safeCount(notifRes.value?.total) : 0;
      const viewings =
        dashRes.status === 'fulfilled'
          ? safeCount(dashRes.value?.pendingViewingCount)
          : 0;
      const groupUnread =
        hubRes.status === 'fulfilled'
          ? safeCount(hubRes.value?.totalGroupUnread)
          : 0;
      const directUnread =
        inboxRes.status === 'fulfilled' && Array.isArray(inboxRes.value?.items)
          ? inboxRes.value.items.reduce(
              (sum, item) => sum + safeCount(item?.unreadCount),
              0
            )
          : 0;

      setBadges(prev => ({
        messages: groupUnread + directUnread,
        notifications,
        viewings,
        support: prev.support,
      }));
    });

    return () => controller.abort();
  }, [enabled, user?.userId, includeCommunity, pathname, revision]);

  return badges;
}
