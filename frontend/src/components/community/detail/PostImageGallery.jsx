/*
 * Module Cộng đồng · Thư viện hình ảnh cho Modal Chi tiết bài viết (Cột trái):
 *   - Ảnh chính tỷ lệ 16:10, nút Maximize2 góc trên phải, ChevronLeft/ChevronRight tròn trắng 40×40px,
 *     bộ đếm 1/N góc dưới phải, huy hiệu quảng cáo (1 badge duy nhất) góc trên trái nếu đang tài trợ.
 *   - Thanh ảnh thu nhỏ (thumbnails) ngang tối đa 4 ảnh hiển thị + cuộn ngang khi >4 ảnh, viền active #0F766E 3px.
 *   - Hỗ trợ vuốt cảm ứng trên mobile, phím mũi tên trái/phải và mở Lightbox toàn màn hình CommunityImageViewer.
 *   - Tự reset về ảnh đầu tiên khi chuyển sang bài viết khác.
 */
import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  House,
  Maximize2,
  Package,
  UsersRound,
} from 'lucide-react';
import CommunityImageViewer, { useCommunityImage } from '../../CommunityImageViewer.jsx';
import SponsoredTierBadge from '../../advertising/SponsoredTierBadge.jsx';

function PlaceholderCategoryIcon({ type }) {
  if (type === 'ROOM_TRANSFER') return <House size={44} strokeWidth={1.6} aria-hidden="true" />;
  if (type === 'ROOMMATE') return <UsersRound size={44} strokeWidth={1.6} aria-hidden="true" />;
  return <Package size={44} strokeWidth={1.6} aria-hidden="true" />;
}

function ThumbnailItem({ postId, image, index, active, onSelect }) {
  const photo = useCommunityImage(postId, image.id);
  const btnRef = useRef(null);

  useEffect(() => {
    if (active && btnRef.current && typeof btnRef.current.scrollIntoView === 'function') {
      btnRef.current.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
    }
  }, [active]);

  return (
    <button
      ref={btnRef}
      type="button"
      className={`cmd-thumb-btn${active ? ' is-active' : ''}`}
      aria-label={`Xem ảnh ${index + 1}`}
      aria-pressed={active}
      onClick={() => onSelect(index)}
    >
      {photo.url ? (
        <img src={photo.url} alt={image.fileName || `Ảnh ${index + 1}`} decoding="async" onError={photo.fail} />
      ) : (
        <span className="cmd-thumb-loading" aria-hidden="true" />
      )}
    </button>
  );
}

export default function PostImageGallery({ post, ad, onLightboxChange }) {
  const images = Array.isArray(post?.images) ? post.images : [];
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const touchStartX = useRef(null);

  // Reset về ảnh đầu tiên và đóng Lightbox khi mở bài viết khác
  useEffect(() => {
    setActiveIdx(0);
    setLightboxOpen(false);
  }, [post?.id]);

  useEffect(() => {
    onLightboxChange?.(lightboxOpen);
  }, [lightboxOpen, onLightboxChange]);

  const safeIdx = images.length > 0 ? Math.min(activeIdx, images.length - 1) : 0;
  const activeImage = images[safeIdx] || null;
  const mainPhoto = useCommunityImage(post?.id, activeImage?.id);

  const stepPhoto = delta => {
    if (images.length < 2) return;
    setActiveIdx(prev => (prev + delta + images.length) % images.length);
  };

  // Điều hướng ảnh bằng phím mũi tên trái/phải khi Lightbox đang đóng và focus không ở input/textarea
  useEffect(() => {
    if (images.length < 2 || lightboxOpen) return undefined;
    const onKeyDown = event => {
      const tag = String(event.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || event.target?.isContentEditable) return;
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepPhoto(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepPhoto(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [images.length, lightboxOpen]);

  const handleTouchStart = event => {
    touchStartX.current = event.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = event => {
    if (touchStartX.current == null || images.length < 2) return;
    const endX = event.changedTouches?.[0]?.clientX ?? touchStartX.current;
    const diff = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(diff) >= 40) {
      stepPhoto(diff < 0 ? 1 : -1);
    }
  };

  const tierStageClass =
    ad?.isSponsored && ad.tier === 'PREMIUM'
      ? ' is-ad-premium'
      : ad?.isSponsored && ad.tier === 'FEATURED'
      ? ' is-ad-featured'
      : ad?.isSponsored && ad.tier === 'BASIC'
      ? ' is-ad-basic'
      : '';

  if (images.length === 0) {
    return (
      <div className="cmd-gallery">
        <div className={`cmd-main-stage is-placeholder cm-noimage--${post?.type || 'DEFAULT'}${tierStageClass}`}>
          {ad?.isSponsored && <SponsoredTierBadge ad={ad} size="card" className="nh-adbadge--overlay" />}
          <div className="cmd-placeholder-copy">
            <PlaceholderCategoryIcon type={post?.type} />
            <strong>{post?.typeLabel || 'Bài viết cộng đồng'}</strong>
            <span>Người đăng chưa đính kèm hình ảnh</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cmd-gallery">
      <div
        className={`cmd-main-stage${tierStageClass}`}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <button
          type="button"
          className="cmd-main-img-trigger"
          aria-label={`Phóng to ảnh ${safeIdx + 1} trên ${images.length}`}
          onClick={() => setLightboxOpen(true)}
        >
          {mainPhoto.url ? (
            <img
              src={mainPhoto.url}
              alt={activeImage?.fileName || post?.title || 'Ảnh bài viết'}
              decoding="async"
              onError={mainPhoto.fail}
            />
          ) : (
            <div className="cmd-main-img-fallback" role="status">
              {mainPhoto.loading ? 'Đang tải ảnh...' : 'Không tải được ảnh'}
            </div>
          )}
        </button>

        {/* Huy hiệu quảng cáo duy nhất đặt trên góc trái ảnh chính (khi quảng cáo đang hiệu lực) */}
        {ad?.isSponsored && (
          <SponsoredTierBadge ad={ad} size="card" className="nh-adbadge--overlay" />
        )}

        {/* Nút phóng to toàn màn hình góc trên phải */}
        <button
          type="button"
          className="cmd-zoom-btn"
          aria-label="Xem ảnh toàn màn hình"
          title="Xem toàn màn hình"
          onClick={() => setLightboxOpen(true)}
        >
          <Maximize2 size={17} aria-hidden="true" />
        </button>

        {/* Hai nút chuyển ảnh trái/phải 40×40px tròn trắng (ẩn khi chỉ có 1 ảnh) */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              className="cmd-nav-btn is-prev"
              aria-label="Ảnh trước"
              title="Ảnh trước"
              onClick={() => stepPhoto(-1)}
            >
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="cmd-nav-btn is-next"
              aria-label="Ảnh tiếp theo"
              title="Ảnh tiếp theo"
              onClick={() => stepPhoto(1)}
            >
              <ChevronRight size={20} aria-hidden="true" />
            </button>
            <span className="cmd-counter-pill" aria-live="polite">
              {safeIdx + 1}/{images.length}
            </span>
          </>
        )}
      </div>

      {/* Thanh ảnh thu nhỏ nằm dưới ảnh chính (ẩn khi chỉ có 1 ảnh) */}
      {images.length > 1 && (
        <div className="cmd-thumbs-row" role="group" aria-label="Danh sách ảnh thu nhỏ">
          {images.map((image, idx) => (
            <ThumbnailItem
              key={image.id}
              postId={post.id}
              image={image}
              index={idx}
              active={idx === safeIdx}
              onSelect={setActiveIdx}
            />
          ))}
        </div>
      )}

      {lightboxOpen && (
        <CommunityImageViewer
          postId={post.id}
          images={images}
          initialIndex={safeIdx}
          initialUrl={mainPhoto.url}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </div>
  );
}
