/*
 * Module Dịch vụ và xét duyệt · Web React.
 * Thành phần thư viện ảnh dịch vụ dùng chung cho:
 *   - presentation="detail": trang chi tiết dịch vụ công khai.
 *   - presentation="profile-detail": modal xem chi tiết hồ sơ phía người đăng ký (thumbnail nằm ngang dưới ảnh chính).
 *   - presentation="staff-review": modal xét duyệt hồ sơ phía Staff (ảnh chính 78% bên trái, thumbnail dọc 22% bên phải,
 *     hỗ trợ Lightbox phóng to/thu nhỏ/chuyển ảnh mà không đóng modal cha).
 *   - mặc định: ApplicationGallery.
 */
import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ImageOff, RotateCcw, Wrench, ZoomIn, ZoomOut } from 'lucide-react';
import UIButton from './common/Button.jsx';
import Modal from './common/Modal.jsx';
import ServicePhoto from './ServicePhoto.jsx';
import { serviceRegistrationApi as api } from '../services/service-registration.js';

function DetailGallery({ urls = [], alt }) {
  const [selected, setSelected] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const thumbnails = useRef(null);
  const count = urls.length;
  const active = Math.min(selected, Math.max(0, count - 1));

  const move = delta => setSelected(index => (index + delta + count) % count);

  const keyDown = event => {
    if (event.defaultPrevented || count < 2 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  };

  useEffect(() => {
    const strip = thumbnails.current;
    const item = strip?.children[active];
    if (!item) return;
    if (item.offsetLeft < strip.scrollLeft) strip.scrollLeft = item.offsetLeft;
    else if (item.offsetLeft + item.offsetWidth > strip.scrollLeft + strip.clientWidth)
      strip.scrollLeft = item.offsetLeft + item.offsetWidth - strip.clientWidth;
  }, [active]);

  useEffect(() => {
    if (!expanded) return undefined;
    const handle = event => {
      if (event.defaultPrevented || count < 2 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      setSelected(index => (index + (event.key === 'ArrowLeft' ? -1 : 1) + count) % count);
    };
    document.addEventListener('keydown', handle);
    return () => document.removeEventListener('keydown', handle);
  }, [expanded, count]);

  const frame = enlarged => (
    <div className={`svc-detail-gallery-frame${enlarged ? ' is-enlarged' : ''}`}>
      {enlarged ? (
        <ServicePhoto key={active} url={urls[active]} alt={`${alt} — ảnh ${active + 1}`} backdrop />
      ) : (
        <UIButton
          type="button"
          variant="ghost"
          className="svc-gallery-zoom"
          aria-label={`Phóng to ảnh ${active + 1} của ${alt}`}
          disabled={!count}
          onClick={() => setExpanded(true)}
        >
          <ServicePhoto key={active} url={urls[active]} alt={`${alt} — ảnh ${active + 1}`} backdrop />
        </UIButton>
      )}
      {count > 1 && (
        <>
          <UIButton
            type="button"
            variant="ghost"
            className="svc-gallery-arrow is-previous"
            aria-label="Ảnh trước"
            onClick={() => move(-1)}
          >
            <ChevronLeft size={24} aria-hidden="true" />
          </UIButton>
          <UIButton
            type="button"
            variant="ghost"
            className="svc-gallery-arrow is-next"
            aria-label="Ảnh tiếp theo"
            onClick={() => move(1)}
          >
            <ChevronRight size={24} aria-hidden="true" />
          </UIButton>
        </>
      )}
      {count > 1 && (
        <span className="svc-gallery-counter" role="status" aria-label={`Ảnh ${active + 1} trên ${count}`}>
          {active + 1}/{count}
        </span>
      )}
    </div>
  );

  return (
    <div
      className="svc-detail-gallery"
      role="group"
      aria-label="Ảnh dịch vụ, dùng phím trái và phải để chuyển ảnh"
      onKeyDown={keyDown}
    >
      {frame(false)}
      {count > 1 && (
        <div className="svc-detail-thumbnails" ref={thumbnails} aria-label="Chọn ảnh dịch vụ">
          {urls.map((url, index) => (
            <UIButton
              key={index}
              type="button"
              variant="ghost"
              aria-label={`Xem ảnh ${index + 1} của ${alt}`}
              aria-pressed={index === active}
              onClick={() => setSelected(index)}
            >
              <ServicePhoto url={url} alt="" />
            </UIButton>
          ))}
        </div>
      )}
      {expanded && (
        <Modal
          title={alt}
          maxWidth="1100px"
          className="svc-gallery-lightbox"
          onClose={() => setExpanded(false)}
        >
          {frame(true)}
        </Modal>
      )}
    </div>
  );
}

/**
 * Thư viện ảnh hồ sơ dịch vụ (dùng chung cho Modal xem chi tiết người dùng & Modal xét duyệt Staff):
 *   - layout="bottom-thumbs": ảnh chính 4:3 phía trên, thumbnail nằm ngang phía dưới.
 *   - layout="side-thumbs": ảnh chính ~78% bên trái, thumbnail xếp dọc ~22% bên phải (Staff Review Modal).
 *   - Click ảnh chính -> mở Lightbox đầy đủ (object-fit: contain) hỗ trợ Phóng to / Thu nhỏ / Chuyển ảnh / Escape.
 *   - Chỉ tải ảnh dịch vụ qua api.image() (không bao giờ trộn ảnh CCCD vào gallery dịch vụ).
 */
function ProfileDetailGallery({ application, alt = 'Ảnh dịch vụ', layout = 'bottom-thumbs', onLightboxChange }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [blobUrls, setBlobUrls] = useState({});
  const [failedIndices, setFailedIndices] = useState({});
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomScale, setZoomScale] = useState(1);

  const count = application?.hasImage ? Math.max(1, Number(application.imageCount) || 1) : 0;
  const activeIndex = Math.min(currentImageIndex, Math.max(0, count - 1));
  const regId = application?.registrationId;
  const revision = application?.revision ?? 0;

  useEffect(() => {
    setCurrentImageIndex(0);
    setZoomScale(1);
  }, [regId, revision]);

  // Nạp toàn bộ ảnh dịch vụ của hồ sơ qua endpoint có xác thực và luôn revoke Blob URL khi dọn dẹp
  useEffect(() => {
    if (!regId || !count) {
      setBlobUrls({});
      setFailedIndices({});
      return undefined;
    }
    const controller = new AbortController();
    const created = [];
    setFailedIndices({});

    Promise.allSettled(
      Array.from({ length: count }, (_, idx) =>
        api.image(regId, controller.signal, idx).then(blob => ({ idx, url: URL.createObjectURL(blob) }))
      )
    ).then(results => {
      if (controller.signal.aborted) {
        results.forEach(item => {
          if (item.status === 'fulfilled') URL.revokeObjectURL(item.value.url);
        });
        return;
      }
      const nextUrls = {};
      const nextFailed = {};
      results.forEach((item, idx) => {
        if (item.status === 'fulfilled') {
          created.push(item.value.url);
          nextUrls[item.value.idx] = item.value.url;
        } else {
          nextFailed[idx] = true;
        }
      });
      setBlobUrls(nextUrls);
      setFailedIndices(nextFailed);
    });

    return () => {
      controller.abort();
      created.forEach(url => URL.revokeObjectURL(url));
    };
  }, [regId, revision, count]);

  // Chuyển ảnh trước / ảnh tiếp theo
  const handleStepImage = delta => {
    if (count < 2) return;
    setCurrentImageIndex(prev => (prev + delta + count) % count);
    setZoomScale(1);
  };

  // Chọn thumbnail tương ứng
  const handleSelectThumbnail = index => {
    setCurrentImageIndex(index);
    setZoomScale(1);
  };

  // Mở / đóng Lightbox xem ảnh phóng to (giữ nguyên modal cha đang mở)
  const updateLightbox = next => {
    setLightboxOpen(next);
    if (!next) setZoomScale(1);
    onLightboxChange?.(next);
  };

  useEffect(() => {
    if (!lightboxOpen || count < 2) return undefined;
    const handleKey = event => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setCurrentImageIndex(prev => (prev - 1 + count) % count);
        setZoomScale(1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        setCurrentImageIndex(prev => (prev + 1) % count);
        setZoomScale(1);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxOpen, count]);

  const activeUrl = blobUrls[activeIndex];
  const activeFailed = Boolean(failedIndices[activeIndex]);
  const isSideThumbs = layout === 'side-thumbs' && count > 1;

  return (
    <div
      className={`svc-pdetail-gallery${isSideThumbs ? ' is-side-thumbs' : ''}`}
      role="group"
      aria-label="Thư viện ảnh dịch vụ"
      onKeyDown={event => {
        if (count < 2) return;
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          handleStepImage(-1);
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          handleStepImage(1);
        }
      }}
    >
      <div className="svc-pdetail-stage">
        {count > 0 && activeUrl && !activeFailed ? (
          <button
            type="button"
            className="svc-pdetail-main-btn"
            onClick={() => updateLightbox(true)}
            aria-label={`Xem ảnh ${activeIndex + 1} kích thước đầy đủ`}
          >
            <img
              src={activeUrl}
              alt={`${alt} — ảnh ${activeIndex + 1}`}
              className="svc-pdetail-main-img"
            />
            <span className="svc-pdetail-zoom-chip" aria-hidden="true">
              <ZoomIn size={16} />
            </span>
          </button>
        ) : (
          <div className="svc-pdetail-placeholder">
            {activeFailed ? <ImageOff size={36} aria-hidden="true" /> : <Wrench size={36} aria-hidden="true" />}
            <span>
              {count === 0
                ? 'Chưa có ảnh dịch vụ'
                : activeFailed
                ? 'Không tải được ảnh dịch vụ'
                : 'Đang tải ảnh...'}
            </span>
          </div>
        )}

        {count > 1 && (
          <>
            <button
              type="button"
              className="svc-pdetail-nav-btn is-prev"
              aria-label="Ảnh trước"
              onClick={() => handleStepImage(-1)}
            >
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="svc-pdetail-nav-btn is-next"
              aria-label="Ảnh tiếp theo"
              onClick={() => handleStepImage(1)}
            >
              <ChevronRight size={20} aria-hidden="true" />
            </button>
          </>
        )}

        {count > 1 && (
          <span className="svc-pdetail-counter" role="status" aria-label={`Ảnh ${activeIndex + 1} trên ${count}`}>
            {activeIndex + 1}/{count}
          </span>
        )}
      </div>

      {count > 1 && (
        <div
          className={`svc-pdetail-thumbs${isSideThumbs ? ' is-vertical' : ''}${!isSideThumbs && count >= 5 ? ' is-five' : ''}`}
          role="list"
          aria-label="Danh sách ảnh thu nhỏ"
        >
          {Array.from({ length: count }, (_, idx) => {
            const thumbUrl = blobUrls[idx];
            const isSelected = idx === activeIndex;
            return (
              <button
                key={idx}
                type="button"
                role="listitem"
                className={`svc-pdetail-thumb${isSelected ? ' is-active' : ''}`}
                aria-label={`Chọn ảnh ${idx + 1}`}
                aria-pressed={isSelected}
                onClick={() => handleSelectThumbnail(idx)}
              >
                {thumbUrl ? (
                  <img src={thumbUrl} alt={`Ảnh thu nhỏ ${idx + 1}`} className="svc-pdetail-thumb-img" />
                ) : (
                  <span className="svc-pdetail-thumb-loading" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Lightbox xem ảnh dịch vụ đầy đủ kèm điều khiển phóng to / thu nhỏ / chuyển ảnh */}
      <Modal
        portal
        isOpen={lightboxOpen && Boolean(activeUrl)}
        title={`${alt}${count > 1 ? ` (${activeIndex + 1}/${count})` : ''}`}
        maxWidth="960px"
        className="svc-lightbox-modal"
        onClose={() => updateLightbox(false)}
        footer={
          <div className="sra-lightbox-controls">
            <button
              type="button"
              className="sra-zoom-btn"
              disabled={zoomScale <= 0.75}
              onClick={() => setZoomScale(s => Math.max(0.75, +(s - 0.25).toFixed(2)))}
              aria-label="Thu nhỏ ảnh"
            >
              <ZoomOut size={16} aria-hidden="true" />
              <span>Thu nhỏ</span>
            </button>
            <span className="sra-zoom-value">{Math.round(zoomScale * 100)}%</span>
            <button
              type="button"
              className="sra-zoom-btn"
              disabled={zoomScale >= 2.5}
              onClick={() => setZoomScale(s => Math.min(2.5, +(s + 0.25).toFixed(2)))}
              aria-label="Phóng to ảnh"
            >
              <ZoomIn size={16} aria-hidden="true" />
              <span>Phóng to</span>
            </button>
            {zoomScale !== 1 && (
              <button
                type="button"
                className="sra-zoom-btn"
                onClick={() => setZoomScale(1)}
                aria-label="Đặt lại kích thước gốc"
              >
                <RotateCcw size={15} aria-hidden="true" />
                <span>Mặc định</span>
              </button>
            )}
          </div>
        }
      >
        <div className="svc-lightbox-stage svc-pdetail-lightbox-stage">
          {activeUrl && (
            <img
              src={activeUrl}
              alt={`${alt} — ảnh ${activeIndex + 1}`}
              className="svc-lightbox-img"
              style={{ transform: `scale(${zoomScale})`, transition: 'transform 0.16s ease' }}
            />
          )}
          {count > 1 && (
            <>
              <button
                type="button"
                className="svc-pdetail-nav-btn is-prev"
                aria-label="Ảnh trước"
                onClick={() => handleStepImage(-1)}
              >
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="svc-pdetail-nav-btn is-next"
                aria-label="Ảnh tiếp theo"
                onClick={() => handleStepImage(1)}
              >
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      </Modal>
    </div>
  );
}

export default function ServiceGallery({ application, urls, alt = 'Ảnh dịch vụ', presentation, onLightboxChange }) {
  if (presentation === 'detail') return <DetailGallery urls={urls} alt={alt} />;
  if (presentation === 'profile-detail') {
    return (
      <ProfileDetailGallery
        application={application}
        alt={alt}
        layout="bottom-thumbs"
        onLightboxChange={onLightboxChange}
      />
    );
  }
  if (presentation === 'staff-review') {
    return (
      <ProfileDetailGallery
        application={application}
        alt={alt}
        layout="side-thumbs"
        onLightboxChange={onLightboxChange}
      />
    );
  }
  return <ApplicationGallery application={application} urls={urls} alt={alt} />;
}

function ApplicationGallery({ application, urls, alt }) {
  const [selected, setSelected] = useState(0);
  const count = application ? application.imageCount ?? (application.hasImage ? 1 : 0) : urls?.length || 0;
  const active = Math.min(selected, Math.max(0, count - 1));
  return (
    <div className="svc-gallery">
      {count > 0 && (
        <div className="svc-gallery-heading">
          <span>Ảnh dịch vụ</span>
          <span aria-live="polite">
            {active + 1} / {count}
          </span>
        </div>
      )}
      <ServicePhoto
        key={`${application?.registrationId}-${application?.revision}-${active}-${urls?.[active]}`}
        application={application}
        index={active}
        url={urls?.[active]}
        alt={`${alt} ${active + 1}`}
      />
      {count > 1 && (
        <div className="svc-gallery-navigation">
          <UIButton
            type="button"
            aria-label="Ảnh trước"
            disabled={active === 0}
            onClick={() => setSelected(active - 1)}
          >
            <ChevronLeft size={16} aria-hidden="true" />
            Ảnh trước
          </UIButton>
          <UIButton
            type="button"
            aria-label="Ảnh tiếp theo"
            disabled={active === count - 1}
            onClick={() => setSelected(active + 1)}
          >
            Ảnh tiếp theo
            <ChevronRight size={16} aria-hidden="true" />
          </UIButton>
        </div>
      )}
      {count > 1 && (
        <div className="svc-gallery-thumbnails" aria-label="Các ảnh dịch vụ">
          {Array.from({ length: count }, (_, index) => (
            <UIButton
              key={index}
              type="button"
              aria-label={`Xem ảnh ${index + 1}`}
              aria-pressed={index === active}
              onClick={() => setSelected(index)}
            >
              <ServicePhoto application={application} index={index} url={urls?.[index]} alt={`Ảnh ${index + 1}`} />
            </UIButton>
          ))}
        </div>
      )}
    </div>
  );
}
