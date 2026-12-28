/*
 * Module Nhà trọ, phòng và tìm kiếm · Mobile Expo.
 * Cung cấp trạng thái và thao tác dùng chung cho yêu thích.
 * Phụ thuộc nội bộ gồm «auth-context.tsx», «favorites-store.ts».
 * Được tham chiếu từ «_layout.tsx», «favorites.tsx», «favorite-header-button.tsx», «use-listing-favorites.ts». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «FavoritesProvider», «onUnauthorized», «store», «useFavorites».
 * favorites-context.tsx · F01123 · docs/modules/M05.md.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore, type PropsWithChildren } from 'react';
import { useAuth } from './auth-context';
import { FavoritesStore } from '@/services/favorites-store';

const FavoritesContext = createContext<FavoritesStore | null>(null);
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «enabled».
 * Nhận «{ children }: PropsWithChildren» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useCallback [retry]», «useMemo [enabled, onUnauthorized, accountKey]», «useEffect [enabled, store]».
 * Điểm gọi chính gồm «useAuth», «Boolean», «includes», «retry», «store.start», «store.refresh».
 * Trả về cây giao diện cho React render.
 */
export function FavoritesProvider({ children }: PropsWithChildren) {
  const { user, retry } = useAuth();
  const accountKey = `${user?.userId || 'guest'}:${user?.role || ''}`;
  const enabled = Boolean(user && ['USER', 'ROOM_HOST'].includes(user.role));
  /* Giữ tham chiếu hàm «onUnauthorized» khi phụ thuộc thay đổi, gồm «retry». */
  /* Điểm gọi chính gồm «retry». */
  const onUnauthorized = useCallback(() => { void retry(); }, [retry]);
  /* Tính lại «store» khi phụ thuộc thay đổi, gồm «enabled», «onUnauthorized», «accountKey». */
  /* Xử lý «store» trong phạm vi yêu thích. */
  const store = useMemo(() => new FavoritesStore(enabled, undefined, undefined, onUnauthorized, accountKey), [enabled, onUnauthorized, accountKey]);
  /* Hiệu ứng liên quan đến «store.start», «store.refresh» khi phụ thuộc thay đổi, gồm «enabled», «store». */
  useEffect(() => {
    store.start();
    if (enabled) {
      void store.refresh();
    }
    return store.stop;
  }, [enabled, store]);
  // Change only the context store, never remount the navigator on auth changes.
  return <FavoritesContext.Provider value={store}>{children}</FavoritesContext.Provider>;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!store».
 * Điểm gọi chính gồm «useContext», «useSyncExternalStore».
 * Xử lý lỗi qua «Error».
 * H04977 được tham chiếu từ FavoritesScreen, FavoriteHeaderButton.
 */
export function useFavorites() {
  /* Nhận «store» từ «FavoritesContext». */
  const store = useContext(FavoritesContext);
  if (!store) throw new Error('FavoritesProvider chưa được khởi tạo.');
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  return { ...snapshot, store };
}
