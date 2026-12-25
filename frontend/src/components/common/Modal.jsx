/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý «Modal».
 * Phụ thuộc nội bộ gồm «MotionUI.jsx».
 * Được tham chiếu từ «CommunityPhoneDialog.jsx», «CommunityPrototype.jsx», «PasswordRecoveryDialog.jsx», «RoomDepositTools.jsx», «SepayLinkGuide.jsx», «SepaySettings.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «Modal», «ModalBody», «focusable», «handleKeyDown».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * Modal.jsx · F00316 · docs/modules/M04.md.
 */
import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { motion, useIsPresent } from 'motion/react';
import { AnimatePresence, useSurfaceMotion } from '../motion/MotionUI.jsx';

/*
 * Trả về cây giao diện cho React render.
 * Nhận «giá trị theo khai báo» từ bên gọi.
 */
export default function Modal({ title, subtitle = null, icon = null, headerActions = null, isOpen = true, onClose, children, maxWidth = '560px', closeOnBackdrop = true, closeOnEscape = true, className = '', footer, initialFocus, closeDisabled = false, portal = false }) {
  return <AnimatePresence propagate>{isOpen && <ModalBody {...{ title, subtitle, icon, headerActions, onClose, children, maxWidth, closeOnBackdrop, closeOnEscape, className, footer, initialFocus, closeDisabled, portal }} />}</AnimatePresence>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «closeDisabled», «!present», «initialFocus».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [present, initialFocus]».
 * Điểm gọi chính gồm «useId», «useRef», «useIsPresent», «useSurfaceMotion», «focus», «overlay.querySelector».
 * Trả về cây giao diện cho React render.
 */
function ModalBody({ title, subtitle, icon, headerActions, onClose, children, maxWidth, closeOnBackdrop, closeOnEscape, className, footer, initialFocus, closeDisabled, portal }) {
  const titleId = useId();
  /* Giữ «overlayRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const overlayRef = useRef(null);
  /* Giữ «closeRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const closeRef = useRef(onClose);
  closeRef.current = closeDisabled ? undefined : onClose;
  /* Giữ «escapeRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const escapeRef = useRef(closeOnEscape);
  escapeRef.current = closeOnEscape;
  const present = useIsPresent();
  const surface = useSurfaceMotion();

  /* Hiệu ứng liên quan đến «filter», «overlay.querySelectorAll», «el.getClientRects» khi phụ thuộc thay đổi, gồm «present», «initialFocus». Hàm trả về phụ trách dọn dẹp. K01431 · Có nhánh dọn tài nguyên qua window.removeEventListener. */
  useEffect(() => {
    if (!present) return;
    const trigger = document.activeElement;
    const overlay = overlayRef.current;
    /*
     * Điểm gọi chính gồm «filter», «overlay.querySelectorAll», «el.getClientRects».
     * Điểm gọi trong mã gồm «ModalBody», «handleKeyDown».
     * H01341 được tham chiếu từ ModalBody, handleKeyDown.
     */
    const focusable = () => [...overlay.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex="0"]')].filter(el => el.getClientRects().length);
    (initialFocus ? overlay.querySelector(initialFocus) : focusable()[0])?.focus({ preventScroll: true });
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «e.key === 'Escape' && escapeRef.current», «e.key === 'Tab'», «e.shiftKey && document.activeElement === first».
     * Nhận «e» từ bên gọi.
     * Điểm gọi chính gồm «e.preventDefault», «closeRef.current», «focusable», «items.at», «last.focus», «first.focus».
     */
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && escapeRef.current) {
        /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
        e.preventDefault();
        closeRef.current?.();
      }
      if (e.key === 'Tab') {
        const items = focusable(), first = items[0], last = items.at(-1);
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    };
  }, [present, initialFocus]);

  const modalContent = (
    <div
      ref={overlayRef}
      className={`modal-overlay ${className}`.trim()}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      inert={!present || undefined}
      aria-hidden={!present || undefined}
      /* onClick của div chuyển tới closeRef.current. E01537. */ onClick={(e) => {
        if (closeOnBackdrop && e.target === overlayRef.current) closeRef.current?.();
      }}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(4px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
    >
      <motion.div
        className="modal-container"
        {...surface}
        data-ui-motion="dialog"
        style={{
          background: '#ffffff',
          borderRadius: '16px',
          width: '100%',
          maxWidth: maxWidth,
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
          border: '1px solid #e2e8f0',
          overflow: 'hidden',
        }}
      >
        <div
          className="modal-header"
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid #f1f5f9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
          }}
        >
          <div className="modal-title-group" style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
            {icon && <span className="modal-title-icon" aria-hidden="true">{icon}</span>}
            <div style={{ minWidth: 0 }}>
              <h3 id={titleId} style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#0f172a' }}>
                {title}
              </h3>
              {subtitle && (
                <p className="modal-subtitle" style={{ margin: '2px 0 0', fontSize: '13px', color: '#64748b', lineHeight: 1.4 }}>
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          <div className="modal-header-right" style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
            {headerActions}
            <button
              type="button"
              disabled={closeDisabled}
              /* «Đóng» · khóa khi closeDisabled. E01538. */ onClick={onClose}
              aria-label="Đóng"
              title="Đóng"
              style={{
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                color: '#64748b',
                padding: '6px',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <X size={20} />
            </button>
          </div>
        </div>
        <div className="modal-body" style={{ padding: '20px', overflowY: 'auto', flex: 1, minHeight: 0 }}>
          {children}
        </div>
        {footer && <div className="modal-footer" style={{ flexShrink: 0 }}>{footer}</div>}
      </motion.div>
    </div>
  );

  return portal && typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
}
