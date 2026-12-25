/*
 * Module Cộng đồng · Banner Cao cấp (Featured Hero Card) cho bài viết mua gói Cao cấp (PREMIUM).
 * Bố cục ngang 55% ảnh (có điều hướng ảnh + bộ đếm 1/N + mở trình xem ảnh lớn) | 45% thông tin nổi bật.
 * Chỉ hiển thị tối đa 1 bài trên trang 1 (luân phiên công bằng mỗi 30 phút từ Backend).
 */
import { useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  House,
  Image as ImageIcon,
  MapPin,
  MessageCircle,
  Package,
  UsersRound,
} from 'lucide-react';
import PremiumHeroCard from '../advertising/PremiumHeroCard.jsx';
import { resolveAdPresentation } from '../advertising/AdvertisementTierConfig.js';
import { useAdImpression } from '../ads/SponsoredBadge.jsx';
import { advertisementApi } from '../../services/advertisements.js';
import CommunityImageViewer, { useCommunityImage } from '../CommunityImageViewer.jsx';
import CommunityPostCardMenu from './CommunityPostCardMenu.jsx';

function CategoryIcon({ type, size = 14 }) {
  if (type === 'ROOM_TRANSFER') return <House size={size} aria-hidden="true" />;
  if (type === 'ROOMMATE') return <UsersRound size={size} aria-hidden="true" />;
  return <Package size={size} aria-hidden="true" />;
}

function formatCompactCommunityTime(createdAt) {
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return '';
  const now = new Date();
  const sameDay =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();
  const timeStr = date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  if (sameDay) return timeStr;
  return `${date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })} · ${timeStr}`;
}

function HeroPhotoFrame({ post, images, activeIdx, onStep, onOpenViewer }) {
  const activeImg = images[activeIdx] || null;
  const photo = useCommunityImage(post.id, activeImg?.id);

  if (!activeImg) {
    return (
      <div className={`cm-card-noimage cm-noimage--${post.type || 'DEFAULT'}`}>
        <CategoryIcon type={post.type} size={38} />
        <span>{post.typeLabel || 'Bài viết cộng đồng'}</span>
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        className="cm-hero-photo-btn"
        aria-label={`Xem ảnh ${activeImg.fileName || post.title}`}
        onClick={() => onOpenViewer(photo.url)}
      >
        {photo.url ? (
          <img
            src={photo.url}
            alt={activeImg.fileName || post.title}
            decoding="async"
            onError={photo.fail}
          />
        ) : (
          <span className="cm-photo-fallback" role="status">
            {photo.loading ? 'Đang tải ảnh...' : 'Chưa tải được ảnh'}
          </span>
        )}
      </button>

      {images.length > 1 && (
        <>
          <button
            type="button"
            className="nh-admedia-nav is-prev"
            aria-label="Ảnh trước"
            onClick={e => {
              e.stopPropagation();
              onStep(-1);
            }}
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="nh-admedia-nav is-next"
            aria-label="Ảnh tiếp theo"
            onClick={e => {
              e.stopPropagation();
              onStep(1);
            }}
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
          <span className="nh-admedia-count" aria-label={`Ảnh ${activeIdx + 1} trên ${images.length}`}>
            <ImageIcon size={13} aria-hidden="true" />
            <span>{activeIdx + 1}/{images.length}</span>
          </span>
        </>
      )}
    </>
  );
}

export default function CommunityPremiumPost({
  post,
  user,
  reported = false,
  focused = false,
  deleting = false,
  onOpenPost,
  onOpenComments,
  onDelete,
  onReport,
}) {
  const cardRef = useRef(null);
  const [photoIdx, setPhotoIdx] = useState(0);
  const [viewerState, setViewerState] = useState(null);

  const ad = resolveAdPresentation(post);
  const images = Array.isArray(post.images) ? post.images : [];
  const safeIdx = images.length > 0 ? Math.min(photoIdx, images.length - 1) : 0;

  useAdImpression(cardRef, {
    campaignId: ad.campaignId,
    enabled: Boolean(ad.isSponsored && ad.campaignId),
    placementCode: 'COMMUNITY_FEED',
  });

  const trackClick = eventType => {
    if (ad.isSponsored && ad.campaignId) {
      void advertisementApi.trackEvent({
        campaignId: ad.campaignId,
        eventType,
        placementCode: 'COMMUNITY_FEED',
      });
    }
  };

  const authorInitials = String(post.authorName || 'NH').trim().slice(0, 1).toUpperCase();
  const timeLabel = formatCompactCommunityTime(post.createdAt);

  return (
    <>
      <PremiumHeroCard
        ad={ad}
        cardRef={cardRef}
        id={`post-${post.id}`}
        dataId={post.id}
        tabIndex={focused ? -1 : undefined}
        className={`cm-premium-hero${focused ? ' cn-focused-post' : ''}`}
        media={
          <HeroPhotoFrame
            post={post}
            images={images}
            activeIdx={safeIdx}
            onStep={delta => setPhotoIdx(prev => (prev + delta + images.length) % images.length)}
            onOpenViewer={initialUrl => setViewerState({ index: safeIdx, initialUrl })}
          />
        }
      >
        <div className="cm-hero-author-row">
          <div className="cm-hero-author-left">
            <span className="cm-avatar is-hero" aria-hidden="true">{authorInitials}</span>
            <span className="cm-author-name">{post.authorName}</span>
            {timeLabel && (
              <>
                <span className="cm-dot" aria-hidden="true">·</span>
                <time className="cm-time" dateTime={post.createdAt}>{timeLabel}</time>
              </>
            )}
          </div>
          <CommunityPostCardMenu
            post={post}
            user={user}
            reported={reported}
            deleting={deleting}
            onDelete={onDelete}
            onReport={onReport}
          />
        </div>

        <div className="cm-hero-cat-row">
          <span className="cm-cat-pill" data-category={post.type}>
            <CategoryIcon type={post.type} size={14} />
            <span>{post.typeLabel}</span>
          </span>
        </div>

        <h2 className="cm-hero-title">
          <button
            type="button"
            className="cm-title-trigger"
            onClick={() => {
              trackClick('CLICK');
              onOpenPost(post);
            }}
          >
            {post.title}
          </button>
        </h2>

        {post.location && (
          <div className="cm-hero-location">
            <MapPin size={15} aria-hidden="true" />
            <span>{post.location}</span>
          </div>
        )}

        {post.priceDisplay && (
          <div className="cm-hero-price">{post.priceDisplay}</div>
        )}

        <div className="cm-hero-actions">
          <button
            type="button"
            className="cm-hero-comment-btn"
            onClick={() => {
              trackClick('CLICK');
              onOpenComments(post);
            }}
          >
            <MessageCircle size={18} aria-hidden="true" />
            <span>
              Bình luận{post.commentCount > 0 ? ` (${post.commentCount})` : ''}
            </span>
          </button>

          <button
            type="button"
            className="cm-hero-view-btn"
            onClick={() => {
              trackClick('DETAIL_VIEW');
              onOpenPost(post);
            }}
          >
            <span>Xem bài viết</span>
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </div>
      </PremiumHeroCard>

      {viewerState && images.length > 0 && (
        <CommunityImageViewer
          postId={post.id}
          images={images}
          initialIndex={viewerState.index}
          initialUrl={viewerState.initialUrl}
          onClose={() => setViewerState(null)}
        />
      )}
    </>
  );
}
