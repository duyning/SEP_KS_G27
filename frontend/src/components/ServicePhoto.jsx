/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý dịch vụ.
 * Phụ thuộc nội bộ gồm «service-registration.js», «service-catalog.css».
 * Được tham chiếu từ «ServiceDiscoveryParts.jsx», «ServiceGallery.jsx», «ServiceManagement.jsx», «ServiceCard.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServicePhoto».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * ServicePhoto.jsx · F00252 · docs/modules/M04.md. Khi effect chạy, đối chiếu A00370.
 */
import { useEffect, useState } from 'react';
import '../styles/service-catalog.css';
import { ImageOff, Wrench } from 'lucide-react';
import { serviceRegistrationApi } from '../services/service-registration.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!application?.hasImage», «controller.signal.aborted», «!controller.signal.aborted».
 * Nhận «{ application, url, index = 0, alt = 'Ảnh dịch vụ', backdrop = false }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [url, index, application?.registrationId, application?.revision, application?.hasImage]».
 * Điểm gọi chính gồm «useState», «catch», «then», «serviceRegistrationApi.image», «URL.createObjectURL».
 * Các lời gọi cập nhật gồm «setFailed», «setSource».
 * Trả về cây giao diện cho React render.
 */
export default function ServicePhoto({ application, url, index = 0, alt = 'Ảnh dịch vụ', backdrop = false }) {
  /* Trạng thái «source» được cập nhật qua «setSource» trong «ServicePhoto». */
  const [source, setSource] = useState(url || ''); const [failed, setFailed] = useState(false);
  /* Hiệu ứng liên quan đến «setFailed», «setSource», «catch» khi phụ thuộc thay đổi, gồm «url», «index», «application.registrationId», «application.revision», «application.hasImage». Hàm trả về phụ trách dọn dẹp. K01102 · Có nhánh dọn tài nguyên qua controller.abort. Đường gọi có thể tới A00370. */
  useEffect(() => {
    setFailed(false); setSource(url || '');
    if (!application?.hasImage) return;
    const controller = new AbortController(); let objectUrl;
    serviceRegistrationApi.image(application.registrationId, controller.signal, index).then(blob => {
      if (controller.signal.aborted) return;
      objectUrl = URL.createObjectURL(blob); setSource(objectUrl);
    }).catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => { controller.abort(); if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [url, index, application?.registrationId, application?.revision, application?.hasImage]);
  if (source && !failed && backdrop) return <span className="svc-photo-stage">
    <img className="svc-photo-backdrop" src={source} alt="" aria-hidden="true" />
    <img className="svc-photo-foreground" src={source} alt={alt} /* cập nhật qua setFailed. E01065. Setter cục bộ, xem effect khi giá trị đổi. */ onError={() => setFailed(true)} />
  </span>;
  return source && !failed ? <img className="svc-photo" src={source} alt={alt} loading="lazy" /* hiển thị phụ thuộc nhánh của source && !failed · cập nhật qua setFailed. E01066. Setter cục bộ, xem effect khi giá trị đổi. */ onError={() => setFailed(true)} />
    : <div className="svc-photo svc-photo-placeholder">{failed ? <ImageOff size={38} /> : <Wrench size={38} />}<span>{failed ? 'Không tải được ảnh' : 'Dịch vụ Hòa Lạc'}</span></div>;
}
