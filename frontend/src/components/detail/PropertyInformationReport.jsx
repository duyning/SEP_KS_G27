import { Clipboard, Phone } from 'lucide-react';
import { Modal } from '../PortalUI.jsx';
import { BRAND } from '../brand/index.js';
import '../../styles/property-information-report.css';

const reasons = ['Thông tin giá thuê', 'Địa chỉ / vị trí không chính xác', 'Hình ảnh không đúng thực tế', 'Thông tin liên hệ', 'Vấn đề khác'];

export default function PropertyInformationReport({ title, reason, note, onReasonChange, onNoteChange, onCopy, onClose }) {
  return <Modal title="Báo cáo thông tin nhà trọ" className="detail-prototype-modal detail-report-modal" onClose={onClose}>
    <div className="detail-report-body">
      <p className="detail-modal-subtitle">{title}</p>
      <fieldset className="detail-report-reasons">
        <legend>Thông tin cần phản ánh</legend>
        {reasons.map(value => <label key={value} className={reason === value ? 'is-selected' : ''}>
          <input type="radio" name="detail-report-reason" checked={reason === value} onChange={() => onReasonChange(value)} />
          <span>{value}</span>
        </label>)}
      </fieldset>
      <label className="detail-report-note" htmlFor="detail-report-note">
        Nội dung phản ánh
        <textarea id="detail-report-note" rows={4} maxLength={2000} value={note} onChange={event => onNoteChange(event.target.value)} placeholder="Mô tả rõ thông tin bạn muốn phản ánh…" />
      </label>
      <p className="detail-report-help">Chức năng gửi báo cáo trực tuyến chưa được mở. Bạn có thể sao chép nội dung và liên hệ hotline hỗ trợ.</p>
    </div>
    <footer className="detail-report-actions">
      <a href={`tel:${BRAND.hotline.replace(/\s/g, '')}`}><Phone size={17} aria-hidden="true" />Hotline hỗ trợ</a>
      <button type="button" onClick={onCopy}><Clipboard size={17} aria-hidden="true" />Sao chép nội dung</button>
    </footer>
  </Modal>;
}
