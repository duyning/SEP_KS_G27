import { useState } from 'react';
import { Check, Copy, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import Modal from '../common/Modal.jsx';
import UIButton from '../common/Button.jsx';
import { serviceAreaText } from '../../services/service-areas.js';

function providerInitials(name) {
  const parts = (name || '?').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  return parts.slice(-2).map(part => part[0]).join('').toUpperCase();
}

export default function ServiceContactModal({ service, onClose }) {
  const [copied, setCopied] = useState(false);

  if (!service) return null;

  const phone = service.contactPhone?.trim();
  const email = service.contactEmail?.trim();
  const areaLabel = serviceAreaText(service) || 'Khu vực Hòa Lạc';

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
    <Modal title="Liên hệ nhà cung cấp" maxWidth="480px" onClose={onClose} className="sv-contact-modal">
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
                  onClick={copyPhone}
                  aria-label="Sao chép số điện thoại"
                  title="Sao chép số điện thoại"
                >
                  {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                  <span>{copied ? 'Đã chép' : 'Sao chép'}</span>
                </UIButton>
              </div>
              <a className="sv-btn sv-btn-primary sv-btn-lg" href={`tel:${phone}`}>
                <Phone size={17} aria-hidden="true" />
                <span>Gọi ngay</span>
              </a>
            </>
          ) : (
            <p className="sv-contact-missing">Nhà cung cấp chưa cập nhật số điện thoại.</p>
          )}

          {email && (
            <a className="sv-btn sv-btn-outline sv-btn-lg" href={`mailto:${email}`}>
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
