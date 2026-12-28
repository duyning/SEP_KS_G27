/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Thẻ bài viết cộng đồng hỗ trợ phân cấp nổi bật theo từng gói quảng cáo (đồng bộ với Dịch vụ):
 *   - GOLD    (Cao cấp): viền vàng kim 2px (#F59E0B), nền gradient vàng kem, bóng vàng, huy hiệu Crown "Tài trợ · Cao cấp"
 *   - PURPLE  (Nổi bật): viền tím 1.5px (#9333EA), nền trắng pha tím nhẹ, bóng tím, huy hiệu Star "Tài trợ · Nổi bật"
 *   - TEAL    (Cơ bản):  viền xanh teal 1.5px (#0D9488), nền trắng pha mint nhẹ, huy hiệu Megaphone "Tài trợ · Cơ bản"
 *   - DEFAULT (Thường):  nền trắng đơn giản, không có huy hiệu hay hiệu ứng quảng cáo
 * CommunityFeedCard.jsx · F00150 · docs/modules/M08.md.
 */
import { useRef, useState } from 'react';
import { Crown, Flag, MapPin, Megaphone, Phone, Star } from 'lucide-react';
import { communityCategories } from '../services/community-prototype.js';
import StatusBadge from './common/StatusBadge.jsx';
import CommunityPostMedia from './CommunityPostMedia.jsx';
import CommunityPostDescription from './CommunityPostDescription.jsx';
import CommunityPostContactLinks from './CommunityPostContactLinks.jsx';
import CommunityPhoneDialog from './CommunityPhoneDialog.jsx';
import { useAdImpression } from './ads/SponsoredBadge.jsx';
import { advertisementApi } from '../services/advertisements.js';
import { resolveServiceAdTier } from '../services/service-ad-tier.js';

const badges = {
  ROOM_TRANSFER: 'badge-transfer',
  ROOMMATE: 'badge-roommate',
  SECOND_HAND: 'badge-secondhand',
};

function renderCommunityAdIcon(iconName) {
  if (iconName === 'Crown') return <Crown size={14} strokeWidth={2.3} aria-hidden="true" />;
  if (iconName === 'Star') return <Star size={14} strokeWidth={2.2} fill="currentColor" aria-hidden="true" />;
  return <Megaphone size={14} strokeWidth={2.2} aria-hidden="true" />;
}

export function CommunityCategoryBadge({ post, className }) {
  const category = communityCategories.find(([key]) => key === post.type);
  return (
    <span data-category={post.type} className={className || `post-cat-badge ${badges[post.type]}`}>
      <span aria-hidden="true">{category?.[1]}</span> <span>{post.typeLabel}</span>
    </span>
  );
}

export default function CommunityFeedCard({ post, showStatus = false, children, focused = false, reported = false }) {
  const cardRef = useRef(null);
  const [contactPhone, setContactPhone] = useState(null);
  const isReported = Boolean(post.reportedByMe || reported);
  const hasMedia = Boolean(post.images?.length || post.videos?.length);

  // Đọc cấp độ quảng cáo thật từ API (GOLD / PURPLE / TEAL) — tuyệt đối không hardcode tên gói hay giá
  const adTier = resolveServiceAdTier(post);
  const isSponsored = Boolean(adTier);
  const campaignId = adTier?.campaignId ?? null;
  const tierCardClass =
    adTier?.style === 'GOLD'
      ? ' community-feed-card--ad-gold'
      : adTier?.style === 'PURPLE'
      ? ' community-feed-card--ad-purple'
      : adTier?.style === 'TEAL'
      ? ' community-feed-card--ad-teal'
      : '';
  const tierBadgeClass =
    adTier?.style === 'GOLD'
      ? ' community-ad-badge--gold'
      : adTier?.style === 'PURPLE'
      ? ' community-ad-badge--purple'
      : ' community-ad-badge--teal';

  // Chỉ tính IMPRESSION khi bài viết cộng đồng được tài trợ thực sự nằm trong vùng nhìn >= 50%
  useAdImpression(cardRef, {
    campaignId,
    enabled: Boolean(isSponsored && campaignId),
    placementCode: 'COMMUNITY_FEED',
  });

  return (
    <article
      ref={cardRef}
      className={`community-feed-card community-restored-post${tierCardClass}${focused ? ' cn-focused-post' : ''}${isReported ? ' community-feed-card--reported' : ''}`}
      data-ad-style={adTier ? adTier.style : 'DEFAULT'}
      tabIndex={focused ? -1 : undefined}
      id={`post-${post.id}`}
      data-id={post.id}
    >
      <div className="community-feed-card-header">
        <div className="community-restored-author">
          <div className="community-restored-avatar" aria-hidden="true">
            {post.authorName.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <strong>{post.authorName}</strong>
            <time
              className="community-feed-time"
              dateTime={post.createdAt}
              title={new Date(post.createdAt).toLocaleString('vi-VN')}
            >
              <span>{new Date(post.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</span>
              <span aria-hidden="true">•</span>
              <span>{new Date(post.createdAt).toLocaleDateString('vi-VN')}</span>
            </time>
          </div>
        </div>
        <div className="community-feed-badges">
          {adTier && (
            <span className={`community-ad-badge${tierBadgeClass}`} aria-label={adTier.badgeLabel}>
              {renderCommunityAdIcon(adTier.iconName)}
              <span>{adTier.badgeLabel}</span>
            </span>
          )}
          <CommunityCategoryBadge post={post} className="community-feed-category" />
          {isReported && (
            <span className="community-reported-badge">
              <Flag size={12} aria-hidden="true" />
              Bạn đã báo cáo
            </span>
          )}
          {showStatus && <StatusBadge status={post.status} label={post.statusLabel} />}
        </div>
      </div>

      <div className={`community-feed-body${hasMedia ? ' community-feed-body--media' : ''}`}>
        <div className="community-feed-copy">
          <h2 className="community-feed-title">{post.title}</h2>
          <CommunityPostDescription content={post.content} contentFormat={post.contentFormat} />
          <dl className="community-feed-facts">
            {post.priceDisplay && (
              <div className="community-feed-price">
                <dt>
                  {post.type === 'SECOND_HAND'
                    ? 'Giá bán'
                    : post.type === 'ROOM_TRANSFER'
                    ? 'Giá thuê'
                    : 'Chi phí ở ghép'}
                </dt>
                <dd>{post.priceDisplay}</dd>
              </div>
            )}
            {post.location && (
              <div>
                <dt>Địa chỉ</dt>
                <dd>
                  <MapPin size={16} aria-hidden="true" /> {post.location}
                </dd>
              </div>
            )}
            {post.authorPhone && (
              <div>
                <dt>Số điện thoại</dt>
                <dd>
                  <button
                    type="button"
                    className="community-phone-trigger"
                    aria-haspopup="dialog"
                    aria-label={`Liên hệ qua số ${post.authorPhone}`}
                    /* hiển thị phụ thuộc post.authorPhone · cập nhật qua setContactPhone. E00076. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => {
                      if (isSponsored && campaignId) {
                        void advertisementApi.trackEvent({
                          campaignId,
                          eventType: 'CONTACT',
                          placementCode: 'COMMUNITY_FEED',
                        });
                      }
                      setContactPhone(post.authorPhone);
                    }}
                  >
                    <Phone size={16} aria-hidden="true" /> {post.authorPhone}
                  </button>
                </dd>
              </div>
            )}
            <CommunityPostContactLinks post={post} asFacts />
          </dl>
        </div>
        {hasMedia && <CommunityPostMedia post={post} />}
      </div>
      {children}
      {contactPhone && (
        <CommunityPhoneDialog
          number={contactPhone}
          /* hiển thị phụ thuộc contactPhone · cập nhật qua setContactPhone. E00077. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setContactPhone(null)}
        />
      )}
    </article>
  );
}
