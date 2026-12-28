import { useEffect, useRef, useState } from 'react';
import { accommodationApi } from '../services/accommodations.js';
import useRealtime from './useRealtime.js';
import {publicCatalogVersion,invalidatePublicCatalog} from '../services/public-catalog-version.js';

const MAX_CACHE_ENTRIES = 30;
const queryCache = new Map();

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

function writeCache(key, data,version) {
  if(version!==publicCatalogVersion())return;
  if (queryCache.has(key)) queryCache.delete(key);
  queryCache.set(key, { data,version });
  if (queryCache.size > MAX_CACHE_ENTRIES) {
    const oldestKey = queryCache.keys().next().value;
    queryCache.delete(oldestKey);
  }
}

export function clearAccommodationsCache() {
  queryCache.clear();
}

export default function useAccommodations(query, { debounceMs = 200 } = {}) {
  const [revision, setRevision] = useState(0);
  useRealtime(event=>{
    if(event.type==='foreground')invalidatePublicCatalog();
    queryCache.delete(query);setRevision(value=>value+1);
  },{types:['room.*','property.*'],scopes:['public']});
  const lastValidData = useRef(null);
  const cachedInitial = readCache(query);
  if (cachedInitial) lastValidData.current = cachedInitial;

  const [state, setState] = useState(() => ({
    query,
    data: cachedInitial,
    loading: !cachedInitial,
    error: '',
  }));

  // Mỗi lần đổi bộ lọc bắt đầu lượt tải mới. Khi rời bộ lọc cũ, hủy yêu cầu để kết quả cũ không ghi đè.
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
    retry: () => {
      queryCache.delete(query);
      setRevision(value => value + 1);
    },
  };
}
