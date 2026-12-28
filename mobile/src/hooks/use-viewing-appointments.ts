/*
 * Module Xem phòng và lịch hẹn · Mobile Expo.
 * Quản lý dữ liệu hoặc vòng đời React dùng trong lịch xem phòng.
 * Phụ thuộc nội bộ gồm «auth-context.tsx», «use-realtime-resource.ts», «viewing-appointments.ts».
 * Được tham chiếu từ «index.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «useViewingAppointments», «fetchFirstPage», «refresh», «retry», «loadMore».
 * use-viewing-appointments.ts · F01137 · docs/modules/M11.md.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '@/context/auth-context';
import {useRealtimeResource} from './use-realtime-resource';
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «allowed && user», «!allowed», «state.ownerKey === ownerKey».
 * Nhận «options: { status: ViewingStatus | 'ALL' query: string sort: ViewingSortOption }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [allowed, options.query, options.sort, options.status, ownerKey, revision]», «useCallback [allowed]», «useCallback biểu thức tại chỗ».
 * Điểm gọi chính gồm «useAuth», «canRequestViewing», «useState», «useRef», «fetchFirstPage», «useRealtimeResource».
 * Các lời gọi cập nhật gồm «setRefreshing», «setRevision», «setState», «setLoadingMore».
 * H05036 được tham chiếu từ MyViewingAppointmentsScreen.
 */
export function useViewingAppointments(options: {
  status: ViewingStatus | 'ALL';
  query: string;
  sort: ViewingSortOption;
}) {
  const { user } = useAuth();
  const allowed = canRequestViewing(user?.role);
  const ownerKey = allowed && user ? `u:${user.userId}` : 'none';

  /* Trạng thái «state» được cập nhật qua «setState» trong «useViewingAppointments». K05196 · Nơi đặt lại gồm fetchFirstPage, useViewingAppointments. */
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

  /* Trạng thái «refreshing» được cập nhật qua «setRefreshing» trong «useViewingAppointments». K05197 · Ban đầu false. true là đang làm mới, false là đã ra khỏi lượt làm mới. Nơi đặt lại gồm fetchFirstPage, useViewingAppointments. */
  const [refreshing, setRefreshing] = useState(false);
  /* Trạng thái «loadingMore» được cập nhật qua «setLoadingMore» trong «useViewingAppointments». K05198 · Nơi đặt lại gồm useViewingAppointments. */
  const [loadingMore, setLoadingMore] = useState(false);
  /* Trạng thái «revision» được cập nhật qua «setRevision» trong «useViewingAppointments». K05199 · Nơi đặt lại gồm useViewingAppointments. */
  const [revision, setRevision] = useState(0);
  /* Giữ «busyMoreRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const busyMoreRef = useRef(false);

  /* Hiệu ứng liên quan đến «viewingApi.list», «setState», «setRefreshing» khi phụ thuộc thay đổi, gồm «allowed», «options.query», «options.sort», «options.status», «ownerKey», «revision». Hàm trả về phụ trách dọn dẹp. K05201 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    if (!allowed) return;
    const controller = new AbortController();
    let ignore = false;

    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «ignore || controller.signal.aborted», «err instanceof Error», «prev.ownerKey === ownerKey».
     * Điểm gọi chính gồm «viewingApi.list».
     * Các lời gọi cập nhật gồm «setState», «setRefreshing».
     * Xử lý lỗi qua «err».
     * Điểm gọi trong mã gồm «useViewingAppointments».
     * H05037 được tham chiếu từ useViewingAppointments.
     */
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

  /* Giữ tham chiếu hàm «refresh» khi phụ thuộc thay đổi, gồm «allowed». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!allowed».
   * Các lời gọi cập nhật gồm «setRefreshing», «setRevision».
   * Điểm gọi trong mã gồm «useViewingAppointments».
   */
  const refresh = useCallback(() => {
    if (!allowed) return;
    setRefreshing(true);
    setRevision(r => r + 1);
  }, [allowed]);

  useRealtimeResource(['booking.*'],event=>{
    if(event.type==='foreground'){refresh();return;}
    const id=Number(event.resourceId);if(!Number.isSafeInteger(id)||id<1)return;
    void viewingApi.detail(id).then(row=>setState(previous=>{
      if(previous.ownerKey!==ownerKey)return previous;
      const old=previous.items.find(item=>item.bookingId===id);if(!old)return previous;
      const counts={...previous.summary.counts};
      if(old.status!==row.status){counts[old.status]=Math.max(0,(counts[old.status]||0)-1);counts[row.status]=(counts[row.status]||0)+1;}
      return {...previous,items:previous.items.flatMap(item=>item.bookingId!==id?[item]:options.status==='ALL'||options.status===row.status?[row]:[]),summary:{...previous.summary,counts}};
    })).catch(()=>{});
  },allowed);

  /* Giữ tham chiếu hàm «retry» khi phụ thuộc thay đổi, gồm «allowed». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!allowed».
   * Các lời gọi cập nhật gồm «setState», «setRevision».
   */
  const retry = useCallback(() => {
    if (!allowed) return;
    setState(prev => ({ ...prev, loaded: false, error: null }));
    setRevision(r => r + 1);
  }, [allowed]);

  /* Giữ tham chiếu hàm «loadMore» khi phụ thuộc thay đổi, gồm «allowed», «current.hasNext», «current.page», «loading», «loadingMore», «options.query», «options.sort», «options.status». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!allowed || !current.hasNext || loading || loadingMore || busyMoreRef.current», «prev.ownerKey !== ownerKey», «err instanceof Error».
   * Điểm gọi chính gồm «finally», «catch», «then», «viewingApi.list», «prev.items.map», «res.items.filter».
   * Các lời gọi cập nhật gồm «setLoadingMore», «setState».
   */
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
