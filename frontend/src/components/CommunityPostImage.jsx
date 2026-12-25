/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Cung cấp thành phần giao diện xử lý cộng đồng · bài đăng.
 * Phụ thuộc nội bộ gồm «CommunityImageViewer.jsx».
 * Được tham chiếu từ «CommunityPostMedia.jsx», «CommunityPage.jsx», «StaffCommunityModerationDetailPage.jsx», «StaffCommunityModerationPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «LocalPostImage», «CommunityPostImage», «LoadedPostImage».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * CommunityPostImage.jsx · F00161 · docs/modules/M08.md.
 */
import { useEffect, useRef, useState } from 'react';
import CommunityImageViewer, { useCommunityImage } from './CommunityImageViewer.jsx';

/*
 * Điểm gọi chính gồm «useState», «URL.createObjectURL».
 * Nhận «{ file }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [file]».
 * Các lời gọi cập nhật gồm «setUrl».
 * Trả về cây giao diện cho React render.
 */
export function LocalPostImage({ file }) {
  /* Trạng thái «url» · địa chỉ được cập nhật qua «setUrl» trong «LocalPostImage». */
  const [url, setUrl] = useState('');
  /* Hiệu ứng liên quan đến «URL.createObjectURL», «setUrl», «URL.revokeObjectURL» khi phụ thuộc thay đổi, gồm «file». Hàm trả về phụ trách dọn dẹp. */
  useEffect(() => {
    const value = URL.createObjectURL(file);
    setUrl(value);
    return () => URL.revokeObjectURL(value);
  }, [file]);
  return <img src={url || undefined} alt={`Xem trước ${file.name}`} />;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «ready», «typeof IntersectionObserver === 'undefined'», «target.current».
 * Nhận «{ defer = false, ...props }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [ready]».
 * Điểm gọi chính gồm «useRef», «useState», «observer.observe».
 * Các lời gọi cập nhật gồm «setReady».
 * Trả về cây giao diện cho React render.
 */
export default function CommunityPostImage({ defer = false, ...props }) {
  /* Giữ «target» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const target = useRef(null);
  /* Trạng thái «ready» được cập nhật qua «setReady» trong «CommunityPostImage». */
  const [ready, setReady] = useState(!defer);
  /* Hiệu ứng liên quan đến «setReady», «entries.some», «observer.disconnect» khi phụ thuộc thay đổi, gồm «ready». Hàm trả về phụ trách dọn dẹp. K00202 · Có nhánh dọn tài nguyên qua observer.disconnect. */
  useEffect(() => {
    if (ready) return;
    if (typeof IntersectionObserver === 'undefined') { setReady(true); return; }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { setReady(true); observer.disconnect(); }
    }, { rootMargin: '200px' });
    if (target.current) observer.observe(target.current);
    return () => observer.disconnect();
  }, [ready]);
  if (!defer) return <LoadedPostImage {...props} />;
  return <div ref={target} style={{ width: '100%', height: '100%' }}>
    {ready ? <LoadedPostImage {...props} /> : <span className="community-feed-image-placeholder" aria-hidden="true">Ảnh đính kèm</span>}
  </div>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «remainingCount», «photo.url», «natural».
 * Nhận «{ postId, image, images = [image], remainingCount = 0, fit = 'cover', natural = false }» từ bên gọi.
 * Điểm gọi chính gồm «useCommunityImage», «useState», «images.findIndex».
 * Trả về cây giao diện cho React render.
 */
function LoadedPostImage({ postId, image, images = [image], remainingCount = 0, fit = 'cover', natural = false }) {
  const photo = useCommunityImage(postId, image.id);
  /* Trạng thái «open» được cập nhật qua «setOpen». K00204 · Ban đầu false. true là đang mở, false là đang đóng. */
  const [open, setOpen] = useState(false);
  const initialIndex = Math.max(0, images.findIndex(item => item.id === image.id));
  return <>
    <button type="button" aria-label={`Xem ảnh ${image.fileName || 'đính kèm'}${remainingCount ? ` và ${remainingCount} ảnh khác` : ''}`} /* cập nhật qua setOpen. E00169. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setOpen(true)}
      style={{ position: 'relative', display: 'block', width: '100%', height: '100%', padding: 0, border: 0, background: 'transparent', cursor: 'zoom-in' }}>
      {photo.url ? <img src={photo.url} alt={image.fileName || 'Ảnh đính kèm bài viết'} decoding="async"
        style={{ display: 'block', width: natural ? 'auto' : '100%', maxWidth: '100%', height: '100%', objectFit: natural ? 'contain' : fit, borderRadius: natural ? 8 : undefined }} /* hiển thị phụ thuộc nhánh của photo.url. E00170. */ onError={photo.fail} />
        : <span role="status" style={{ display: 'grid', placeItems: 'center', height: '100%', background: '#f1f5f9', fontSize: 12 }}>{photo.loading ? 'Đang tải ảnh...' : 'Không tải được ảnh'}</span>}
      {remainingCount > 0 && <span className="community-gallery-more" aria-hidden="true">+{remainingCount}</span>}
    </button>
    {open && <CommunityImageViewer postId={postId} images={images} initialIndex={initialIndex} initialUrl={photo.url} /* hiển thị phụ thuộc open · cập nhật qua setOpen. E00171. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setOpen(false)} />}
  </>;
}
