/*
 * Module Nhà trọ, phòng và tìm kiếm · Mobile Expo.
 * Quản lý dữ liệu hoặc vòng đời React dùng trong yêu thích.
 * Phụ thuộc nội bộ gồm «auth-context.tsx», «favorites-context.tsx».
 * Được tham chiếu từ «explore.tsx», «[roomTypeId].tsx», «compare.tsx», «tenant-home.tsx», «tro-may-bottom-sheet.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «useListingFavorites», «toggle».
 * use-listing-favorites.ts · F01132 · docs/modules/M05.md.
 */
import { useCallback } from 'react';
import { useFocusEffect, router } from 'expo-router';
import { Alert } from 'react-native';
import { useAuth } from '@/context/auth-context';
import { useFavorites } from '@/context/favorites-context';

/*
 * Điểm gọi chính gồm «useAuth», «useFavorites», «join», «sort», «store.hydrate», «map».
 * Nhận «ids: number[]» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useFocusEffect», «useCallback [store, key]».
 * H05016 được tham chiếu từ ExploreScreen, RoomDetailContent.
 */
export function useListingFavorites(ids: number[]) {
  const { user } = useAuth();
  const { states, pending, store } = useFavorites();
  const key = [...new Set(ids)].sort((a, b) => a - b).join(',');
  useFocusEffect(useCallback(() => { void store.hydrate(key.split(',').filter(Boolean).map(Number)); }, [store, key]));
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!user», «!['USER', 'ROOM_HOST'].includes(user.role)», «error instanceof Error».
   * Nhận «id: number» từ bên gọi.
   * Điểm gọi chính gồm «router.push», «includes», «Alert.alert», «store.toggle».
   * Xử lý lỗi qua «error».
   */
  const toggle = async (id: number) => {
    if (!user) { router.push('/login'); return; }
    if (!['USER', 'ROOM_HOST'].includes(user.role)) { Alert.alert('Thông báo', 'Yêu thích dành cho tài khoản người thuê và chủ trọ.'); return; }
    try { await store.toggle(id); }
    catch (error) { Alert.alert('Chưa thể cập nhật yêu thích', error instanceof Error ? error.message : 'Vui lòng thử lại.'); }
  };
  return { favorites: states, pendingFavorites: pending, toggle, canFavorite: !user || ['USER', 'ROOM_HOST'].includes(user.role) };
}
