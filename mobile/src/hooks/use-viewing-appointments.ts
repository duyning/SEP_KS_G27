import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '@/context/auth-context';
import {
  canRequestViewing,
  viewingApi,
  type ViewingAppointment,
  type ViewingRoomMeta,
  type ViewingSortOption,
  type ViewingStatus,
  type ViewingSummary,
} from '@/services/viewing-appointments';

const EMPTY_SUMMARY: ViewingSummary = { counts: {}, upcoming: 0, ended: 0 };

export function useViewingAppointments(options: {
  status: ViewingStatus | 'ALL';
  query: string;
  sort: ViewingSortOption;
}) {
  const { user } = useAuth();
  const allowed = canRequestViewing(user?.role);
  const ownerKey = allowed && user ? `u:${user.userId}` : 'none';

  const [state, setState] = useState<{
    ownerKey: string;
    items: ViewingAppointment[];
    coverImages: Record<number, string>;
    rooms: Record<number, ViewingRoomMeta>;
    summary: ViewingSummary;
    page: number;
    hasNext: boolean;
    loaded: boolean;
    error: string | null;
    moreError: string | null;
  }>({
    ownerKey,
    items: [],
    coverImages: {},
    rooms: {},
    summary: EMPTY_SUMMARY,
    page: 0,
    hasNext: false,
    loaded: false,
    error: null,
    moreError: null,
  });

  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [revision, setRevision] = useState(0);
  const busyMoreRef = useRef(false);

  useEffect(() => {
    if (!allowed) return;
    const controller = new AbortController();
    let ignore = false;

    async function fetchFirstPage() {
      try {
        const res = await viewingApi.list(
          {
            status: options.status,
            page: 0,
            q: options.query,
            sort: options.sort,
          },
          controller.signal
        );
        if (ignore || controller.signal.aborted) return;
        setState({
          ownerKey,
          items: res.items,
          coverImages: res.coverImages,
          rooms: res.rooms,
          summary: res.summary,
          page: 0,
          hasNext: res.hasNext,
          loaded: true,
          error: null,
          moreError: null,
        });
      } catch (err) {
        if (ignore || controller.signal.aborted) return;
        const msg =
          err instanceof Error ? err.message : 'Không thể tải danh sách lịch xem phòng.';
        setState(prev => ({
          ...(prev.ownerKey === ownerKey
            ? prev
            : {
                ownerKey,
                items: [],
                coverImages: {},
                rooms: {},
                summary: EMPTY_SUMMARY,
                page: 0,
                hasNext: false,
              }),
          loaded: true,
          error: msg,
          moreError: null,
        }));
      } finally {
        if (!ignore && !controller.signal.aborted) {
          setRefreshing(false);
        }
      }
    }

    void fetchFirstPage();
    return () => {
      ignore = true;
      controller.abort();
    };
  }, [allowed, options.query, options.sort, options.status, ownerKey, revision]);

  const current =
    state.ownerKey === ownerKey
      ? state
      : {
          ownerKey,
          items: [] as ViewingAppointment[],
          coverImages: {} as Record<number, string>,
          rooms: {} as Record<number, ViewingRoomMeta>,
          summary: EMPTY_SUMMARY,
          page: 0,
          hasNext: false,
          loaded: false,
          error: null as string | null,
          moreError: null as string | null,
        };

  const loading = allowed && !current.loaded;

  const refresh = useCallback(() => {
    if (!allowed) return;
    setRefreshing(true);
    setRevision(r => r + 1);
  }, [allowed]);

  const retry = useCallback(() => {
    if (!allowed) return;
    setState(prev => ({ ...prev, loaded: false, error: null }));
    setRevision(r => r + 1);
  }, [allowed]);

  const loadMore = useCallback(() => {
    if (!allowed || !current.hasNext || loading || loadingMore || busyMoreRef.current) return;
    busyMoreRef.current = true;
    setLoadingMore(true);
    const nextPage = current.page + 1;

    void viewingApi
      .list({
        status: options.status,
        page: nextPage,
        q: options.query,
        sort: options.sort,
      })
      .then(res => {
        setState(prev => {
          if (prev.ownerKey !== ownerKey) return prev;
          const seen = new Set(prev.items.map(i => i.bookingId));
          return {
            ...prev,
            items: [...prev.items, ...res.items.filter(i => !seen.has(i.bookingId))],
            coverImages: { ...prev.coverImages, ...res.coverImages },
            rooms: { ...prev.rooms, ...res.rooms },
            summary: res.summary,
            page: nextPage,
            hasNext: res.hasNext,
            moreError: null,
          };
        });
      })
      .catch(err => {
        const msg =
          err instanceof Error ? err.message : 'Chưa thể tải thêm lịch xem phòng.';
        setState(prev => (prev.ownerKey === ownerKey ? { ...prev, moreError: msg } : prev));
      })
      .finally(() => {
        busyMoreRef.current = false;
        setLoadingMore(false);
      });
  }, [allowed, current.hasNext, current.page, loading, loadingMore, options.query, options.sort, options.status, ownerKey]);

  return {
    allowed,
    items: current.items,
    coverImages: current.coverImages,
    rooms: current.rooms,
    summary: current.summary,
    hasNext: current.hasNext,
    loading,
    refreshing,
    loadingMore,
    error: current.error,
    moreError: current.moreError,
    refresh,
    retry,
    loadMore,
  };
}
