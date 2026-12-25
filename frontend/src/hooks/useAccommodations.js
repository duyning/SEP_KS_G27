/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Quản lý dữ liệu hoặc vòng đời React dùng trong tìm phòng.
 * Phụ thuộc nội bộ gồm «useRealtime.js», «accommodations.js», «public-catalog-version.js».
 * Được tham chiếu từ «SearchFilterDrawer.jsx», «SearchPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «readCache», «writeCache», «clearAccommodationsCache», «useAccommodations», «retry».
 * useAccommodations.js · F00450 · docs/modules/M05.md.
 */
import { useEffect, useRef, useState } from 'react';
import { accommodationApi } from '../services/accommodations.js';
import useRealtime from './useRealtime.js';
import {publicCatalogVersion,invalidatePublicCatalog} from '../services/public-catalog-version.js';

const MAX_CACHE_ENTRIES = 30;
const queryCache = new Map();

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!entry», «entry.version !== publicCatalogVersion()».
 * Nhận «key» từ bên gọi.
 * Điểm gọi chính gồm «queryCache.get», «publicCatalogVersion», «queryCache.delete», «queryCache.set».
 * Điểm gọi trong mã gồm «useAccommodations».
 * H01925 được tham chiếu từ useAccommodations.
 */
function readCache(key) {
  const entry = queryCache.get(key);
  if (!entry) return null;
  if (entry.version !== publicCatalogVersion()) {
    queryCache.delete(key);
    return null;
  }
  // Refresh LRU recency
  queryCache.delete(key);
  queryCache.set(key, entry);
  return entry.data;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «version!==publicCatalogVersion()», «queryCache.has(key)», «queryCache.size > MAX_CACHE_ENTRIES».
 * Nhận «key», «data», «version» từ bên gọi.
 * Điểm gọi chính gồm «publicCatalogVersion», «queryCache.has», «queryCache.delete», «queryCache.set», «next», «queryCache.keys».
 * Điểm gọi trong mã gồm «useAccommodations».
 * H01926 được tham chiếu từ useAccommodations.
 */
function writeCache(key, data,version) {
  if(version!==publicCatalogVersion())return;
  if (queryCache.has(key)) queryCache.delete(key);
  queryCache.set(key, { data,version });
  if (queryCache.size > MAX_CACHE_ENTRIES) {
    const oldestKey = queryCache.keys().next().value;
    queryCache.delete(oldestKey);
  }
}

/* Điểm gọi chính gồm «queryCache.clear». */
export function clearAccommodationsCache() {
  queryCache.clear();
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «event.type==='foreground'», «cachedInitial», «prev.query === query».
 * Nhận «query» · truy vấn, «{ debounceMs = 200 } = {}» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [query, revision, debounceMs]».
 * Điểm gọi chính gồm «useState», «useRealtime», «queryCache.delete», «useRef», «readCache», «publicCatalogVersion».
 * Các lời gọi cập nhật gồm «invalidatePublicCatalog», «setRevision», «setState», «setTimeout».
 * H01928 được tham chiếu từ SearchFilterDrawer, SearchPage.
 */
export default function useAccommodations(query, { debounceMs = 200 } = {}) {
  /* Trạng thái «revision» được cập nhật qua «setRevision» trong «useAccommodations». K02142 · Nơi đặt lại gồm useAccommodations, retry. */
  const [revision, setRevision] = useState(0);
  useRealtime(event=>{
    if(event.type==='foreground')invalidatePublicCatalog();
    queryCache.delete(query);setRevision(value=>value+1);
  },{types:['room.*','property.*'],scopes:['public']});
  /* Giữ «lastValidData» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const lastValidData = useRef(null);
  const cachedInitial = readCache(query);
  if (cachedInitial) lastValidData.current = cachedInitial;

  /* Trạng thái «state» được cập nhật qua «setState» trong «useAccommodations». K02145 · Nơi đặt lại gồm useAccommodations. */
  const [state, setState] = useState(() => ({
    query,
    data: cachedInitial,
    loading: !cachedInitial,
    error: '',
  }));

  /* Hiệu ứng liên quan đến «publicCatalogVersion», «setState», «setTimeout» khi phụ thuộc thay đổi, gồm «query», «revision», «debounceMs». Hàm trả về phụ trách dọn dẹp. K02146 · Có nhánh dọn tài nguyên qua clearTimeout, controller.abort. */
  useEffect(() => {
    // Cache is only a warm snapshot. Every screen opening revalidates visibility,
    // including when realtime is disabled or a network outage hid source events.
    const controller = new AbortController();
    const version=publicCatalogVersion();
    setState(prev => ({
      query,
      data: prev.query === query ? prev.data : null,
      loading: true,
      error: '',
    }));

    const timer = setTimeout(() => {
      accommodationApi
        .list(query, controller.signal)
        .then(data => {
          if (!controller.signal.aborted) {
            writeCache(query, data,version);
            lastValidData.current = data;
            setState({ query, data, loading: false, error: '' });
          }
        })
        .catch(error => {
          if (!controller.signal.aborted) {
            setState({ query, data: null, loading: false, error: error.message });
          }
        });
    }, debounceMs);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, revision, debounceMs]);

  const current = state.query === query
    ? state
    : { data: readCache(query), loading: !readCache(query), error: '' };

  return {
    ...current,
    previousData: lastValidData.current,
    /*
     * Điểm gọi chính gồm «queryCache.delete».
     * Các lời gọi cập nhật gồm «setRevision».
     */
    retry: () => {
      queryCache.delete(query);
      setRevision(value => value + 1);
    },
  };
}
