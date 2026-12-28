/*
 * Module Dịch vụ và xét duyệt · Web React.
 * Cung cấp thành phần giao diện xử lý dịch vụ.
 * Phụ thuộc nội bộ gồm «ServiceRequests.jsx», «Button.jsx», «Modal.jsx».
 * Được tham chiếu từ «ServicesCatalog.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServiceRequestModal», «close».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * ServiceRequestModal.jsx · F00257 · docs/modules/M12.md.
 */
import { useEffect, useRef, useState } from 'react';
import Modal from './common/Modal.jsx';
import Button from './common/Button.jsx';
import { ServiceRequestForm } from './ServiceRequests.jsx';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «confirming».
 * Nhận «{ service, onClose, onSuccess }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [confirming]».
 * Điểm gọi chính gồm «useRef», «useState», «keepEditing.current.focus», «focus», «content.current.querySelector».
 * Trả về cây giao diện cho React render.
 */
export default function ServiceRequestModal({ service, onClose, onSuccess }) {
  /* Giữ «dirty» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const dirty = useRef(false), sending = useRef(false);
  /* Giữ «content» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const content = useRef(null), keepEditing = useRef(null);
  /* Trạng thái «busy» được cập nhật qua «setBusy». K01162 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. */
  const [busy, setBusy] = useState(false), [confirming, setConfirming] = useState(false);
  useEffect(() => {
    if (confirming) keepEditing.current?.focus();
    else content.current?.querySelector('input')?.focus({ preventScroll: true });
  }, [confirming]);
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «sending.current», «confirming», «dirty.current».
   * Điểm gọi chính gồm «onClose».
   * Các lời gọi cập nhật gồm «setConfirming».
   * H01079 nhận thao tác từ E01115, E01118.
   */
  const close = () => {
    if (sending.current) return;
    if (confirming) { setConfirming(false); return; }
    if (dirty.current) setConfirming(true);
    else onClose();
  };
  return <Modal title={`Gửi yêu cầu — ${service.serviceName}`} className="service-request-entry-modal" maxWidth="720px" initialFocus="input" closeDisabled={busy} /* xét sending.current · cập nhật qua setConfirming. E01115 → H01079. Tra nơi truyền E01174. */ onClose={close}>
    {confirming && <div className="service-request-discard" role="alertdialog" aria-labelledby="discard-request-title" aria-describedby="discard-request-description">
      <h3 id="discard-request-title">Bỏ nội dung đang nhập?</h3>
      <p id="discard-request-description">Yêu cầu chưa được gửi. Nội dung bạn vừa nhập sẽ không được lưu.</p>
      <div className="svc-actions">
        <Button ref={keepEditing} type="button" className="svc-btn" /* «Tiếp tục nhập» · hiển thị phụ thuộc confirming · cập nhật qua setConfirming. E01116. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setConfirming(false)}>Tiếp tục nhập</Button>
        <Button type="button" variant="destructive" className="svc-btn" /* «Bỏ nội dung và đóng» · hiển thị phụ thuộc confirming. E01117. Tra nơi truyền E01174. */ onClick={onClose}>Bỏ nội dung và đóng</Button>
      </div>
    </div>}
    <div ref={content} hidden={confirming}>
      <ServiceRequestForm service={service} /* xét sending.current · cập nhật qua setConfirming. E01118 → H01079. Tra nơi truyền E01174. */ onCancel={close} /* onDirtyChange của ServiceRequestForm chuyển tới xử lý nội tuyến. E01119. */ onDirtyChange={value => { dirty.current = value; }}
        /* cập nhật qua setBusy. E01120. Setter cục bộ, xem effect khi giá trị đổi. */ onBusyChange={value => { sending.current = value; setBusy(value); }} /* onSuccess của ServiceRequestForm chuyển tới onSuccess. E01121. Tra nơi truyền E01175. */ onSuccess={onSuccess} />
    </div>
  </Modal>;
}
