/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Quản lý dữ liệu hoặc vòng đời React dùng trong dịch vụ.
 * Phụ thuộc nội bộ gồm «use-realtime-resource.ts», «services-api.ts», «services-marketplace.ts».
 * Được tham chiếu từ «services.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «useServicesMarketplace», «load», «setCategoryId», «setArea», «setSort», «applyFilterSheet», «resetFilters».
 * use-services-marketplace.ts · F01135 · docs/modules/M04.md.
 */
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «area !== 'all'», «categoryId !== 'all'», «sort !== 'recommended'».
 * Hook và phụ thuộc trực tiếp gồm «useEffect [queryInput]», «useEffect [revision]», «useCallback []».
 * Điểm gọi chính gồm «useState», «useRealtimeResource», «queryInput.trim», «load», «discoverServices».
 * Các lời gọi cập nhật gồm «setRevision», «setTimeout», «setDebouncedQuery», «setCategoryIdState», «setAreaState», «setSortState».
 * H05025 được tham chiếu từ ServicesTabScreen.
 */
export function useServicesMarketplace() {
  /* Trạng thái «queryInput» được cập nhật qua «setQueryInput» trong «useServicesMarketplace». K05172 · Nơi đặt lại gồm useServicesMarketplace. */
  const [queryInput, setQueryInput] = useState(persistedFilters.query);
  /* Trạng thái «debouncedQuery» được cập nhật qua «setDebouncedQuery» trong «useServicesMarketplace». K05173 · Nơi đặt lại gồm useServicesMarketplace. */
  const [debouncedQuery, setDebouncedQuery] = useState(persistedFilters.query);
  /* Trạng thái «categoryId» được cập nhật qua «setCategoryIdState» trong «useServicesMarketplace». K05174 · Nơi đặt lại gồm useServicesMarketplace. */
  const [categoryId, setCategoryIdState] = useState<number | 'all'>(persistedFilters.categoryId);
  /* Trạng thái «area» được cập nhật qua «setAreaState» trong «useServicesMarketplace». K05175 · Nơi đặt lại gồm useServicesMarketplace. */
  const [area, setAreaState] = useState(persistedFilters.area);
  /* Trạng thái «sort» được cập nhật qua «setSortState» trong «useServicesMarketplace». K05176 · Nơi đặt lại gồm useServicesMarketplace. */
  const [sort, setSortState] = useState<ServiceSortKey>(persistedFilters.sort);

  /* Trạng thái «services» được cập nhật qua «setServices». K05177 · Nơi đặt lại gồm load. */
  const [services, setServices] = useState<ServiceListing[]>([]);
  /* Trạng thái «categories» được cập nhật qua «setCategories». K05178 · Nơi đặt lại gồm load. */
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  /* Trạng thái «loading» được cập nhật qua «setLoading» trong «useServicesMarketplace». K05179 · Ban đầu true. true là đang chờ dữ liệu, false là đã ra khỏi trạng thái chờ. Nơi đặt lại gồm load, useServicesMarketplace. */
  const [loading, setLoading] = useState(true);
  /* Trạng thái «refreshing» được cập nhật qua «setRefreshing» trong «useServicesMarketplace». K05180 · Ban đầu false. true là đang làm mới, false là đã ra khỏi lượt làm mới. Nơi đặt lại gồm load, useServicesMarketplace. */
  const [refreshing, setRefreshing] = useState(false);
  /* Trạng thái «error» được cập nhật qua «setError» trong «useServicesMarketplace». K05181 · Nơi đặt lại gồm load, useServicesMarketplace. */
  const [error, setError] = useState<string | null>(null);
  /* Trạng thái «revision» được cập nhật qua «setRevision» trong «useServicesMarketplace». K05182 · Nơi đặt lại gồm useServicesMarketplace. */
  const [revision, setRevision] = useState(0);
  useRealtimeResource(['service.catalog.*'],()=>setRevision(value=>value+1));

  // Debounce search input cleanly
  /* Hiệu ứng liên quan đến «setTimeout», «queryInput.trim», «setDebouncedQuery» khi phụ thuộc thay đổi, gồm «queryInput». Hàm trả về phụ trách dọn dẹp. K05184 · Có nhánh dọn tài nguyên qua clearTimeout. */
  useEffect(() => {
    const timer = setTimeout(() => {
      const next = queryInput.trim();
      setDebouncedQuery(next);
      persistedFilters = { ...persistedFilters, query: queryInput };
    }, 260);
    return () => clearTimeout(timer);
  }, [queryInput]);

  /* Hiệu ứng liên quan đến «Promise.all», «serviceApi.list», «serviceApi.categories» khi phụ thuộc thay đổi, gồm «revision». Hàm trả về phụ trách dọn dẹp. K05185 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    const controller = new AbortController();
    let ignore = false;

    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «ignore || controller.signal.aborted», «!ignore && !controller.signal.aborted», «err instanceof Error».
     * Điểm gọi chính gồm «Promise.all», «serviceApi.list», «serviceApi.categories».
     * Các lời gọi cập nhật gồm «setServices», «setCategories», «setError», «setLoading», «setRefreshing».
     * Xử lý lỗi qua «err».
     * Điểm gọi trong mã gồm «useServicesMarketplace».
     * H05026 được tham chiếu từ useServicesMarketplace.
     */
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

  /* Giữ tham chiếu hàm «setCategoryId» với danh sách phụ thuộc rỗng. */
  /*
   * Đồng bộ hoặc cập nhật «setCategoryId» trong phạm vi dịch vụ.
   * Nhận «next: number | 'all'» từ bên gọi.
   * Các lời gọi cập nhật gồm «setCategoryIdState».
   */
  const setCategoryId = useCallback((next: number | 'all') => {
    setCategoryIdState(next);
    persistedFilters = { ...persistedFilters, categoryId: next };
  }, []);

  /* Giữ tham chiếu hàm «setArea» với danh sách phụ thuộc rỗng. */
  /*
   * Đồng bộ hoặc cập nhật «setArea» trong phạm vi dịch vụ.
   * Nhận «next: string» từ bên gọi.
   * Các lời gọi cập nhật gồm «setAreaState».
   */
  const setArea = useCallback((next: string) => {
    setAreaState(next);
    persistedFilters = { ...persistedFilters, area: next };
  }, []);

  /* Giữ tham chiếu hàm «setSort» với danh sách phụ thuộc rỗng. */
  /*
   * Đồng bộ hoặc cập nhật «setSort» trong phạm vi dịch vụ.
   * Nhận «next: ServiceSortKey» từ bên gọi.
   * Các lời gọi cập nhật gồm «setSortState».
   */
  const setSort = useCallback((next: ServiceSortKey) => {
    setSortState(next);
    persistedFilters = { ...persistedFilters, sort: next };
  }, []);

  /* Giữ tham chiếu hàm «applyFilterSheet» với danh sách phụ thuộc rỗng. */
  /*
   * Xử lý thao tác «applyFilterSheet» trong phạm vi bảng tính.
   * Nhận «next: { categoryId: number | 'all' area: string sort: ServiceSortKey }» từ bên gọi.
   * Các lời gọi cập nhật gồm «setCategoryIdState», «setAreaState», «setSortState».
   */
  const applyFilterSheet = useCallback(
    (next: { categoryId: number | 'all'; area: string; sort: ServiceSortKey }) => {
      setCategoryIdState(next.categoryId);
      setAreaState(next.area);
      setSortState(next.sort);
      persistedFilters = { ...persistedFilters, ...next };
    },
    []
  );

  /* Giữ tham chiếu hàm «resetFilters» với danh sách phụ thuộc rỗng. */
  /*
   * Xử lý «resetFilters» trong phạm vi dịch vụ.
   * Các lời gọi cập nhật gồm «setQueryInput», «setDebouncedQuery», «setCategoryIdState», «setAreaState», «setSortState».
   */
  const resetFilters = useCallback(() => {
    setQueryInput('');
    setDebouncedQuery('');
    setCategoryIdState('all');
    setAreaState('all');
    setSortState('recommended');
    persistedFilters = { query: '', categoryId: 'all', area: 'all', sort: 'recommended' };
  }, []);

  /* Giữ tham chiếu hàm «refresh» với danh sách phụ thuộc rỗng. */
  /*
   * Đồng bộ hoặc cập nhật «refresh» trong phạm vi dịch vụ.
   * Các lời gọi cập nhật gồm «setRefreshing», «setRevision».
   */
  const refresh = useCallback(() => {
    setRefreshing(true);
    setRevision(r => r + 1);
  }, []);

  /* Giữ tham chiếu hàm «retry» với danh sách phụ thuộc rỗng. */
  /*
   * Xử lý «retry» trong phạm vi dịch vụ.
   * Các lời gọi cập nhật gồm «setLoading», «setError», «setRevision».
   */
  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    setRevision(r => r + 1);
  }, []);

  /* Tính lại «filtered» khi phụ thuộc thay đổi, gồm «area», «categoryId», «debouncedQuery», «services», «sort». */
  /* Điểm gọi chính gồm «discoverServices». */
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
