/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Cột bong bóng avatar thu nhỏ nằm ở cạnh phải phía dưới màn hình (tương tự Messenger).
 * - Hiển thị tối đa 4 bong bóng trực tiếp, gom phần dư vào nút "+N".
 * - Giữ nguyên bản nháp, thẻ phòng đính kèm và số tin chưa đọc mà không tự đánh dấu đã đọc.
 */
import { useState } from 'react';
import { Building2, X } from 'lucide-react';
import { useMessaging } from '../../context/messagingState.js';

const MAX_VISIBLE_BUBBLES = 4;

export default function FloatingChatBubbleStack({ minimizedWindows = [] }) {
  const chat = useMessaging();
  const [overflowOpen, setOverflowOpen] = useState(false);

  if (!minimizedWindows.length) return null;

  const visible = minimizedWindows.slice(0, MAX_VISIBLE_BUBBLES);
  const hidden = minimizedWindows.slice(MAX_VISIBLE_BUBBLES);

  return (
    <div className="fc-bubble-stack" aria-label="Các cuộc trò chuyện đang thu nhỏ">
      {hidden.length > 0 && (
        <div className="fc-bubble-overflow-wrap">
          <button
            type="button"
            className="fc-bubble-overflow-btn"
            aria-label={`Xem thêm ${hidden.length} hội thoại đang thu nhỏ`}
            aria-expanded={overflowOpen}
            onClick={() => setOverflowOpen(v => !v)}
          >
            +{hidden.length}
          </button>
          {overflowOpen && (
            <div className="fc-bubble-overflow-menu" role="menu">
              {hidden.map(win => {
                const label = win.kind === 'GROUP' ? win.title : win.peer?.name || 'Tin nhắn';
                return (
                  <button
                    key={win.key}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setOverflowOpen(false);
                      chat.restoreChat(win.key);
                    }}
                  >
                    <span className="fc-overflow-name">{label}</span>
                    {win.unreadCount > 0 && (
                      <span className="fc-unread-badge">
                        {win.unreadCount > 99 ? '99+' : win.unreadCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {visible.map(win => {
        const isGroup = win.kind === 'GROUP';
        const label = isGroup ? win.title || 'Nhóm nhà trọ' : win.peer?.name || 'Tin nhắn';
        const initial = label.trim().charAt(0).toUpperCase() || '?';

        return (
          <div key={win.key} className="fc-bubble-item">
            <button
              type="button"
              className={`fc-bubble-btn${isGroup ? ' is-group' : ''}`}
              onClick={() => chat.restoreChat(win.key)}
              aria-label={`Mở lại hội thoại ${label}${win.unreadCount > 0 ? `, ${win.unreadCount} tin chưa đọc` : ''}`}
              title={label}
            >
              {isGroup ? <Building2 size={21} aria-hidden="true" /> : <span>{initial}</span>}
              {win.unreadCount > 0 && (
                <span className="fc-bubble-unread" aria-hidden="true">
                  {win.unreadCount > 99 ? '99+' : win.unreadCount}
                </span>
              )}
            </button>
            <span className="fc-bubble-tooltip" role="tooltip">
              {label}
            </span>
            <button
              type="button"
              className="fc-bubble-close"
              aria-label={`Đóng bong bóng ${label}`}
              title="Đóng"
              onClick={e => {
                e.stopPropagation();
                chat.closeChat(win.key);
              }}
            >
              <X size={12} aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
