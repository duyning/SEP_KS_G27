/*
 * Module Thanh toán payOS · Hook dùng chung (Gói chủ trọ & Quảng cáo).
 * Tự động theo dõi trạng thái thanh toán từ backend theo hai cơ chế kết hợp:
 *   1. Realtime push (SSE / WebSocket qua subscribeRealtime) để cập nhật tức thì khi Webhook payOS xác nhận.
 *   2. Smart polling dự phòng mỗi 4 giây (setTimeout tuần tự, không chồng chéo request):
 *      - Tạm dừng khi tab trình duyệt ẩn (document.visibilityState === 'hidden').
 *      - Tự động kiểm tra ngay khi người dùng quay lại tab.
 *      - Tăng giãn cách (exponential backoff) khi mạng chập chờn, không kết luận lỗi thanh toán do rớt mạng.
 *      - Dừng ngay lập tức khi đơn chuyển sang trạng thái kết thúc (PAID / EXPIRED / CANCELLED / ...).
 *      - Dọn dẹp toàn bộ timer, AbortController và listener khi đóng modal hoặc unmount.
 */
import { useEffect, useRef, useState } from 'react';
import { subscribeRealtime } from '../services/realtime.js';

const DEFAULT_INTERVAL_MS = 4000;
const DEFAULT_MAX_BACKOFF_MS = 15000;

/**
 * Hook theo dõi trạng thái đơn thanh toán hoàn toàn tự động (không cần nút kiểm tra thủ công).
 */
export function useAutoPaymentStatus({
  enabled = false,
  orderKey = '',
  fetchStatus,
  isTerminal,
  onStatusUpdate,
  onError = null,
  realtimeType = null,
  realtimeScope = null,
  intervalMs = DEFAULT_INTERVAL_MS,
  maxBackoffMs = DEFAULT_MAX_BACKOFF_MS,
  immediate = false,
}) {
  // Đánh dấu cảnh báo mất kết nối mạng tạm thời để UI hiển thị thông báo nhẹ, không kết luận thanh toán lỗi
  const [networkWarning, setNetworkWarning] = useState('');

  // Giữ callback mới nhất trong ref để tránh reset timer mỗi lần component cha re-render
  const fetchRef = useRef(fetchStatus);
  const isTerminalRef = useRef(isTerminal);
  const onUpdateRef = useRef(onStatusUpdate);
  const onErrorRef = useRef(onError);
  fetchRef.current = fetchStatus;
  isTerminalRef.current = isTerminal;
  onUpdateRef.current = onStatusUpdate;
  onErrorRef.current = onError;

  useEffect(() => {
    if (!enabled || !orderKey || typeof fetchRef.current !== 'function') {
      setNetworkWarning('');
      return undefined;
    }

    let disposed = false;
    let stoppedByTerminal = false;
    let inFlight = false;
    let timerId = null;
    let consecutiveErrors = 0;
    let activeController = null;

    const clearPendingTimer = () => {
      if (timerId != null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
    };

    const scheduleNext = (delayMs) => {
      clearPendingTimer();
      if (disposed || stoppedByTerminal) return;
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      timerId = window.setTimeout(() => {
        void runCheck();
      }, delayMs);
    };

    // Thực thi một lượt gọi backend an toàn, đảm bảo tại một thời điểm chỉ có duy nhất 1 request chạy
    async function runCheck() {
      if (disposed || stoppedByTerminal || inFlight) return;
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;

      clearPendingTimer();
      inFlight = true;
      const controller = new AbortController();
      activeController = controller;

      try {
        const result = await fetchRef.current(controller.signal);
        if (disposed || controller.signal.aborted) return;

        consecutiveErrors = 0;
        setNetworkWarning('');

        if (result != null) {
          onUpdateRef.current?.(result);
          if (isTerminalRef.current?.(result)) {
            stoppedByTerminal = true;
            clearPendingTimer();
            return;
          }
        }
        scheduleNext(intervalMs);
      } catch (err) {
        if (disposed || controller.signal.aborted) return;
        // 404 hoặc lỗi nghiệp vụ cố định: chuyển cho caller xử lý, dừng lặp tránh gọi vô ích
        if (err?.status === 404 || err?.status === 403 || err?.status === 401) {
          stoppedByTerminal = true;
          clearPendingTimer();
          onErrorRef.current?.(err, consecutiveErrors + 1);
          return;
        }
        consecutiveErrors += 1;
        const backoff = Math.min(intervalMs * Math.pow(2, consecutiveErrors - 1), maxBackoffMs);
        setNetworkWarning('Kết nối tạm gián đoạn. Hệ thống đang tự động kiểm tra lại trạng thái thanh toán…');
        onErrorRef.current?.(err, consecutiveErrors);
        scheduleNext(backoff);
      } finally {
        if (activeController === controller) activeController = null;
        inFlight = false;
      }
    }

    // Lắng nghe chuyển tab trình duyệt: ẩn thì dừng timer, hiện lại thì kiểm tra ngay
    const handleVisibilityChange = () => {
      if (disposed || stoppedByTerminal) return;
      if (document.visibilityState === 'hidden') {
        clearPendingTimer();
      } else {
        void runCheck();
      }
    };

    const handleOnline = () => {
      if (disposed || stoppedByTerminal) return;
      void runCheck();
    };

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibilityChange);
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('online', handleOnline);
    }

    // Kết hợp sự kiện Realtime push từ backend (RealtimeOutbox) để cập nhật ngay khi Webhook chốt đơn
    let unsubscribeRealtime = () => {};
    if (realtimeType && realtimeScope) {
      unsubscribeRealtime = subscribeRealtime(
        { types: [realtimeType], scopes: [realtimeScope] },
        (event) => {
          if (disposed || stoppedByTerminal) return;
          if (!event?.resource_id || String(event.resource_id) === String(orderKey)) {
            void runCheck();
          }
        }
      );
    }

    if (immediate) {
      void runCheck();
    } else {
      scheduleNext(intervalMs);
    }

    return () => {
      disposed = true;
      clearPendingTimer();
      activeController?.abort();
      unsubscribeRealtime();
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }
      if (typeof window !== 'undefined') {
        window.removeEventListener('online', handleOnline);
      }
    };
  }, [enabled, orderKey, realtimeType, realtimeScope, intervalMs, maxBackoffMs, immediate]);

  return { networkWarning };
}

export default useAutoPaymentStatus;
