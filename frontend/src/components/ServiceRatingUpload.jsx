/*
 * Module Dịch vụ và xét duyệt · Web React.
 * Cung cấp thành phần giao diện xử lý dịch vụ.
 * Phụ thuộc nội bộ gồm «Button.jsx», «service-feedback.js».
 * Được tham chiếu từ «ServiceRatings.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServiceRatingUpload», «add».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * ServiceRatingUpload.jsx · F00254 · docs/modules/M12.md.
 */
import { useEffect, useId, useState } from 'react';
import UIButton from './common/Button.jsx';
import { feedbackImageError } from '../services/service-feedback.js';

// Rating-only presentation; use the same image validation as the existing uploader.
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «dragging», «disabled», «error».
 * Nhận «{ images, onChange, disabled }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [images]».
 * Điểm gọi chính gồm «useId», «useState», «images.map», «URL.createObjectURL», «previews.map».
 * Các lời gọi cập nhật gồm «setPreviews».
 * Trả về cây giao diện cho React render.
 */
export default function ServiceRatingUpload({ images, onChange, disabled }) {
  const id = useId();
  /* Trạng thái «previews» được cập nhật qua «setPreviews» trong «ServiceRatingUpload». */
  const [previews, setPreviews] = useState([]);
  /* Trạng thái «error» được cập nhật qua «setError». K01105 · Nơi đặt lại gồm add. */
  const [error, setError] = useState('');
  /* Trạng thái «dragging» được cập nhật qua «setDragging». */
  const [dragging, setDragging] = useState(false);
  /* Hiệu ứng liên quan đến «images.map», «URL.createObjectURL», «setPreviews» khi phụ thuộc thay đổi, gồm «images». Hàm trả về phụ trách dọn dẹp. */
  useEffect(() => {
    const urls = images.map(file => URL.createObjectURL(file)); setPreviews(urls);
    return () => urls.forEach(url => URL.revokeObjectURL(url));
  }, [images]);
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «disabled», «!message».
   * Nhận «files» · các tệp từ bên gọi.
   * Điểm gọi chính gồm «feedbackImageError», «onChange».
   * Các lời gọi cập nhật gồm «setError».
   * H01057 nhận thao tác từ E01069, E01070.
   */
  function add(files) {
    if (disabled) return;
    const next = [...images, ...Array.from(files || [])];
    const message = feedbackImageError(next); setError(message); if (!message) onChange(next);
  }
  return <div className="svc-ratings-upload">
    <div className="svc-ratings-upload-heading"><label htmlFor={id}>Ảnh đính kèm <span>(không bắt buộc)</span></label><span>{images.length}/5 ảnh</span></div>
    <label htmlFor={id} className={`svc-ratings-dropzone${dragging ? ' is-dragging' : ''}${disabled ? ' is-disabled' : ''}`} /* cập nhật qua setDragging. E01067. */ onDragOver={e => { e.preventDefault(); if (!disabled) setDragging(true); }} /* cập nhật qua setDragging. E01068. */ onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget)) setDragging(false); }} /* xét disabled · cập nhật qua setDragging, setError. E01069 → H01057. Tra nơi truyền E01090. */ onDrop={e => { e.preventDefault(); setDragging(false); add(e.dataTransfer.files); }}>
      <input id={id} className="svc-ratings-visually-hidden" type="file" multiple accept="image/jpeg,image/png,image/webp" disabled={disabled} aria-invalid={!!error} aria-describedby={`${id}-hint${error ? ` ${id}-error` : ''}`} /* khóa khi disabled · xét disabled · cập nhật qua setError. E01070 → H01057. Tra nơi truyền E01090. */ onChange={e => { add(e.target.files); e.target.value = ''; }} />
      <span className="svc-ratings-upload-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 16V4m-4 4 4-4 4 4M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" /></svg></span>
      <span><strong>Chọn ảnh</strong> hoặc kéo thả vào đây</span><small id={`${id}-hint`}>Tối đa 5 ảnh JPG, PNG, WEBP; 5 MB/ảnh.</small>
    </label>
    {error && <p id={`${id}-error`} role="alert" className="svc-ratings-upload-error">{error}</p>}
    {!!previews.length && <div className="svc-ratings-upload-previews">{previews.map((url, i) => <div className="svc-ratings-upload-preview" key={url}>
      <img src={url} alt={`Ảnh đính kèm ${i + 1}`} /><UIButton type="button" className="svc-ratings-remove-image" disabled={disabled} /* khóa khi disabled · hiển thị phụ thuộc !!previews.length · cập nhật qua setError. E01071. Tra nơi truyền E01090. */ onClick={() => { onChange(images.filter((_, index) => index !== i)); setError(''); }} aria-label={`Xóa ảnh ${i + 1}`}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg></UIButton><span title={images[i]?.name}>{images[i]?.name}</span>
    </div>)}</div>}
  </div>;
}
