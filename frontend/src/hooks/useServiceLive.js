/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Quản lý dữ liệu hoặc vòng đời React dùng trong dịch vụ.
 * Phụ thuộc nội bộ gồm «realtime.js», «service-live.js».
 * Được tham chiếu từ «AdminServiceSummary.jsx», «ServiceComplaints.jsx», «ServiceManagement.jsx», «ServiceRatings.jsx», «ServiceRegistrationModal.jsx», «ServiceRequests.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «useServiceLive», «refresh», «storage».
 * useServiceLive.js · F00453 · docs/modules/M04.md.
 */
import { useEffect, useRef } from 'react';
import {subscribeRealtime} from '../services/realtime.js';
import { SERVICE_UPDATED } from '../services/service-live.js';

// Background reads never reset loading state or overwrite an editor's draft.
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!enabled».
 * Nhận «load», «apply», «{ enabled = true, identity = '', onError } = {}» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [enabled, identity]».
 * Điểm gọi chính gồm «useRef», «subscribeRealtime», «window.addEventListener».
 * H01934 được tham chiếu từ AdminServiceSummary, ComplaintDetail.
 */
export default function useServiceLive(load, apply, { enabled = true, identity = '', onError } = {}) {
  /* Giữ «latest» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const latest = useRef(); latest.current = { load, apply, onError };
  /* Hiệu ứng liên quan đến «latest.current.load», «latest.current.apply», «queueMicrotask» khi phụ thuộc thay đổi, gồm «enabled», «identity». Hàm trả về phụ trách dọn dẹp. K02155 · Có nhánh dọn tài nguyên qua controller.abort, unsubscribe, window.removeEventListener. */
  useEffect(() => {
    if (!enabled) return;
    let stopped = false, running = false, requested = false;
    const controller = new AbortController();
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «stopped || document.visibilityState === 'hidden'», «running», «!stopped».
     * Điểm gọi chính gồm «latest.current.load», «latest.current.apply», «latest.current.onError», «queueMicrotask».
     * Xử lý lỗi qua «error».
     * Điểm gọi trong mã gồm «storage».
     * H01935 được tham chiếu từ storage.
     */
    async function refresh() {
      if (stopped || document.visibilityState === 'hidden') return;
      if(running){requested=true;return;}
      running = true;
      try {
        const data = await latest.current.load(controller.signal);
        if (!stopped) latest.current.apply(data);
      } catch (error) { if (!stopped && error.name !== 'AbortError') latest.current.onError?.(error); }
      finally { running = false;if(requested&&!stopped){requested=false;queueMicrotask(refresh);} }
    }
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «event.key === SERVICE_UPDATED».
     * Nhận «event» · sự kiện từ bên gọi.
     * Điểm gọi chính gồm «refresh».
     */
    const storage = event => { if (event.key === SERVICE_UPDATED) refresh(); };
    const unsubscribe=subscribeRealtime({types:['service.*']},refresh);
    window.addEventListener(SERVICE_UPDATED, refresh);
    window.addEventListener('storage', storage);
    return () => {
      stopped = true; controller.abort(); unsubscribe();
      window.removeEventListener(SERVICE_UPDATED, refresh);
      window.removeEventListener('storage', storage);
    };
  }, [enabled, identity]);
}
