/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Cung cấp thành phần giao diện xử lý cộng đồng.
 * Phụ thuộc nội bộ gồm «useCommunityLive.js», «AuthContext.jsx», «community-feed.js», «community.js».
 * Được tham chiếu từ «CommunityPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «initial», «useCommunityFeed», «refreshFromLive», «fetchPage», «remember», «navigate», «load».
 * useCommunityFeed.js · F00421 · docs/modules/M08.md. Khi effect chạy, đối chiếu A00054, A00055.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { communityApi } from '../services/community.js';
import { appendFeedPosts, readFeedFilters, retryFeedRead } from '../services/community-feed.js';
import useCommunityLive from './useCommunityLive.js';

// Keep loaded posts and scroll positions for filter changes within the feed.
const snapshots = new Map();
/*
 * Xử lý «initial» trong phạm vi cộng đồng.
 * Nhận «scope» từ bên gọi.
 * Điểm gọi trong mã gồm «useCommunityFeed», «refreshFromLive», «load».
 * H01843 được tham chiếu từ useCommunityFeed, refreshFromLive.
 */
const initial = scope => ({ scope, data: null, counts: null, loading: true, loadingMore: false,
  error: '', moreError: '', refreshing: false, refreshError: '', hasMore: false, nextCursor: null });

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!liveAnchor.current», «element», «pendingLive.current && !state.loading && state.data».
 * Nhận «mine», «params» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useLayoutEffect [state.data]», «useEffect [state.loading, state.data]», «useEffect []».
 * Điểm gọi chính gồm «useAuth», «readFeedFilters», «useState», «initial», «useRef», «document.getElementById».
 * Các lời gọi cập nhật gồm «setState», «setTimeout».
 * Xử lý lỗi qua «error».
 * H01844 được tham chiếu từ CommunityPage.
 */
export default function useCommunityFeed(mine, params) {
  const { user } = useAuth();
  const filters = readFeedFilters(params);
  const scope = JSON.stringify([user?.userId ?? null, mine, filters]);
  /* Trạng thái «state» được cập nhật qua «setState» trong «useCommunityFeed». K02045 · Nơi đặt lại gồm refreshFromLive, useCommunityFeed, remove. */
  const [state, setState] = useState(() => initial(scope));
  /* Trạng thái «revision» được cập nhật qua «setRevision». K02046 · Nơi đặt lại gồm reload. */
  const [revision, setRevision] = useState(0);
  /* Giữ «stateRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const stateRef = useRef(state);
  /* Giữ «currentScope» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const currentScope = useRef(scope);
  /* Giữ «active» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const active = useRef(null);
  /* Giữ «refreshing» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const refreshing = useRef(false);
  /* Giữ «previousScope» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const previousScope = useRef(scope);
  /* Giữ «scrollPosition» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const scrollPosition = useRef(window.scrollY);
  /* Giữ «leaving» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const leaving = useRef(false);
  /* Giữ «restoring» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const restoring = useRef(false);
  /* Giữ «liveAnchor» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const liveAnchor = useRef(null);
  /* Giữ «pendingLive» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const pendingLive = useRef(false);
  stateRef.current = state;
  currentScope.current = scope;
  /* Hiệu ứng liên quan đến «document.getElementById», «window.scrollBy», «element.getBoundingClientRect» khi phụ thuộc thay đổi, gồm «state.data». */
  useLayoutEffect(() => {
    if (!liveAnchor.current) return;
    const { id, top } = liveAnchor.current;
    liveAnchor.current = null;
    const element = document.getElementById(id);
    if (element) window.scrollBy({ top: element.getBoundingClientRect().top - top, behavior: 'instant' });
  }, [state.data]);
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «previous.scope !== scope || !previous.data», «controller.signal.aborted || currentScope.current !== scope», «anchor».
   * Điểm gọi chính gồm «snapshots.clear», «active.current.abort», «fetchPage», «appendFeedPosts», «find», «document.querySelectorAll».
   * Các lời gọi cập nhật gồm «setState».
   * Xử lý lỗi qua «error».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * Điểm gọi trong mã gồm «useCommunityFeed».
   * H01845 được tham chiếu từ useCommunityFeed.
   */
  const refreshFromLive = async () => {
    snapshots.clear();
    const previous = stateRef.current;
    if (previous.scope !== scope || !previous.data) { pendingLive.current = true; return; }
    active.current?.abort();
    const controller = new AbortController(); active.current = controller;
    // Reconnect/resync is a background read; keep the visible feed and its height stable.
    setState(current => ({ ...current, loadingMore: false }));
    try {
      /*
       * Điểm gọi chính gồm «retryFeedRead», «communityApi.feed».
       * Nhận «cursor» từ bên gọi.
       * Điểm gọi trong mã gồm «refreshFromLive».
       * H01846 được tham chiếu từ refreshFromLive.
       */
      const fetchPage=cursor=>retryFeedRead(()=>communityApi.feed({ ...filters, mine, cursor }, controller.signal),controller.signal);
      let result = await fetchPage(null);
      let items = result.items;
      // Rebuild the currently loaded window, preserving cursor correctness after insertions/deletions.
      while (result.hasMore && items.length < previous.data.length) {
        result = await fetchPage(result.nextCursor);
        items = appendFeedPosts(items, result.items);
      }
      if (controller.signal.aborted || currentScope.current !== scope) return;
      const anchor = [...document.querySelectorAll('.community-feed-card[id]')]
        .find(element => element.getBoundingClientRect().bottom > 120);
      if (anchor) liveAnchor.current = { id: anchor.id, top: anchor.getBoundingClientRect().top };
      const next = { ...initial(scope), loading: false, data: items, counts: result.counts,
        hasMore: result.hasMore, nextCursor: result.nextCursor };
      stateRef.current = next; setState(next);
    } catch (error) {
      if (!controller.signal.aborted && currentScope.current === scope) {
        setState(current => {
          const next = { ...current, refreshing: false, refreshError: error.message };
          stateRef.current = next;
          return next;
        });
      }
    } finally { if (active.current === controller) active.current = null; }
  };
  useCommunityLive('posts', refreshFromLive);
  /* Hiệu ứng liên quan đến «refreshFromLive» khi phụ thuộc thay đổi, gồm «state.loading», «state.data». K02059 · Đường gọi có thể tới A00054, A00055. */
  useEffect(() => {
    if (pendingLive.current && !state.loading && state.data) {
      pendingLive.current = false;
      refreshFromLive();
    }
  }, [state.loading, state.data]);

  /* Hiệu ứng liên quan đến «window.addEventListener», «document.addEventListener», «window.removeEventListener» với danh sách phụ thuộc rỗng. Hàm trả về phụ trách dọn dẹp. K02060 · Có nhánh dọn tài nguyên qua window.removeEventListener, document.removeEventListener. */
  useEffect(() => {
    /* Các điều kiện ảnh hưởng đến kết quả gồm «!leaving.current». */
    const remember = () => { if (!leaving.current) scrollPosition.current = window.scrollY; };
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «link && link.target !== '_blank' && new URL(link.href).pathname !== window.location.pathname».
     * Nhận «event» · sự kiện từ bên gọi.
     * Điểm gọi chính gồm «event.target.closest».
     */
    const navigate = event => {
      const link = event.target.closest?.('a[href]');
      if (link && link.target !== '_blank' && new URL(link.href).pathname !== window.location.pathname) {
        scrollPosition.current = window.scrollY;
        leaving.current = true;
      }
    };
    window.addEventListener('scroll', remember, { passive: true });
    document.addEventListener('click', navigate, true);
    return () => {
      window.removeEventListener('scroll', remember);
      document.removeEventListener('click', navigate, true);
    };
  }, []);

  /* Giữ tham chiếu hàm «load» khi phụ thuộc thay đổi, gồm «scope». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «active.current», «stateRef.current.scope === scope», «more && (!previous.data || !previous.hasMore || previous.loadingMore)».
   * Nhận «more = false» từ bên gọi.
   * Điểm gọi chính gồm «initial», «communityApi.feed», «appendFeedPosts».
   * Các lời gọi cập nhật gồm «setState».
   * Xử lý lỗi qua «error».
   * Điểm gọi trong mã gồm «useCommunityFeed», «loadMore».
   * K02061 · Đường gọi có thể tới A00054, A00055.
   */
  const load = useCallback(async (more = false) => {
    if (active.current) return;
    const previous = stateRef.current.scope === scope ? stateRef.current : initial(scope);
    if (more && (!previous.data || !previous.hasMore || previous.loadingMore)) return;
    const controller = new AbortController();
    active.current = controller;
    setState(current => ({ ...current, loading: !more, loadingMore: more, error: '', moreError: '' }));
    try {
      const result = await communityApi.feed({ ...filters, mine, cursor: more ? previous.nextCursor : null }, controller.signal);
      if (controller.signal.aborted || currentScope.current !== scope) return;
      const next = { ...initial(scope), loading: false,
        data: more ? appendFeedPosts(stateRef.current.data || [], result.items) : result.items,
        counts: result.counts, hasMore: result.hasMore, nextCursor: result.nextCursor };
      stateRef.current = next;
      setState(next);
    } catch (error) {
      if (!controller.signal.aborted && currentScope.current === scope) {
        const next = { ...(more ? stateRef.current : previous), loading: false, loadingMore: false,
          ...(more ? { moreError: error.message } : { error: error.message }) };
        stateRef.current = next;
        setState(next);
      }
    } finally {
      if (active.current === controller) active.current = null;
    }
  }, [scope]);

  /* Hiệu ứng liên quan đến «snapshots.get», «initial», «setState» khi phụ thuộc thay đổi, gồm «scope», «revision», «load». Hàm trả về phụ trách dọn dẹp. K02062 · Có nhánh dọn tài nguyên qua clearTimeout, active.current?.abort. Đường gọi có thể tới A00054, A00055. */
  useLayoutEffect(() => {
    const cached = refreshing.current ? null : snapshots.get(scope);
    refreshing.current = false;
    const next = cached ? { ...cached, loading: false, loadingMore: false, moreError: '' } : initial(scope);
    stateRef.current = next;
    setState(next);
    let frame;
    const scopeChanged = previousScope.current !== scope;
    restoring.current = Boolean(cached && scopeChanged);
    if (cached && scopeChanged) frame = requestAnimationFrame(() => {
      window.scrollTo({ top: cached.scrollY || 0, behavior: 'instant' });
      scrollPosition.current = window.scrollY;
      restoring.current = false;
    });
    else if (scopeChanged) frame = requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    previousScope.current = scope;
    const timer = setTimeout(() => cached ? refreshFromLive() : load(), filters.q ? 250 : 0);
    return () => {
      if (timer != null) clearTimeout(timer);
      if (frame != null) cancelAnimationFrame(frame);
      active.current?.abort();
      active.current = null;
      const current = stateRef.current;
      if (!restoring.current && current.scope === scope && current.data) {
        snapshots.delete(scope);
        snapshots.set(scope, { ...current, scrollY: scrollPosition.current });
        if (snapshots.size > 4) snapshots.delete(snapshots.keys().next().value);
      }
    };
  }, [scope, revision, load]);

  const visible = state.scope === scope ? state : initial(scope);
  return { ...visible,
    /* Điểm gọi chính gồm «load». */
    loadMore: () => load(true),
    /*
     * Điểm gọi chính gồm «active.current.abort», «snapshots.delete».
     * Các lời gọi cập nhật gồm «setRevision».
     */
    reload: () => {
      active.current?.abort();
      active.current = null;
      snapshots.delete(scope);
      refreshing.current = true;
      setRevision(value => value + 1);
    },
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «!removed».
     * Nhận «id» · định danh từ bên gọi.
     * Điểm gọi chính gồm «current.data.find», «current.data.filter».
     * Các lời gọi cập nhật gồm «setState».
     */
    remove: id => setState(current => {
      const removed = current.data?.find(post => post.id === id);
      if (!removed) return current;
      const next = { ...current, data: current.data.filter(post => post.id !== id),
        counts: { ...current.counts, ALL: Math.max(0, current.counts.ALL - 1),
          [removed.type]: Math.max(0, current.counts[removed.type] - 1) } };
      stateRef.current = next;
      return next;
    }),
  };
}
