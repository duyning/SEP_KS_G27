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

export type SearchViewMode = 'list' | 'map';

function useSearchState() {
  const { user } = useAuth();
  const ownerKey = user ? `u:${user.userId}` : 'guest';
  const [query, setQuery] = useState('');
  const [keyword, setKeyword] = useState('');
  const [filters, setApplied] = useState<SearchFilters>(defaultFilters);
  const [viewMode, setViewModeState] = useState<SearchViewMode>('list');
  const [hasOpenedMap, setHasOpenedMap] = useState(false);
  const [mapViewport, setMapViewport] = useState<MapBounds | null>(null);
  const [mapBoundsFilter, setMapBoundsFilter] = useState<MapBounds | null>(null);
  const [selectedMapGroupId, setSelectedMapGroupId] = useState<string | null>(null);
  const [compareState, setCompareState] = useState<{
    ownerKey: string;
    items: CompareRoomRef[];
  }>({ ownerKey, items: [] });

  const compareItems = useMemo(
    () => (compareState.ownerKey === ownerKey ? compareState.items : []),
    [compareState.items, compareState.ownerKey, ownerKey]
  );

  const setViewMode = useCallback((next: SearchViewMode) => {
    setViewModeState(next);
    if (next === 'map') {
      setHasOpenedMap(true);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setKeyword(query.trim()), 350);
    return () => clearTimeout(timer);
  }, [query]);

  const setFilters = useCallback(
    (next: SearchFilters | ((previous: SearchFilters) => SearchFilters)) => {
      setApplied(previous =>
        normalizeFilters(typeof next === 'function' ? next(previous) : next)
      );
    },
    []
  );

  const submit = useCallback(() => {
    setKeyword(query.trim());
  }, [query]);

  const reset = useCallback(() => {
    setQuery('');
    setKeyword('');
    setApplied(defaultFilters());
    setMapBoundsFilter(null);
    setSelectedMapGroupId(null);
  }, []);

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

  const clearCompare = useCallback(() => {
    setCompareState({ ownerKey, items: [] });
  }, [ownerKey]);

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

export function RoomSearchProvider({ children }: PropsWithChildren) {
  return <Context.Provider value={useSearchState()}>{children}</Context.Provider>;
}

export function useRoomSearch() {
  const value = useContext(Context);
  if (!value) throw new Error('RoomSearchProvider missing');
  return value;
}
