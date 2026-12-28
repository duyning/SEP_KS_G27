import useRealtime from './useRealtime.js';

/** Compatibility hook over the shared connection, filtered by the active screen. */
export function useViewingUpdates(userId,onChange,types=['booking.*']){
  // Lọc sự kiện theo tài khoản và loại thay đổi để màn hình tự cập nhật lịch của đúng người.
  useRealtime(onChange,{types,scopes:[`user:${userId}`],enabled:!!userId});
}
