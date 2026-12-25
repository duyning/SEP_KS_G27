/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Cung cấp thành phần giao diện xử lý cộng đồng.
 * Phụ thuộc nội bộ gồm «community.js», «community-image-viewer.css».
 * Được tham chiếu từ «CommunityPostImage.jsx», «CommunityPrototype.jsx», «MessageThread.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «useCommunityImage», «fail», «retry», «CommunityImageViewer», «move», «keydown».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * CommunityImageViewer.jsx · F00152 · docs/modules/M08.md. Khi effect chạy, đối chiếu A00065.
 */
import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { communityApi } from '../services/community.js';
import '../styles/community-image-viewer.css';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «initialUrl && revision === 0», «!controller.signal.aborted», «state.key === key».
 * Nhận «postId», «imageId», «initialUrl = ''» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [postId, imageId, initialUrl, revision, key]».
 * Điểm gọi chính gồm «useState», «catch», «then», «communityApi.image», «URL.createObjectURL».
 * Các lời gọi cập nhật gồm «setState».
 * Điểm gọi trong mã gồm «CommunityImageViewer».
 * H00392 được tham chiếu từ CommunityImageViewer, LoadedPostImage.
 */
export function useCommunityImage(postId, imageId, initialUrl = '') {
  /* Trạng thái «state» được cập nhật qua «setState» trong «useCommunityImage». K00087 · Nơi đặt lại gồm useCommunityImage, fail. */
  const [state, setState] = useState({ key: '', url: '', loading: true });
  /* Trạng thái «revision» được cập nhật qua «setRevision». K00088 · Nơi đặt lại gồm retry. */
  const [revision, setRevision] = useState(0);
  const key = `${postId}:${imageId}:${initialUrl}:${revision}`;
  /* Hiệu ứng liên quan đến «setState», «catch», «then» khi phụ thuộc thay đổi, gồm «postId», «imageId», «initialUrl», «revision», «key». Hàm trả về phụ trách dọn dẹp. K00089 · Có nhánh dọn tài nguyên qua controller.abort. Đường gọi có thể tới A00065. */
  useEffect(() => {
    if (initialUrl && revision === 0) { setState({ key, url: initialUrl, loading: false }); return; }
    const controller = new AbortController();
    let url;
    setState({ key, url: '', loading: true });
    communityApi.image(postId, imageId, controller.signal).then(blob => {
      if (!controller.signal.aborted) { url = URL.createObjectURL(blob); setState({ key, url, loading: false }); }
    }).catch(() => { if (!controller.signal.aborted) setState({ key, url: '', loading: false }); });
    return () => { controller.abort(); if (url) URL.revokeObjectURL(url); };
  }, [postId, imageId, initialUrl, revision, key]);
  return { ...(state.key === key ? state : { url: '', loading: true }), /* Xử lý «fail» trong phạm vi cộng đồng. Các lời gọi cập nhật gồm «setState». */ fail: () => setState({ key, url: '', loading: false }), /* Xử lý «retry» trong phạm vi cộng đồng. Các lời gọi cập nhật gồm «setRevision». */ retry: () => setRevision(value => value + 1) };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «index === initialIndex», «photo.url», «photo.loading».
 * Nhận «{ postId, images, initialIndex, initialUrl, onClose }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect []», «useEffect [images.length, onClose]».
 * Điểm gọi chính gồm «useState», «useCommunityImage», «useRef», «useId», «closeButton.current.focus», «window.addEventListener».
 */
export default function CommunityImageViewer({ postId, images, initialIndex, initialUrl, onClose }) {
  /* Trạng thái «index» được cập nhật qua «setIndex». K00090 · Nơi đặt lại gồm move, keydown. */
  const [index, setIndex] = useState(initialIndex);
  const image = images[index];
  const photo = useCommunityImage(postId, image.id, index === initialIndex ? initialUrl : '');
  /* Giữ «dialog» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const dialog = useRef(null);
  /* Giữ «closeButton» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const closeButton = useRef(null);
  const titleId = useId();
  /*
   * Xử lý «move» trong phạm vi cộng đồng.
   * Nhận «direction» từ bên gọi.
   * Các lời gọi cập nhật gồm «setIndex».
   * H00396 nhận thao tác từ E00085, E00086.
   */
  const move = direction => setIndex(current => (current + direction + images.length) % images.length);

  /* Hiệu ứng liên quan đến «previousFocus.focus» với danh sách phụ thuộc rỗng. Hàm trả về phụ trách dọn dẹp. */
  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButton.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, []);

  /* Hiệu ứng liên quan đến «event.preventDefault», «event.stopPropagation», «onClose» khi phụ thuộc thay đổi, gồm «images.length», «onClose». Hàm trả về phụ trách dọn dẹp. K00096 · Có nhánh dọn tài nguyên qua window.removeEventListener. */
  useEffect(() => {
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «event.key === 'Escape'», «images.length > 1 && ['ArrowLeft', 'ArrowRight'].includes(event.key)», «event.key === 'ArrowLeft'».
     * Nhận «event» · sự kiện từ bên gọi.
     * Điểm gọi chính gồm «event.preventDefault», «event.stopPropagation», «onClose», «includes», «dialog.current.querySelectorAll», «last.focus».
     * Các lời gọi cập nhật gồm «setIndex».
     */
    const keydown = event => {
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); onClose(); }
      if (images.length > 1 && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
        /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
        event.preventDefault();
        setIndex(current => (current + (event.key === 'ArrowLeft' ? -1 : 1) + images.length) % images.length);
      }
      if (event.key === 'Tab') {
        const buttons = [...dialog.current.querySelectorAll('button:not([disabled])')];
        const first = buttons[0], last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener('keydown', keydown);
    return () => window.removeEventListener('keydown', keydown);
  }, [images.length, onClose]);

  return createPortal(
    <div ref={dialog} className="community-image-viewer" role="dialog" aria-modal="true" aria-labelledby={titleId}
      /* onClick của div chuyển tới onClose. E00080. Tra nơi truyền E00171. */ onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
      <header className="community-image-viewer-toolbar">
        <h2 id={titleId}>Xem ảnh bài viết</h2>
        <span role="status" aria-live="polite">Ảnh {index + 1}/{images.length}</span>
        <button ref={closeButton} type="button" /* «Đóng xem ảnh» · điểm xử lý onClose. E00081. Tra nơi truyền E00171. */ onClick={onClose} aria-label="Đóng xem ảnh" title="Đóng (Esc)"><X size={24} /></button>
      </header>
      <div className="community-image-viewer-stage" /* onClick của div chuyển tới onClose. E00082. Tra nơi truyền E00171. */ onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
        {photo.url ? <img key={image.id} src={photo.url} alt={image.fileName || `Ảnh ${index + 1} của bài viết`} /* hiển thị phụ thuộc nhánh của photo.url. E00083. */ onError={photo.fail} />
          : <div className="community-image-viewer-message">
            <p role={photo.loading ? 'status' : 'alert'}>{photo.loading ? 'Đang tải ảnh...' : 'Không tải được ảnh. Vui lòng thử lại.'}</p>
            {!photo.loading && <button type="button" /* «Thử tải lại ảnh» · hiển thị phụ thuộc !photo.loading. E00084. */ onClick={photo.retry}>Thử tải lại ảnh</button>}
          </div>}
        {images.length > 1 && <>
          <button type="button" className="community-image-viewer-prev" aria-label="Ảnh trước" title="Ảnh trước (←)" /* «Ảnh trước» · hiển thị phụ thuộc images.length > 1 · cập nhật qua setIndex. E00085 → H00396. */ onClick={() => move(-1)}><ChevronLeft size={28} /></button>
          <button type="button" className="community-image-viewer-next" aria-label="Ảnh tiếp theo" title="Ảnh tiếp theo (→)" /* «Ảnh tiếp theo» · hiển thị phụ thuộc images.length > 1 · cập nhật qua setIndex. E00086 → H00396. */ onClick={() => move(1)}><ChevronRight size={28} /></button>
        </>}
      </div>
      <footer className="community-image-viewer-caption">
        <p>{image.fileName || `Ảnh ${index + 1}`}</p>
        <small>{images.length > 1 ? 'Dùng ← / → để chuyển ảnh · ' : ''}Nhấn Esc hoặc nút × để đóng</small>
      </footer>
    </div>, document.body,
  );
}
