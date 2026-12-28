/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Header cho Floating Chat Box (phong cách Messenger, bảng màu NestHub Teal).
 * Gồm: Avatar tròn 40px, tên + vai trò/nhà trọ, vùng nhấn để thu nhỏ và 3 nút (Mở rộng, Thu nhỏ, Đóng).
 */
import { ArrowLeft, Building2, Maximize2, Minus, X } from 'lucide-react';

export default function FloatingChatHeader({
  title,
  subtitle = '',
  isGroup = false,
  onExpand,
  onMinimize,
  onClose,
}) {
  const initial = (title || '?').trim().charAt(0).toUpperCase() || '?';

  return (
    <header className="fc-header">
      <button
        type="button"
        className="fc-mobile-back"
        onClick={onClose}
        aria-label="Quay lại trang trước"
        title="Quay lại"
      >
        <ArrowLeft size={20} aria-hidden="true" />
      </button>

      <button
        type="button"
        className="fc-header-identity"
        onClick={onMinimize}
        title="Nhấn để thu nhỏ hộp thoại"
        aria-label={`Thu nhỏ hội thoại ${title || ''}`}
      >
        <span className={`fc-avatar${isGroup ? ' is-group' : ''}`} aria-hidden="true">
          {isGroup ? <Building2 size={19} /> : initial}
        </span>
        <span className="fc-header-copy">
          <strong title={title || ''}>{title || 'Tin nhắn'}</strong>
          {subtitle && <small title={subtitle}>{subtitle}</small>}
        </span>
      </button>

      <div className="fc-header-actions">
        <button
          type="button"
          className="fc-header-btn"
          onClick={onExpand}
          aria-label="Mở rộng sang trang Tin nhắn đầy đủ"
          title="Mở rộng sang trang Tin nhắn"
        >
          <Maximize2 size={16} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="fc-header-btn fc-hide-mobile"
          onClick={onMinimize}
          aria-label="Thu nhỏ thành bong bóng"
          title="Thu nhỏ"
        >
          <Minus size={18} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="fc-header-btn"
          onClick={onClose}
          aria-label="Đóng hộp thoại"
          title="Đóng"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
