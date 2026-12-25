/*
 * Module Cộng đồng · Modal Chi tiết bài viết dùng chung cho 3 loại bài viết
 * (Nhượng phòng, Tìm người ở ghép, Đồ cũ sinh viên):
 *   - Layout 3 vùng: Header cố định | Body 2 cột (52% ảnh + tác giả | 48% nội dung + tab) | Footer cố định.
 *   - Render bằng React Portal vào document.body, khóa cuộn nền, hỗ trợ ESC / click backdrop / focus trap.
 *   - Đồng bộ nhận diện quảng cáo đang hiệu lực (Cao cấp / Nổi bật / Cơ bản / Thường).
 *   - Đầy đủ Loading skeleton, Error + Thử lại, phân quyền chủ bài viết vs người xem và reset state khi đổi bài.
 */
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Bookmark,
  CalendarDays,
  Flag,
  House,
  MapPin,
  Megaphone,
  MessageCircle,
  MessageSquare,
  Package,
  PackageCheck,
  Pencil,
  Phone,
  RefreshCw,
  Scan,
  Share2,
  Trash2,
  Truck,
  UsersRound,
  X,
} from 'lucide-react';
import { canReportCommunityPost, isOwnCommunityPost } from '../../../services/community.js';
import { detailPhone } from '../../../services/accommodation-detail.js';
import { useToast } from '../../PortalUI.jsx';
import {
  getOwnerAdActionMeta,
  resolveAdPresentation,
} from '../../advertising/AdvertisementTierConfig.js';
import PremiumDecoration from '../../advertising/PremiumDecoration.jsx';
import AdvertisementPurchaseModal from '../../ads/AdvertisementPurchaseModal.jsx';
import PostImageGallery from './PostImageGallery.jsx';
import PostDetailTabs from './PostDetailTabs.jsx';
import {
  extractAuthorProvidedDetails,
  formatDetailPrice,
  formatPostDateShort,
  getMessageAuthorDestination,
  getPostTypeDetailConfig,
  isCommunityPostSaved,
  toggleSavedCommunityPost,
} from './post-detail-config.js';
import '../../../styles/community-post-detail-modal.css';

const CATEGORY_ICONS = {
  House,
  UsersRound,
  Package,
};

const QUICK_ICONS = {
  Scan,
  CalendarDays,
  UsersRound,
  PackageCheck,
  Truck,
};

function CategoryIcon({ name, size = 18 }) {
  const Icon = CATEGORY_ICONS[name] || House;
  return <Icon size={size} strokeWidth={2} aria-hidden="true" />;
}

function QuickFactIcon({ name }) {
  const Icon = QUICK_ICONS[name] || Scan;
  return <Icon size={20} strokeWidth={1.85} aria-hidden="true" />;
}

export default function CommunityPostDetailModal({
  post,
  loading = false,
  error = '',
  onRetry,
  user,
  mine = false,
  reported = false,
  initialTab = 'info',
  commentFocus = null,
  deleting = false,
  onClose,
  onReport,
  onEdit,
  onDelete,
  reportDialogOpen = false,
}) {
  const notify = useToast();
  const navigate = useNavigate();
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);
  const titleId = useId();

  const [activeTab, setActiveTab] = useState(initialTab);
  const [expandedContent, setExpandedContent] = useState(false);
  const [commentCount, setCommentCount] = useState(post?.commentCount ?? 0);
  const [focusCommentSignal, setFocusCommentSignal] = useState(0);
  const [saved, setSaved] = useState(() => isCommunityPostSaved(user?.userId, post?.id));
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [promoteOpen, setPromoteOpen] = useState(false);

  // Reset toàn bộ state cục bộ khi chuyển sang bài viết khác để tránh sót dữ liệu bài cũ
  useEffect(() => {
    setActiveTab(commentFocus ? 'comments' : initialTab);
    setExpandedContent(false);
    setCommentCount(post?.commentCount ?? 0);
    setSaved(isCommunityPostSaved(user?.userId, post?.id));
    setLightboxOpen(false);
    setPromoteOpen(false);
  }, [post?.id, user?.userId, initialTab, Boolean(commentFocus)]);

  // Khóa cuộn trang nền khi modal đang mở & khôi phục vị trí focus khi đóng
  useEffect(() => {
    const previousFocus = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      if (previousFocus && previousFocus.isConnected && typeof previousFocus.focus === 'function') {
        previousFocus.focus();
      }
    };
  }, []);

  // ESC để đóng modal (chỉ khi không có Lightbox / modal báo cáo / modal mua QC đang mở đè) + Focus trap Tab
  useEffect(() => {
    const onKeyDown = event => {
      if (lightboxOpen || reportDialogOpen || promoteOpen) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === 'Tab' && dialogRef.current) {
        const focusables = [
          ...dialogRef.current.querySelectorAll(
            'button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
          ),
        ].filter(el => el.offsetParent !== null);
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, reportDialogOpen, promoteOpen, onClose]);

  const typeConfig = useMemo(() => getPostTypeDetailConfig(post?.type), [post?.type]);
  const ad = useMemo(() => resolveAdPresentation(post), [post]);
  const priceInfo = useMemo(() => formatDetailPrice(post), [post]);
  const details = useMemo(() => (post ? extractAuthorProvidedDetails(post) : null), [post]);

  const isOwner = Boolean(post && isOwnCommunityPost(post, user));
  const ownerAdMeta = useMemo(() => getOwnerAdActionMeta(post), [post]);
  const phoneHref = detailPhone(post?.authorPhone);
  const postedDate = post?.createdAt ? formatPostDateShort(post.createdAt) : '';
  const authorInitials = String(post?.authorName || 'NH').trim().slice(0, 2).toUpperCase();
  const isReported = Boolean(post?.reportedByMe || reported);
  const canReport = Boolean(post && onReport && canReportCommunityPost(post, user));

  const handleShare = useCallback(async () => {
    if (!post?.id) return;
    const shareUrl = `${window.location.origin}/community#post-${post.id}`;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({ title: post.title, url: shareUrl });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      notify?.('Đã sao chép liên kết bài viết để chia sẻ.', 'success');
    } catch (err) {
      if (err?.name !== 'AbortError') {
        notify?.('Không thể sao chép liên kết bài viết.', 'error');
      }
    }
  }, [post?.id, post?.title, notify]);

  const handleToggleSave = useCallback(() => {
    if (!post?.id) return;
    const nextSaved = toggleSavedCommunityPost(user?.userId, post.id);
    setSaved(nextSaved);
    notify?.(
      nextSaved ? 'Đã lưu bài viết.' : 'Đã bỏ lưu bài viết.',
      'success'
    );
  }, [user?.userId, post?.id, notify]);

  const handleWriteCommentClick = useCallback(() => {
    setActiveTab('comments');
    setFocusCommentSignal(v => v + 1);
  }, []);

  const handleMessageAuthor = useCallback(() => {
    if (!post?.authorId) return;
    if (!user) {
      onClose();
      navigate('/login', { state: { from: `/community#post-${post.id}` } });
      return;
    }
    const target = getMessageAuthorDestination(post, user);
    onClose();
    navigate(target);
  }, [post, user, navigate, onClose]);

  const handleOwnerAdClick = useCallback(() => {
    if (ownerAdMeta.mode === 'manage') {
      onClose();
      navigate('/my-advertisements');
      return;
    }
    setPromoteOpen(true);
  }, [ownerAdMeta.mode, navigate, onClose]);

  return createPortal(
    <>
      <div
        className="cmd-backdrop"
        role="presentation"
        onClick={event => {
          if (event.target === event.currentTarget && !lightboxOpen && !reportDialogOpen && !promoteOpen) {
            onClose();
          }
        }}
      >
        <div
          ref={dialogRef}
          className="cmd-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
        >
          {/* 1. HEADER CỐ ĐỊNH */}
          <header className="cmd-header">
            <div className="cmd-header-left">
              <span
                className="cmd-header-icon"
                style={{ backgroundColor: typeConfig.badgeBg, color: typeConfig.badgeColor }}
                aria-hidden="true"
              >
                <CategoryIcon name={typeConfig.iconName} size={22} />
              </span>
              <h2 id={titleId} className="cmd-header-title">Chi tiết bài viết</h2>
            </div>

            <div className="cmd-header-actions">
              {post && (
                <>
                  <button
                    type="button"
                    className="cmd-header-icon-btn"
                    aria-label="Chia sẻ bài viết"
                    title="Chia sẻ bài viết"
                    onClick={() => void handleShare()}
                  >
                    <Share2 size={19} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className={`cmd-header-icon-btn${saved ? ' is-saved' : ''}`}
                    aria-label={saved ? 'Bỏ lưu bài viết' : 'Lưu bài viết'}
                    aria-pressed={saved}
                    title={saved ? 'Đã lưu bài viết' : 'Lưu bài viết'}
                    onClick={handleToggleSave}
                  >
                    <Bookmark size={19} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
                  </button>
                  <span className="cmd-header-sep" aria-hidden="true" />
                </>
              )}
              <button
                ref={closeBtnRef}
                type="button"
                className="cmd-header-icon-btn"
                aria-label="Đóng chi tiết bài viết"
                title="Đóng (Esc)"
                onClick={onClose}
              >
                <X size={21} aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* 2. BODY CHIA 2 CỘT (hoặc Loading / Error) */}
          {loading ? (
            <div className="cmd-body is-skeleton" aria-busy="true" aria-label="Đang tải chi tiết bài viết">
              <div className="cmd-col-left">
                <div className="cmd-skel-box" style={{ aspectRatio: '16 / 10', borderRadius: 14 }} />
                <div className="cmd-thumbs-row">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="cmd-skel-box" style={{ height: 82, borderRadius: 10 }} />
                  ))}
                </div>
                <div className="cmd-skel-box" style={{ height: 56, borderRadius: 12, marginTop: 12 }} />
              </div>
              <div className="cmd-col-right">
                <div className="cmd-skel-box" style={{ width: 132, height: 28, borderRadius: 8 }} />
                <div className="cmd-skel-box" style={{ width: '92%', height: 34, borderRadius: 8 }} />
                <div className="cmd-skel-box" style={{ width: '54%', height: 20, borderRadius: 8 }} />
                <div className="cmd-skel-box" style={{ width: '62%', height: 38, borderRadius: 8 }} />
                <div className="cmd-skel-box" style={{ width: '100%', height: 74, borderRadius: 12 }} />
                <div className="cmd-skel-box" style={{ width: '100%', height: 110, borderRadius: 10 }} />
              </div>
            </div>
          ) : error || !post ? (
            <div className="cmd-state-body" role="alert">
              <AlertCircle size={32} color="#dc2626" aria-hidden="true" />
              <h3>Không thể tải thông tin bài viết</h3>
              <p>{error || 'Bài viết không còn tồn tại hoặc đã bị gỡ.'}</p>
              <div className="cmd-state-actions">
                {onRetry && (
                  <button type="button" className="cmd-btn cmd-btn-outline" onClick={onRetry}>
                    <RefreshCw size={16} aria-hidden="true" />
                    <span>Thử lại</span>
                  </button>
                )}
                <button type="button" className="cmd-btn cmd-btn-primary" onClick={onClose}>
                  Đóng
                </button>
              </div>
            </div>
          ) : (
            <div className="cmd-body">
              {/* CỘT TRÁI (52%): Thư viện ảnh + Thông tin người đăng */}
              <div className="cmd-col-left">
                <PostImageGallery post={post} ad={ad} onLightboxChange={setLightboxOpen} />

                <div className="cmd-author-bar">
                  <div className="cmd-author-meta">
                    <span className="cmd-author-avatar" aria-hidden="true">{authorInitials}</span>
                    <div className="cmd-author-copy">
                      <strong className="cmd-author-name">{post.authorName}</strong>
                      {postedDate && (
                        <span className="cmd-author-date">Đăng ngày {postedDate}</span>
                      )}
                    </div>
                  </div>

                  {isOwner ? (
                    <div className="cmd-owner-quick-actions">
                      {onDelete && (
                        <button
                          type="button"
                          className="cmd-report-btn is-danger"
                          disabled={deleting}
                          onClick={() => onDelete(post)}
                        >
                          <Trash2 size={15} aria-hidden="true" />
                          <span>Xóa</span>
                        </button>
                      )}
                    </div>
                  ) : canReport ? (
                    <button
                      type="button"
                      className="cmd-report-btn"
                      disabled={isReported}
                      onClick={() => onReport(post)}
                    >
                      <Flag size={15} aria-hidden="true" />
                      <span>{isReported ? 'Đã báo cáo' : 'Báo cáo'}</span>
                    </button>
                  ) : null}
                </div>
              </div>

              {/* CỘT PHẢI (48%): Badge, Tiêu đề, Vị trí, Giá, Thông tin nhanh, Tab nội dung */}
              <div className="cmd-col-right">
                {ad.isSponsored && ad.tier === 'PREMIUM' && (
                  <div className="cmd-right-premium-accent" aria-hidden="true">
                    <PremiumDecoration />
                  </div>
                )}

                <div className="cmd-badges-row">
                  <span
                    className="cmd-cat-badge"
                    style={{ backgroundColor: typeConfig.badgeBg, color: typeConfig.badgeColor }}
                  >
                    <CategoryIcon name={typeConfig.iconName} size={15} />
                    <span>{typeConfig.label}</span>
                  </span>
                  {mine && post.statusLabel && (
                    <span className="cmd-status-chip">{post.statusLabel}</span>
                  )}
                </div>

                <h1 className="cmd-post-title">{post.title}</h1>

                {post.location && (
                  <div className="cmd-post-location">
                    <MapPin size={17} aria-hidden="true" />
                    <span>{post.location}</span>
                  </div>
                )}

                <div className="cmd-post-price">
                  <span className="cmd-price-main">{priceInfo.main}</span>
                  {priceInfo.unit && <span className="cmd-price-unit">{priceInfo.unit}</span>}
                </div>

                {/* Khối thông tin nhanh theo loại bài viết (chỉ hiển thị khi có dữ liệu thực tế) */}
                {details && details.quickFacts.length > 0 && (
                  <div
                    className={`cmd-quick-strip${details.quickFacts.length === 1 ? ' is-single' : ''}`}
                    aria-label="Thông tin nhanh"
                  >
                    {details.quickFacts.map(fact => (
                      <div key={fact.key} className="cmd-quick-item">
                        <span className="cmd-quick-icon" aria-hidden="true">
                          <QuickFactIcon name={fact.icon} />
                        </span>
                        <div className="cmd-quick-copy">
                          <span className="cmd-quick-label">{fact.label}</span>
                          <strong className="cmd-quick-value">{fact.value}</strong>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {mine && post.decisionNote && (
                  <div className="cmd-decision-note" role="note">
                    <strong>Ghi chú kiểm duyệt:</strong> {post.decisionNote}
                  </div>
                )}

                {/* Thanh tab nội dung + nội dung cuộn độc lập */}
                {details && (
                  <PostDetailTabs
                    post={post}
                    user={user}
                    typeConfig={typeConfig}
                    details={details}
                    activeTab={activeTab}
                    onSelectTab={setActiveTab}
                    expandedContent={expandedContent}
                    onToggleExpand={() => setExpandedContent(v => !v)}
                    commentCount={commentCount}
                    onCommentCountChange={setCommentCount}
                    commentFocus={commentFocus}
                    focusCommentInputSignal={focusCommentSignal}
                  />
                )}
              </div>
            </div>
          )}

          {/* 3. FOOTER CỐ ĐỊNH */}
          {post && !loading && !error && (
            <footer className="cmd-footer">
              <div className="cmd-footer-left">
                <button
                  type="button"
                  className="cmd-btn cmd-btn-outline cmd-write-comment-btn"
                  disabled={post.status !== 'APPROVED'}
                  onClick={handleWriteCommentClick}
                >
                  <MessageCircle size={17} aria-hidden="true" />
                  <span className="cmd-write-comment-label">Viết bình luận</span>
                </button>
              </div>

              <div className="cmd-footer-right">
                {isOwner ? (
                  <>
                    {onEdit && ['NEED_CHANGES', 'REJECTED', 'PENDING'].includes(post.status) && (
                      <button
                        type="button"
                        className="cmd-btn cmd-btn-outline"
                        onClick={() => {
                          onClose();
                          onEdit(post);
                        }}
                      >
                        <Pencil size={16} aria-hidden="true" />
                        <span>Chỉnh sửa bài viết</span>
                      </button>
                    )}
                    {post.status === 'APPROVED' && (
                      <button
                        type="button"
                        className="cmd-btn cmd-btn-primary"
                        onClick={handleOwnerAdClick}
                      >
                        <Megaphone size={16} aria-hidden="true" />
                        <span>{ownerAdMeta.label}</span>
                      </button>
                    )}
                  </>
                ) : (
                  <>
                    {phoneHref && (
                      <a
                        className="cmd-btn cmd-btn-outline cmd-call-btn"
                        href={`tel:${phoneHref}`}
                      >
                        <Phone size={16} aria-hidden="true" />
                        <span>Gọi {post.authorName}</span>
                      </a>
                    )}
                    {post.authorId && (
                      <button
                        type="button"
                        className="cmd-btn cmd-btn-primary cmd-msg-btn"
                        onClick={handleMessageAuthor}
                      >
                        <MessageSquare size={16} aria-hidden="true" />
                        <span>Nhắn tin</span>
                      </button>
                    )}
                  </>
                )}
              </div>
            </footer>
          )}
        </div>
      </div>

      {promoteOpen && post && (
        <AdvertisementPurchaseModal
          open={promoteOpen}
          onClose={() => setPromoteOpen(false)}
          targetType="COMMUNITY_POST"
          targetId={post.id}
          targetTitle={post.title}
          targetSubtitle={typeConfig.label}
          manageLink="/my-advertisements"
          onCompleted={() => {
            window.dispatchEvent(
              new CustomEvent('hlrcs:community-live', { detail: { type: 'posts', postId: post.id } })
            );
          }}
        />
      )}
    </>,
    document.body
  );
}
