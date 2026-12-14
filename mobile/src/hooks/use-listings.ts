import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {useRealtimeResource} from './use-realtime-resource';
import {
  AccommodationSummary,
  fetchAccommodations,
  SearchFilters,
} from '@/services/accommodations';
import {
  applyLocalRefinements,
  hasLocalRefinements,
  searchKey,
} from '@/services/room-search';

export interface UseListingsOptions {
  pageSize?: number;
  keepPreviousWhileLoading?: boolean;
}

export function useListings(
  filters: SearchFilters,
  options: UseListingsOptions = {}
) {
  const localRefined = hasLocalRefinements(filters);
  const pageSize = Math.min(50, Math.max(1, options.pageSize ?? (localRefined ? 50 : 15)));
  const keepPrevious = Boolean(options.keepPreviousWhileLoading);

  const [rawItems, setRawItems] = useState<AccommodationSummary[]>([]);
  const [serverTotal, setServerTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [moreError, setMoreError] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  useRealtimeResource([],()=>setRevision(value=>value+1));

  const paging = useRef({ page: -1, pages: 0 });
  const request = useRef<AbortController | null>(null);
  const busy = useRef(false);
  const ready = useRef(false);
  const key = searchKey(filters);
  const requestKey = `${key}|size=${pageSize}`;
  const currentKey = useRef(requestKey);
  useLayoutEffect(() => {
    currentKey.current = requestKey;
  }, [requestKey]);
  const loadedKey = useRef('');
  const effectKey = useRef('');
  const generation = useRef(0);

  const load = useCallback(
    async (
      page: number,
      append: boolean,
      controller: AbortController,
      version: number,
      preserve = false
    ) => {
      busy.current = true;
      if (append) {
        setLoadingMore(true);
        setMoreError(null);
      } else {
        setLoading(true);
        if (!preserve) {
          setRawItems([]);
          setServerTotal(0);
        }
        setError(null);
        setMoreError(null);
        setLoadingMore(false);
      }
      try {
        const data = await fetchAccommodations(
          { ...JSON.parse(key), page, size: pageSize },
          controller.signal
        );
        if (
          controller.signal.aborted ||
          version !== generation.current ||
          currentKey.current !== requestKey
        ) {
          return;
        }
        paging.current = { page: data.page, pages: data.totalPages };
        setHasMore(data.page + 1 < data.totalPages);
        setRawItems(previous => {
          const merged = append ? [...previous, ...data.items] : data.items;
          return [...new Map(merged.map(item => [item.roomTypeId, item])).values()];
        });
        setServerTotal(data.totalElements);
        setError(null);
        setMoreError(null);
        ready.current = true;
        loadedKey.current = requestKey;
      } catch (err) {
        if (
          controller.signal.aborted ||
          version !== generation.current ||
          currentKey.current !== requestKey
        ) {
          return;
        }
        const message =
          err instanceof Error ? err.message : 'Không thể tải danh sách phòng.';
        if (append) setMoreError(message);
        else setError(message);
      } finally {
        if (version === generation.current && !controller.signal.aborted) {
          busy.current = false;
          setLoading(false);
          setRefreshing(false);
          setLoadingMore(false);
        }
      }
    },
    [key, pageSize, requestKey]
  );

  useEffect(() => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    const version = ++generation.current;
    ready.current = false;
    const preserve = effectKey.current === requestKey || keepPrevious;
    effectKey.current = requestKey;
    void load(0, false, controller, version, preserve);
    return () => {
      controller.abort();
      request.current?.abort();
    };
  }, [load, revision, requestKey, keepPrevious]);

  const items = useMemo(
    () => applyLocalRefinements(rawItems, filters),
    [rawItems, filters]
  );

  const total = localRefined ? items.length : serverTotal;

  const refresh = useCallback(() => {
    if (busy.current) return;
    busy.current = true;
    setRefreshing(true);
    setRevision(value => value + 1);
  }, []);

  const loadMore = useCallback(() => {
    if (
      currentKey.current !== loadedKey.current ||
      busy.current ||
      !ready.current ||
      paging.current.page + 1 >= paging.current.pages
    ) {
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    void load(paging.current.page + 1, true, controller, generation.current);
  }, [load]);

  const retry = useCallback(() => {
    setRevision(value => value + 1);
  }, []);

  return {
    items,
    rawItems,
    total,
    serverTotal,
    localRefined,
    loading,
    refreshing,
    loadingMore,
    error,
    moreError,
    hasMore,
    refresh,
    loadMore,
    retry,
  };
}
