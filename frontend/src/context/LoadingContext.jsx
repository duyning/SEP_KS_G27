/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp trạng thái và thao tác dùng chung cho «LoadingContext».
 * Phụ thuộc nội bộ gồm «loading-manager.js».
 * Được tham chiếu từ «GlobalLoadingOverlay.jsx», «index.js», «main.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «LoadingProvider», «value», «useLoading».
 * LoadingContext.jsx · F00442 · docs/modules/M04.md.
 */
import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { LoadingManager } from '../components/loading/loading-manager.js';

const LoadingContext = createContext(null);

/*
 * Điểm gọi chính gồm «useState», «useSyncExternalStore».
 * Nhận «{ children }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [manager]», «useMemo [manager, snapshot]».
 * Trả về cây giao diện cho React render.
 */
export function LoadingProvider({ children }) {
  const [manager] = useState(() => new LoadingManager());
  const snapshot = useSyncExternalStore(
    manager.subscribe,
    manager.getSnapshot,
    manager.getSnapshot
  );

  /* Hiệu ứng liên quan đến «manager.dispose» khi phụ thuộc thay đổi, gồm «manager». K02120 · Có nhánh dọn tài nguyên qua manager.dispose. */
  useEffect(() => () => manager.dispose(), [manager]);

  /* Tính lại «value» khi phụ thuộc thay đổi, gồm «manager», «snapshot». */
  /* Xử lý «value» trong phạm vi «LoadingContext.jsx». */
  const value = useMemo(
    () => ({
      snapshot,
      startLoading: manager.start,
      stopLoading: manager.stop,
      updateLoadingMessage: manager.updateMessage,
      withLoading: manager.withLoading,
      clearAllLoading: manager.clearAll,
    }),
    [manager, snapshot]
  );

  return <LoadingContext.Provider value={value}>{children}</LoadingContext.Provider>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!ctx».
 * Điểm gọi chính gồm «useContext».
 * Xử lý lỗi qua «Error».
 * H01909 được tham chiếu từ GlobalLoadingOverlay.
 */
export function useLoading() {
  /* Nhận «ctx» từ «LoadingContext». */
  const ctx = useContext(LoadingContext);
  if (!ctx) {
    throw new Error('useLoading phải được sử dụng bên trong LoadingProvider.');
  }
  return ctx;
}
