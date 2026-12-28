/*
 * Module Dịch vụ và xét duyệt · Web React.
 * Cung cấp thành phần giao diện xử lý dịch vụ · đánh giá.
 * Phụ thuộc nội bộ gồm «Button.jsx», «Field.jsx», «service-feedback.js».
 * Được tham chiếu từ «ServiceComplaints.jsx», «ServiceRatings.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «FeedbackUpload», «PrivateImage», «FeedbackImages».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * ServiceFeedbackMedia.jsx · F00246 · docs/modules/M12.md.
 */
import { useEffect, useState } from 'react';
import UIButton from './common/Button.jsx';
import UIField from './common/Field.jsx';
import { serviceFeedbackApi as api, feedbackImageError } from '../services/service-feedback.js';

/*
 * Điểm gọi chính gồm «useState», «images.map», «URL.createObjectURL», «previews.map».
 * Nhận «{ images, onChange, disabled }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [images]».
 * Các lời gọi cập nhật gồm «setPreviews».
 * Trả về cây giao diện cho React render.
 */
export function FeedbackUpload({ images, onChange, disabled }) {
  /* Trạng thái «previews» được cập nhật qua «setPreviews» trong «FeedbackUpload». */
  const [previews, setPreviews] = useState([]);
  /* Trạng thái «error» được cập nhật qua «setError». K01064 · Nơi đặt lại gồm PrivateImage. */
  const [error, setError] = useState('');
  /* Hiệu ứng liên quan đến «images.map», «URL.createObjectURL», «setPreviews» khi phụ thuộc thay đổi, gồm «images». Hàm trả về phụ trách dọn dẹp. */
  useEffect(() => {
    const urls = images.map(file => URL.createObjectURL(file)); setPreviews(urls);
    return () => urls.forEach(url => URL.revokeObjectURL(url));
  }, [images]);
  return <div>
    <UIField label="Ảnh đính kèm (không bắt buộc)" helper="Tối đa 5 ảnh JPG, PNG, WEBP; 5 MB/ảnh." error={error}>
      <input className="svc-feedback-file-input" type="file" multiple accept="image/jpeg,image/png,image/webp" disabled={disabled} /* khóa khi disabled · cập nhật qua setError. E01027 → H03428. Tra nơi truyền E01009, E01016. */ onChange={e => {
        const next = [...images, ...Array.from(e.target.files || [])]; e.target.value = '';
        const message = feedbackImageError(next); setError(message); if (!message) onChange(next);
      }} />
    </UIField>
    <div className="svc-feedback-images">{previews.map((url, i) => <div key={url}><img src={url} alt={`Ảnh đính kèm ${i + 1}`} /><UIButton type="button" disabled={disabled} /* khóa khi disabled · cập nhật qua setError. E01028. Tra nơi truyền E01009, E01016. */ onClick={() => { onChange(images.filter((_, index) => index !== i)); setError(''); }} aria-label={`Xóa ảnh ${i + 1}`}>Xóa ảnh {i + 1}</UIButton></div>)}</div>
  </div>;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!controller.signal.aborted», «error», «src».
 * Nhận «{ url, index }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [url]».
 * Điểm gọi chính gồm «useState», «catch», «then», «api.image», «URL.createObjectURL».
 * Các lời gọi cập nhật gồm «setSrc», «setError».
 */
function PrivateImage({ url, index }) {
  /* Trạng thái «src» được cập nhật qua «setSrc» trong «PrivateImage». */
  const [src, setSrc] = useState(''); const [error, setError] = useState('');
  /* Hiệu ứng liên quan đến «setSrc», «setError», «catch» khi phụ thuộc thay đổi, gồm «url». Hàm trả về phụ trách dọn dẹp. K01068 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    const controller = new AbortController(); let objectUrl;
    setSrc(''); setError('');
    api.image(url, controller.signal).then(blob => { if (!controller.signal.aborted) { objectUrl = URL.createObjectURL(blob); setSrc(objectUrl); } })
      .catch(err => { if (!controller.signal.aborted) setError(err.message); });
    return () => { controller.abort(); if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [url]);
  return error ? <p role="alert">{error}</p> : src ? <a /* Đích theo href · hiển thị phụ thuộc nhánh của src. E01029. */ href={src} target="_blank" rel="noreferrer" aria-label={`Mở ảnh minh chứng ${index + 1}`}><img src={src} alt={`Ảnh minh chứng ${index + 1}`} /></a> : <span>Đang tải ảnh…</span>;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «privateImages».
 * Nhận «{ urls, privateImages = false }» từ bên gọi.
 * Điểm gọi chính gồm «urls.map».
 * Trả về cây giao diện cho React render.
 */
export function FeedbackImages({ urls, privateImages = false }) {
  return <div className="svc-feedback-images">{urls.map((url, i) => privateImages ? <PrivateImage key={url} url={url} index={i} /> : <a key={url} /* Đích theo href · hiển thị phụ thuộc nhánh của privateImages. E01030. */ href={url} target="_blank" rel="noreferrer" aria-label={`Mở ảnh đánh giá ${i + 1}`}><img loading="lazy" src={url} alt={`Ảnh đánh giá ${i + 1}`} /></a>)}</div>;
}
