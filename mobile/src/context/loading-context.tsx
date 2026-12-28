/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Cung cấp trạng thái và thao tác dùng chung cho «loading-context».
 * Phụ thuộc nội bộ gồm «loading-manager.ts».
 * Được tham chiếu từ «_layout.tsx», «global-loading.tsx», «index.ts». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «LoadingContextValue», «LoadingProvider», «value», «useLoading».
 * loading-context.tsx · F01126 · docs/modules/M04.md.
 */
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type PropsWithChildren,
} from 'react';
import {
  LoadingManager,
  type LoadingSnapshot,
  type StartLoadingOptions,
} from '@/services/loading-manager';

/* Khai báo cấu trúc dữ liệu dùng cho khởi chạy, giao diện chung và kiểm thử. */
export interface LoadingContextValue {
  snapshot: LoadingSnapshot;
  startLoading: (options?: StartLoadingOptions) => string;
  stopLoading: (id: string) => void;
  updateLoadingMessage: (id: string, message: string) => void;
  withLoading: <T>(
    task: (updateMessage: (next: string) => void) => Promise<T>,
    options?: StartLoadingOptions
  ) => Promise<T>;
  clearAllLoading: () => void;
}

const LoadingContext = createContext<LoadingContextValue | null>(null);

/*
 * Điểm gọi chính gồm «useState», «useSyncExternalStore».
 * Nhận «{ children }: PropsWithChildren» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [manager]», «useMemo [manager, snapshot]».
 * Trả về cây giao diện cho React render.
 */
export function LoadingProvider({ children }: PropsWithChildren) {
  const [manager] = useState(() => new LoadingManager());
  const snapshot = useSyncExternalStore(
    manager.subscribe,
    manager.getSnapshot,
    manager.getSnapshot
  );

  /* Hiệu ứng liên quan đến «manager.dispose» khi phụ thuộc thay đổi, gồm «manager». Hàm trả về phụ trách dọn dẹp. K05094 · Có nhánh dọn tài nguyên qua manager.dispose. */
  useEffect(() => {
    return () => {
      manager.dispose();
    };
  }, [manager]);

  /* Tính lại «value» khi phụ thuộc thay đổi, gồm «manager», «snapshot». */
  /* Xử lý «value» trong phạm vi «loading-context.tsx». */
  const value = useMemo<LoadingContextValue>(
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
 * H04991 được tham chiếu từ GlobalLoadingOverlay.
 */
export function useLoading(): LoadingContextValue {
  /* Nhận «ctx» từ «LoadingContext». */
  const ctx = useContext(LoadingContext);
  if (!ctx) {
    throw new Error('useLoading phải được sử dụng bên trong LoadingProvider.');
  }
  return ctx;
}
