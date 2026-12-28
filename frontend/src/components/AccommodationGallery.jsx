/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp thành phần giao diện xử lý tìm phòng.
 * Phụ thuộc nội bộ gồm «PortalUI.jsx».
 * Điểm đọc đầu tiên gồm «GalleryPhoto», «AccommodationGallery», «step».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * AccommodationGallery.jsx · F00138 · docs/modules/M05.md.
 */
import { useState } from 'react';
import { ChevronLeft, ChevronRight, ImageOff, Images } from 'lucide-react';
import { Modal } from './PortalUI.jsx';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «photo?.url && failed !== photo.url», «eager».
 * Nhận «{ photo, alt, eager = false }» từ bên gọi.
 * Điểm gọi chính gồm «useState».
 */
function GalleryPhoto({ photo, alt, eager = false }) {
  /* Trạng thái «failed» được cập nhật qua «setFailed». */
  const [failed, setFailed] = useState(null);
  return photo?.url && failed !== photo.url
    ? <img src={photo.url} alt={alt} loading={eager ? 'eager' : 'lazy'} /* hiển thị phụ thuộc nhánh của photo?.url && failed !== photo.url · cập nhật qua setFailed. E00014. Setter cục bộ, xem effect khi giá trị đổi. */ onError={() => setFailed(photo.url)} />
    : <span className="rd-photo-empty"><ImageOff size={36} /><span>Chưa có ảnh</span></span>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «count === 0», «index === 0».
 * Nhận «{ photos, title }» từ bên gọi.
 * Điểm gọi chính gồm «useState», «map», «photos.slice», «photos.map».
 * Trả về cây giao diện cho React render.
 */
export default function AccommodationGallery({ photos, title }) {
  /* Trạng thái «active» được cập nhật qua «setActive». K00011 · Nơi đặt lại gồm step. */
  const [active, setActive] = useState(null);
  const count = photos.length;
  /*
   * Xử lý «step» trong phạm vi tìm phòng.
   * Nhận «direction» từ bên gọi.
   * Các lời gọi cập nhật gồm «setActive».
   * H00336 nhận thao tác từ E00018, E00019, E00020.
   */
  const step = direction => setActive(value => (value + direction + count) % count);
  return <>
    <section className={`rd-gallery rd-gallery-count-${Math.min(count, 5)}`} aria-label="Hình ảnh nhà trọ">
      {count === 0 ? <div className="rd-gallery-missing"><GalleryPhoto alt={title} /></div> : photos.slice(0, 5).map((photo, index) =>
        <button type="button" className={`rd-gallery-cell ${index === 0 ? 'rd-gallery-main' : ''}`} key={photo.url} /* hiển thị phụ thuộc nhánh của count === 0 · cập nhật qua setActive. E00015. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setActive(index)} aria-label={`Xem ảnh ${index + 1} của ${title}`}>
          <GalleryPhoto photo={photo} alt={`${title} - ảnh ${index + 1}`} eager={index === 0} />
        </button>)}
      {count > 0 && <button className="rd-gallery-all" type="button" /* «Xem tất cả ảnh» · hiển thị phụ thuộc count > 0 · cập nhật qua setActive. E00016. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setActive(0)}><Images size={17} />Xem tất cả {count} ảnh</button>}
    </section>
    {active !== null && count > 0 && <Modal title={`Hình ảnh nhà trọ · ${active + 1}/${count}`} className="rd-gallery-modal" /* hiển thị phụ thuộc active !== null && count > 0 · cập nhật qua setActive. E00017. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setActive(null)}>
      <div className="rd-lightbox" /* hiển thị phụ thuộc active !== null && count > 0 · cập nhật qua setActive. E00018 → H00336. */ onKeyDown={event => { if (event.key === 'ArrowLeft') { event.preventDefault(); step(-1); } if (event.key === 'ArrowRight') { event.preventDefault(); step(1); } }}>
        <div className="rd-lightbox-main"><GalleryPhoto photo={photos[active]} alt={`${title} - ảnh ${active + 1}`} eager />
          {count > 1 && <><button type="button" className="rd-image-prev" /* «Ảnh trước» · hiển thị phụ thuộc count > 1 · cập nhật qua setActive. E00019 → H00336. */ onClick={() => step(-1)} aria-label="Ảnh trước"><ChevronLeft /></button><button type="button" className="rd-image-next" /* «Ảnh sau» · hiển thị phụ thuộc count > 1 · cập nhật qua setActive. E00020 → H00336. */ onClick={() => step(1)} aria-label="Ảnh sau"><ChevronRight /></button></>}
        </div>
        <div className="rd-lightbox-thumbs">{photos.map((photo, index) => <button type="button" key={photo.url} /* hiển thị phụ thuộc active !== null && count > 0 · cập nhật qua setActive. E00021. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setActive(index)} aria-label={`Ảnh ${index + 1}`} aria-pressed={active === index}><GalleryPhoto photo={photo} alt={`Ảnh thu nhỏ ${index + 1}`} /></button>)}</div>
      </div>
    </Modal>}
  </>;
}
