import { useEffect, useRef, useState } from 'react';
import { accommodationApi } from '../services/accommodations.js';

const CACHE_TTL_MS = 45_000;
const MAX_CACHE_ENTRIES = 30;
const queryCache = new Map();

function readCache(key) {
  const entry = queryCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > CACHE_TTL_MS) {
    queryCache.delete(key);
    return null;
  }
  // Refresh LRU recency
  queryCache.delete(key);
  queryCache.set(key, entry);
  return entry.data;
}

function writeCache(key, data) {
  if (queryCache.has(key)) queryCache.delete(key);
  queryCache.set(key, { data, timestamp: Date.now() });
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
  const lastValidData = useRef(null);
  const cachedInitial = readCache(query);
  if (cachedInitial) lastValidData.current = cachedInitial;

  const [state, setState] = useState(() => ({
    query,
    data: cachedInitial,
    loading: !cachedInitial,
    error: '',
  }));

  useEffect(() => {
    if (revision === 0) {
      const cached = readCache(query);
      if (cached) {
        lastValidData.current = cached;
        setState({ query, data: cached, loading: false, error: '' });
        return undefined;
      }
    }

    const controller = new AbortController();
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
            writeCache(query, data);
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
