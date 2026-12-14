import { useCallback, useEffect, useMemo, useState } from 'react';
import {useRealtimeResource} from './use-realtime-resource';
import { serviceApi } from '@/services/services-api';
import {
  discoverServices,
  type ServiceCategory,
  type ServiceListing,
  type ServiceSortKey,
} from '@/services/services-marketplace';

// Module-level session memory so returning from Service Detail/Requests preserves filters smoothly
let persistedFilters: {
  query: string;
  categoryId: number | 'all';
  area: string;
  sort: ServiceSortKey;
} = {
  query: '',
  categoryId: 'all',
  area: 'all',
  sort: 'recommended',
};

export function useServicesMarketplace() {
  const [queryInput, setQueryInput] = useState(persistedFilters.query);
  const [debouncedQuery, setDebouncedQuery] = useState(persistedFilters.query);
  const [categoryId, setCategoryIdState] = useState<number | 'all'>(persistedFilters.categoryId);
  const [area, setAreaState] = useState(persistedFilters.area);
  const [sort, setSortState] = useState<ServiceSortKey>(persistedFilters.sort);

  const [services, setServices] = useState<ServiceListing[]>([]);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  useRealtimeResource(['service.catalog.*'],()=>setRevision(value=>value+1));

  // Debounce search input cleanly
  useEffect(() => {
    const timer = setTimeout(() => {
      const next = queryInput.trim();
      setDebouncedQuery(next);
      persistedFilters = { ...persistedFilters, query: queryInput };
    }, 260);
    return () => clearTimeout(timer);
  }, [queryInput]);

  useEffect(() => {
    const controller = new AbortController();
    let ignore = false;

    async function load() {
      try {
        const [rows, cats] = await Promise.all([
          serviceApi.list(undefined, controller.signal),
          serviceApi.categories(controller.signal),
        ]);
        if (ignore || controller.signal.aborted) return;
        setServices(rows);
        setCategories(cats);
        setError(null);
      } catch (err) {
        if (!ignore && !controller.signal.aborted) {
          setError(
            err instanceof Error ? err.message : 'Không thể tải danh sách dịch vụ tại Hòa Lạc.'
          );
        }
      } finally {
        if (!ignore && !controller.signal.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    }

    void load();
    return () => {
      ignore = true;
      controller.abort();
    };
  }, [revision]);

  const setCategoryId = useCallback((next: number | 'all') => {
    setCategoryIdState(next);
    persistedFilters = { ...persistedFilters, categoryId: next };
  }, []);

  const setArea = useCallback((next: string) => {
    setAreaState(next);
    persistedFilters = { ...persistedFilters, area: next };
  }, []);

  const setSort = useCallback((next: ServiceSortKey) => {
    setSortState(next);
    persistedFilters = { ...persistedFilters, sort: next };
  }, []);

  const applyFilterSheet = useCallback(
    (next: { categoryId: number | 'all'; area: string; sort: ServiceSortKey }) => {
      setCategoryIdState(next.categoryId);
      setAreaState(next.area);
      setSortState(next.sort);
      persistedFilters = { ...persistedFilters, ...next };
    },
    []
  );

  const resetFilters = useCallback(() => {
    setQueryInput('');
    setDebouncedQuery('');
    setCategoryIdState('all');
    setAreaState('all');
    setSortState('recommended');
    persistedFilters = { query: '', categoryId: 'all', area: 'all', sort: 'recommended' };
  }, []);

  const refresh = useCallback(() => {
    setRefreshing(true);
    setRevision(r => r + 1);
  }, []);

  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    setRevision(r => r + 1);
  }, []);

  const filtered = useMemo(
    () =>
      discoverServices(services, {
        categoryId,
        q: debouncedQuery,
        area,
        sort,
      }),
    [area, categoryId, debouncedQuery, services, sort]
  );

  const activeFilterCount =
    (area !== 'all' ? 1 : 0) +
    (categoryId !== 'all' ? 1 : 0) +
    (sort !== 'recommended' ? 1 : 0);

  return {
    queryInput,
    setQueryInput,
    debouncedQuery,
    categoryId,
    setCategoryId,
    area,
    setArea,
    sort,
    setSort,
    applyFilterSheet,
    resetFilters,
    activeFilterCount,
    services: filtered,
    totalServices: services.length,
    categories,
    loading,
    refreshing,
    error,
    refresh,
    retry,
  };
}
