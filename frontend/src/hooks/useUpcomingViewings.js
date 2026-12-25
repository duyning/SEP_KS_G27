/*
 * Module Xem phòng và lịch hẹn · Web React.
 * Quản lý dữ liệu hoặc vòng đời React dùng trong «useUpcomingViewings».
 * Phụ thuộc nội bộ gồm «ViewingUI.jsx», «AuthContext.jsx», «profile-viewings.js», «ui-clock.js», «viewings.js».
 * Được tham chiếu từ «ProfilePage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «useUpcomingViewings», «load».
 * useUpcomingViewings.js · F00454 · docs/modules/M11.md.
 */
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useViewingData } from '../components/ViewingUI.jsx';
import { canRequestViewing } from '../services/viewings.js';
import { fetchProfileViewings, upcomingViewings } from '../services/profile-viewings.js';
import {subscribeUiClock} from '../services/ui-clock.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «allowed», «data === undefined».
 * Hook và phụ thuộc trực tiếp gồm «useCallback [allowed]», «useEffect []».
 * Điểm gọi chính gồm «useAuth», «canRequestViewing», «fetchProfileViewings», «Promise.resolve», «useViewingData», «useState».
 * Các lời gọi cập nhật gồm «setTick».
 * H01937 được tham chiếu từ ProfilePage.
 */
export function useUpcomingViewings() {
  const { user } = useAuth();
  const allowed = canRequestViewing(user);
  /* Giữ tham chiếu hàm «load» khi phụ thuộc thay đổi, gồm «allowed». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «allowed».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «fetchProfileViewings», «Promise.resolve».
   * K02157 · Đường gọi có thể tới A00413.
   */
  const load = useCallback(signal => allowed ? fetchProfileViewings(signal) : Promise.resolve([]), [allowed]);
  const { data, error, reload } = useViewingData(load, `profile-upcoming:${user?.userId}:${allowed}`);
  /* Trạng thái «» được cập nhật qua «setTick» trong «useUpcomingViewings». K02159 · Nơi đặt lại gồm useUpcomingViewings. */
  const [, setTick] = useState(0);
  const now = Date.now();
  const items = data === undefined ? undefined : upcomingViewings(data, now);
  /* Hiệu ứng liên quan đến «subscribeUiClock», «setTick» với danh sách phụ thuộc rỗng. */
  useEffect(()=>subscribeUiClock(()=>setTick(value=>value+1)),[]);
  return { items, error, reload };
}
