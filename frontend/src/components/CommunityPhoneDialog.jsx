/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Cung cấp thành phần giao diện xử lý cộng đồng · điện thoại.
 * Phụ thuộc nội bộ gồm «Modal.jsx», «accommodation-detail.js», «community-post-contacts.css».
 * Được tham chiếu từ «CommunityFeedCard.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityPhoneDialog», «copyNumber».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * CommunityPhoneDialog.jsx · F00155 · docs/modules/M08.md.
 */
import { useState } from 'react';
import { Copy, Phone } from 'lucide-react';
import { detailPhone } from '../services/accommodation-detail.js';
import Modal from './common/Modal.jsx';
import '../styles/community-post-contacts.css';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «feedback.error».
 * Nhận «{ number, onClose }» từ bên gọi.
 * Điểm gọi chính gồm «useState», «detailPhone».
 * Trả về cây giao diện cho React render.
 */
export default function CommunityPhoneDialog({ number, onClose }) {
  /* Trạng thái «feedback» được cập nhật qua «setFeedback». K00113 · Nơi đặt lại gồm copyNumber. */
  const [feedback, setFeedback] = useState(null);
  const callable = detailPhone(number);

  /*
   * Điểm gọi chính gồm «navigator.clipboard.writeText».
   * Các lời gọi cập nhật gồm «setFeedback».
   * Xử lý lỗi qua «catch».
   * H00404 nhận thao tác từ E00102.
   */
  async function copyNumber() {
    try {
      await navigator.clipboard.writeText(callable ?? number);
      setFeedback({ message: 'Đã sao chép số điện thoại.' });
    } catch {
      setFeedback({ message: 'Hãy chọn số bên trên để sao chép thủ công.', error: true });
    }
  }

  return (
    <Modal title="Liên hệ qua điện thoại" /* «Liên hệ qua điện thoại» · điểm xử lý onClose. E00099. Tra nơi truyền E00077. */ onClose={onClose} maxWidth="400px">
      <div className="community-phone-dialog">
        <input type="text" aria-label="Số điện thoại liên hệ" value={number} readOnly
          /* «Số điện thoại liên hệ» · khóa khi readOnly. E00100. */ onFocus={event => event.currentTarget.select()} />
        <div className="community-phone-actions">
          {callable && <a className="p-button primary" /* «Gọi điện» · Đích theo href · hiển thị phụ thuộc callable. E00101. */ href={`tel:${callable}`}>
            <Phone size={16} aria-hidden="true" /> Gọi điện
          </a>}
          <button type="button" className="p-button" /* «Sao chép số» · cập nhật qua setFeedback. E00102 → H00404. */ onClick={copyNumber}>
            <Copy size={16} aria-hidden="true" /> Sao chép số
          </button>
        </div>
        {feedback && <p role={feedback.error ? 'alert' : 'status'}>{feedback.message}</p>}
      </div>
    </Modal>
  );
}
