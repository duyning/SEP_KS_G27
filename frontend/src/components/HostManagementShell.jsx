/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý chủ trọ.
 * Phụ thuộc nội bộ gồm «HostDrawer.jsx», «MotionUI.jsx», «AuthContext.jsx», «host-management.js».
 * Được tham chiếu từ «MultiFloorRoomSetup.jsx», «RoomBillingPage.jsx», «RoomPublicationPage.jsx», «RoomUtilitiesPage.jsx», «HostManagementWorkspace.jsx», «HostPropertyPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «subscribeToCompactFilters», «compactFiltersSnapshot», «useCompactHostFilters», «HostFilterPanel», «handleKey», «close», «HostResults».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * HostManagementShell.jsx · F00188 · docs/modules/M04.md.
 */
import { createContext, useContext, useEffect, useId, useMemo, useRef, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, useAnimationControls } from 'motion/react';
import { Highlight, HighlightItem } from '@animate-ui/react/primitives/effects/highlight';
import { SlidingNumber } from '@animate-ui/react/primitives/texts/sliding-number';
import { useMotionTokens, useShouldReduceMotion, useTempoTransition } from '@animate-ui/react/utils/motion';
import { Building2, ChevronDown, DoorOpen, Layers, X } from 'lucide-react';
import HostDrawer from './HostDrawer.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { AnimatePresence, MotionButton } from './motion/MotionUI.jsx';
import { getHostWorkspaceMemory, updateHostWorkspaceMemory } from '../services/host-management.js';

export const HOST_MANAGEMENT_TABS = [
  { key: 'property', path: '/host/property', label: 'Nhà trọ của tôi', icon: Building2 },
  { key: 'room-types', path: '/host/room-types', label: 'Quản lý loại phòng', icon: Layers },
  { key: 'rooms', path: '/host/rooms', label: 'Danh sách phòng', icon: DoorOpen },
];

export const HostWorkspaceContext = createContext(null);

/*
 * Điểm gọi chính gồm «window.matchMedia», «media.addEventListener».
 * Nhận «listener» từ bên gọi.
 */
const subscribeToCompactFilters = listener => {
  const media = window.matchMedia('(max-width: 640px)');
  media.addEventListener('change', listener);
  return () => media.removeEventListener('change', listener);
};
/* Điểm gọi chính gồm «window.matchMedia». */
const compactFiltersSnapshot = () => window.matchMedia('(max-width: 640px)').matches;
/*
 * Điểm gọi chính gồm «useSyncExternalStore».
 * Điểm gọi trong mã gồm «HostFilterPanel».
 * H00580 được tham chiếu từ HostFilterPanel, RoomTypesContent.
 */
export const useCompactHostFilters = () => useSyncExternalStore(subscribeToCompactFilters, compactFiltersSnapshot, () => false);

// One set of controls, inline on desktop and in the existing modal sheet on phones.
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!open || compact», «compact», «reduce».
 * Nhận «{ open, onClose, triggerId, title = 'Bộ lọc phòng', children }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [open, compact, onClose, triggerId]».
 * Điểm gọi chính gồm «useCompactHostFilters», «useId», «useShouldReduceMotion», «useMotionTokens», «document.addEventListener».
 * Trả về cây giao diện cho React render.
 */
export function HostFilterPanel({ open, onClose, triggerId, title = 'Bộ lọc phòng', children }) {
  const compact = useCompactHostFilters();
  const titleId = useId();
  const reduce = useShouldReduceMotion();
  const { transition } = useMotionTokens();
  /* Hiệu ứng liên quan đến «event.preventDefault», «onClose», «document.getElementById» khi phụ thuộc thay đổi, gồm «open», «compact», «onClose», «triggerId». Hàm trả về phụ trách dọn dẹp. K00427 · Có nhánh dọn tài nguyên qua document.removeEventListener. */
  useEffect(() => {
    if (!open || compact) return;
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «event.key === 'Escape'».
     * Nhận «event» · sự kiện từ bên gọi.
     * Điểm gọi chính gồm «event.preventDefault», «onClose», «focus», «document.getElementById».
     */
    const handleKey = event => { if (event.key === 'Escape') { event.preventDefault(); onClose(); document.getElementById(triggerId)?.focus(); } };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, compact, onClose, triggerId]);
  /* Điểm gọi chính gồm «onClose», «focus», «document.getElementById». H00583 nhận thao tác từ E00348, E00349, E00350. */
  const close = () => { onClose(); document.getElementById(triggerId)?.focus(); };
  return <AnimatePresence initial={false}>{open && (compact ?
    <HostDrawer key="filter-sheet" title={title} /* «title» · hiển thị phụ thuộc nhánh của compact. E00348 → H00583. Tra nơi truyền E02858, E02892. */ onClose={close} side="bottom" className="hm-filter-drawer"
      footer={<MotionButton type="button" className="hm-btn hm-btn-primary" /* «Xem kết quả» · hiển thị phụ thuộc nhánh của compact. E00349 → H00583. Tra nơi truyền E02858, E02892. */ onClick={close}>Xem kết quả</MotionButton>}>
      <div className="hm-filter-fields">{children}</div>
    </HostDrawer> :
    <motion.section key="filter-panel" role="region" aria-labelledby={titleId} className="hm-filter-panel"
      initial={{ opacity: 0, height: reduce ? 'auto' : 0 }}
      animate={{ opacity: 1, height: 'auto', transition: reduce ? transition.fade : transition.disclosure }}
      exit={{ opacity: 0, height: reduce ? 'auto' : 0, transition: transition.dismiss }}>
      <div className="hm-filter-heading"><h3 id={titleId}>{title}</h3><MotionButton type="button" className="hm-icon-btn" aria-label="Đóng bộ lọc" /* «Đóng bộ lọc» · hiển thị phụ thuộc nhánh của compact. E00350 → H00583. Tra nơi truyền E02858, E02892. */ onClick={close}><X size={16}/></MotionButton></div>
      <div className="hm-filter-fields">{children}</div>
    </motion.section>)}</AnimatePresence>;
}

// Keep results mounted (including image state and focused actions) during filter/view updates.
// Opacity is the only animated property; intrinsic grid/table sizing remains immediate.
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «reduce», «!reduce».
 * Nhận «{ revision, children }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [revision, reduce, controls, transition.swap]».
 * Điểm gọi chính gồm «useAnimationControls», «useShouldReduceMotion», «useMotionTokens», «controls.set», «controls.start».
 * Trả về cây giao diện cho React render.
 */
export function HostResults({ revision, children }) {
  const controls = useAnimationControls();
  const reduce = useShouldReduceMotion();
  const { transition } = useMotionTokens();
  /* Hiệu ứng liên quan đến «controls.set», «controls.start», «controls.stop» khi phụ thuộc thay đổi, gồm «revision», «reduce», «controls», «transition.swap». Hàm trả về phụ trách dọn dẹp. */
  useEffect(() => {
    controls.set({ opacity: reduce ? 1 : 0.9 });
    if (!reduce) void controls.start({ opacity: 1, transition: transition.swap });
    return () => controls.stop();
  }, [revision, reduce, controls, transition.swap]);
  return <motion.div className="hm-results" initial={false} animate={controls}>{children}</motion.div>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!selectedPropertyId», «targetPath === '/host/room-types' || targetPath === '/host/rooms'».
 * Nhận «targetPath», «selectedPropertyId» từ bên gọi.
 * Điểm gọi chính gồm «encodeURIComponent».
 * Điểm gọi trong mã gồm «goToTab».
 * H00585 được tham chiếu từ goToTab.
 */
function resolveScopedTabHref(targetPath, selectedPropertyId) {
  if (!selectedPropertyId) return targetPath;
  if (targetPath === '/host/room-types' || targetPath === '/host/rooms') {
    return `${targetPath}?propertyId=${encodeURIComponent(selectedPropertyId)}`;
  }
  return targetPath;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «fromQuery», «isSelected».
 * Nhận «{ activePath, actions, actionSlotRef, showTabs = true }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useMemo [activePath]», «useMemo [location.search, user?.userId]».
 * Điểm gọi chính gồm «useAuth», «useNavigate», «useLocation», «useMotionTokens», «useTempoTransition», «useRef».
 * Trả về cây giao diện cho React render.
 */
export function HostManagementChrome({ activePath, actions, actionSlotRef, showTabs = true }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { spring } = useMotionTokens();
  const selectionSpring = useTempoTransition(spring.selection);
  /* Giữ «tabRefs» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const tabRefs = useRef([]);

  /* Tính lại «activeTab» khi phụ thuộc thay đổi, gồm «activePath». */
  /* Điểm gọi chính gồm «HOST_MANAGEMENT_TABS.find». */
  const activeTab = useMemo(
    () => HOST_MANAGEMENT_TABS.find(tab => tab.path === activePath) || HOST_MANAGEMENT_TABS[0],
    [activePath]
  );

  /* Tính lại «currentPropertyId» khi phụ thuộc thay đổi, gồm «location.search», «user.userId». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «fromQuery».
   * Điểm gọi chính gồm «params.get», «getHostWorkspaceMemory».
   */
  const currentPropertyId = useMemo(() => {
    const params = new URLSearchParams(location.search);
    const fromQuery = params.get('propertyId') || params.get('id');
    if (fromQuery) return fromQuery;
    return getHostWorkspaceMemory(user?.userId).selectedPropertyId;
  }, [location.search, user?.userId]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!tab», «biểu thức tại chỗ».
   * Nhận «tab» từ bên gọi.
   * Điểm gọi chính gồm «has», «navigate», «resolveScopedTabHref».
   * Điểm gọi trong mã gồm «handleTabKeyDown».
   * H00589 nhận thao tác từ E00351, E00352.
   */
  const goToTab = tab => {
    if (!tab) return;
    if (tab.path === location.pathname && !new URLSearchParams(location.search).has('id') && !new URLSearchParams(location.search).has('registrationId')) {
      return;
    }
    navigate(resolveScopedTabHref(tab.path, currentPropertyId));
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)», «event.key === 'ArrowRight'», «event.key === 'ArrowLeft'».
   * Nhận «event» · sự kiện, «index» từ bên gọi.
   * Điểm gọi chính gồm «includes», «event.preventDefault», «tabRefs.current.nextIndex.focus», «goToTab».
   * H00590 nhận thao tác từ E00353.
   */
  const handleTabKeyDown = (event, index) => {
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    event.preventDefault();
    const total = HOST_MANAGEMENT_TABS.length;
    let nextIndex = index;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % total;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + total) % total;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = total - 1;
    const target = HOST_MANAGEMENT_TABS[nextIndex];
    tabRefs.current[nextIndex]?.focus();
    goToTab(target);
  };

  return (
    <div className="hm-chrome">
      <header className="hm-header">
        <div className="hm-header-copy">
          <h1 className="hm-title">Quản lý nhà trọ</h1>
          <p className="hm-subtitle">Quản lý nhà trọ, loại phòng và tình trạng phòng của bạn.</p>
        </div>
        <div className="hm-header-actions" ref={actionSlotRef}>
          {actions}
        </div>
      </header>

      {showTabs && <div className="hm-tabs-bar">
        <Highlight
          value={activeTab.path}
          /* hiển thị phụ thuộc showTabs · xét !tab. E00351 → H00589. */ onValueChange={val => {
            const found = HOST_MANAGEMENT_TABS.find(tab => tab.path === val);
            if (found) goToTab(found);
          }}
          controlledItems
          transition={selectionSpring}
          className="hm-tab-highlight"
        >
          <div className="hm-tabs-list" role="tablist" aria-label="Điều hướng quản lý nhà trọ">
            {HOST_MANAGEMENT_TABS.map((tab, index) => {
              const Icon = tab.icon;
              const isSelected = activeTab.path === tab.path;
              return (
                <HighlightItem
                  key={tab.path}
                  value={tab.path}
                  activeClassName="is-active"
                  className="hm-tab-item"
                >
                  <button
                    ref={node => {
                      tabRefs.current[index] = node;
                    }}
                    type="button"
                    role="tab"
                    id={`hm-tab-${tab.key}`}
                    aria-selected={isSelected}
                    tabIndex={isSelected ? 0 : -1}
                    className={`hm-tab-btn ${isSelected ? 'is-active' : ''}`}
                    /* hiển thị phụ thuộc showTabs · xét !tab. E00352 → H00589. */ onClick={() => goToTab(tab)}
                    /* hiển thị phụ thuộc showTabs · xét !['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key). E00353 → H00590. */ onKeyDown={event => handleTabKeyDown(event, index)}
                  >
                    <Icon size={16} aria-hidden="true" />
                    <span>{tab.label}</span>
                  </button>
                </HighlightItem>
              );
            })}
          </div>
        </Highlight>
      </div>}
    </div>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!visible.length», «isNumeric», «metric.tone».
 * Nhận «{ metrics = [], ariaLabel = 'Thống kê nhanh' }» từ bên gọi.
 * Điểm gọi chính gồm «metrics.filter», «visible.map», «Boolean», «trim».
 * Trả về cây giao diện cho React render.
 */
export function HostSummaryStrip({ metrics = [], ariaLabel = 'Thống kê nhanh' }) {
  const visible = metrics.filter(Boolean);
  if (!visible.length) return null;

  return (
    <section className="hm-kpi-strip" style={{ '--hm-metric-count': visible.length }} aria-label={ariaLabel}>
      {visible.map(metric => {
        const Icon = metric.icon;
        const isNumeric = typeof metric.value === 'number' && Number.isFinite(metric.value);
        const content = (
          <>
            <span className="hm-kpi-label">
              {Icon && <Icon size={14} aria-hidden="true" />}
              <span>{metric.label}</span>
            </span>
            <span className="hm-kpi-value-row">
              <strong className="hm-kpi-value">
                {isNumeric ? <SlidingNumber number={metric.value} initiallyStable /> : (metric.value ?? '—')}
              </strong>
              {metric.suffix && <small className="hm-kpi-suffix">{metric.suffix}</small>}
            </span>
          </>
        );

        const toneClass = metric.tone ? `tone-${metric.tone}` : '';
        if (typeof metric.onClick === 'function') {
          return (
            <MotionButton
              key={metric.key || metric.label}
              type="button"
              aria-pressed={Boolean(metric.active)}
              title={metric.hint || undefined}
              className={`hm-kpi-item is-interactive ${toneClass} ${metric.active ? 'is-active' : ''}`.trim()}
              /* «metric.hint || undefined» · điểm xử lý metric.onClick. E00354. */ onClick={metric.onClick}
            >
              {content}
            </MotionButton>
          );
        }

        return (
          <div
            key={metric.key || metric.label}
            title={metric.hint || undefined}
            className={`hm-kpi-item ${toneClass}`.trim()}
          >
            {content}
          </div>
        );
      })}
    </section>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!properties.length», «item.status !== 'ACTIVE'».
 * Nhận «{ properties = [], selectedPropertyId, label = 'Nhà trọ' }» từ bên gọi.
 * Điểm gọi chính gồm «useAuth», «useSearchParams», «properties.find», «String», «label.toLocaleLowerCase», «properties.map».
 * Trả về cây giao diện cho React render.
 */
export function HostInlinePropertySelect({ properties = [], selectedPropertyId, label = 'Nhà trọ' }) {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  if (!properties.length) return null;

  const selected =
    properties.find(item => String(item.propertyId) === String(selectedPropertyId)) || properties[0];

  /*
   * Điểm gọi chính gồm «updateHostWorkspaceMemory», «nextParams.set», «nextParams.delete».
   * Nhận «event» · sự kiện từ bên gọi.
   * Các lời gọi cập nhật gồm «setParams».
   * H00593 nhận thao tác từ E00355.
   */
  const handleChange = event => {
    const nextId = event.target.value;
    updateHostWorkspaceMemory(user?.userId, { selectedPropertyId: nextId });
    const nextParams = new URLSearchParams(params);
    nextParams.set('propertyId', nextId);
    nextParams.delete('roomTypeId');
    nextParams.delete('page');
    setParams(nextParams);
  };

  return (
    <label className="hm-prop-select ui-focus-field">
      <Building2 size={15} className="hm-prop-select-icon" aria-hidden="true" />
      <span className="hm-prop-select-prefix">{label}:</span>
      <select
        aria-label={`Chọn ${label.toLocaleLowerCase('vi')}`}
        title={selected.name}
        value={String(selected.propertyId)}
        onChange={handleChange}
      >
        {properties.map(item => (
          <option key={item.propertyId} value={String(item.propertyId)}>
            {item.name}
            {item.status !== 'ACTIVE' ? ' (Tạm ẩn)' : ''}
          </option>
        ))}
      </select>
      <ChevronDown size={14} className="hm-prop-select-caret" aria-hidden="true" />
    </label>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «active».
 * Nhận «{ value, onChange, options = [], ariaLabel = 'Chế độ hiển thị' }» từ bên gọi.
 * Điểm gọi chính gồm «useMotionTokens», «useTempoTransition», «options.map».
 * Trả về cây giao diện cho React render.
 */
export function HostSegmentedToggle({ value, onChange, options = [], ariaLabel = 'Chế độ hiển thị' }) {
  const { spring } = useMotionTokens();
  const selectionSpring = useTempoTransition(spring.selection);

  return (
    <Highlight
      value={value}
      /* onValueChange của Highlight chuyển tới onChange. E00356. Tra nơi truyền E02788, E02857. */ onValueChange={val => val && onChange(val)}
      controlledItems
      transition={selectionSpring}
      className="hm-seg-highlight"
    >
      <div className="hm-seg-group" role="group" aria-label={ariaLabel}>
        {options.map(option => {
          const Icon = option.icon;
          const active = value === option.value;
          return (
            <HighlightItem
              key={option.value}
              value={option.value}
              activeClassName="is-active"
              className="hm-seg-item"
            >
              <button
                type="button"
                aria-pressed={active}
                title={option.title || option.label}
                aria-label={option.ariaLabel || option.label}
                className={`hm-seg-btn ${active ? 'is-active' : ''}`}
                /* «option.ariaLabel || option.label» · điểm xử lý onChange. E00357. Tra nơi truyền E02788, E02857. */ onClick={() => onChange(option.value)}
              >
                {Icon && <Icon size={15} aria-hidden="true" />}
                {option.label && <span>{option.label}</span>}
              </button>
            </HighlightItem>
          );
        })}
      </div>
    </Highlight>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «kind === 'property'», «kind === 'rooms'», «kind === 'room-types'».
 * Nhận «{ kind = 'property' }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function HostManagementSkeleton({ kind = 'property' }) {
  const metricCount = kind === 'property' ? 5 : kind === 'rooms' ? 3 : 4;
  return (
    <div className="hm-skeleton-wrap" data-kind={kind} role="status" aria-live="polite" aria-label="Đang tải dữ liệu quản lý nhà trọ">
      <div className="hm-skel-strip" style={{ '--hm-metric-count': metricCount }}>
        {Array.from({ length: metricCount }, (_, index) => (
          <div key={index} className="hm-skel-pill" />
        ))}
      </div>
      <div className="hm-skel-toolbar" />
      {kind === 'rooms' ? (
        <div className="hm-skel-floors">
          {Array.from({ length: 3 }, (_, floorIdx) => (
            <div key={floorIdx} className="hm-skel-floor-card">
              <div className="hm-skel-floor-head" />
              <div className="hm-skel-tiles">
                {Array.from({ length: 6 }, (_, tileIdx) => (
                  <div key={tileIdx} className="hm-skel-tile" />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="hm-skel-grid">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className={`hm-skel-card ${kind === 'room-types' ? 'is-compact' : ''}`} />
          ))}
        </div>
      )}
    </div>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «actions», «reduce», «workspace».
 * Nhận «{ activePath, actions = null, metrics = [], summaryLabel, children, }» từ bên gọi.
 * Điểm gọi chính gồm «useContext», «useShouldReduceMotion», «useMotionTokens», «createPortal».
 * Trả về cây giao diện cho React render.
 */
export default function HostManagementShell({
  activePath,
  actions = null,
  metrics = [],
  summaryLabel,
  children,
}) {
  /* Nhận «workspace» từ «HostWorkspaceContext». */
  const workspace = useContext(HostWorkspaceContext);
  const reduce = useShouldReduceMotion();
  const { transition, blur } = useMotionTokens();

  const animatedActions = actions ? (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.div
        key={activePath}
        className="hm-actions-inner"
        data-ui-motion="header-actions"
        initial={{ opacity: 0, filter: reduce ? 'none' : `blur(${blur.icon}px)` }}
        animate={{
          opacity: 1,
          filter: 'blur(0px)',
          transition: transition.swap,
          transitionEnd: { filter: 'none' },
        }}
        exit={{ opacity: 0, transition: transition.dismiss }}
      >
        {actions}
      </motion.div>
    </AnimatePresence>
  ) : null;

  return (
    <div className="hm-shell" data-management-tab={activePath}>
      {workspace ? (
        workspace.actionTarget && animatedActions
          ? createPortal(animatedActions, workspace.actionTarget)
          : null
      ) : (
        <HostManagementChrome activePath={activePath} actions={animatedActions} />
      )}

      {metrics?.length > 0 && <HostSummaryStrip metrics={metrics} ariaLabel={summaryLabel} />}

      <div className="hm-shell-body">{children}</div>
    </div>
  );
}
