import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useViewingData } from '../components/ViewingUI.jsx';
import { canRequestViewing } from '../services/viewings.js';
import { fetchProfileViewings, upcomingViewings } from '../services/profile-viewings.js';
import {subscribeUiClock} from '../services/ui-clock.js';

export function useUpcomingViewings() {
  const { user } = useAuth();
  const allowed = canRequestViewing(user);
  // Chỉ lấy lịch cá nhân khi tài khoản được phép gửi yêu cầu xem phòng.
  const load = useCallback(signal => allowed ? fetchProfileViewings(signal) : Promise.resolve([]), [allowed]);
  const { data, error, reload } = useViewingData(load, `profile-upcoming:${user?.userId}:${allowed}`);
  const [, setTick] = useState(0);
  const now = Date.now();
  const items = data === undefined ? undefined : upcomingViewings(data, now);
  useEffect(()=>subscribeUiClock(()=>setTick(value=>value+1)),[]);
  return { items, error, reload };
}
