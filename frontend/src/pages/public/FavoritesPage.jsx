import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowUpDown,
  Compass,
  EyeOff,
  Heart,
  RotateCcw,
  Search,
} from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import UIButton from '../../components/common/Button.jsx';
import ComparisonBar from '../../components/ComparisonBar.jsx';
import FavoriteNotice from '../../components/FavoriteNotice.jsx';
import RoomFavoriteCard from '../../components/favorites/RoomFavoriteCard.jsx';
import { useToast } from '../../components/PortalUI.jsx';
import { useFavoriteActions } from '../../context/FavoritesContext.jsx';
import { favoritesApi } from '../../services/favorites.js';
import {
  MAX_COMPARE_ROOMS,
  countFavoriteStatuses,
  filterAndSortFavorites,
  parseComparisonIds,
} from '../../services/room-comparison.js';
import { readSearchOrigin, withSearchOrigin } from '../../services/search-origin.js';
import DetailPrototypeShell from '../../components/detail/DetailPrototypeShell.jsx';
import { paginationRange } from '../../services/pagination.js';
import '../../styles/home-prototype.css';
import '../../styles/home-prototype-integration.css';
import '../../styles/search-prototype.css';
import '../../styles/favorites-api.css';
import '../../styles/room-comparison.css';

const PAGE_SIZE = 9;
const BATCH_SIZE = 50;

const AVAILABILITY_FILTERS = [
  ['all', 'Tất cả phòng đã lưu'],
  ['available', 'Còn phòng'],
  ['full', 'Hết phòng'],
];

const SORT_OPTIONS = [
  ['newest', 'Mới lưu nhất'],
  ['price-asc', 'Giá thấp đến cao'],
  ['price-desc', 'Giá cao đến thấp'],
  ['area-desc', 'Diện tích lớn nhất'],
];

function FavoritesSkeletonGrid({ count = 6 }) {
  return (
    <div className="nh-fav-grid" role="status" aria-label="Đang tải danh sách phòng yêu thích">
      {Array.from({ length: count }, (_, index) => (
        <div className="nh-fav-skeleton-card" key={index} aria-hidden="true">
          <div className="nh-fav-skel-media nh-skel-shimmer" />
          <div className="nh-fav-skel-body">
            <div className="nh-fav-skel-line w-75 h-lg nh-skel-shimmer" />
            <div className="nh-fav-skel-line w-55 nh-skel-shimmer" />
            <div className="nh-fav-skel-line w-90 nh-skel-shimmer" />
            <div className="nh-fav-skel-pills">
              <span className="nh-fav-skel-pill nh-skel-shimmer" />
              <span className="nh-fav-skel-pill nh-skel-shimmer" />
              <span className="nh-fav-skel-pill nh-skel-shimmer" />
            </div>
            <div className="nh-fav-skel-price nh-skel-shimmer" />
            <div className="nh-fav-skel-actions">
              <span className="nh-fav-skel-btn nh-skel-shimmer" />
              <span className="nh-fav-skel-btn nh-skel-shimmer" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// Tải các trang yêu thích để bộ lọc và thống kê trên màn hình dùng toàn bộ danh sách đã lưu.
async function fetchAllFavorites(signal) {
  const first = await favoritesApi.list(0, BATCH_SIZE, signal);
  if (first.totalPages <= 1) return first.items;
  const remainingPages = Array.from({ length: first.totalPages - 1 }, (_, idx) => idx + 1);
  const rest = await Promise.all(remainingPages.map(p => favoritesApi.list(p, BATCH_SIZE, signal)));
  return [first, ...rest].flatMap(page => page.items);
}

export default function FavoritesPage() {
  const [params, setParams] = useSearchParams();
  const notify = useToast();
  const origin = readSearchOrigin(params);

  const selection = parseComparisonIds(params.get('compare') || '');
  const selected = selection.ids;

  const rawAvail = params.get('availability') || 'all';
  const availabilityFilter = AVAILABILITY_FILTERS.some(([key]) => key === rawAvail) ? rawAvail : 'all';

  const rawSort = params.get('sort') || 'newest';
  const sortBy = SORT_OPTIONS.some(([key]) => key === rawSort) ? rawSort : 'newest';

  const rawPage = Number(params.get('page') || 1);
  const page = Number.isSafeInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  const [state, setState] = useState({ loading: true, error: '', items: [] });
  const [reload, setReload] = useState(0);
  const favorites = useFavoriteActions(state.items.map(item => item.roomTypeId));
  const paramsRef = useRef({ setParams });
  paramsRef.current.setParams = setParams;

  useEffect(() => {
    document.title = 'Phòng yêu thích | NestHub';
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setState(prev => ({ loading: true, error: '', items: prev.items }));
    fetchAllFavorites(controller.signal)
      .then(items => {
        if (!controller.signal.aborted) {
          setState({ loading: false, error: '', items });
        }
      })
      .catch(error => {
        if (!controller.signal.aborted) {
          setState({ loading: false, error: error.message || 'Không thể tải danh sách yêu thích.', items: [] });
        }
      });
    return () => controller.abort();
  }, [favorites.revision, reload]);

  function updateCompareIds(updater) {
    setParams(
      previous => {
        const next = new URLSearchParams(previous);
        const current = parseComparisonIds(previous.get('compare') || '').ids;
        const ids = typeof updater === 'function' ? updater(current) : updater;
        if (ids.length) next.set('compare', ids.join(','));
        else next.delete('compare');
        return next;
      },
      { replace: true }
    );
  }

  function updateToolbarParam(key, value, defaultValue) {
    setParams(
      previous => {
        const next = new URLSearchParams(previous);
        if (!value || value === defaultValue) next.delete(key);
        else next.set(key, value);
        next.delete('page');
        return next;
      },
      { replace: true }
    );
  }

  function changePage(nextPage) {
    setParams(previous => {
      const next = new URLSearchParams(previous);
      if (nextPage <= 1) next.delete('page');
      else next.set('page', String(nextPage));
      return next;
    });
  }

  // Chọn mã mục yêu thích cho bảng so sánh để mỗi cột trỏ về đúng lựa chọn của người dùng.
  function handleToggleCompare(favorite) {
    const favId = favorite.favoriteId;
    if (selected.includes(favId)) {
      updateCompareIds(ids => ids.filter(value => value !== favId));
      return;
    }
    if (selected.length >= MAX_COMPARE_ROOMS) {
      notify(`Chỉ có thể so sánh tối đa ${MAX_COMPARE_ROOMS} loại phòng cùng lúc. Bỏ bớt một phòng để chọn thêm.`, 'error');
      return;
    }
    updateCompareIds(ids => [...ids, favId]);
  }

  async function handleRemoveFavorite(favorite) {
    const label = favorite.accommodation?.roomTypeName || 'loại phòng đã lưu';
    const wasSelected = selected.includes(favorite.favoriteId);
    const removed = await favorites.remove(favorite.favoriteId, favorite.roomTypeId);
    if (!removed) {
      notify('Không thể bỏ lưu phòng lúc này. Vui lòng thử lại.', 'error');
      return;
    }
    setState(prev => ({
      ...prev,
      items: prev.items.filter(item => item.favoriteId !== favorite.favoriteId),
    }));
    if (wasSelected) {
      updateCompareIds(ids => ids.filter(id => id !== favorite.favoriteId));
    }
    if (favorite.available) {
      notify(`Đã bỏ lưu "${label}".`, 'success', {
        label: 'Hoàn tác',
        onClick: async () => {
          const restored = await favorites.restore(favorite.roomTypeId);
          if (restored) {
            notify(`Đã lưu lại "${label}".`, 'success');
            if (wasSelected && selected.length < MAX_COMPARE_ROOMS) {
              updateCompareIds(ids => (ids.includes(restored.favoriteId) ? ids : [...ids, restored.favoriteId]));
            }
            setReload(value => value + 1);
          } else {
            notify('Không thể hoàn tác lưu phòng. Vui lòng thử lại.', 'error');
          }
        },
      });
    } else {
      notify('Đã xóa mục không còn khả dụng khỏi danh sách yêu thích.', 'success');
    }
  }

  const counts = useMemo(() => countFavoriteStatuses(state.items), [state.items]);
  const filteredItems = useMemo(
    () => filterAndSortFavorites(state.items, { availabilityFilter, sortBy }),
    [state.items, availabilityFilter, sortBy]
  );

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = useMemo(
    () => filteredItems.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredItems, safePage]
  );

  useEffect(() => {
    if (!state.loading && page > totalPages) {
      paramsRef.current.setParams(
        previous => {
          const next = new URLSearchParams(previous);
          if (totalPages <= 1) next.delete('page');
          else next.set('page', String(totalPages));
          return next;
        },
        { replace: true }
      );
    }
  }, [state.loading, page, totalPages]);

  const compareLimitReached = selected.length >= MAX_COMPARE_ROOMS;

  return (
    <DetailPrototypeShell className="prototype-search nh-favorites-shell">
      <main className={`nh-fav-page container${selected.length ? ' has-comparison-selection' : ''}`}>
        {/* 3.1 Compact Page Header */}
        <header className="nh-fav-header">
          <div className="nh-fav-header-copy">
            <div className="nh-fav-title-row">
              <h1>Phòng yêu thích</h1>
              {!state.loading && !state.error && (
                <span className="nh-fav-total-badge" aria-label={`Tổng ${counts.all} loại phòng đã lưu`}>
                  {counts.all} loại phòng
                </span>
              )}
            </div>
            <p className="nh-fav-subtitle">
              Lưu lại các phòng bạn quan tâm và chọn 2–4 phòng để đối chiếu chi phí, diện tích và tiện nghi.
            </p>
          </div>
          <Link className="nh-fav-explore-btn" to={withSearchOrigin('/search', origin)}>
            <Search size={15} aria-hidden="true" />
            <span>Tìm thêm phòng</span>
          </Link>
        </header>

        <FavoriteNotice favorites={favorites} />

        {selection.error && (
          <div className="favorite-notice" role="alert">
            <span>{selection.error}</span>
            <UIButton type="button" className="p-button" onClick={() => updateCompareIds([])}>
              Đặt lại lựa chọn
            </UIButton>
          </div>
        )}

        {/* 3.2 Toolbar (Availability filters + Sort) */}
        {!state.loading && !state.error && state.items.length > 0 && (
          <div className="nh-fav-toolbar">
            <div className="nh-fav-filter-group" role="group" aria-label="Lọc theo tình trạng phòng">
              {AVAILABILITY_FILTERS.map(([key, label]) => {
                const count = counts[key] ?? 0;
                const active = availabilityFilter === key;
                return (
                  <button
                    key={key}
                    type="button"
                    className={`nh-fav-filter-pill${active ? ' is-active' : ''}`}
                    aria-pressed={active}
                    onClick={() => updateToolbarParam('availability', key, 'all')}
                  >
                    <span>{label}</span>
                    <span className="nh-fav-pill-count">{count}</span>
                  </button>
                );
              })}
            </div>

            <div className="nh-fav-sort-box">
              <ArrowUpDown size={14} aria-hidden="true" />
              <label htmlFor="favoritesSortSelect" className="nh-fav-sort-label">
                Sắp xếp:
              </label>
              <select
                id="favoritesSortSelect"
                className="nh-fav-sort-select"
                value={sortBy}
                onChange={event => updateToolbarParam('sort', event.target.value, 'newest')}
              >
                {SORT_OPTIONS.map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Content States */}
        {state.loading && !state.items.length ? (
          <FavoritesSkeletonGrid count={6} />
        ) : state.error ? (
          <section className="nh-fav-state" role="alert">
            <h2>Không thể tải danh sách phòng yêu thích</h2>
            <p>{state.error}</p>
            <button type="button" className="nh-fav-primary-btn" onClick={() => setReload(v => v + 1)}>
              <RotateCcw size={15} aria-hidden="true" />
              <span>Thử lại</span>
            </button>
          </section>
        ) : !state.items.length ? (
          <section className="nh-fav-state">
            <span className="nh-fav-state-icon" aria-hidden="true">
              <Heart size={30} />
            </span>
            <h2>Bạn chưa lưu phòng yêu thích nào</h2>
            <p>
              Nhấn biểu tượng trái tim trên các phòng trọ phù hợp để lưu lại, theo dõi giá và dễ dàng so sánh trước khi đi xem phòng.
            </p>
            <Link className="nh-fav-primary-btn" to={withSearchOrigin('/search', origin)}>
              <Compass size={16} aria-hidden="true" />
              <span>Khám phá phòng</span>
            </Link>
          </section>
        ) : !filteredItems.length ? (
          <section className="nh-fav-state" role="status">
            <span className="nh-fav-state-icon" aria-hidden="true">
              <Search size={28} />
            </span>
            <h2>Không tìm thấy phòng phù hợp bộ lọc</h2>
            <p>
              Hiện không có phòng yêu thích nào thuộc nhóm “
              {AVAILABILITY_FILTERS.find(([key]) => key === availabilityFilter)?.[1]}”.
            </p>
            <button
              type="button"
              className="nh-fav-secondary-btn"
              onClick={() => updateToolbarParam('availability', 'all', 'all')}
            >
              <RotateCcw size={15} aria-hidden="true" />
              <span>Xem tất cả phòng đã lưu</span>
            </button>
          </section>
        ) : (
          <div className="nh-fav-grid" aria-live="polite">
            <AnimatePresence initial={false}>
              {pageItems.map(favorite =>
                favorite.available && favorite.accommodation ? (
                  <RoomFavoriteCard
                    key={favorite.favoriteId}
                    favorite={favorite}
                    origin={origin}
                    compareSelected={selected.includes(favorite.favoriteId)}
                    compareLimitReached={compareLimitReached}
                    removeBusy={favorites.pending.has(favorite.roomTypeId)}
                    onRemoveFavorite={handleRemoveFavorite}
                    onToggleCompare={handleToggleCompare}
                  />
                ) : (
                  <article
                    className="nh-fav-unavailable-card"
                    key={favorite.favoriteId}
                    data-favorite-id={favorite.favoriteId}
                  >
                    <div className="nh-fav-unavailable-icon" aria-hidden="true">
                      <EyeOff size={26} />
                    </div>
                    <h2>Loại phòng không còn được công khai</h2>
                    <p>
                      Phòng này hiện đã ẩn hoặc tạm ngưng hiển thị công khai. Bạn không thể so sánh nhưng vẫn có thể xóa khỏi danh sách yêu thích.
                    </p>
                    <span className="nh-fav-unavailable-date">
                      Đã lưu ngày {new Date(favorite.createdAt).toLocaleDateString('vi-VN')}
                    </span>
                    <button
                      type="button"
                      className="nh-fav-secondary-btn"
                      disabled={favorites.pending.has(favorite.roomTypeId)}
                      onClick={() => handleRemoveFavorite(favorite)}
                    >
                      {favorites.pending.has(favorite.roomTypeId) ? 'Đang xóa...' : 'Bỏ khỏi yêu thích'}
                    </button>
                  </article>
                )
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Pagination */}
        {!state.loading && !state.error && totalPages > 1 && (
          <nav className="nh-fav-pagination" aria-label="Phân trang phòng yêu thích">
            <button
              type="button"
              className="nh-fav-page-btn"
              disabled={safePage <= 1}
              onClick={() => changePage(safePage - 1)}
            >
              ← Trước
            </button>
            {paginationRange(safePage, totalPages).map(val =>
              typeof val === 'number' ? (
                <button
                  type="button"
                  key={val}
                  className={`nh-fav-page-btn${safePage === val ? ' is-current' : ''}`}
                  aria-current={safePage === val ? 'page' : undefined}
                  onClick={() => changePage(val)}
                >
                  {val}
                </button>
              ) : (
                <span className="nh-fav-page-ellipsis" key={val}>
                  …
                </span>
              )
            )}
            <button
              type="button"
              className="nh-fav-page-btn"
              disabled={safePage >= totalPages}
              onClick={() => changePage(safePage + 1)}
            >
              Sau →
            </button>
          </nav>
        )}

        {/* 4. Sticky Compare Bar */}
        <ComparisonBar
          ids={selected}
          items={state.items}
          origin={origin}
          onRemove={favId => updateCompareIds(ids => ids.filter(value => value !== favId))}
          onClear={() => updateCompareIds([])}
        />
      </main>
    </DetailPrototypeShell>
  );
}
