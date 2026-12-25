/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp các thao tác dịch vụ cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «Button.jsx», «Modal.jsx», «service-areas.js».
 * Được tham chiếu từ «ServicesCatalog.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «providerInitials», «ServiceContactModal», «copyPhone».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * ServiceContactModal.jsx · F00397 · docs/modules/M04.md.
 */
import { useState } from 'react';
import { Check, Copy, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import Modal from '../common/Modal.jsx';
import UIButton from '../common/Button.jsx';
import { serviceAreaText } from '../../services/service-areas.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!parts.length».
 * Nhận «name» · tên từ bên gọi.
 * Điểm gọi chính gồm «filter», «split», «trim», «toUpperCase», «join», «map».
 * Điểm gọi trong mã gồm «ServiceContactModal».
 * H01728 được tham chiếu từ ServiceContactModal.
 */
function providerInitials(name) {
  const parts = (name || '?').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  return parts.slice(-2).map(part => part[0]).join('').toUpperCase();
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!service», «phone», «copied».
 * Nhận «{ service, onClose }» từ bên gọi.
 * Điểm gọi chính gồm «useState», «service.contactPhone.trim», «service.contactEmail.trim», «serviceAreaText», «providerInitials».
 * Trả về cây giao diện cho React render.
 */
export default function ServiceContactModal({ service, onClose }) {
  /* Trạng thái «copied» được cập nhật qua «setCopied». K01955 · Nơi đặt lại gồm copyPhone. */
  const [copied, setCopied] = useState(false);

  if (!service) return null;

  const phone = service.contactPhone?.trim();
  const email = service.contactEmail?.trim();
  const areaLabel = serviceAreaText(service) || 'Khu vực Hòa Lạc';

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!phone || !navigator.clipboard?.writeText».
   * Điểm gọi chính gồm «navigator.clipboard.writeText», «window.setTimeout».
   * Các lời gọi cập nhật gồm «setCopied».
   * Xử lý lỗi qua «catch».
   * H01730 nhận thao tác từ E02151.
   */
  async function copyPhone() {
    if (!phone || !navigator.clipboard?.writeText) return;
    try {
      await navigator.clipboard.writeText(phone);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be unavailable in restricted contexts.
    }
  }

  return (
    <Modal title="Liên hệ nhà cung cấp" maxWidth="480px" /* «Liên hệ nhà cung cấp» · điểm xử lý onClose. E02150. Tra nơi truyền E01178. */ onClose={onClose} className="sv-contact-modal">
      <div className="sv-contact-sheet">
        <div className="sv-contact-provider">
          <span className="sv-provider-avatar" aria-hidden="true">
            {providerInitials(service.providerName)}
          </span>
          <div className="sv-contact-provider-info">
            <strong>{service.providerName || 'Nhà cung cấp NestHub'}</strong>
            <span className="sv-contact-service-name">{service.serviceName}</span>
            <span className="sv-contact-area">
              <MapPin size={13} aria-hidden="true" />
              <span>{areaLabel}</span>
            </span>
          </div>
        </div>

        <div className="sv-contact-actions-stack">
          {phone ? (
            <>
              <div className="sv-contact-phone-box">
                <div className="sv-contact-phone-meta">
                  <small>Số điện thoại liên hệ</small>
                  <strong>{phone}</strong>
                </div>
                <UIButton
                  type="button"
                  variant="secondary"
                  className="sv-btn sv-btn-outline sv-btn-icon-copy"
                  /* «Sao chép số điện thoại» · hiển thị phụ thuộc nhánh của phone · xét !phone || !navigator.clipboard?.writeText · cập nhật qua setCopied. E02151 → H01730. */ onClick={copyPhone}
                  aria-label="Sao chép số điện thoại"
                  title="Sao chép số điện thoại"
                >
                  {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                  <span>{copied ? 'Đã chép' : 'Sao chép'}</span>
                </UIButton>
              </div>
              <a className="sv-btn sv-btn-primary sv-btn-lg" /* Đích theo href · hiển thị phụ thuộc nhánh của phone. E02152. */ href={`tel:${phone}`}>
                <Phone size={17} aria-hidden="true" />
                <span>Gọi ngay</span>
              </a>
            </>
          ) : (
            <p className="sv-contact-missing">Nhà cung cấp chưa cập nhật số điện thoại.</p>
          )}

          {email && (
            <a className="sv-btn sv-btn-outline sv-btn-lg" /* Đích theo href · hiển thị phụ thuộc email. E02153. */ href={`mailto:${email}`}>
              <Mail size={16} aria-hidden="true" />
              <span>Gửi email · {email}</span>
            </a>
          )}
        </div>

        <p className="sv-contact-tip">
          <ShieldCheck size={15} aria-hidden="true" />
          <span>Hãy xác nhận rõ phạm vi công việc và chi phí trọn gói trước khi sử dụng dịch vụ.</span>
        </p>
      </div>
    </Modal>
  );
}
