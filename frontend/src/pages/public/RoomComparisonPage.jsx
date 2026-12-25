/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Màn hình hoặc route cho phòng.
 * Phụ thuộc nội bộ gồm «PortalUI.jsx», «MonthlyCostEstimator.jsx», «DetailPrototypeParts.jsx», «DetailPrototypeShell.jsx», «ViewingRequestForm.jsx», «AuthContext.jsx», «FavoritesContext.jsx».
 * Được tham chiếu từ «PortalScreens.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ComparisonTableSkeleton», «CellValue», «RoomComparisonPage», «updateHeaderHeight», «removeColumn», «toggleDifferencesOnly», «toggleSection».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * RoomComparisonPage.jsx · F00512 · docs/modules/M05.md. Mở qua /favorites/compare. USER, ROOM_HOST. Khi effect chạy, đối chiếu A00091, A00009.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowLeftRight,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronsDownUp,
  ChevronsUpDown,
  CircleCheck,
  Clock3,
  EyeOff,
  Maximize2,
  Minus,
  Plus,
  RefreshCw,
  RotateCcw,
  Shield,
  Sparkles,
  TriangleAlert,
  Wallet,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMotionTokens, useShouldReduceMotion } from '@animate-ui/react/utils/motion';
import { readSearchOrigin, withSearchOrigin } from '../../services/search-origin.js';
import { accommodationDetailUrl } from '../../services/map-location.js';
import { availabilityPresentation } from '../../services/availability.js';
import { detailMoney } from '../../services/detail-prototype.js';
import { canRequestViewing } from '../../services/viewings.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useFavorites } from '../../context/FavoritesContext.jsx';
import {
  DEFAULT_EXPANDED_SECTIONS,
  MIN_COMPARE_ROOMS,
  comparisonGroups,
  computeComparisonSummary,
  favoritesSelectionUrl,
  loadComparison,
  parseComparisonIds,
} from '../../services/room-comparison.js';
import { DetailImage } from '../../components/detail/DetailPrototypeParts.jsx';
import ViewingRequestForm from '../../components/detail/ViewingRequestForm.jsx';
import DetailPrototypeShell from '../../components/detail/DetailPrototypeShell.jsx';
import MonthlyCostEstimator from '../../components/comparison/MonthlyCostEstimator.jsx';
import { useToast } from '../../components/PortalUI.jsx';
import '../../styles/home-prototype.css';
import '../../styles/home-prototype-integration.css';
import '../../styles/favorites-api.css';
import '../../styles/room-comparison.css';

/*
 * Trả về cây giao diện cho React render.
 * Nhận «{ columnCount = 2 }» từ bên gọi.
 */
function ComparisonTableSkeleton({ columnCount = 2 }) {
  const count = Math.max(2, Math.min(4, columnCount));
  return (
    <div className="nh-cmp-skeleton" role="status" aria-label="Đang tải dữ liệu so sánh phòng">
      <div className="nh-cmp-skel-summary">
        <div className="nh-cmp-skel-kpi nh-skel-shimmer" />
        <div className="nh-cmp-skel-kpi nh-skel-shimmer" />
        <div className="nh-cmp-skel-kpi nh-skel-shimmer" />
      </div>
      <div className="nh-cmp-skel-table">
        <div className="nh-cmp-skel-head" style={{ '--compare-columns': count }}>
          <div className="nh-cmp-skel-criteria nh-skel-shimmer" />
          {Array.from({ length: count }, (_, idx) => (
            <div className="nh-cmp-skel-col" key={idx}>
              <div className="nh-cmp-skel-photo nh-skel-shimmer" />
              <div className="nh-cmp-skel-line w-80 nh-skel-shimmer" />
              <div className="nh-cmp-skel-line w-55 nh-skel-shimmer" />
            </div>
          ))}
        </div>
        {Array.from({ length: 6 }, (_, rowIdx) => (
          <div className="nh-cmp-skel-row" key={rowIdx} style={{ '--compare-columns': count }}>
            <div className="nh-cmp-skel-line w-70 nh-skel-shimmer" />
            {Array.from({ length: count }, (_, colIdx) => (
              <div className="nh-cmp-skel-line w-60 nh-skel-shimmer" key={colIdx} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!columnReady», «cell.status === 'YES'», «cell.status === 'NO'».
 * Nhận «{ cell, columnReady }» từ bên gọi.
 * Điểm gọi chính gồm «cell.status.toLowerCase».
 * Trả về cây giao diện cho React render.
 */
function CellValue({ cell, columnReady }) {
  if (!columnReady) {
    return <span className="nh-cmp-muted">—</span>;
  }
  if (cell.status === 'YES') {
    return (
      <span className="nh-cmp-status-yes">
        <Check size={15} strokeWidth={2.5} aria-hidden="true" />
        <span>{cell.text}</span>
      </span>
    );
  }
  if (cell.status === 'NO') {
    return (
      <span className="nh-cmp-status-no">
        <Minus size={15} aria-hidden="true" />
        <span>{cell.text}</span>
      </span>
    );
  }
  if (cell.status === 'UNKNOWN' || cell.status === 'UNCONFIRMED' || cell.status === 'NA') {
    return (
      <span className={`nh-cmp-status-muted is-${cell.status.toLowerCase()}`}>
        <span>{cell.text}</span>
        {cell.subtext && <small>{cell.subtext}</small>}
      </span>
    );
  }
  return (
    <div className="nh-cmp-cell-val">
      <span>{cell.text}</span>
      {cell.subtext && <small className="nh-cmp-cell-sub">{cell.subtext}</small>}
      {cell.best && cell.bestLabel && (
        <span className="nh-cmp-best-tag">{cell.bestLabel}</span>
      )}
    </div>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!headerEl», «typeof ResizeObserver !== 'undefined'», «error || ids.length < MIN_COMPARE_ROOMS».
 * Hook và phụ thuộc trực tiếp gồm «useEffect []», «useLayoutEffect []», «useEffect [key, idsKey, error, retryCount, revision, originLat, originLng]».
 * Điểm gọi chính gồm «useSearchParams», «useAuth», «useToast», «useShouldReduceMotion», «useMotionTokens», «parseComparisonIds».
 * Các lời gọi cập nhật gồm «setState», «setTableMetrics», «setShowCompactHeader».
 * Trả về cây giao diện cho React render.
 */
export default function RoomComparisonPage() {
  const [params, setParams] = useSearchParams();
  const { user } = useAuth();
  const notify = useToast();
  const reduceMotion = useShouldReduceMotion();
  const { transition } = useMotionTokens();

  const { ids, error } = parseComparisonIds(params.get('ids') || '');
  const idsKey = ids.join(',');
  const origin = readSearchOrigin(params);
  const originLat = origin?.originLat;
  const originLng = origin?.originLng;
  const key = `${idsKey}/${originLat}/${originLng}`;
  const { revision } = useFavorites();

  /* Trạng thái «retryCount» được cập nhật qua «setRetryCount». */
  const [retryCount, setRetryCount] = useState(0);
  /* Trạng thái «state» được cập nhật qua «setState» trong «RoomComparisonPage». */
  const [state, setState] = useState({ key: '', loading: true, columns: [] });
  /* Trạng thái «expandedSections» được cập nhật qua «setExpandedSections». K02995 · Nơi đặt lại gồm toggleSection, expandAllSections, collapseAllSections. */
  const [expandedSections, setExpandedSections] = useState(() => ({ ...DEFAULT_EXPANDED_SECTIONS }));
  /* Trạng thái «estimatorInputs» được cập nhật qua «setEstimatorInputs». */
  const [estimatorInputs, setEstimatorInputs] = useState({
    people: 1,
    kwh: 100,
    waterCubicMeters: 5,
  });
  /* Trạng thái «bookingRoom» được cập nhật qua «setBookingRoom». */
  const [bookingRoom, setBookingRoom] = useState(null);

  // Sticky compact header state & geometry refs
  /* Giữ «tableWrapRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const tableWrapRef = useRef(null);
  /* Giữ «tableRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const tableRef = useRef(null);
  /* Giữ «fullHeaderRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const fullHeaderRef = useRef(null);
  /* Giữ «compactScrollRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const compactScrollRef = useRef(null);
  /* Giữ «syncingScrollRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const syncingScrollRef = useRef(false);

  /* Trạng thái «siteHeaderHeight» được cập nhật qua «setSiteHeaderHeight». K03003 · Nơi đặt lại gồm updateHeaderHeight. */
  const [siteHeaderHeight, setSiteHeaderHeight] = useState(64);
  /* Trạng thái «showCompactHeader» được cập nhật qua «setShowCompactHeader» trong «RoomComparisonPage». */
  const [showCompactHeader, setShowCompactHeader] = useState(false);
  /* Trạng thái «tableMetrics» được cập nhật qua «setTableMetrics» trong «RoomComparisonPage». */
  const [tableMetrics, setTableMetrics] = useState({
    left: 0,
    width: 0,
    tableWidth: 0,
    colWidths: [],
  });

  const showDifferencesOnly = params.get('differences') === '1';
  const eligibleForViewing = canRequestViewing(user);

  useEffect(() => {
    document.title = 'So sánh phòng yêu thích | NestHub';
  }, []);

  // Measure actual pinned site header height (includes optional announcement/host banner)
  /* Hiệu ứng liên quan đến «document.querySelector», «Math.ceil», «headerEl.getBoundingClientRect» với danh sách phụ thuộc rỗng. Hàm trả về phụ trách dọn dẹp. K03007 · Có nhánh dọn tài nguyên qua ro?.disconnect, window.removeEventListener. */
  useLayoutEffect(() => {
    const headerEl =
      document.querySelector('.site-header') || document.querySelector('.navbar-wrapper');
    if (!headerEl) return undefined;

    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «next > 0», «prev === next».
     * Điểm gọi chính gồm «headerEl.getBoundingClientRect».
     * Các lời gọi cập nhật gồm «setSiteHeaderHeight».
     * Điểm gọi trong mã gồm «RoomComparisonPage».
     * H02422 được tham chiếu từ RoomComparisonPage.
     */
    const updateHeaderHeight = () => {
      const next = Math.ceil(headerEl.getBoundingClientRect().height);
      if (next > 0) {
        setSiteHeaderHeight(prev => (prev === next ? prev : next));
      }
    };

    updateHeaderHeight();

    let ro;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(updateHeaderHeight);
      ro.observe(headerEl);
    }
    window.addEventListener('resize', updateHeaderHeight, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updateHeaderHeight);
    };
  }, []);

  /* Hiệu ứng liên quan đến «setState», «catch», «then» khi phụ thuộc thay đổi, gồm «key», «idsKey», «error», «retryCount», «revision», «originLat», «originLng». Hàm trả về phụ trách dọn dẹp. K03008 · Có nhánh dọn tài nguyên qua controller.abort. Đường gọi có thể tới A00091, A00009. */
  useEffect(() => {
    if (error || ids.length < MIN_COMPARE_ROOMS) return undefined;
    const controller = new AbortController();
    setState(prev => ({
      key,
      loading: true,
      columns: prev.key === key ? prev.columns : [],
    }));
    Promise.all(
      idsKey.split(',').map(id =>
        loadComparison(
          Number(id),
          controller.signal,
          originLat === undefined ? null : { originLat, originLng }
        )
      )
    )
      .then(columns => {
        if (!controller.signal.aborted) {
          setState({ key, loading: false, columns });
        }
      })
      .catch(() => {
        // Request aborted on selection/route change.
      });
    return () => controller.abort();
  }, [key, idsKey, error, retryCount, revision, originLat, originLng]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «remaining.length».
   * Nhận «favoriteId» từ bên gọi.
   * Điểm gọi chính gồm «ids.filter», «next.set», «remaining.join», «next.delete».
   * Các lời gọi cập nhật gồm «setParams».
   * H02423 nhận thao tác từ E03348, E03350.
   */
  function removeColumn(favoriteId) {
    const remaining = ids.filter(value => value !== favoriteId);
    setParams(previous => {
      const next = new URLSearchParams(previous);
      if (remaining.length) next.set('ids', remaining.join(','));
      else next.delete('ids');
      return next;
    });
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «checked».
   * Nhận «checked» từ bên gọi.
   * Điểm gọi chính gồm «next.set», «next.delete».
   * Các lời gọi cập nhật gồm «setParams».
   * H02424 nhận thao tác từ E03342, E03358.
   */
  function toggleDifferencesOnly(checked) {
    setParams(
      previous => {
        const next = new URLSearchParams(previous);
        if (checked) next.set('differences', '1');
        else next.delete('differences');
        return next;
      },
      { replace: true }
    );
  }

  /*
   * Đồng bộ hoặc cập nhật «toggleSection» trong phạm vi phòng.
   * Nhận «sectionId» từ bên gọi.
   * Các lời gọi cập nhật gồm «setExpandedSections».
   * H02425 nhận thao tác từ E03359.
   */
  function toggleSection(sectionId) {
    setExpandedSections(prev => ({ ...prev, [sectionId]: !prev[sectionId] }));
  }

  const columns = state.columns;
  /* Tính lại «groups» khi phụ thuộc thay đổi, gồm «columns», «origin». */
  /* Điểm gọi chính gồm «comparisonGroups». */
  const groups = useMemo(() => comparisonGroups(columns, { origin }), [columns, origin]);
  /* Tính lại «visibleGroups» khi phụ thuộc thay đổi, gồm «groups», «showDifferencesOnly». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «showDifferencesOnly».
   * Điểm gọi chính gồm «groups.map», «group.rows.filter».
   */
  const visibleGroups = useMemo(
    () =>
      groups.map(group => ({
        ...group,
        visibleRows: showDifferencesOnly ? group.rows.filter(row => row.different) : group.rows,
      })),
    [groups, showDifferencesOnly]
  );

  /* Tính lại «renderedGroups» khi phụ thuộc thay đổi, gồm «visibleGroups», «showDifferencesOnly». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «showDifferencesOnly».
   * Điểm gọi chính gồm «visibleGroups.filter».
   */
  const renderedGroups = useMemo(
    () => (showDifferencesOnly ? visibleGroups.filter(g => g.visibleRows.length > 0) : visibleGroups),
    [visibleGroups, showDifferencesOnly]
  );

  /* Tính lại «totalVisibleRows» khi phụ thuộc thay đổi, gồm «visibleGroups». */
  /* Điểm gọi chính gồm «visibleGroups.reduce». */
  const totalVisibleRows = useMemo(
    () => visibleGroups.reduce((sum, group) => sum + group.visibleRows.length, 0),
    [visibleGroups]
  );
  /* Tính lại «allExpanded» khi phụ thuộc thay đổi, gồm «renderedGroups», «expandedSections». */
  /* Điểm gọi chính gồm «renderedGroups.every». */
  const allExpanded = useMemo(
    () => renderedGroups.length > 0 && renderedGroups.every(group => expandedSections[group.id]),
    [renderedGroups, expandedSections]
  );
  /* Tính lại «allCollapsed» khi phụ thuộc thay đổi, gồm «renderedGroups», «expandedSections». */
  /* Điểm gọi chính gồm «renderedGroups.every». */
  const allCollapsed = useMemo(
    () => renderedGroups.length > 0 && renderedGroups.every(group => !expandedSections[group.id]),
    [renderedGroups, expandedSections]
  );
  /* Tính lại «summary» khi phụ thuộc thay đổi, gồm «columns», «estimatorInputs». */
  /* Điểm gọi chính gồm «computeComparisonSummary». */
  const summary = useMemo(
    () => computeComparisonSummary(columns, estimatorInputs),
    [columns, estimatorInputs]
  );

  /*
   * Xử lý «expandAllSections» trong phạm vi phòng.
   * Các lời gọi cập nhật gồm «setExpandedSections».
   * H02433 nhận thao tác từ E03343.
   */
  function expandAllSections() {
    const nextState = {};
    for (const group of groups) nextState[group.id] = true;
    setExpandedSections(nextState);
  }

  /*
   * Xử lý «collapseAllSections» trong phạm vi phòng.
   * Các lời gọi cập nhật gồm «setExpandedSections».
   * H02434 nhận thao tác từ E03344.
   */
  function collapseAllSections() {
    const nextState = {};
    for (const group of groups) nextState[group.id] = false;
    setExpandedSections(nextState);
  }

  const isLoading = state.loading || state.key !== key;
  const backUrl = favoritesSelectionUrl(ids, origin);
  const hasTable = !error && ids.length >= MIN_COMPARE_ROOMS && !isLoading && columns.length > 0;

  // Measure table container & exact rendered column widths to keep compact header 100% aligned
  /* Giữ tham chiếu hàm «measureTableGeometry» với danh sách phụ thuộc rỗng. */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!wrap || !table || !thead», «biểu thức tại chỗ».
   * Điểm gọi chính gồm «wrap.getBoundingClientRect», «table.getBoundingClientRect», «thead.querySelectorAll», «cell.getBoundingClientRect», «prev.colWidths.every».
   * Các lời gọi cập nhật gồm «setTableMetrics».
   * Điểm gọi trong mã gồm «RoomComparisonPage», «handleScrollOrResize».
   */
  const measureTableGeometry = useCallback(() => {
    const wrap = tableWrapRef.current;
    const table = tableRef.current;
    const thead = fullHeaderRef.current;
    if (!wrap || !table || !thead) return;

    const wrapRect = wrap.getBoundingClientRect();
    const tableRect = table.getBoundingClientRect();
    const headerCells = thead.querySelectorAll('tr > th');
    const colWidths = Array.from(headerCells, cell => cell.getBoundingClientRect().width);

    setTableMetrics(prev => {
      const sameWidths =
        prev.colWidths.length === colWidths.length &&
        prev.colWidths.every((val, idx) => Math.abs(val - colWidths[idx]) < 0.5);
      if (
        Math.abs(prev.left - wrapRect.left) < 0.5 &&
        Math.abs(prev.width - wrapRect.width) < 0.5 &&
        Math.abs(prev.tableWidth - tableRect.width) < 0.5 &&
        sameWidths
      ) {
        return prev;
      }
      return {
        left: wrapRect.left,
        width: wrapRect.width,
        tableWidth: tableRect.width,
        colWidths,
      };
    });
  }, []);

  // Recompute whether compact sticky header should be shown (using IntersectionObserver + geometry guard)
  /* Giữ tham chiếu hàm «evaluateStickyVisibility» khi phụ thuộc thay đổi, gồm «siteHeaderHeight». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!wrap || !thead», «prev === shouldShow».
   * Điểm gọi chính gồm «thead.getBoundingClientRect», «wrap.getBoundingClientRect».
   * Các lời gọi cập nhật gồm «setShowCompactHeader».
   * Điểm gọi trong mã gồm «RoomComparisonPage», «handleScrollOrResize».
   */
  const evaluateStickyVisibility = useCallback(() => {
    const wrap = tableWrapRef.current;
    const thead = fullHeaderRef.current;
    if (!wrap || !thead) {
      setShowCompactHeader(false);
      return;
    }
    const theadRect = thead.getBoundingClientRect();
    const wrapRect = wrap.getBoundingClientRect();
    // Show compact header once full room header scrolls past site header,
    // and hide again once the comparison table itself scrolls out of view near footer.
    const fullHeaderPassed = theadRect.bottom <= siteHeaderHeight + 4;
    const tableStillVisible = wrapRect.bottom > siteHeaderHeight + 132;
    const shouldShow = fullHeaderPassed && tableStillVisible;
    setShowCompactHeader(prev => (prev === shouldShow ? prev : shouldShow));
  }, [siteHeaderHeight]);

  /* Hiệu ứng liên quan đến «setShowCompactHeader», «measureTableGeometry», «evaluateStickyVisibility» khi phụ thuộc thay đổi, gồm «hasTable», «columns.length», «siteHeaderHeight», «expandedSections», «showDifferencesOnly», «measureTableGeometry», «evaluateStickyVisibility». Hàm trả về phụ trách dọn dẹp. K03018 · Có nhánh dọn tài nguyên qua headerObserver?.disconnect, wrapObserver?.disconnect, ro?.disconnect. */
  useEffect(() => {
    if (!hasTable) {
      setShowCompactHeader(false);
      return undefined;
    }

    const wrap = tableWrapRef.current;
    const table = tableRef.current;
    const thead = fullHeaderRef.current;
    if (!wrap || !table || !thead) return undefined;

    measureTableGeometry();
    evaluateStickyVisibility();

    let headerObserver;
    let wrapObserver;
    if (typeof IntersectionObserver !== 'undefined') {
      headerObserver = new IntersectionObserver(
        () => {
          evaluateStickyVisibility();
          measureTableGeometry();
        },
        {
          rootMargin: `-${siteHeaderHeight}px 0px 0px 0px`,
          threshold: [0, 0.05, 0.2, 1],
        }
      );
      headerObserver.observe(thead);

      wrapObserver = new IntersectionObserver(
        () => {
          evaluateStickyVisibility();
        },
        {
          rootMargin: `-${siteHeaderHeight + 132}px 0px 0px 0px`,
          threshold: [0, 0.05, 1],
        }
      );
      wrapObserver.observe(wrap);
    }

    let ro;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        measureTableGeometry();
        evaluateStickyVisibility();
      });
      ro.observe(wrap);
      ro.observe(table);
    }

    let rafId = 0;
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «rafId».
     * Điểm gọi chính gồm «window.requestAnimationFrame», «evaluateStickyVisibility», «measureTableGeometry».
     */
    const handleScrollOrResize = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        evaluateStickyVisibility();
        measureTableGeometry();
      });
    };

    window.addEventListener('scroll', handleScrollOrResize, { passive: true });
    window.addEventListener('resize', handleScrollOrResize, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      headerObserver?.disconnect();
      wrapObserver?.disconnect();
      ro?.disconnect();
      window.removeEventListener('scroll', handleScrollOrResize);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [hasTable, columns.length, siteHeaderHeight, expandedSections, showDifferencesOnly, measureTableGeometry, evaluateStickyVisibility]);

  // Keep horizontal scroll position synchronized between table wrap and compact sticky header
  /* Giữ tham chiếu hàm «handleTableWrapScroll» với danh sách phụ thuộc rỗng. */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «syncingScrollRef.current», «!wrap || !compact».
   * Điểm gọi chính gồm «window.requestAnimationFrame».
   */
  const handleTableWrapScroll = useCallback(() => {
    if (syncingScrollRef.current) return;
    const wrap = tableWrapRef.current;
    const compact = compactScrollRef.current;
    if (!wrap || !compact) return;
    syncingScrollRef.current = true;
    compact.scrollLeft = wrap.scrollLeft;
    window.requestAnimationFrame(() => {
      syncingScrollRef.current = false;
    });
  }, []);

  /* Giữ tham chiếu hàm «handleCompactHeaderScroll» với danh sách phụ thuộc rỗng. */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «syncingScrollRef.current», «!wrap || !compact».
   * Điểm gọi chính gồm «window.requestAnimationFrame».
   */
  const handleCompactHeaderScroll = useCallback(() => {
    if (syncingScrollRef.current) return;
    const wrap = tableWrapRef.current;
    const compact = compactScrollRef.current;
    if (!wrap || !compact) return;
    syncingScrollRef.current = true;
    wrap.scrollLeft = compact.scrollLeft;
    window.requestAnimationFrame(() => {
      syncingScrollRef.current = false;
    });
  }, []);

  // Sync initial horizontal offset whenever compact sticky header mounts
  useLayoutEffect(() => {
    if (!showCompactHeader) return;
    if (tableWrapRef.current && compactScrollRef.current) {
      compactScrollRef.current.scrollLeft = tableWrapRef.current.scrollLeft;
    }
  }, [showCompactHeader, tableMetrics.tableWidth]);

  /* Tính lại «compactGridTemplate» khi phụ thuộc thay đổi, gồm «tableMetrics.colWidths», «columns.length». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «tableMetrics.colWidths.length === columns.length + 1».
   * Điểm gọi chính gồm «join», «tableMetrics.colWidths.map».
   */
  const compactGridTemplate = useMemo(() => {
    if (tableMetrics.colWidths.length === columns.length + 1) {
      return tableMetrics.colWidths.map(w => `${w}px`).join(' ');
    }
    return `var(--cmp-criteria-w, 260px) repeat(${columns.length}, minmax(0, 1fr))`;
  }, [tableMetrics.colWidths, columns.length]);

  return (
    <DetailPrototypeShell className="prototype-comparison nh-comparison-shell">
      <main
        className="nh-cmp-page"
        style={{
          '--cmp-sticky-top': `${siteHeaderHeight}px`,
          '--cmp-wrap-width': tableMetrics.width ? `${tableMetrics.width}px` : '100%',
        }}
      >
        {/* Top Back Navigation */}
        <div className="nh-cmp-top-nav">
          <Link className="nh-cmp-back-link" /* Đích theo to. E03337. */ to={backUrl}>
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Quay lại Phòng yêu thích</span>
          </Link>
        </div>

        {/* Compact Page Header */}
        <header className="nh-cmp-header">
          <div className="nh-cmp-header-copy">
            <div className="nh-cmp-title-row">
              <h1>So sánh phòng</h1>
              {ids.length >= MIN_COMPARE_ROOMS && (
                <span className="nh-cmp-count-badge">{ids.length} phòng đang so sánh</span>
              )}
            </div>
            <p className="nh-cmp-subtitle">
              Đối chiếu minh bạch chi phí, diện tích, tiện ích và quy định từ dữ liệu công khai hiện tại.
            </p>
          </div>

          <div className="nh-cmp-header-actions">
            <Link className="nh-cmp-secondary-btn" /* Đích theo to. E03338. */ to={backUrl}>
              <Plus size={15} aria-hidden="true" />
              <span>Thêm / thay đổi phòng</span>
            </Link>
            {ids.length >= MIN_COMPARE_ROOMS && !error && (
              <button
                type="button"
                className="nh-cmp-secondary-btn"
                disabled={isLoading}
                /* khóa khi isLoading · hiển thị phụ thuộc ids.length >= MIN_COMPARE_ROOMS && !error · cập nhật qua setRetryCount. E03339. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setRetryCount(v => v + 1)}
              >
                <RefreshCw size={15} className={isLoading ? 'spin' : ''} aria-hidden="true" />
                <span>Cập nhật thông tin</span>
              </button>
            )}
          </div>
        </header>

        {/* Empty / Invalid Selection State */}
        {error || ids.length < MIN_COMPARE_ROOMS ? (
          <section className="nh-fav-state" role={error ? 'alert' : 'status'}>
            <span className="nh-fav-state-icon" aria-hidden="true">
              <ArrowLeftRight size={28} />
            </span>
            <h2>{error || 'Chưa chọn đủ 2 phòng để so sánh'}</h2>
            <p>
              Hãy quay lại trang Phòng yêu thích và chọn từ 2 đến 4 loại phòng để đối chiếu chi tiết.
            </p>
            <Link className="nh-fav-primary-btn" /* Đích theo to · hiển thị phụ thuộc nhánh của error || ids.length < MIN_COMPARE_ROOMS. E03340. */ to={backUrl}>
              <ArrowLeft size={15} aria-hidden="true" />
              <span>Chọn phòng yêu thích</span>
            </Link>
          </section>
        ) : isLoading ? (
          <ComparisonTableSkeleton columnCount={ids.length} />
        ) : (
          <>
            {/* Room Comparison Summary (Strictly factual metrics, no fabricated rankings) */}
            {summary && (
              <section className="nh-cmp-summary" aria-label="Tổng quan nhanh các phòng đang so sánh">
                <article className="nh-cmp-summary-card">
                  <div className="nh-cmp-summary-label">
                    <Wallet size={15} aria-hidden="true" />
                    <span>Giá thuê thấp nhất</span>
                  </div>
                  {summary.lowestPrice ? (
                    <>
                      <strong className="nh-cmp-summary-value">
                        {detailMoney(summary.lowestPrice.value)}
                        <small>/tháng</small>
                      </strong>
                      <p className="nh-cmp-summary-meta">
                        {summary.lowestPrice.allEqual
                          ? 'Các phòng có cùng mức giá thuê'
                          : `${summary.lowestPrice.roomNames.join(', ')} · Chênh lệch tối đa ${detailMoney(summary.lowestPrice.diff)}`}
                      </p>
                    </>
                  ) : (
                    <p className="nh-cmp-summary-meta">Chưa đủ dữ liệu giá thuê</p>
                  )}
                </article>

                <article className="nh-cmp-summary-card">
                  <div className="nh-cmp-summary-label">
                    <Maximize2 size={15} aria-hidden="true" />
                    <span>Diện tích lớn nhất</span>
                  </div>
                  {summary.largestArea ? (
                    <>
                      <strong className="nh-cmp-summary-value">
                        {summary.largestArea.value} m²
                      </strong>
                      <p className="nh-cmp-summary-meta">
                        {summary.largestArea.allEqual
                          ? 'Các phòng có cùng diện tích'
                          : `${summary.largestArea.roomNames.join(', ')} · Chênh lệch tối đa ${summary.largestArea.diff} m²`}
                      </p>
                    </>
                  ) : (
                    <p className="nh-cmp-summary-meta">Chưa đủ dữ liệu diện tích</p>
                  )}
                </article>

                <article className="nh-cmp-summary-card">
                  <div className="nh-cmp-summary-label">
                    <Sparkles size={15} aria-hidden="true" />
                    <span>Tổng chi phí dự kiến thấp hơn</span>
                  </div>
                  {summary.lowestEstimatedMonthly ? (
                    <>
                      <strong className="nh-cmp-summary-value">
                        {detailMoney(summary.lowestEstimatedMonthly.value)}
                        <small>/tháng</small>
                      </strong>
                      <p className="nh-cmp-summary-meta">
                        {summary.lowestEstimatedMonthly.allEqual
                          ? 'Chi phí dự kiến tương đương nhau'
                          : `${summary.lowestEstimatedMonthly.roomNames.join(', ')} · Thấp hơn tới ${detailMoney(summary.lowestEstimatedMonthly.diff)}`}
                      </p>
                    </>
                  ) : (
                    <>
                      <strong className="nh-cmp-summary-value is-muted">Chưa đủ dữ liệu</strong>
                      <p className="nh-cmp-summary-meta">
                        Cần đủ đơn giá điện, nước, internet và dịch vụ ở ít nhất 2 phòng để đối chiếu.
                      </p>
                    </>
                  )}
                </article>
              </section>
            )}

            {/* Monthly Cost Estimator */}
            <MonthlyCostEstimator
              columns={columns}
              inputs={estimatorInputs}
              /* hiển thị phụ thuộc nhánh của isLoading · cập nhật qua setEstimatorInputs. E03341. Setter cục bộ, xem effect khi giá trị đổi. */ onChangeInputs={setEstimatorInputs}
            />

            {/* Controls Toolbar */}
            <div className="nh-cmp-toolbar">
              <div className="nh-cmp-toolbar-left">
                <label className="nh-cmp-diff-switch">
                  <input
                    type="checkbox"
                    role="switch"
                    checked={showDifferencesOnly}
                    /* hiển thị phụ thuộc nhánh của isLoading · xét checked · cập nhật qua setParams. E03342 → H02424. */ onChange={event => toggleDifferencesOnly(event.target.checked)}
                  />
                  <span className="nh-cmp-switch-track" aria-hidden="true">
                    <span className="nh-cmp-switch-thumb" />
                  </span>
                  <span className="nh-cmp-switch-text">Chỉ hiển thị điểm khác biệt</span>
                </label>

                <span className="nh-cmp-legend">
                  <span className="nh-cmp-legend-swatch" aria-hidden="true" />
                  Nền xanh nhạt đánh dấu giá trị lợi thế khách quan (cùng đơn vị đo)
                </span>
              </div>

              <div className="nh-cmp-toolbar-right">
                <button
                  type="button"
                  className="nh-cmp-expand-all-btn"
                  disabled={allExpanded}
                  /* khóa khi allExpanded · hiển thị phụ thuộc nhánh của isLoading · cập nhật qua setExpandedSections. E03343 → H02433. */ onClick={expandAllSections}
                >
                  <ChevronsUpDown size={14} aria-hidden="true" />
                  <span>Mở tất cả</span>
                </button>
                <button
                  type="button"
                  className="nh-cmp-expand-all-btn"
                  disabled={allCollapsed}
                  /* khóa khi allCollapsed · hiển thị phụ thuộc nhánh của isLoading · cập nhật qua setExpandedSections. E03344 → H02434. */ onClick={collapseAllSections}
                >
                  <ChevronsDownUp size={14} aria-hidden="true" />
                  <span>Thu gọn tất cả</span>
                </button>
              </div>
            </div>

            {/* Compact Sticky Comparison Header (appears smoothly when full room header scrolls past navbar) */}
            <AnimatePresence>
              {showCompactHeader && tableMetrics.width > 0 && (
                <motion.div
                  key="compact-sticky-header"
                  role="region"
                  aria-label="Thông tin phòng đang so sánh (thu gọn)"
                  className="nh-cmp-sticky-bar"
                  style={{
                    top: `${siteHeaderHeight}px`,
                    left: `${tableMetrics.left}px`,
                    width: `${tableMetrics.width}px`,
                  }}
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0, transition: transition.fade }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, transition: transition.dismiss }}
                >
                  <div
                    ref={compactScrollRef}
                    className="nh-cmp-sticky-scroll"
                    /* hiển thị phụ thuộc showCompactHeader && tableMetrics.width > 0 · xét syncingScrollRef.current. E03345 → H02439. */ onScroll={handleCompactHeaderScroll}
                  >
                    <div
                      className="nh-cmp-sticky-grid"
                      style={{
                        width: tableMetrics.tableWidth ? `${tableMetrics.tableWidth}px` : '100%',
                        gridTemplateColumns: compactGridTemplate,
                      }}
                    >
                      <div className="nh-cmp-sticky-criteria">
                        <strong>Tiêu chí so sánh</strong>
                        <span>
                          {columns.length} phòng{showDifferencesOnly ? ' · Điểm khác biệt' : ''}
                        </span>
                      </div>

                      {columns.map((column, index) => {
                        const room = column.data;
                        const detailUrl =
                          column.status === 'ready'
                            ? withSearchOrigin(accommodationDetailUrl(room), origin)
                            : '';

                        return (
                          <div key={column.favoriteId} className="nh-cmp-sticky-room">
                            {column.status === 'ready' ? (
                              <>
                                <Link /* Đích theo to · hiển thị phụ thuộc nhánh của column.status === 'ready'. E03346. */ to={detailUrl} className="nh-cmp-sticky-thumb">
                                  <DetailImage
                                    className="nh-cmp-sticky-photo"
                                    src={room.imageUrl || room.gallery?.[0]?.url}
                                    alt={`${room.propertyName} — ${room.roomTypeName}`}
                                  />
                                </Link>
                                <div className="nh-cmp-sticky-info">
                                  <Link
                                    /* «room.roomTypeName» · Đích theo to · hiển thị phụ thuộc nhánh của column.status === 'ready'. E03347. */ to={detailUrl}
                                    className="nh-cmp-sticky-name"
                                    title={room.roomTypeName}
                                  >
                                    {room.roomTypeName}
                                  </Link>
                                  <span className="nh-cmp-sticky-prop" title={room.propertyName}>
                                    {room.propertyName}
                                  </span>
                                  <div className="nh-cmp-sticky-price">
                                    <strong>{detailMoney(room.price)}</strong>
                                    <span>/tháng</span>
                                  </div>
                                </div>
                              </>
                            ) : (
                              <div className="nh-cmp-sticky-info">
                                <span className="nh-cmp-sticky-name">Phòng {index + 1}</span>
                                <span className="nh-cmp-sticky-prop">
                                  {column.status === 'unavailable' ? 'Không còn công khai' : 'Lỗi tải dữ liệu'}
                                </span>
                              </div>
                            )}
                            <button
                              type="button"
                              className="nh-cmp-sticky-remove"
                              aria-label={`Bỏ phòng ${index + 1} khỏi so sánh`}
                              title="Bỏ khỏi so sánh"
                              /* hiển thị phụ thuộc showCompactHeader && tableMetrics.width > 0 · xét remaining.length · cập nhật qua setParams. E03348 → H02423. */ onClick={() => removeColumn(column.favoriteId)}
                            >
                              <X size={14} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Full-Width Naturally-Expanding Grouped Comparison Table (Zero nested vertical scroll) */}
            <div
              ref={tableWrapRef}
              className="nh-cmp-table-wrap"
              /* «Bảng so sánh chi tiết các phòng» · hiển thị phụ thuộc nhánh của isLoading · xét syncingScrollRef.current. E03349 → H02438. */ onScroll={handleTableWrapScroll}
              tabIndex={0}
              role="region"
              aria-label="Bảng so sánh chi tiết các phòng"
            >
              <table
                ref={tableRef}
                className="nh-cmp-table"
                style={{ '--compare-columns': columns.length }}
              >
                <caption className="comparison-sr-only">
                  So sánh {columns.length} loại phòng yêu thích theo nhóm chi phí, thông tin phòng, vị trí, tiện ích, an ninh và quy định
                </caption>

                <colgroup>
                  <col className="nh-cmp-col-criteria-track" />
                  {columns.map(column => (
                    <col key={column.favoriteId} className="nh-cmp-col-room-track" />
                  ))}
                </colgroup>

                {/* Full Room Header (in natural flow, transitions to compact sticky bar on scroll) */}
                <thead ref={fullHeaderRef} className="nh-cmp-thead">
                  <tr>
                    <th scope="col" className="nh-cmp-criteria-col nh-cmp-corner-cell">
                      <span className="nh-cmp-corner-title">Tiêu chí so sánh</span>
                      <span className="nh-cmp-corner-sub">
                        {columns.length} loại phòng đã chọn
                      </span>
                    </th>

                    {columns.map((column, index) => {
                      const room = column.data;
                      const detailUrl =
                        column.status === 'ready'
                          ? withSearchOrigin(accommodationDetailUrl(room), origin)
                          : '';
                      const availability =
                        column.status === 'ready' ? availabilityPresentation(room) : null;
                      const AvailIcon =
                        availability?.state === 'CURRENT'
                          ? CircleCheck
                          : availability?.state === 'STALE'
                            ? TriangleAlert
                            : Clock3;

                      return (
                        <th scope="col" key={column.favoriteId} className="nh-cmp-room-th">
                          <div className="nh-cmp-col-top">
                            <span className="nh-cmp-col-index">Phòng {index + 1}</span>
                            <button
                              type="button"
                              className="nh-cmp-col-remove"
                              aria-label={`Loại bỏ phòng ${index + 1} khỏi bảng so sánh`}
                              title="Bỏ khỏi so sánh (vẫn giữ trong phòng yêu thích)"
                              /* hiển thị phụ thuộc nhánh của isLoading · xét remaining.length · cập nhật qua setParams. E03350 → H02423. */ onClick={() => removeColumn(column.favoriteId)}
                            >
                              <X size={15} />
                            </button>
                          </div>

                          {column.status === 'ready' ? (
                            <div className="nh-cmp-col-card">
                              <Link /* Đích theo to · hiển thị phụ thuộc nhánh của column.status === 'ready'. E03351. */ to={detailUrl} className="nh-cmp-col-media">
                                <DetailImage
                                  className="nh-cmp-col-photo"
                                  src={room.imageUrl || room.gallery?.[0]?.url}
                                  alt={`${room.propertyName} — ${room.roomTypeName}`}
                                />
                                <span
                                  className={`nh-cmp-col-avail${
                                    room.availableRooms > 0 ? ' is-open' : ' is-full'
                                  }`}
                                >
                                  {room.availableRooms > 0
                                    ? `Còn ${room.availableRooms} phòng`
                                    : 'Hết phòng'}
                                </span>
                              </Link>

                              <h2 className="nh-cmp-col-room">
                                <Link /* Đích theo to · hiển thị phụ thuộc nhánh của column.status === 'ready'. E03352. */ to={detailUrl}>{room.roomTypeName}</Link>
                              </h2>
                              <p className="nh-cmp-col-property" title={room.propertyName}>
                                {room.propertyName}
                              </p>

                              <div className="nh-cmp-col-price-row">
                                <strong>{detailMoney(room.price)}</strong>
                                <span>/tháng</span>
                                <span className="nh-cmp-col-area">· {room.areaSqm} m²</span>
                              </div>

                              <p className={`nh-cmp-col-confirm is-${availability.state.toLowerCase()}`}>
                                <AvailIcon size={13} aria-hidden="true" />
                                <span>{availability.text}</span>
                              </p>

                              <div className="nh-cmp-col-actions">
                                <Link className="nh-cmp-col-btn is-outline" /* «Xem chi tiết» · Đích theo to · hiển thị phụ thuộc nhánh của column.status === 'ready'. E03353. */ to={detailUrl}>
                                  Xem chi tiết
                                </Link>
                                {eligibleForViewing && room.availableRooms > 0 ? (
                                  <button
                                    type="button"
                                    className="nh-cmp-col-btn is-primary"
                                    /* hiển thị phụ thuộc nhánh của eligibleForViewing && room.availableRooms > 0 · cập nhật qua setBookingRoom. E03354. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setBookingRoom(room)}
                                  >
                                    <CalendarDays size={14} aria-hidden="true" />
                                    <span>Đặt lịch xem</span>
                                  </button>
                                ) : (
                                  <Link
                                    className="nh-cmp-col-btn is-soft"
                                    /* «Liên hệ chủ trọ» · Đích theo to · hiển thị phụ thuộc nhánh của eligibleForViewing && room.availableRooms > 0. E03355. */ to={`${detailUrl}#host-contact`}
                                  >
                                    Liên hệ chủ trọ
                                  </Link>
                                )}
                              </div>
                            </div>
                          ) : column.status === 'unavailable' ? (
                            <div className="nh-cmp-col-state" role="status">
                              <EyeOff size={24} aria-hidden="true" />
                              <h2>Không còn công khai</h2>
                              <p>
                                Phòng đã bị bỏ yêu thích hoặc không còn được hiển thị công khai trên hệ thống.
                              </p>
                              <Link
                                className="nh-cmp-col-btn is-outline"
                                /* «Thay phòng khác» · Đích theo to · hiển thị phụ thuộc nhánh của column.status === 'unavailable'. E03356 → H03241. */ to={favoritesSelectionUrl(
                                  ids.filter(id => id !== column.favoriteId),
                                  origin
                                )}
                              >
                                Thay phòng khác
                              </Link>
                            </div>
                          ) : (
                            <div className="nh-cmp-col-state is-error" role="alert">
                              <Shield size={24} aria-hidden="true" />
                              <h2>Không tải được dữ liệu</h2>
                              <p>{column.error || 'Đã xảy ra lỗi khi tải thông tin phòng.'}</p>
                              <button
                                type="button"
                                className="nh-cmp-col-btn is-primary"
                                /* hiển thị phụ thuộc nhánh của column.status === 'unavailable' · cập nhật qua setRetryCount. E03357. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setRetryCount(v => v + 1)}
                              >
                                <RotateCcw size={13} aria-hidden="true" />
                                <span>Thử lại</span>
                              </button>
                            </div>
                          )}
                        </th>
                      );
                    })}
                  </tr>
                </thead>

                {/* Grouped Accordion Sections */}
                {totalVisibleRows === 0 ? (
                  <tbody>
                    <tr>
                      <td colSpan={columns.length + 1} className="nh-cmp-all-same">
                        <p role="status">
                          Không có điểm khác biệt đã xác định giữa các phòng đang so sánh.
                        </p>
                        <button
                          type="button"
                          className="nh-cmp-secondary-btn"
                          /* «Hiển thị tất cả tiêu chí» · hiển thị phụ thuộc nhánh của totalVisibleRows === 0 · xét checked · cập nhật qua setParams. E03358 → H02424. */ onClick={() => toggleDifferencesOnly(false)}
                        >
                          Hiển thị tất cả tiêu chí
                        </button>
                      </td>
                    </tr>
                  </tbody>
                ) : (
                  renderedGroups.map(group => {
                    const isOpen = Boolean(expandedSections[group.id]);
                    return (
                      <tbody key={group.id} id={`cmp-group-${group.id}`} className="nh-cmp-group-body">
                        <tr className="nh-cmp-group-row">
                          <th colSpan={columns.length + 1} scope="colgroup">
                            <button
                              type="button"
                              className="nh-cmp-group-trigger"
                              aria-expanded={isOpen}
                              aria-controls={`cmp-group-${group.id}`}
                              /* hiển thị phụ thuộc nhánh của totalVisibleRows === 0 · cập nhật qua setExpandedSections. E03359 → H02425. */ onClick={() => toggleSection(group.id)}
                            >
                              <span className="nh-cmp-group-sticky-inner">
                                <span className="nh-cmp-group-title-wrap">
                                  <strong>{group.title}</strong>
                                  <span className="nh-cmp-group-count">
                                    {group.visibleRows.length} tiêu chí
                                  </span>
                                </span>
                                <ChevronDown
                                  size={18}
                                  className={`nh-cmp-group-chevron${isOpen ? ' is-open' : ''}`}
                                  aria-hidden="true"
                                />
                              </span>
                            </button>
                          </th>
                        </tr>

                        {isOpen &&
                          group.visibleRows.map(row => (
                            <motion.tr
                              key={row.key}
                              initial={reduceMotion ? false : { opacity: 0 }}
                              animate={{ opacity: 1, transition: transition.fade }}
                              className="nh-cmp-data-row"
                            >
                              <th scope="row" className="nh-cmp-criteria-col">
                                {row.label}
                              </th>
                              {row.cells.map((cell, colIndex) => (
                                <td
                                  key={columns[colIndex].favoriteId}
                                  className={cell.best ? 'nh-cmp-best' : undefined}
                                >
                                  <CellValue
                                    cell={cell}
                                    columnReady={columns[colIndex].status === 'ready'}
                                  />
                                </td>
                              ))}
                            </motion.tr>
                          ))}
                      </tbody>
                    );
                  })
                )}
              </table>
            </div>

            <p className="nh-cmp-footnote">
              “Chưa cập nhật” nghĩa là thông tin chưa được chủ trọ khai báo hoặc chưa có dữ liệu xác nhận; không mặc định là “Không có”. Tiền nước có phương thức tính khác nhau (theo m³, theo người, cố định theo phòng) không được so sánh đơn giá trực tiếp.
            </p>
          </>
        )}

        {/* Reuse existing ViewingRequestForm modal when booking from comparison header */}
        <AnimatePresence>
          {bookingRoom && eligibleForViewing && (
            <ViewingRequestForm
              item={bookingRoom}
              user={user}
              /* hiển thị phụ thuộc bookingRoom && eligibleForViewing · cập nhật qua setBookingRoom. E03360. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setBookingRoom(null)}
              /* hiển thị phụ thuộc bookingRoom && eligibleForViewing. E03361. */ onSaved={() => {
                notify(`Đã gửi yêu cầu đặt lịch xem phòng "${bookingRoom.roomTypeName}".`, 'success');
              }}
            />
          )}
        </AnimatePresence>
      </main>
    </DetailPrototypeShell>
  );
}
