/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Giao diện Cộng đồng Hòa Lạc theo phong cách Modern Marketplace UI:
 *   - Header tinh gọn "Cộng đồng Hòa Lạc" kèm nút "Bài viết của tôi" và "+ Đăng bài".
 *   - Bố cục 2 cột desktop: Danh sách bài viết (77%) | Sidebar thông tin (310px).
 *   - Thanh tìm kiếm + khu vực + sắp xếp trên 1 hàng; bộ lọc danh mục dạng pill phía dưới.
 *   - Bảng tin công khai:
 *       + Tối đa 1 bài Cao cấp (PREMIUM) làm Banner Hero ngang 55/45 ở đầu trang 1.
 *       + Lưới 3 cột thẻ bài viết bên dưới cho bài Cao cấp còn lại, Nổi bật, Cơ bản và bài thường.
 *   - Chế độ "Bài viết của tôi": giữ đầy đủ bảng quản lý trạng thái duyệt, chỉnh sửa, xóa và nút quảng cáo.
 * CommunityPrototype.jsx · F00164 · docs/modules/M08.md.
 */
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUp,
  ArrowUpDown,
  FileText,
  Flag,
  House,
  Layers,
  LoaderCircle,
  MapPin,
  Megaphone,
  Package,
  Plus,
  Search,
  UsersRound,
  X,
} from 'lucide-react';
import { communityApi } from '../services/community.js';
import {
  communityZones,
} from '../services/community-prototype.js';
import { readFeedFilters } from '../services/community-feed.js';
import CommunityPrototypeSidebar from './CommunityPrototypeSidebar.jsx';
import CommunityPostFooter from './CommunityPostFooter.jsx';
import CommunityFeedCard from './CommunityFeedCard.jsx';
import CommunityPremiumPost from './community/CommunityPremiumPost.jsx';
import CommunityPostCard from './community/CommunityPostCard.jsx';
import CommunityPostDetailModal from './community/detail/CommunityPostDetailModal.jsx';
import CommunityReportDialog from './CommunityReportDialog.jsx';
import { splitHeroAndGridItems } from './advertising/AdvertisementTierConfig.js';
import useCommunityLive from './useCommunityLive.js';

const CATEGORY_FILTER_PILLS = [
  { key: 'ALL', label: 'Tất cả', icon: Layers },
  { key: 'ROOM_TRANSFER', label: 'Nhượng phòng', icon: House },
  { key: 'ROOMMATE', label: 'Tìm người ở ghép', icon: UsersRound },
  { key: 'SECOND_HAND', label: 'Đồ cũ sinh viên', icon: Package },
];

const SORT_ITEMS = [
  ['newest', 'Đề xuất'],
  ['oldest', 'Bài đăng cũ nhất'],
  ['price-asc', 'Giá từ thấp đến cao'],
  ['price-desc', 'Giá từ cao đến thấp'],
];

function CommunityFeedSkeleton() {
  return (
    <div className="cm-skel-grid" role="status" aria-label="Đang tải bài viết cộng đồng">
      {[1, 2, 3, 4, 5, 6].map(idx => (
        <div key={idx} className="cm-skel-card" aria-hidden="true">
          <div className="cm-skel-media" />
          <div className="cm-skel-body">
            <div className="cm-skel-line" style={{ width: '58%' }} />
            <div className="cm-skel-line" style={{ width: '88%', height: 18 }} />
            <div className="cm-skel-line" style={{ width: '74%' }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function CommunityPrototype({
  state,
  mine,
  user,
  params,
  setParams,
  onCreate,
  onEdit,
  onDelete,
  deleting,
}) {
  const navigate = useNavigate();
  const route = useLocation();
  const posts = state.data || [];
  const { category, q, location, sort } = readFeedFilters(params);
  const focusedId = Number(route.hash.match(/^#post-(\d+)$/)?.[1]);
  const notificationComment = Number(params.get('comment'));
  const commentFocus =
    notificationComment > 0
      ? {
          commentId: notificationComment,
          rootId: Number(params.get('root')),
          page: Math.max(0, Number(params.get('commentPage')) || 0),
        }
      : null;
  const sharedScope = `${mine}:${user?.userId ?? ''}:${focusedId}`;
  const [shared, setShared] = useState(null);
  const [sharedRevision, setSharedRevision] = useState(0);
  useCommunityLive(
    'posts',
    () => {
      if (focusedId) setSharedRevision(value => value + 1);
    },
    focusedId || null
  );

  const selected =
    posts.find(post => post.id === focusedId) ||
    (shared?.scope === sharedScope ? shared.post : null);
  const notificationTarget = params.has('notification') && focusedId > 0;
  const visiblePosts =
    notificationTarget && selected && !posts.some(post => post.id === focusedId)
      ? [selected, ...posts]
      : posts;

  useEffect(() => {
    if (!notificationTarget || !selected || commentFocus) return;
    const target = document.getElementById(`post-${focusedId}`);
    target?.scrollIntoView({ block: 'center' });
    target?.focus({ preventScroll: true });
  }, [notificationTarget, selected?.id, route.key]);

  const sentinel = useRef(null);
  const loadMore = useRef(state.loadMore);
  loadMore.current = state.loadMore;

  const [showBackToTop, setShowBackToTop] = useState(false);
  const [mineCount, setMineCount] = useState(null);
  const [reportPost, setReportPost] = useState(null);
  const [reportedPostIds, setReportedPostIds] = useState(() => new Set());
  const [detailInitialTab, setDetailInitialTab] = useState('info');
  const [sharedLoading, setSharedLoading] = useState(false);

  useEffect(() => setReportedPostIds(new Set()), [user?.userId]);

  useEffect(() => {
    const update = () => setShowBackToTop(window.scrollY > 400);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  useEffect(() => {
    if (!params.has('page') && !params.has('count')) return;
    const next = new URLSearchParams(params);
    next.delete('page');
    next.delete('count');
    setParams(next, { replace: true });
  }, [params, setParams]);

  useEffect(() => {
    if (
      !state.hasMore ||
      state.loading ||
      state.loadingMore ||
      state.moreError ||
      !sentinel.current ||
      typeof IntersectionObserver === 'undefined'
    ) {
      return undefined;
    }
    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) loadMore.current();
      },
      { rootMargin: '400px' }
    );
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [state.hasMore, state.loading, state.loadingMore, state.moreError, posts.length]);

  useEffect(() => {
    if (!focusedId || posts.some(post => post.id === focusedId)) {
      setSharedLoading(false);
      return undefined;
    }
    const controller = new AbortController();
    setSharedLoading(true);
    setShared(current =>
      current?.scope === sharedScope ? current : { scope: sharedScope, post: null, error: '' }
    );
    communityApi
      .feedPost(focusedId, mine, controller.signal)
      .then(post => {
        if (!controller.signal.aborted) {
          setShared({ scope: sharedScope, post, error: '' });
          setSharedLoading(false);
        }
      })
      .catch(error => {
        if (!controller.signal.aborted) {
          setShared(current => ({
            scope: sharedScope,
            post: error.status === 404 ? null : current?.scope === sharedScope ? current.post : null,
            error: error.message,
          }));
          setSharedLoading(false);
        }
      });
    return () => controller.abort();
  }, [sharedScope, sharedRevision, posts.some(post => post.id === focusedId)]);

  useEffect(() => {
    document.title = 'Cộng đồng Hòa Lạc | NestHub';
  }, []);

  useEffect(() => {
    if (!user) {
      setMineCount(null);
      return undefined;
    }
    if (mine) {
      setMineCount(state.counts?.ALL ?? null);
      return undefined;
    }
    const controller = new AbortController();
    setMineCount(null);
    communityApi
      .mineCount(controller.signal)
      .then(count => {
        if (!controller.signal.aborted) setMineCount(count);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [user?.userId, mine, state.data]);

  function change(values) {
    const next = new URLSearchParams(params);
    next.delete('count');
    for (const [key, value] of Object.entries(values)) {
      if (
        !value ||
        value === 'all' ||
        value === 'ALL' ||
        value === 'newest' ||
        (key === 'page' && value === 1)
      ) {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    }
    if (!('page' in values)) next.delete('page');
    setParams(next, { replace: Object.keys(values).length === 1 && 'q' in values });
  }

  function scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }

  function reset() {
    setParams(mine ? { view: 'mine' } : {});
  }

  function myPosts() {
    if (!user) navigate('/login', { state: { from: '/community?view=mine' } });
    else if (mine) setParams({});
    else setParams({ view: 'mine' });
  }

  function openPostDetail(post, focusComments = false) {
    setDetailInitialTab(focusComments ? 'comments' : 'info');
    navigate({ pathname: route.pathname, search: route.search, hash: `#post-${post.id}` });
  }

  function closeDetail() {
    setDetailInitialTab('info');
    navigate({ pathname: route.pathname, search: route.search, hash: '' }, { replace: true });
  }

  const filtersActive = Boolean(q || location !== 'all' || category !== 'ALL');
  const hasSponsoredPosts = !mine && visiblePosts.some(p => Boolean(p.isSponsored ?? p.sponsored));

  // Tách tối đa 1 bài Cao cấp (PREMIUM) làm Banner Hero lớn ở đầu trang công khai; không lặp trong lưới 3 cột
  const { heroItem: premiumHeroPost, gridItems: gridCommunityPosts } = splitHeroAndGridItems(
    visiblePosts,
    { allowHero: !mine }
  );

  return (
    <div className="cm-page-shell">
      <div className="cm-container">
        {/* Header trang gọn gàng: "Cộng đồng Hòa Lạc" + "Bài viết của tôi" + "+ Đăng bài" */}
        <header className="cm-header">
          <h1 className="cm-header-title">Cộng đồng Hòa Lạc</h1>
          <div className="cm-header-actions">
            <button
              type="button"
              id="btnQuickMyPosts"
              className={`cm-btn cm-btn-outline${mine ? ' is-active' : ''}`}
              onClick={myPosts}
            >
              <FileText size={17} aria-hidden="true" />
              <span>
                Bài viết của tôi{user && mineCount != null ? ` (${mineCount})` : ''}
              </span>
            </button>
            <button
              type="button"
              id="btnOpenCreateModal"
              className="cm-btn cm-btn-primary"
              onClick={onCreate}
            >
              <Plus size={18} strokeWidth={2.4} aria-hidden="true" />
              <span>Đăng bài</span>
            </button>
          </div>
        </header>

        {shared?.scope === sharedScope && shared.error && (
          <div className="community-background-status community-background-status--error" role="alert">
            <span>{shared.error}</span>
            <button type="button" onClick={closeDetail}>Đóng</button>
          </div>
        )}

        {/* Bố cục 2 cột: Trái 77% (Bộ lọc + Banner Cao cấp + Lưới 3 cột) | Phải 310px (Sidebar) */}
        <main className="cm-layout">
          <section
            className="cm-main-col"
            aria-label={mine ? 'Bài viết của tôi' : 'Bài viết công khai'}
            aria-busy={state.loading || state.refreshing}
          >
            {/* Thanh tìm kiếm + khu vực + sắp xếp trên 1 hàng */}
            <div className="cm-toolbar-row" role="region" aria-label="Tìm kiếm và sắp xếp bài viết">
              <div className="cm-search-box">
                <div className="cm-search-field">
                  <Search size={18} aria-hidden="true" />
                  <label className="community-sr-only" htmlFor="communitySearchInput">
                    Tìm kiếm bài viết
                  </label>
                  <input
                    type="search"
                    id="communitySearchInput"
                    maxLength={200}
                    value={q}
                    onChange={e => change({ q: e.target.value })}
                    placeholder="Tìm theo tiêu đề, nội dung, tác giả..."
                  />
                  {q && (
                    <button
                      type="button"
                      className="cm-search-clear"
                      aria-label="Xóa tìm kiếm"
                      onClick={() => change({ q: '' })}
                    >
                      <X size={14} aria-hidden="true" />
                    </button>
                  )}
                </div>

                <div className="cm-search-divider" aria-hidden="true" />

                <div className="cm-zone-select-wrap">
                  <MapPin size={16} aria-hidden="true" />
                  <label className="community-sr-only" htmlFor="communityLocationFilter">
                    Khu vực
                  </label>
                  <select
                    id="communityLocationFilter"
                    value={location}
                    onChange={e => change({ location: e.target.value })}
                  >
                    {communityZones.map(([key, label]) => (
                      <option key={key} value={key}>
                        {key === 'all' ? 'Tất cả khu vực' : label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <label className="cm-sort-box">
                <ArrowUpDown size={16} aria-hidden="true" />
                <span className="community-sr-only">Sắp xếp</span>
                <select
                  id="communitySortSelect"
                  value={sort}
                  onChange={e => change({ sort: e.target.value })}
                >
                  {SORT_ITEMS.map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Bộ lọc danh mục dạng pill gọn gàng */}
            <div className="cm-cat-pills" id="categoryTabs" role="group" aria-label="Chuyên mục cộng đồng">
              {CATEGORY_FILTER_PILLS.map(pill => {
                const Icon = pill.icon;
                const active = !mine && category === pill.key;
                return (
                  <button
                    key={pill.key}
                    type="button"
                    className={`cm-cat-pill-btn${active ? ' is-active' : ''}`}
                    aria-pressed={active}
                    onClick={() => change({ view: '', category: pill.key })}
                  >
                    <Icon size={15} aria-hidden="true" />
                    <span>{pill.label}</span>
                  </button>
                );
              })}
              {filtersActive && (
                <button
                  type="button"
                  className="cm-cat-pill-btn"
                  onClick={reset}
                  style={{ borderStyle: 'dashed', color: '#0f766e' }}
                >
                  <X size={14} aria-hidden="true" />
                  <span>Xóa lọc</span>
                </button>
              )}
            </div>

            {/* Thanh chú thích ưu tiên tài trợ & liên kết quản lý cá nhân */}
            {(hasSponsoredPosts || user) && (
              <div className="cm-submeta-bar">
                <span>
                  {hasSponsoredPosts
                    ? 'Bài viết được tài trợ được ưu tiên hiển thị.'
                    : mine
                    ? 'Đang xem danh sách bài viết của bạn.'
                    : ''}
                </span>
                {user && (
                  <div className="cm-submeta-links">
                    <Link className="cm-submeta-link" to="/my-advertisements">
                      <Megaphone size={14} aria-hidden="true" />
                      <span>Quảng cáo của tôi</span>
                    </Link>
                    <Link className="cm-submeta-link" to="/community/reports">
                      <Flag size={14} aria-hidden="true" />
                      <span>Báo cáo của tôi</span>
                    </Link>
                  </div>
                )}
              </div>
            )}

            {state.refreshing && (
              <p className="community-background-status" role="status">
                <LoaderCircle className="spin" size={16} /> Đang cập nhật dữ liệu mới...
              </p>
            )}

            {state.refreshError && (
              <div className="community-background-status community-background-status--error" role="alert">
                <span>Không thể cập nhật dữ liệu mới: {state.refreshError}</span>
                <button type="button" onClick={state.reload}>Thử lại</button>
              </div>
            )}

            {state.loading ? (
              <CommunityFeedSkeleton />
            ) : state.error ? (
              <div className="community-empty-state" role="alert">
                <h2>Không thể tải bài viết</h2>
                <p>{state.error}</p>
                <button type="button" className="btn-empty-reset" onClick={state.reload}>
                  Thử lại
                </button>
              </div>
            ) : !visiblePosts.length ? (
              <div className="community-empty-state" role="status">
                <div className="empty-icon-box">
                  <Search size={42} />
                </div>
                <h2 className="empty-title">Không tìm thấy bài viết phù hợp</h2>
                <p className="empty-desc">
                  {mine
                    ? 'Bạn chưa có bài viết phù hợp trong danh mục này.'
                    : 'Không có bài viết nào khớp với bộ lọc hiện tại. Thử đổi từ khóa hoặc chọn danh mục khác.'}
                </p>
                <div className="empty-actions">
                  {filtersActive && (
                    <button type="button" className="btn-empty-reset" onClick={reset}>
                      Xóa bộ lọc
                    </button>
                  )}
                  <button type="button" className="cm-btn cm-btn-primary" onClick={onCreate}>
                    <Plus size={16} aria-hidden="true" />
                    <span>Đăng bài mới</span>
                  </button>
                </div>
              </div>
            ) : mine ? (
              /* Chế độ quản lý "Bài viết của tôi": giữ đầy đủ trạng thái duyệt, chỉnh sửa và nút Quảng cáo */
              <div className="community-feed-list" id="communityFeedList" tabIndex={-1} aria-label="Bài viết của tôi">
                {visiblePosts.map(post => {
                  const isReported = Boolean(post.reportedByMe || reportedPostIds.has(post.id));
                  return (
                    <CommunityFeedCard
                      key={post.id}
                      post={post}
                      showStatus
                      reported={isReported}
                      focused={notificationTarget && post.id === focusedId}
                    >
                      {post.status === 'NEED_CHANGES' && (
                        <section className="community-revision-note" aria-label="Yêu cầu chỉnh sửa từ nhân viên">
                          <strong>Nhân viên yêu cầu chỉnh sửa</strong>
                          <p>{post.decisionNote || 'Vui lòng kiểm tra và cập nhật lại nội dung bài viết.'}</p>
                          <button type="button" className="btn-view-detail" onClick={() => onEdit(post)}>
                            Chỉnh sửa và gửi duyệt lại
                          </button>
                        </section>
                      )}
                      {post.status === 'REJECTED' && (
                        <p className="community-rejected-note">
                          Lý do từ chối: {post.decisionNote || 'Nội dung không phù hợp tiêu chuẩn cộng đồng.'}
                        </p>
                      )}
                      <CommunityPostFooter
                        key={notificationTarget && post.id === focusedId ? route.key : post.id}
                        post={post}
                        reported={isReported}
                        focus={notificationTarget && post.id === focusedId ? commentFocus : null}
                        deleting={deleting}
                        onDelete={() => onDelete(post)}
                        onReport={setReportPost}
                      />
                    </CommunityFeedCard>
                  );
                })}
              </div>
            ) : (
              /* Bảng tin công khai: tối đa 1 Banner Cao cấp ở trên + Lưới 3 cột bên dưới */
              <div id="communityFeedList" tabIndex={-1} aria-label="Danh sách bài viết cộng đồng">
                {premiumHeroPost && (
                  <CommunityPremiumPost
                    key={`hero-${premiumHeroPost.id}`}
                    post={premiumHeroPost}
                    user={user}
                    reported={Boolean(premiumHeroPost.reportedByMe || reportedPostIds.has(premiumHeroPost.id))}
                    focused={notificationTarget && premiumHeroPost.id === focusedId}
                    deleting={deleting}
                    onOpenPost={p => openPostDetail(p, false)}
                    onOpenComments={p => openPostDetail(p, true)}
                    onDelete={onDelete}
                    onReport={setReportPost}
                  />
                )}

                {gridCommunityPosts.length > 0 && (
                  <div className="cm-post-grid">
                    {gridCommunityPosts.map(post => {
                      const isReported = Boolean(post.reportedByMe || reportedPostIds.has(post.id));
                      return (
                        <CommunityPostCard
                          key={post.id}
                          post={post}
                          user={user}
                          reported={isReported}
                          focused={notificationTarget && post.id === focusedId}
                          deleting={deleting}
                          onOpenPost={p => openPostDetail(p, false)}
                          onOpenComments={p => openPostDetail(p, true)}
                          onDelete={onDelete}
                          onReport={setReportPost}
                        />
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            <div ref={sentinel} className="community-feed-load-more" aria-busy={state.loadingMore}>
              {state.loadingMore && (
                <p role="status">
                  <LoaderCircle size={18} className="spin" aria-hidden="true" /> Đang tải thêm bài viết...
                </p>
              )}
              {state.moreError && <p role="alert">{state.moreError}</p>}
              {!state.loading && state.hasMore && (
                <button
                  type="button"
                  className="p-button"
                  disabled={state.loadingMore}
                  onClick={state.loadMore}
                >
                  {state.moreError ? 'Thử tải lại' : 'Tải thêm bài viết'}
                </button>
              )}
              {!state.loading && !state.error && !state.hasMore && posts.length > 0 && (
                <p role="status">Bạn đã xem hết bài viết phù hợp.</p>
              )}
            </div>
          </section>

          <CommunityPrototypeSidebar
            activeZone={location}
            onZone={value => change({ location: value })}
          />
        </main>
      </div>

      {showBackToTop && (
        <button
          type="button"
          className="community-back-to-top"
          aria-label="Cuộn lên đầu trang"
          title="Cuộn lên đầu trang"
          onClick={scrollToTop}
        >
          <ArrowUp size={22} aria-hidden="true" />
        </button>
      )}

      {reportPost && (
        <CommunityReportDialog
          post={reportPost}
          user={user}
          onReported={id => setReportedPostIds(prev => new Set(prev).add(id))}
          onClose={() => setReportPost(null)}
        />
      )}

      {/* Modal chi tiết bài viết 2 cột dùng chung cho cả 3 loại bài viết */}
      {!notificationTarget && focusedId > 0 && (
        <CommunityPostDetailModal
          post={selected}
          loading={sharedLoading && !selected}
          error={shared?.scope === sharedScope ? shared.error : ''}
          onRetry={() => setSharedRevision(v => v + 1)}
          user={user}
          mine={mine}
          reported={Boolean(selected && (selected.reportedByMe || reportedPostIds.has(selected.id)))}
          initialTab={detailInitialTab}
          commentFocus={commentFocus}
          deleting={deleting}
          reportDialogOpen={Boolean(reportPost)}
          onClose={closeDetail}
          onReport={setReportPost}
          onEdit={onEdit}
          onDelete={post => {
            closeDetail();
            onDelete(post);
          }}
        />
      )}
    </div>
  );
}
