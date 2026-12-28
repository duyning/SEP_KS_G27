/*
 * Module Cộng đồng · Thẻ bài viết trong lưới 3 cột hỗ trợ đủ 4 cấp độ (Cao cấp phụ / Nổi bật / Cơ bản / Thường).
 * Tối giản, hiện đại, mở chi tiết khi nhấn vào card; nút Bình luận và menu 3 chấm chặn nổi bọt sự kiện.
 * Nếu bài không có ảnh -> dùng bố cục ưu tiên văn bản kèm nền danh mục nhẹ (không chèn ảnh giả).
 */
import { useRef } from 'react';
import {
  Flag,
  House,
  Image as ImageIcon,
  MapPin,
  MessageCircle,
  Package,
  UsersRound,
} from 'lucide-react';
import SponsoredCard from '../advertising/SponsoredCard.jsx';
import SponsoredTierBadge from '../advertising/SponsoredTierBadge.jsx';
import { resolveAdPresentation } from '../advertising/AdvertisementTierConfig.js';
import { useAdImpression } from '../ads/SponsoredBadge.jsx';
import { advertisementApi } from '../../services/advertisements.js';
import { useCommunityImage } from '../CommunityImageViewer.jsx';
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
  return `${date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })} ${timeStr}`;
}

function CardCoverPhoto({ postId, image, alt }) {
  const photo = useCommunityImage(postId, image.id);
  if (!photo.url) {
    return (
      <span className="cm-photo-fallback" role="status">
        {photo.loading ? 'Đang tải ảnh...' : 'Ảnh bài viết'}
      </span>
    );
  }
  return <img src={photo.url} alt={alt} decoding="async" onError={photo.fail} />;
}

export default function CommunityPostCard({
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
  const ad = resolveAdPresentation(post);
  const images = Array.isArray(post.images) ? post.images : [];
  const firstImage = images[0] || null;
  const isReported = Boolean(post.reportedByMe || reported);
  const authorInitials = String(post.authorName || 'NH').trim().slice(0, 1).toUpperCase();
  const timeLabel = formatCompactCommunityTime(post.createdAt);

  useAdImpression(cardRef, {
    campaignId: ad.campaignId,
    enabled: Boolean(ad.isSponsored && ad.campaignId),
    placementCode: 'COMMUNITY_FEED',
  });

  const handleCardOpen = () => {
    if (ad.isSponsored && ad.campaignId) {
      void advertisementApi.trackEvent({
        campaignId: ad.campaignId,
        eventType: 'CLICK',
        placementCode: 'COMMUNITY_FEED',
      });
    }
    onOpenPost(post);
  };

  return (
    <SponsoredCard
      ad={ad}
      cardRef={cardRef}
      id={`post-${post.id}`}
      dataId={post.id}
      tabIndex={focused ? -1 : undefined}
      className={`cm-grid-card${!firstImage ? ' is-text-first' : ''}${focused ? ' cn-focused-post' : ''}${isReported ? ' is-reported' : ''}`}
      onClick={handleCardOpen}
    >
      {firstImage ? (
        <div className="cm-card-media">
          <CardCoverPhoto postId={post.id} image={firstImage} alt={post.title} />
          {ad.isSponsored && <SponsoredTierBadge ad={ad} size="card" className="nh-adbadge--overlay" />}
          {images.length > 1 && (
            <span className="nh-admedia-count" aria-hidden="true">
              <ImageIcon size={12} />
              <span>1/{images.length}</span>
            </span>
          )}
        </div>
      ) : (
        <div className={`cm-card-text-banner cm-noimage--${post.type || 'DEFAULT'}`}>
          <span className="cm-cat-pill" data-category={post.type}>
            <CategoryIcon type={post.type} size={13} />
            <span>{post.typeLabel}</span>
          </span>
          {ad.isSponsored && <SponsoredTierBadge ad={ad} size="card" />}
        </div>
      )}

      <div className="cm-card-body">
        <div className="cm-card-meta-row">
          <div className="cm-card-author">
            <span className="cm-avatar" aria-hidden="true">{authorInitials}</span>
            <span className="cm-author-name" title={post.authorName}>{post.authorName}</span>
            {timeLabel && (
              <>
                <span className="cm-dot" aria-hidden="true">·</span>
                <time className="cm-time" dateTime={post.createdAt}>{timeLabel}</time>
              </>
            )}
          </div>

          <div className="cm-card-quick-actions" onClick={e => e.stopPropagation()}>
            <button
              type="button"
              className="cm-icon-btn"
              aria-label={`Bình luận bài viết ${post.title} (${post.commentCount || 0})`}
              title={`${post.commentCount || 0} bình luận`}
              onClick={() => onOpenComments(post)}
            >
              <MessageCircle size={17} aria-hidden="true" />
              {post.commentCount > 0 && <span className="cm-icon-count">{post.commentCount}</span>}
            </button>
            <CommunityPostCardMenu
              post={post}
              user={user}
              reported={isReported}
              deleting={deleting}
              onDelete={onDelete}
              onReport={onReport}
            />
          </div>
        </div>

        <h2 className="cm-card-title" title={post.title}>
          <button
            type="button"
            className="cm-title-trigger"
            onClick={e => {
              e.stopPropagation();
              handleCardOpen();
            }}
          >
            {post.title}
          </button>
        </h2>

        {post.content && <p className="cm-card-excerpt">{post.content}</p>}

        <div className="cm-card-foot-facts">
          {post.priceDisplay && <span className="cm-card-price">{post.priceDisplay}</span>}
          {post.location && (
            <span className="cm-card-location" title={post.location}>
              <MapPin size={13} aria-hidden="true" />
              <span>{post.location}</span>
            </span>
          )}
          {isReported && (
            <span className="community-reported-badge">
              <Flag size={11} aria-hidden="true" />
              Đã báo cáo
            </span>
          )}
        </div>
      </div>
    </SponsoredCard>
  );
}
