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

function safeCount(value) {
  const num = Number(value);
  return Number.isFinite(num) && num > 0 ? Math.floor(num) : 0;
}

/**
 * Loads live Host Sidebar notification counts from backend APIs.
 * Never hardcodes counts; hides badge when 0 or when an endpoint is unavailable.
 */
export function useHostSidebarBadges({ enabled, user, pathname }) {
  const [badges, setBadges] = useState(EMPTY_BADGES);
  const [revision, setRevision] = useState(0);

  const includeCommunity = ['USER', 'ROOM_HOST'].includes(user?.role);

  useCommunityLive('messages', () => {
    if (enabled) setRevision(value => value + 1);
  });

  useEffect(() => {
    if (!enabled) return undefined;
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
