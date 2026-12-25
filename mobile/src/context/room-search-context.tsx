/*
 * Module Nhà trọ, phòng và tìm kiếm · Mobile Expo.
 * Cung cấp trạng thái và thao tác dùng chung cho phòng · tìm kiếm.
 * Phụ thuộc nội bộ gồm «auth-context.tsx», «accommodations.ts», «map-search.ts», «room-comparison.ts», «room-search.ts».
 * Được tham chiếu từ «explore.tsx», «_layout.tsx», «favorites.tsx», «compare.tsx», «tenant-home.tsx», «tro-may-bottom-sheet.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «SearchViewMode», «useSearchState», «compareItems», «setViewMode», «setFilters», «submit», «reset».
 * room-search-context.tsx · F01127 · docs/modules/M05.md.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';
import { useAuth } from './auth-context';
import type { AccommodationSummary, SearchFilters } from '@/services/accommodations';
import type { MapBounds } from '@/services/map-search';
import {
  type CompareRoomRef,
  toCompareRoomRef,
  toggleCompareRoom,
} from '@/services/room-comparison';
import { defaultFilters, normalizeFilters } from '@/services/room-search';

/* Khai báo cấu trúc dữ liệu dùng cho tìm kiếm. */
export type SearchViewMode = 'list' | 'map';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «user», «compareState.ownerKey === ownerKey», «next === 'map'».
 * Hook và phụ thuộc trực tiếp gồm «useMemo [compareState.items, compareState.ownerKey, ownerKey]», «useCallback []», «useEffect [query]».
 * Điểm gọi chính gồm «useAuth», «useState», «query.trim», «normalizeFilters», «next», «defaultFilters».
 * Các lời gọi cập nhật gồm «setViewModeState», «setHasOpenedMap», «setTimeout», «setKeyword», «setApplied», «setQuery».
 * Điểm gọi trong mã gồm «RoomSearchProvider».
 * H04992 được tham chiếu từ RoomSearchProvider.
 */
function useSearchState() {
  const { user } = useAuth();
  const ownerKey = user ? `u:${user.userId}` : 'guest';
  /* Trạng thái «query» · truy vấn được cập nhật qua «setQuery» trong «useSearchState». K05098 · Nơi đặt lại gồm useSearchState. */
  const [query, setQuery] = useState('');
  /* Trạng thái «keyword» · từ khóa được cập nhật qua «setKeyword» trong «useSearchState». K05099 · Nơi đặt lại gồm useSearchState. */
  const [keyword, setKeyword] = useState('');
  /* Trạng thái «filters» được cập nhật qua «setApplied» trong «useSearchState». K05100 · Nơi đặt lại gồm useSearchState. */
  const [filters, setApplied] = useState<SearchFilters>(defaultFilters);
  /* Trạng thái «viewMode» được cập nhật qua «setViewModeState» trong «useSearchState». K05101 · Nơi đặt lại gồm useSearchState. */
  const [viewMode, setViewModeState] = useState<SearchViewMode>('list');
  /* Trạng thái «hasOpenedMap» được cập nhật qua «setHasOpenedMap» trong «useSearchState». K05102 · Nơi đặt lại gồm useSearchState. */
  const [hasOpenedMap, setHasOpenedMap] = useState(false);
  /* Trạng thái «mapViewport» được cập nhật qua «setMapViewport». */
  const [mapViewport, setMapViewport] = useState<MapBounds | null>(null);
  /* Trạng thái «mapBoundsFilter» được cập nhật qua «setMapBoundsFilter» trong «useSearchState». K05104 · Nơi đặt lại gồm useSearchState. */
  const [mapBoundsFilter, setMapBoundsFilter] = useState<MapBounds | null>(null);
  /* Trạng thái «selectedMapGroupId» được cập nhật qua «setSelectedMapGroupId» trong «useSearchState». K05105 · Nơi đặt lại gồm useSearchState. */
  const [selectedMapGroupId, setSelectedMapGroupId] = useState<string | null>(null);
  /* Trạng thái «compareState» được cập nhật qua «setCompareState» trong «useSearchState». K05106 · Nơi đặt lại gồm useSearchState. */
  const [compareState, setCompareState] = useState<{
    ownerKey: string;
    items: CompareRoomRef[];
  }>({ ownerKey, items: [] });

  /* Tính lại «compareItems» khi phụ thuộc thay đổi, gồm «compareState.items», «compareState.ownerKey», «ownerKey». */
  /* Các điều kiện ảnh hưởng đến kết quả gồm «compareState.ownerKey === ownerKey». */
  const compareItems = useMemo(
    () => (compareState.ownerKey === ownerKey ? compareState.items : []),
    [compareState.items, compareState.ownerKey, ownerKey]
  );

  /* Giữ tham chiếu hàm «setViewMode» với danh sách phụ thuộc rỗng. */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «next === 'map'».
   * Nhận «next: SearchViewMode» từ bên gọi.
   * Các lời gọi cập nhật gồm «setViewModeState», «setHasOpenedMap».
   */
  const setViewMode = useCallback((next: SearchViewMode) => {
    setViewModeState(next);
    if (next === 'map') {
      setHasOpenedMap(true);
    }
  }, []);

  /* Hiệu ứng liên quan đến «setTimeout», «setKeyword», «query.trim» khi phụ thuộc thay đổi, gồm «query». Hàm trả về phụ trách dọn dẹp. K05109 · Có nhánh dọn tài nguyên qua clearTimeout. */
  useEffect(() => {
    const timer = setTimeout(() => setKeyword(query.trim()), 350);
    return () => clearTimeout(timer);
  }, [query]);

  /* Giữ tham chiếu hàm «setFilters» với danh sách phụ thuộc rỗng. */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «typeof next === 'function'».
   * Nhận «next: SearchFilters | ((previous: SearchFilters) => SearchFilters)» từ bên gọi.
   * Điểm gọi chính gồm «normalizeFilters», «next».
   * Các lời gọi cập nhật gồm «setApplied».
   */
  const setFilters = useCallback(
    (next: SearchFilters | ((previous: SearchFilters) => SearchFilters)) => {
      setApplied(previous =>
        normalizeFilters(typeof next === 'function' ? next(previous) : next)
      );
    },
    []
  );

  /* Giữ tham chiếu hàm «submit» khi phụ thuộc thay đổi, gồm «query». */
  /*
   * Điểm gọi chính gồm «query.trim».
   * Các lời gọi cập nhật gồm «setKeyword».
   */
  const submit = useCallback(() => {
    setKeyword(query.trim());
  }, [query]);

  /* Giữ tham chiếu hàm «reset» với danh sách phụ thuộc rỗng. */
  /*
   * Điểm gọi chính gồm «defaultFilters».
   * Các lời gọi cập nhật gồm «setQuery», «setKeyword», «setApplied», «setMapBoundsFilter», «setSelectedMapGroupId».
   */
  const reset = useCallback(() => {
    setQuery('');
    setKeyword('');
    setApplied(defaultFilters());
    setMapBoundsFilter(null);
    setSelectedMapGroupId(null);
  }, []);

  /* Giữ tham chiếu hàm «toggleCompare» khi phụ thuộc thay đổi, gồm «compareItems», «ownerKey». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «'areaSqm' in item».
   * Nhận «item: AccommodationSummary | CompareRoomRef» từ bên gọi.
   * Điểm gọi chính gồm «toCompareRoomRef», «toggleCompareRoom».
   * Các lời gọi cập nhật gồm «setCompareState».
   */
  const toggleCompare = useCallback(
    (item: AccommodationSummary | CompareRoomRef): 'added' | 'removed' | 'limit' => {
      const ref: CompareRoomRef =
        'areaSqm' in item ? toCompareRoomRef(item) : item;
      const res = toggleCompareRoom(compareItems, ref);
      setCompareState({ ownerKey, items: res.next });
      return res.action;
    },
    [compareItems, ownerKey]
  );

  /* Giữ tham chiếu hàm «removeCompare» khi phụ thuộc thay đổi, gồm «ownerKey». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «prev.ownerKey === ownerKey».
   * Nhận «roomTypeId: number» từ bên gọi.
   * Điểm gọi chính gồm «filter».
   * Các lời gọi cập nhật gồm «setCompareState».
   */
  const removeCompare = useCallback(
    (roomTypeId: number) => {
      setCompareState(prev => ({
        ownerKey,
        items: (prev.ownerKey === ownerKey ? prev.items : []).filter(
          item => item.roomTypeId !== roomTypeId
        ),
      }));
    },
    [ownerKey]
  );

  /* Giữ tham chiếu hàm «clearCompare» khi phụ thuộc thay đổi, gồm «ownerKey». */
  /*
   * Xử lý «clearCompare» trong phạm vi phòng · tìm kiếm.
   * Các lời gọi cập nhật gồm «setCompareState».
   */
  const clearCompare = useCallback(() => {
    setCompareState({ ownerKey, items: [] });
  }, [ownerKey]);

  /* Giữ tham chiếu hàm «isComparing» khi phụ thuộc thay đổi, gồm «compareItems». */
  /*
   * Điểm gọi chính gồm «compareItems.some».
   * Nhận «roomTypeId: number» từ bên gọi.
   */
  const isComparing = useCallback(
    (roomTypeId: number) => compareItems.some(item => item.roomTypeId === roomTypeId),
    [compareItems]
  );

  return useMemo(
    () => ({
      query,
      setQuery,
      keyword,
      filters,
      setFilters,
      submit,
      searching: query.trim() !== keyword,
      reset,
      viewMode,
      setViewMode,
      hasOpenedMap,
      mapViewport,
      setMapViewport,
      mapBoundsFilter,
      setMapBoundsFilter,
      selectedMapGroupId,
      setSelectedMapGroupId,
      compareItems,
      toggleCompare,
      removeCompare,
      clearCompare,
      isComparing,
    }),
    [
      clearCompare,
      compareItems,
      filters,
      hasOpenedMap,
      isComparing,
      keyword,
      mapBoundsFilter,
      mapViewport,
      query,
      removeCompare,
      reset,
      selectedMapGroupId,
      setFilters,
      setViewMode,
      submit,
      toggleCompare,
      viewMode,
    ]
  );
}

const Context = createContext<ReturnType<typeof useSearchState> | null>(null);

/*
 * Điểm gọi chính gồm «useSearchState».
 * Nhận «{ children }: PropsWithChildren» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function RoomSearchProvider({ children }: PropsWithChildren) {
  return <Context.Provider value={useSearchState()}>{children}</Context.Provider>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!value».
 * Điểm gọi chính gồm «useContext».
 * Xử lý lỗi qua «Error».
 * H05003 được tham chiếu từ ExploreScreen, FavoritesScreen.
 */
export function useRoomSearch() {
  /* Nhận «value» từ «Context». */
  const value = useContext(Context);
  if (!value) throw new Error('RoomSearchProvider missing');
  return value;
}
