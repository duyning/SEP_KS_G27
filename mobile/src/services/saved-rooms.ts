import type { FavoriteItem } from './favorites';

export type SavedRoomSortKey = 'newest' | 'price-asc' | 'price-desc' | 'area-desc';

export const SAVED_ROOM_SORTS: { id: SavedRoomSortKey; label: string }[] = [
  { id: 'newest', label: 'Mới lưu nhất' },
  { id: 'price-asc', label: 'Giá thấp đến cao' },
  { id: 'price-desc', label: 'Giá cao đến thấp' },
  { id: 'area-desc', label: 'Diện tích lớn nhất' },
];

function foldVi(input?: string | null): string {
  return String(input || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .trim();
}

function savedTimestamp(item: FavoriteItem): number {
  if (item.createdAt) {
    const parsed = Date.parse(item.createdAt);
    if (Number.isFinite(parsed)) return parsed;
  }
  return item.favoriteId;
}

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

export function countEligibleForCompare(items: readonly FavoriteItem[]): number {
  return items.filter(item => item.available && Boolean(item.accommodation)).length;
}
