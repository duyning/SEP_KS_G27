/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Quản lý dữ liệu hoặc vòng đời React dùng trong «use-listings».
 * Phụ thuộc nội bộ gồm «use-realtime-resource.ts», «accommodations.ts», «room-search.ts».
 * Được tham chiếu từ «explore.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «UseListingsOptions», «useListings», «load», «items», «refresh», «loadMore», «retry».
 * use-listings.ts · F01133 · docs/modules/M04.md.
 */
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

/* Khai báo cấu trúc dữ liệu dùng cho khởi chạy, giao diện chung và kiểm thử. */
export interface UseListingsOptions {
  pageSize?: number;
  keepPreviousWhileLoading?: boolean;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «localRefined», «append», «!preserve».
 * Nhận «filters: SearchFilters», «options: UseListingsOptions = {}» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useLayoutEffect [requestKey]», «useCallback [key, pageSize, requestKey]», «useEffect [load, revision, requestKey, keepPrevious]».
 * Điểm gọi chính gồm «hasLocalRefinements», «Boolean», «useState», «useRealtimeResource», «useRef», «searchKey».
 * Các lời gọi cập nhật gồm «setRevision», «setLoadingMore», «setMoreError», «setLoading», «setRawItems», «setServerTotal».
 * Xử lý lỗi qua «err».
 * H05018 được tham chiếu từ ExploreScreen.
 */
export function useListings(
  filters: SearchFilters,
  options: UseListingsOptions = {}
) {
  const localRefined = hasLocalRefinements(filters);
  const pageSize = Math.min(50, Math.max(1, options.pageSize ?? (localRefined ? 50 : 15)));
  const keepPrevious = Boolean(options.keepPreviousWhileLoading);

  /* Trạng thái «rawItems» được cập nhật qua «setRawItems» trong «useListings». K05143 · Nơi đặt lại gồm useListings. */
  const [rawItems, setRawItems] = useState<AccommodationSummary[]>([]);
  /* Trạng thái «serverTotal» được cập nhật qua «setServerTotal» trong «useListings». K05144 · Nơi đặt lại gồm useListings. */
  const [serverTotal, setServerTotal] = useState(0);
  /* Trạng thái «hasMore» được cập nhật qua «setHasMore» trong «useListings». K05145 · Nơi đặt lại gồm useListings. */
  const [hasMore, setHasMore] = useState(false);
  /* Trạng thái «loading» được cập nhật qua «setLoading» trong «useListings». K05146 · Ban đầu true. true là đang chờ dữ liệu, false là đã ra khỏi trạng thái chờ. Nơi đặt lại gồm useListings. */
  const [loading, setLoading] = useState(true);
  /* Trạng thái «refreshing» được cập nhật qua «setRefreshing» trong «useListings». K05147 · Ban đầu false. true là đang làm mới, false là đã ra khỏi lượt làm mới. Nơi đặt lại gồm useListings. */
  const [refreshing, setRefreshing] = useState(false);
  /* Trạng thái «loadingMore» được cập nhật qua «setLoadingMore» trong «useListings». K05148 · Nơi đặt lại gồm useListings. */
  const [loadingMore, setLoadingMore] = useState(false);
  /* Trạng thái «error» được cập nhật qua «setError» trong «useListings». K05149 · Nơi đặt lại gồm useListings. */
  const [error, setError] = useState<string | null>(null);
  /* Trạng thái «moreError» được cập nhật qua «setMoreError» trong «useListings». K05150 · Nơi đặt lại gồm useListings. */
  const [moreError, setMoreError] = useState<string | null>(null);
  /* Trạng thái «revision» được cập nhật qua «setRevision» trong «useListings». K05151 · Nơi đặt lại gồm useListings. */
  const [revision, setRevision] = useState(0);
  useRealtimeResource([],()=>setRevision(value=>value+1));

  /* Giữ «paging» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const paging = useRef({ page: -1, pages: 0 });
  /* Giữ «request» · yêu cầu giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const request = useRef<AbortController | null>(null);
  /* Giữ «busy» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const busy = useRef(false);
  /* Giữ «ready» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const ready = useRef(false);
  const key = searchKey(filters);
  const requestKey = `${key}|size=${pageSize}`;
  /* Giữ «currentKey» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const currentKey = useRef(requestKey);
  useLayoutEffect(() => {
    currentKey.current = requestKey;
  }, [requestKey]);
  /* Giữ «loadedKey» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const loadedKey = useRef('');
  /* Giữ «effectKey» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const effectKey = useRef('');
  /* Giữ «generation» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const generation = useRef(0);

  /* Giữ tham chiếu hàm «load» khi phụ thuộc thay đổi, gồm «key», «pageSize», «requestKey». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «append», «!preserve», «controller.signal.aborted || version !== generation.current || currentKey.current !== requestKey».
   * Nhận «page: number», «append: boolean», «controller: AbortController», «version: number», «preserve = false» từ bên gọi.
   * Điểm gọi chính gồm «fetchAccommodations», «values», «merged.map».
   * Các lời gọi cập nhật gồm «setLoadingMore», «setMoreError», «setLoading», «setRawItems», «setServerTotal», «setError».
   * Xử lý lỗi qua «err».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * Điểm gọi trong mã gồm «useListings», «loadMore».
   */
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

  /* Hiệu ứng liên quan đến «load», «controller.abort» khi phụ thuộc thay đổi, gồm «load», «revision», «requestKey», «keepPrevious». Hàm trả về phụ trách dọn dẹp. K05163 · Có nhánh dọn tài nguyên qua request.current?.abort, controller.abort. */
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

  /* Tính lại «items» khi phụ thuộc thay đổi, gồm «rawItems», «filters». */
  /* Điểm gọi chính gồm «applyLocalRefinements». */
  const items = useMemo(
    () => applyLocalRefinements(rawItems, filters),
    [rawItems, filters]
  );

  const total = localRefined ? items.length : serverTotal;

  /* Giữ tham chiếu hàm «refresh» với danh sách phụ thuộc rỗng. */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «busy.current».
   * Các lời gọi cập nhật gồm «setRefreshing», «setRevision».
   */
  const refresh = useCallback(() => {
    if (busy.current) return;
    busy.current = true;
    setRefreshing(true);
    setRevision(value => value + 1);
  }, []);

  /* Giữ tham chiếu hàm «loadMore» khi phụ thuộc thay đổi, gồm «load». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
   * Điểm gọi chính gồm «load».
   */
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

  /* Giữ tham chiếu hàm «retry» với danh sách phụ thuộc rỗng. */
  /*
   * Xử lý «retry» trong phạm vi «use-listings.ts».
   * Các lời gọi cập nhật gồm «setRevision».
   */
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
