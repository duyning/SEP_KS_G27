/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Quản lý render toàn bộ hệ thống Floating Chat Box qua React Portal vào document.body,
 * tránh bị ảnh hưởng bởi overflow: hidden, transform hoặc stacking context của layout cha.
 */
import { createPortal } from 'react-dom';
import { useMessaging } from '../../context/messagingState.js';
import FloatingChatWindow from './FloatingChatWindow.jsx';
import FloatingChatBubbleStack from './FloatingChatBubbleStack.jsx';

export default function FloatingChatManager() {
  const chat = useMessaging();
  const windows = chat?.windows || [];

  if (!windows.length || typeof document === 'undefined') return null;

  const openWindows = windows.filter(w => !w.minimized);
  const minimizedWindows = windows.filter(w => w.minimized);

  return createPortal(
    <div className="fc-portal-root" aria-live="polite">
      {openWindows.length > 0 && (
        <div className="fc-windows-dock">
          {openWindows.map(win => (
            <FloatingChatWindow
              key={win.key}
              win={win}
              isActive={chat.activeWindowKey === win.key}
            />
          ))}
        </div>
      )}
      <FloatingChatBubbleStack minimizedWindows={minimizedWindows} />
    </div>,
    document.body
  );
}
