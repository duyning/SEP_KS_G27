/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp thành phần giao diện xử lý nhà trọ.
 * Phụ thuộc nội bộ gồm «PortalUI.jsx», «PropertyPhotoGuide.jsx», «MotionUI.jsx».
 * Được tham chiếu từ «RegistrationWizard.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «formatBytes», «GalleryCard», «PropertyImagesStep».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * PropertyImagesStep.jsx · F00378 · docs/modules/M05.md.
 */
import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  ImagePlus,
  RefreshCw,
  Star,
  Trash2,
  Upload
} from 'lucide-react';
import { MotionButton } from '../motion/MotionUI.jsx';
import { Modal } from '../PortalUI.jsx';
import PropertyPhotoGuide from '../PropertyPhotoGuide.jsx';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!bytes || bytes <= 0», «bytes < 1024 * 1024».
 * Nhận «bytes» từ bên gọi.
 * Điểm gọi chính gồm «toFixed».
 * Điểm gọi trong mã gồm «GalleryCard».
 * H01591 được tham chiếu từ GalleryCard.
 */
function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «cover».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [file]».
 * Điểm gọi chính gồm «useState», «useRef», «URL.createObjectURL», «formatBytes».
 * Các lời gọi cập nhật gồm «setUrl».
 * Trả về cây giao diện cho React render.
 */
function GalleryCard({
  file,
  index,
  total,
  cover,
  disabled,
  onPreview,
  onCover,
  onMoveLeft,
  onMoveRight,
  onReplace,
  onRemove
}) {
  /* Trạng thái «url» · địa chỉ được cập nhật qua «setUrl» trong «GalleryCard». */
  const [url, setUrl] = useState('');
  /* Giữ «replaceInputRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const replaceInputRef = useRef(null);

  /* Hiệu ứng liên quan đến «URL.createObjectURL», «setUrl», «URL.revokeObjectURL» khi phụ thuộc thay đổi, gồm «file». Hàm trả về phụ trách dọn dẹp. */
  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  return (
    <figure className={`prw-photo-card${cover ? ' is-cover' : ''}`}>
      <div className="prw-photo-thumb">
        <img src={url || undefined} alt={file.name} />
        <span className="prw-photo-index">#{index + 1}</span>
        {cover && (
          <span className="prw-cover-badge">
            <Star size={11} fill="currentColor" aria-hidden="true" />
            <span>Ảnh đại diện</span>
          </span>
        )}
        <button
          type="button"
          className="prw-photo-zoom"
          title={`Xem trước ${file.name}`}
          aria-label={`Xem trước ${file.name}`}
          /* onClick của button chuyển tới onPreview. E01978. */ onClick={() => url && onPreview({ src: url, name: file.name })}
        >
          <Eye size={15} aria-hidden="true" />
        </button>
      </div>

      <figcaption className="prw-photo-meta">
        <div className="prw-photo-info">
          <strong title={file.name}>{file.name}</strong>
          <span>
            <CheckCircle2 size={12} aria-hidden="true" />
            {formatBytes(file.size)} · Sẵn sàng
          </span>
        </div>

        <div className="prw-photo-controls">
          {!cover && (
            <button
              type="button"
              className="prw-photo-btn primary"
              disabled={disabled}
              /* «Đặt làm ảnh đại diện» · khóa khi disabled · hiển thị phụ thuộc !cover. E01979. */ onClick={onCover}
              title="Đặt làm ảnh đại diện"
            >
              <Star size={12} aria-hidden="true" />
              <span>Đặt đại diện</span>
            </button>
          )}
          <div className="prw-photo-actions">
            {total > 1 && (
              <>
                <button
                  type="button"
                  className="prw-photo-icon-btn"
                  disabled={disabled || index === 0}
                  /* khóa khi disabled || index === 0 · hiển thị phụ thuộc total > 1. E01980. */ onClick={onMoveLeft}
                  aria-label={`Di chuyển ảnh ${index + 1} sang trái`}
                  title="Đưa lên trước"
                >
                  <ChevronLeft size={14} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="prw-photo-icon-btn"
                  disabled={disabled || index === total - 1}
                  /* khóa khi disabled || index === total - 1 · hiển thị phụ thuộc total > 1. E01981. */ onClick={onMoveRight}
                  aria-label={`Di chuyển ảnh ${index + 1} sang phải`}
                  title="Đưa ra sau"
                >
                  <ChevronRight size={14} aria-hidden="true" />
                </button>
              </>
            )}
            <button
              type="button"
              className="prw-photo-icon-btn"
              disabled={disabled}
              /* khóa khi disabled. E01982. */ onClick={() => replaceInputRef.current?.click()}
              aria-label={`Thay ảnh ${file.name}`}
              title="Thay ảnh"
            >
              <RefreshCw size={13} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="prw-photo-icon-btn danger"
              disabled={disabled}
              /* khóa khi disabled. E01983. */ onClick={onRemove}
              aria-label={`Xóa ảnh ${file.name}`}
              title="Xóa ảnh"
            >
              <Trash2 size={13} aria-hidden="true" />
            </button>
          </div>
        </div>

        <input
          ref={replaceInputRef}
          type="file"
          className="prw-sr-file"
          accept="image/jpeg,image/png,image/webp"
          disabled={disabled}
          /* khóa khi disabled. E01984. */ onChange={(e) => {
            const nextFile = e.target.files?.[0];
            e.target.value = '';
            if (nextFile) onReplace(nextFile);
          }}
        />
      </figcaption>
    </figure>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «photos.length > 0», «dragging», «error».
 * Nhận «{ photos, error, disabled, onAddPhotos, onReplacePhoto, onRemovePhoto, onSetCover, onReorderPhoto }» từ bên gọi.
 * Điểm gọi chính gồm «useState», «useRef», «Boolean», «photos.map».
 * Trả về cây giao diện cho React render.
 */
export default function PropertyImagesStep({
  photos,
  error,
  disabled,
  onAddPhotos,
  onReplacePhoto,
  onRemovePhoto,
  onSetCover,
  onReorderPhoto
}) {
  /* Trạng thái «dragging» được cập nhật qua «setDragging». */
  const [dragging, setDragging] = useState(false);
  /* Trạng thái «lightbox» được cập nhật qua «setLightbox». */
  const [lightbox, setLightbox] = useState(null);
  /* Giữ «inputRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const inputRef = useRef(null);
  const remaining = Math.max(0, 10 - photos.length);

  return (
    <div className="prw-step-body">
      <section className="prw-group-card" aria-labelledby="prw-group-photos">
        <div className="prw-group-head-split">
          <div className="prw-group-head">
            <span className="prw-group-icon" aria-hidden="true">
              <Camera size={17} />
            </span>
            <div>
              <h4 id="prw-group-photos">Thư viện ảnh thực tế nhà trọ</h4>
              <p>Tải từ 1 đến 10 ảnh rõ nét. Ảnh đầu tiên sẽ được dùng làm ảnh đại diện hiển thị.</p>
            </div>
          </div>
          <span className={`prw-count-pill${photos.length > 0 ? ' is-ready' : ''}`}>
            {photos.length} / 10 ảnh
          </span>
        </div>

        {/* Drag & Drop Upload Zone */}
        <div
          className={`prw-dropzone${dragging ? ' is-dragging' : ''}${error ? ' has-error' : ''}`}
          /* cập nhật qua setDragging. E01985. */ onDragOver={(event) => {
            /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
            event.preventDefault();
            if (!disabled) setDragging(true);
          }}
          /* cập nhật qua setDragging. E01986. */ onDragLeave={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false);
          }}
          /* cập nhật qua setDragging. E01987. Tra nơi truyền E02026. */ onDrop={(event) => {
            /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
            event.preventDefault();
            setDragging(false);
            if (!disabled) onAddPhotos(event.dataTransfer.files);
          }}
        >
          <span className="prw-dropzone-icon" aria-hidden="true">
            <ImagePlus size={26} />
          </span>
          <strong>Kéo thả nhiều hình ảnh vào đây hoặc chọn từ thiết bị</strong>
          <p id="photos-hint">
            Hỗ trợ JPG, PNG, WEBP · Tối đa 5 MB mỗi ảnh · Còn có thể thêm {remaining} ảnh.
          </p>
          <MotionButton
            type="button"
            className="prw-btn prw-btn-soft"
            disabled={disabled || remaining === 0}
            /* khóa khi disabled || remaining === 0. E01988. */ onClick={() => inputRef.current?.click()}
          >
            <Upload size={16} aria-hidden="true" />
            <span>{remaining === 0 ? 'Đã đạt tối đa 10 ảnh' : 'Chọn ảnh từ thiết bị'}</span>
          </MotionButton>
          <input
            ref={inputRef}
            id="photos"
            type="file"
            className="prw-sr-file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            disabled={disabled}
            aria-label="Chọn ảnh nhà trọ"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'photos-hint photos-error' : 'photos-hint'}
            /* «Chọn ảnh nhà trọ» · khóa khi disabled. E01989. Tra nơi truyền E02026. */ onChange={(event) => {
              onAddPhotos(event.target.files);
              event.target.value = '';
            }}
          />
        </div>

        {error && (
          <p id="photos-error" className="prw-field-error" role="alert">
            <AlertCircle size={14} aria-hidden="true" />
            <span>{error}</span>
          </p>
        )}

        {/* Photo Gallery Grid */}
        {photos.length > 0 && (
          <div className="prw-photo-grid" aria-label="Ảnh nhà trọ đã chọn">
            {photos.map((file, index) => (
              <GalleryCard
                key={`${file.name}-${file.lastModified}-${file.size}-${index}`}
                file={file}
                index={index}
                total={photos.length}
                cover={index === 0}
                disabled={disabled}
                /* khóa khi disabled · hiển thị phụ thuộc photos.length > 0 · cập nhật qua setLightbox. E01990. Setter cục bộ, xem effect khi giá trị đổi. */ onPreview={setLightbox}
                /* khóa khi disabled · hiển thị phụ thuộc photos.length > 0. E01991. Tra nơi truyền E02029. */ onCover={() => onSetCover(index)}
                /* khóa khi disabled · hiển thị phụ thuộc photos.length > 0. E01992. Tra nơi truyền E02030. */ onMoveLeft={() => onReorderPhoto(index, index - 1)}
                /* khóa khi disabled · hiển thị phụ thuộc photos.length > 0. E01993. Tra nơi truyền E02030. */ onMoveRight={() => onReorderPhoto(index, index + 1)}
                /* khóa khi disabled · hiển thị phụ thuộc photos.length > 0. E01994. Tra nơi truyền E02027. */ onReplace={(nextFile) => onReplacePhoto(index, nextFile)}
                /* khóa khi disabled · hiển thị phụ thuộc photos.length > 0. E01995. Tra nơi truyền E02028. */ onRemove={() => onRemovePhoto(index)}
              />
            ))}
          </div>
        )}

        <details className="prw-collapsible" open={photos.length === 0 || undefined}>
          <summary>
            <Camera size={15} aria-hidden="true" />
            <span>Gợi ý các góc chụp giúp hồ sơ dễ được duyệt và thu hút khách</span>
          </summary>
          <div className="prw-collapsible-body">
            <PropertyPhotoGuide embedded />
          </div>
        </details>
      </section>

      {lightbox && (
        <Modal title={lightbox.name} className="prw-lightbox-modal" /* «lightbox.name» · hiển thị phụ thuộc lightbox · cập nhật qua setLightbox. E01996. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setLightbox(null)}>
          <div className="prw-lightbox-body">
            <img src={lightbox.src} alt={lightbox.name} />
          </div>
        </Modal>
      )}
    </div>
  );
}
