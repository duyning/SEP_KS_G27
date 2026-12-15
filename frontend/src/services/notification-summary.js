import {noticesApi} from './notices.js';
import {communityNotifications} from './community-notifications.js';

// These are separate inboxes: system/viewing notices and native community notices.
export async function notificationSummary(includeCommunity, signal) {
  const [general, community] = await Promise.all([
    noticesApi.counts(signal),
    includeCommunity ? communityNotifications.count(signal) : Promise.resolve(0),
  ]);
  return {general: general.UNREAD, community, total: general.UNREAD + community};
}
