/*
 * Module Nhà trọ, phòng và tìm kiếm · Mobile Expo.
 * Cung cấp các thao tác phòng cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «favorites.ts».
 * Được tham chiếu từ «favorites.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «SavedRoomSortKey», «foldVi», «savedTimestamp», «filterAndSortSavedRooms», «countEligibleForCompare».
 * saved-rooms.ts · F01204 · docs/modules/M05.md.
 */
import type { FavoriteItem } from './favorites';

/* Khai báo cấu trúc dữ liệu dùng cho phòng. */
export type SavedRoomSortKey = 'newest' | 'price-asc' | 'price-desc' | 'area-desc';

export const SAVED_ROOM_SORTS: { id: SavedRoomSortKey; label: string }[] = [
  { id: 'newest', label: 'Mới lưu nhất' },
  { id: 'price-asc', label: 'Giá thấp đến cao' },
  { id: 'price-desc', label: 'Giá cao đến thấp' },
  { id: 'area-desc', label: 'Diện tích lớn nhất' },
];

/*
 * Điểm gọi chính gồm «trim», «toLowerCase», «replace», «normalize», «String».
 * Nhận «input?: string | null» từ bên gọi.
 * Điểm gọi trong mã gồm «filterAndSortSavedRooms».
 * H05728 được tham chiếu từ filterAndSortSavedRooms.
 */
function foldVi(input?: string | null): string {
  return String(input || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .trim();
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «item.createdAt», «Number.isFinite(parsed)».
 * Nhận «item: FavoriteItem» từ bên gọi.
 * Điểm gọi chính gồm «Date.parse».
 * Điểm gọi trong mã gồm «filterAndSortSavedRooms».
 * H05729 được tham chiếu từ filterAndSortSavedRooms.
 */
function savedTimestamp(item: FavoriteItem): number {
  if (item.createdAt) {
    const parsed = Date.parse(item.createdAt);
    if (Number.isFinite(parsed)) return parsed;
  }
  return item.favoriteId;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «q», «!item.available || !item.accommodation», «sort === 'newest'».
 * Nhận «items: readonly FavoriteItem[]», «query: string», «sort: SavedRoomSortKey» từ bên gọi.
 * Điểm gọi chính gồm «foldVi», «items.filter», «haystack.includes», «filtered.sort», «savedTimestamp», «Boolean».
 */
/**
 * Filters and sorts saved rooms deterministically.
 * - "newest" strictly uses real saved time (createdAt / favoriteId), never property creation time.
 * - Unavailable/unpublished saved rooms stay visible on "newest" and sink cleanly to the end on price/area sorts.
 */
export function filterAndSortSavedRooms(
  items: readonly FavoriteItem[],
  query: string,
  sort: SavedRoomSortKey
): FavoriteItem[] {
  const q = foldVi(query);
  const filtered = q
    ? items.filter(item => {
        if (!item.available || !item.accommodation) return false;
        const haystack = foldVi(
          `${item.accommodation.propertyName} ${item.accommodation.roomTypeName} ${item.accommodation.address || ''}`
        );
        return haystack.includes(q);
      })
    : [...items];

  return filtered.sort((a, b) => {
    if (sort === 'newest') {
      return savedTimestamp(b) - savedTimestamp(a) || b.favoriteId - a.favoriteId;
    }
    const aAvail = Boolean(a.available && a.accommodation);
    const bAvail = Boolean(b.available && b.accommodation);
    if (aAvail !== bAvail) return aAvail ? -1 : 1;
    if (!aAvail || !bAvail || !a.accommodation || !b.accommodation) {
      return b.favoriteId - a.favoriteId;
    }
    if (sort === 'price-asc') {
      return (a.accommodation.price || 0) - (b.accommodation.price || 0) || b.favoriteId - a.favoriteId;
    }
    if (sort === 'price-desc') {
      return (b.accommodation.price || 0) - (a.accommodation.price || 0) || b.favoriteId - a.favoriteId;
    }
    return (b.accommodation.areaSqm || 0) - (a.accommodation.areaSqm || 0) || b.favoriteId - a.favoriteId;
  });
}

/*
 * Điểm gọi chính gồm «items.filter», «Boolean».
 * Nhận «items: readonly FavoriteItem[]» từ bên gọi.
 * H05731 được tham chiếu từ FavoritesScreen.
 */
export function countEligibleForCompare(items: readonly FavoriteItem[]): number {
  return items.filter(item => item.available && Boolean(item.accommodation)).length;
}
