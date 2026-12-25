/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý chủ trọ.
 * Phụ thuộc nội bộ gồm «MotionUI.jsx».
 * Được tham chiếu từ «HostPropertyPage.jsx», «HostRoomTypesPage.jsx», «HostRoomsPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostActionMenu», «toggleMenu», «onPointerDown», «onKeyDown».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * HostActionMenu.jsx · F00181 · docs/modules/M04.md.
 */
import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MoreHorizontal } from 'lucide-react';
import { AnimatePresence, MotionButton, MotionMenu } from './motion/MotionUI.jsx';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!visibleItems.length», «!open», «open».
 * Nhận «{ items = [], label = 'Thao tác khác', align = 'right' }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [open]».
 * Điểm gọi chính gồm «useState», «useId», «useRef», «items.filter», «requestAnimationFrame», «listRef.current.querySelectorAll».
 * Trả về cây giao diện cho React render.
 */
export default function HostActionMenu({ items = [], label = 'Thao tác khác', align = 'right' }) {
  /* Trạng thái «open» được cập nhật qua «setOpen». K00395 · Ban đầu false. true là đang mở, false là đang đóng. Nơi đặt lại gồm toggleMenu, onPointerDown, onKeyDown. */
  const [open, setOpen] = useState(false);
  /* Trạng thái «dropUp» được cập nhật qua «setDropUp». K00396 · Nơi đặt lại gồm toggleMenu. */
  const [dropUp, setDropUp] = useState(false);
  const menuId = useId();
  /* Giữ «wrapperRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const wrapperRef = useRef(null);
  /* Giữ «triggerRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const triggerRef = useRef(null);
  /* Giữ «listRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const listRef = useRef(null);

  const visibleItems = items.filter(Boolean);
  if (!visibleItems.length) return null;

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!open && triggerRef.current».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.stopPropagation», «triggerRef.current.getBoundingClientRect».
   * Các lời gọi cập nhật gồm «setDropUp», «setOpen».
   * H00564 nhận thao tác từ E00330.
   */
  const toggleMenu = event => {
    /* Chặn sự kiện lan lên phần tử cha để tránh chạy thêm thao tác của vùng bao ngoài. */
    event.stopPropagation();
    if (!open && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      setDropUp(spaceBelow < 210 && rect.top > 220);
    }
    setOpen(prev => !prev);
  };

  /* Hiệu ứng liên quan đến «requestAnimationFrame», «wrapperRef.current.contains», «setOpen» khi phụ thuộc thay đổi, gồm «open». Hàm trả về phụ trách dọn dẹp. K00401 · Có nhánh dọn tài nguyên qua document.removeEventListener. */
  useEffect(() => {
    if (!open) return;

    const focusFirst = requestAnimationFrame(() => {
      const focusables = listRef.current?.querySelectorAll('[role="menuitem"]:not([aria-disabled="true"]):not(:disabled)');
      focusables?.[0]?.focus({ preventScroll: true });
    });

    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «wrapperRef.current && !wrapperRef.current.contains(event.target)».
     * Nhận «event» · sự kiện từ bên gọi.
     * Điểm gọi chính gồm «wrapperRef.current.contains».
     * Các lời gọi cập nhật gồm «setOpen».
     */
    const onPointerDown = event => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «event.key === 'Escape'», «!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)», «!nodes.length».
     * Nhận «event» · sự kiện từ bên gọi.
     * Điểm gọi chính gồm «event.preventDefault», «event.stopPropagation», «triggerRef.current.focus», «includes», «listRef.current.querySelectorAll», «nodes.indexOf».
     * Các lời gọi cập nhật gồm «setOpen».
     */
    const onKeyDown = event => {
      if (event.key === 'Escape') {
        /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
        event.preventDefault();
        /* Chặn sự kiện lan lên phần tử cha để tránh chạy thêm thao tác của vùng bao ngoài. */
        event.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus({ preventScroll: true });
        return;
      }
      if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
      const nodes = [...(listRef.current?.querySelectorAll('[role="menuitem"]:not([aria-disabled="true"]):not(:disabled)') || [])];
      if (!nodes.length) return;
      /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
      event.preventDefault();
      const index = nodes.indexOf(document.activeElement);
      if (event.key === 'Home') nodes[0].focus();
      else if (event.key === 'End') nodes[nodes.length - 1].focus();
      else if (event.key === 'ArrowDown') nodes[(index + 1) % nodes.length].focus();
      else if (event.key === 'ArrowUp') nodes[(index - 1 + nodes.length) % nodes.length].focus();
    };

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      cancelAnimationFrame(focusFirst);
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div className="hm-action-menu-wrap" ref={wrapperRef}>
      <MotionButton
        ref={triggerRef}
        type="button"
        className={`hm-icon-btn hm-menu-trigger ${open ? 'is-open' : ''}`}
        aria-label={label}
        title={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        /* «label» · xét !open && triggerRef.current · cập nhật qua setDropUp, setOpen. E00330 → H00564. */ onClick={toggleMenu}
      >
        <MoreHorizontal size={16} />
      </MotionButton>

      <AnimatePresence>
        {open && (
          <MotionMenu
            id={menuId}
            ref={listRef}
            role="menu"
            aria-label={label}
            className={`hm-action-menu hm-align-${align} ${dropUp ? 'is-drop-up' : ''}`}
            style={{
              transformOrigin: `${dropUp ? 'bottom' : 'top'} ${align === 'left' ? 'left' : 'right'}`,
            }}
          >
            {visibleItems.map((item, index) => {
              if (item.divider) {
                return <div key={`div-${index}`} className="hm-menu-divider" role="separator" />;
              }
              const Icon = item.icon;
              const toneClass = item.tone === 'danger' ? 'is-danger' : '';
              if (item.to && !item.disabled) {
                return (
                  <Link
                    key={item.key || item.label}
                    role="menuitem"
                    /* «item.hint || undefined» · Đích theo to · hiển thị phụ thuộc open. E00331. */ to={item.to}
                    className={`hm-menu-item ${toneClass}`.trim()}
                    title={item.hint || undefined}
                    /* «item.hint || undefined» · hiển thị phụ thuộc open · cập nhật qua setOpen. E00332. */ onClick={event => {
                      /* Chặn sự kiện lan lên phần tử cha để tránh chạy thêm thao tác của vùng bao ngoài. */
                      event.stopPropagation();
                      setOpen(false);
                      item.onSelect?.();
                    }}
                  >
                    {Icon && <Icon size={15} aria-hidden="true" />}
                    <span>{item.label}</span>
                  </Link>
                );
              }
              return (
                <button
                  key={item.key || item.label}
                  type="button"
                  role="menuitem"
                  disabled={Boolean(item.disabled)}
                  aria-disabled={item.disabled ? 'true' : undefined}
                  title={item.hint || undefined}
                  className={`hm-menu-item ${toneClass}`.trim()}
                  /* «item.hint || undefined» · khóa khi Boolean(item.disabled) · hiển thị phụ thuộc open · cập nhật qua setOpen. E00333. */ onClick={event => {
                    /* Chặn sự kiện lan lên phần tử cha để tránh chạy thêm thao tác của vùng bao ngoài. */
                    event.stopPropagation();
                    if (item.disabled) return;
                    setOpen(false);
                    item.onSelect?.();
                  }}
                >
                  {Icon && <Icon size={15} aria-hidden="true" />}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </MotionMenu>
        )}
      </AnimatePresence>
    </div>
  );
}
