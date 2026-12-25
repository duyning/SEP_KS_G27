import { useEffect, useState } from 'react';
import { adminApi } from '../services/admin.js';
import { communityReportsApi } from '../services/community-reports.js';
import { commentReportsApi } from '../services/community-comment-reports.js';
import useCommunityLive from '../components/useCommunityLive.js';

const EMPTY_ADMIN_BADGES = {
  assignment: 0,
  postReports: 0,
  commentReports: 0,
};

function safeCount(value) {
  const num = Number(value);
  return Number.isFinite(num) && num > 0 ? Math.floor(num) : 0;
}

/**
 * Loads live Admin Sidebar notification counts from existing Admin backend APIs.
 * Reuses `staffCounts` already fetched by PortalLayout for the operational queue count
 * to avoid duplicate requests. Never hardcodes counts; hides badge when 0.
 */
export function useAdminSidebarBadges({ enabled, user, pathname, staffCounts }) {
  const [counts, setCounts] = useState(EMPTY_ADMIN_BADGES);
  const [revision, setRevision] = useState(0);

  useCommunityLive('posts,reports', () => {
    if (enabled) setRevision(value => value + 1);
  });

  useEffect(() => {
    if (!enabled) return undefined;
    const refresh = () => setRevision(value => value + 1);
    window.addEventListener('hlrcs:staff-updated', refresh);
    return () => window.removeEventListener('hlrcs:staff-updated', refresh);
  }, [enabled]);

  useEffect(() => {
    if (!enabled || !user?.userId || user?.role !== 'ADMIN') {
      setCounts(EMPTY_ADMIN_BADGES);
      return undefined;
    }

    const controller = new AbortController();
    const { signal } = controller;

    Promise.allSettled([
      adminApi.dashboard(signal),
      communityReportsApi.stats(signal),
      commentReportsApi.stats(signal),
    ]).then(([adminDashRes, postStatsRes, commentStatsRes]) => {
      if (signal.aborted) return;

      const assignment =
        adminDashRes.status === 'fulfilled'
          ? safeCount(adminDashRes.value?.unassignedVerifications)
          : 0;

      const postStats = postStatsRes.status === 'fulfilled' ? postStatsRes.value : null;
      const postReports = safeCount(
        typeof postStats?.OPEN === 'number' ? postStats.OPEN : postStats?.OPEN?.reports
      );

      const commentStats =
        commentStatsRes.status === 'fulfilled' ? commentStatsRes.value : null;
      const commentReports = safeCount(
        typeof commentStats?.OPEN === 'number'
          ? commentStats.OPEN
          : commentStats?.OPEN?.reports
      );

      setCounts({ assignment, postReports, commentReports });
    });

    return () => controller.abort();
  }, [enabled, user?.userId, user?.role, pathname, revision]);

  // Reuse staffApi.dashboard queue count already fetched in PortalLayout for "Hàng đợi vận hành"
  const operations = safeCount(
    Array.isArray(staffCounts?.queue)
      ? staffCounts.queue.length
      : (staffCounts?.pendingVerifications || 0) +
          (staffCounts?.pendingReports || 0) +
          (staffCounts?.pendingCommunity || 0) +
          (staffCounts?.pendingSupport || 0)
  );

  return {
    assignment: counts.assignment,
    operations,
    postReports: counts.postReports,
    commentReports: counts.commentReports,
  };
}
