/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Icon Tin nhắn (NavbarMessageButton) và Dropdown Tin nhắn phong cách Messenger (MessagesDropdown).
 * - Dùng chung cho Navbar Người thuê (website chính) và Header Chủ trọ (Host Portal /host).
 * - Tự ẩn với vai trò ADMIN và STAFF.
 * - Render Dropdown bằng React Portal vào document.body để không bao giờ bị overflow navbar cắt.
 * - Đồng bộ 1 nguồn dữ liệu duy nhất từ MessagingContext (không tạo kết nối realtime trùng lặp).
 * - Nhấn hội thoại sẽ đóng dropdown và mở/khôi phục Floating Chat Box ngay tại trang hiện tại.
 * - Không bao giờ tự đánh dấu đã đọc khi chỉ mở dropdown hoặc xem preview.
 */
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  ExternalLink,
  LoaderCircle,
  MessageCircle,
  Search,
  SquarePen,
  WifiOff,
  X,
} from 'lucide-react';
import { useMessaging } from '../../context/messagingState.js';
import { messagingApi } from '../../services/messaging.js';
import {
  buildDropdownConversationItems,
  formatUnreadBadge,
  getDropdownTabsForMode,
  resolveDropdownMode,
} from './messages-dropdown-helpers.js';
import {
  ConversationPreviewItem,
  MessagesDropdownEmptyState,
  MessagesDropdownSkeleton,
} from './MessagesDropdownContent.jsx';
import NewConversationPanel from './NewConversationPanel.jsx';
import '../../styles/messages-dropdown.css';

const HEADER_DROPDOWN_EVENT = 'nesthub:header-dropdown-open';

export function announceHeaderDropdownOpen(source) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(HEADER_DROPDOWN_EVENT, { detail: { source } }));
}

export default function ChatInboxDropdown({
  className = '',
  portal = 'public', // 'public' | 'host'
}) {
  const chat = useMessaging();
  const location = useLocation();
  const popoverId = useId();
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const searchInputRef = useRef(null);
  const listSentinelRef = useRef(null);

  const [open, setOpen] = useState(false);
  const [view, setView] = useState('LIST'); // 'LIST' | 'NEW'
  const [tab, setTab] = useState('ALL');
  const [searchQ, setSearchQ] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [remoteSearchItems, setRemoteSearchItems] = useState(null);
  const [searchingRemote, setSearchingRemote] = useState(false);
  const [remoteSearchError, setRemoteSearchError] = useState('');
  const [openingContactKey, setOpeningContactKey] = useState(null);
  const [panelPos, setPanelPos] = useState({ top: 68, right: 16 });

  const user = chat?.user || null;
  const mode = resolveDropdownMode(user, portal);
  const fullMessagesPath = mode === 'host' ? '/host/messages' : '/messages';
  const tabs = useMemo(() => getDropdownTabsForMode(mode || 'tenant'), [mode]);

  // Đồng bộ trạng thái mở/đóng với MessagingContext và các dropdown khác trên Header
  const closeDropdown = useCallback(
    (restoreFocus = false) => {
      setOpen(false);
      setView('LIST');
      chat?.setInboxDropdownOpen?.(false);
      if (restoreFocus) {
        requestAnimationFrame(() => triggerRef.current?.focus());
      }
    },
    [chat]
  );

  const openDropdown = useCallback(() => {
    announceHeaderDropdownOpen('messages');
    setOpen(true);
    setView('LIST');
    chat?.setInboxDropdownOpen?.(true);
    chat?.refresh?.();
  }, [chat]);

  // Đóng khi chuyển trang hoặc đổi tài khoản
  useEffect(() => {
    setOpen(false);
    setView('LIST');
    chat?.setInboxDropdownOpen?.(false);
  }, [location.key, user?.userId]);

  // Reset bộ lọc & tìm kiếm khi đổi tài khoản hoặc đổi chế độ vai trò
  useEffect(() => {
    setTab('ALL');
    setSearchQ('');
    setDebouncedQ('');
    setRemoteSearchItems(null);
    setRemoteSearchError('');
    setOpeningContactKey(null);
  }, [user?.userId, mode]);

  // Không cho phép chồng lấn với Dropdown Thông báo hoặc Dropdown Tài khoản
  useEffect(() => {
    const onOtherOpen = event => {
      if (event.detail?.source && event.detail.source !== 'messages') {
        setOpen(false);
        setView('LIST');
        chat?.setInboxDropdownOpen?.(false);
      }
    };
    window.addEventListener(HEADER_DROPDOWN_EVENT, onOtherOpen);
    return () => window.removeEventListener(HEADER_DROPDOWN_EVENT, onOtherOpen);
  }, [chat]);

  // Tính vị trí neo Portal theo icon tin nhắn (tự kẹp trong viewport để không tràn lề)
  const updatePosition = useCallback(() => {
    const btn = triggerRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const top = Math.max(12, Math.round(rect.bottom + 10));
    const preferredWidth = window.innerWidth <= 1024 ? 380 : 424;
    const maxW = Math.min(preferredWidth, window.innerWidth - 24);
    let right = Math.round(window.innerWidth - rect.right);
    if (right < 12) right = 12;
    if (window.innerWidth - right - maxW < 12) {
      right = Math.max(12, Math.round(window.innerWidth - maxW - 12));
    }
    setPanelPos({ top, right });
  }, []);

  useLayoutEffect(() => {
    if (!open) return undefined;
    updatePosition();
    let rafId = null;
    const schedule = () => {
      if (rafId != null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        updatePosition();
      });
    };
    window.addEventListener('resize', schedule, { passive: true });
    window.addEventListener('scroll', schedule, { passive: true });
    return () => {
      if (rafId != null) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('scroll', schedule);
    };
  }, [open, updatePosition]);

  // Đóng khi nhấn ra ngoài dropdown hoặc nhấn phím Escape
  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = event => {
      if (
        triggerRef.current?.contains(event.target) ||
        panelRef.current?.contains(event.target)
      ) {
        return;
      }
      closeDropdown(false);
    };
    const onKeyDown = event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeDropdown(true);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, closeDropdown]);

  // Debounce 300ms tìm kiếm gọi API để tìm trên toàn bộ hội thoại phân trang của người dùng
  useEffect(() => {
    const trimmed = searchQ.trim();
    if (!trimmed) {
      setDebouncedQ('');
      setRemoteSearchItems(null);
      setSearchingRemote(false);
      setRemoteSearchError('');
      return undefined;
    }
    const timer = setTimeout(() => setDebouncedQ(trimmed), 300);
    return () => clearTimeout(timer);
  }, [searchQ]);

  useEffect(() => {
    if (!open || !user?.userId || !debouncedQ) return undefined;
    const controller = new AbortController();
    setSearchingRemote(true);
    setRemoteSearchError('');
    messagingApi
      .inbox(0, debouncedQ, controller.signal)
      .then(res => {
        if (!controller.signal.aborted) {
          setRemoteSearchItems(res?.items || []);
          setSearchingRemote(false);
        }
      })
      .catch(err => {
        if (!controller.signal.aborted) {
          setRemoteSearchError(err?.message || '');
          setSearchingRemote(false);
        }
      });
    return () => controller.abort();
  }, [open, user?.userId, debouncedQ]);

  const summary = chat?.inboxSummary || {};
  const totalUnread = Math.max(0, Number(summary.totalUnread || 0));
  const navBadgeText = formatUnreadBadge(totalUnread);

  // Hợp nhất dữ liệu hộp thư đã tải + kết quả tìm kiếm từ server (chống trùng ID)
  const mergedDirectItems = useMemo(() => {
    const base = summary.directItems || [];
    if (!debouncedQ || !Array.isArray(remoteSearchItems)) return base;
    const byId = new Map();
    for (const item of remoteSearchItems) {
      if (item?.id != null) byId.set(item.id, item);
    }
    for (const item of base) {
      if (item?.id != null && !byId.has(item.id)) byId.set(item.id, item);
    }
    return [...byId.values()];
  }, [summary.directItems, debouncedQ, remoteSearchItems]);

  const items = useMemo(
    () =>
      buildDropdownConversationItems({
        directItems: mergedDirectItems,
        groups: summary.groups || [],
        mode: mode || 'tenant',
        tab,
        query: searchQ,
        currentUserId: user?.userId ?? null,
        hostTenantContacts: summary.hostTenantContacts || [],
        landlordContacts: summary.landlordContacts || [],
      }),
    [
      mergedDirectItems,
      summary.groups,
      summary.hostTenantContacts,
      summary.landlordContacts,
      mode,
      tab,
      searchQ,
      user?.userId,
    ]
  );

  // Tự động tải thêm hội thoại phân trang khi cuộn gần cuối danh sách
  useEffect(() => {
    if (
      !open ||
      view !== 'LIST' ||
      debouncedQ ||
      tab === 'GROUP' ||
      !summary.hasMoreDirect ||
      summary.loadingMoreDirect ||
      !listSentinelRef.current ||
      typeof IntersectionObserver === 'undefined'
    ) {
      return undefined;
    }
    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          chat?.loadMoreDirect?.();
        }
      },
      { rootMargin: '120px' }
    );
    observer.observe(listSentinelRef.current);
    return () => observer.disconnect();
  }, [open, view, debouncedQ, tab, summary.hasMoreDirect, summary.loadingMoreDirect, chat]);

  // Tập các khóa cửa sổ Floating Chat đang mở (chưa thu nhỏ) để highlight nhẹ trong dropdown
  const openWindowKeys = useMemo(() => {
    const set = new Set();
    for (const w of chat?.windows || []) {
      if (!w.minimized) set.add(w.key);
    }
    return set;
  }, [chat?.windows]);

  if (!mode) return null;

  function handleSelectConversation(item) {
    closeDropdown(false);
    if (item.kind === 'GROUP') {
      chat.openGroupChat({
        groupId: item.id,
        title: item.name,
        memberCount: item.raw?.memberCount ?? null,
      });
      return;
    }
    chat.openChat({
      conversationId: item.id,
      peer: item.raw?.peer,
      subtitle: item.contextLine || '',
      isRoomInquiry: Boolean(item.isRoomInquiry),
      inquiryRoomLabel: item.inquiryRoomLabel || '',
    });
  }

  async function handleSelectNewContact(contact) {
    if (contact.kind === 'GROUP') {
      closeDropdown(false);
      chat.openGroupChat({
        groupId: contact.groupId,
        title: contact.name,
        memberCount: contact.memberCount ?? null,
      });
      return;
    }
    if (contact.conversationId) {
      closeDropdown(false);
      chat.openChat({
        conversationId: contact.conversationId,
        peer: contact.peer || { id: contact.userId, name: contact.name, avatar: contact.avatar, active: true },
        subtitle: contact.subtitle || '',
        isRoomInquiry: Boolean(contact.isRoomInquiry),
        inquiryRoomLabel: contact.inquiryRoomLabel || '',
      });
      return;
    }
    setOpeningContactKey(contact.key);
    try {
      await chat.openTo(contact.userId);
      closeDropdown(false);
    } finally {
      setOpeningContactKey(null);
    }
  }

  const ariaLabel = `Tin nhắn${totalUnread > 0 ? `, ${totalUnread} chưa đọc` : ''}`;
  const isRouteActive = location.pathname === fullMessagesPath;
  const showInitialSkeleton = Boolean(summary.loading && !summary.hasLoadedOnce);
  const showError = Boolean(summary.error && items.length === 0 && !showInitialSkeleton);

  const dropdownPortal =
    open && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={panelRef}
            id={popoverId}
            className="msgdd-portal-panel"
            style={{ top: `${panelPos.top}px`, right: `${panelPos.right}px` }}
            role="region"
            aria-label="Danh sách tin nhắn"
          >
            {view === 'NEW' ? (
              <NewConversationPanel
                mode={mode}
                summary={summary}
                openingKey={openingContactKey}
                onBack={() => setView('LIST')}
                onSelectContact={handleSelectNewContact}
              />
            ) : (
              <>
                {/* 1. Header cố định */}
                <header className="msgdd-head">
                  <h2>Tin nhắn</h2>
                  <div className="msgdd-head-actions">
                    <Link
                      to={fullMessagesPath}
                      className="msgdd-icon-btn"
                      aria-label="Mở toàn bộ tin nhắn"
                      title="Mở toàn bộ tin nhắn"
                      onClick={() => closeDropdown(false)}
                    >
                      <ExternalLink size={18} strokeWidth={2} aria-hidden="true" />
                    </Link>
                    <button
                      type="button"
                      className="msgdd-icon-btn"
                      aria-label="Tin nhắn mới"
                      title="Tin nhắn mới"
                      onClick={() => setView('NEW')}
                    >
                      <SquarePen size={18} strokeWidth={2} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="msgdd-icon-btn msgdd-mobile-close"
                      aria-label="Đóng danh sách tin nhắn"
                      title="Đóng"
                      onClick={() => closeDropdown(true)}
                    >
                      <X size={19} aria-hidden="true" />
                    </button>
                  </div>
                </header>

                {/* 2. Thanh tìm kiếm cố định */}
                <div className="msgdd-search-wrap">
                  <label className="msgdd-search-box">
                    <Search size={17} aria-hidden="true" />
                    <input
                      ref={searchInputRef}
                      type="search"
                      value={searchQ}
                      onChange={e => setSearchQ(e.target.value)}
                      placeholder="Tìm cuộc trò chuyện"
                      aria-label="Tìm cuộc trò chuyện"
                    />
                    {searchQ && (
                      <button
                        type="button"
                        className="msgdd-search-clear"
                        aria-label="Xóa nội dung tìm kiếm"
                        onClick={() => {
                          setSearchQ('');
                          searchInputRef.current?.focus();
                        }}
                      >
                        <X size={13} aria-hidden="true" />
                      </button>
                    )}
                  </label>
                </div>

                {/* 3. Bộ lọc hội thoại theo vai trò cố định */}
                <div className="msgdd-tabs-wrap">
                  <div className="msgdd-tabs" role="tablist" aria-label="Bộ lọc hội thoại">
                    {tabs.map(t => {
                      const active = tab === t.key;
                      return (
                        <button
                          key={t.key}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          className={`msgdd-tab${active ? ' is-active' : ''}`}
                          onClick={() => setTab(t.key)}
                        >
                          {t.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Thông báo mất kết nối (giữ nguyên dữ liệu đã tải) */}
                {summary.reconnecting && (
                  <div className="msgdd-reconnect-bar" role="status">
                    <WifiOff size={14} aria-hidden="true" />
                    <span>Đang kết nối lại...</span>
                  </div>
                )}

                {/* 4. Danh sách hội thoại (cuộn độc lập) */}
                <div className="msgdd-list">
                  {showInitialSkeleton || (searchingRemote && items.length === 0) ? (
                    <MessagesDropdownSkeleton />
                  ) : showError ? (
                    <MessagesDropdownEmptyState
                      mode={mode}
                      tab={tab}
                      error={summary.error || remoteSearchError}
                      onRetry={() => chat?.refresh?.()}
                    />
                  ) : items.length === 0 ? (
                    <MessagesDropdownEmptyState
                      mode={mode}
                      tab={tab}
                      hasSearch={Boolean(searchQ.trim())}
                    />
                  ) : (
                    <>
                      <ul className="msgdd-items" role="list">
                        {items.map(item => (
                          <ConversationPreviewItem
                            key={item.key}
                            item={item}
                            isOpenInChatBox={openWindowKeys.has(item.key)}
                            onSelect={handleSelectConversation}
                          />
                        ))}
                      </ul>

                      {!debouncedQ && tab !== 'GROUP' && summary.hasMoreDirect && (
                        <div ref={listSentinelRef} className="msgdd-load-more" aria-busy={summary.loadingMoreDirect}>
                          {summary.loadingMoreDirect ? (
                            <>
                              <LoaderCircle size={15} className="spin" aria-hidden="true" />
                              <span>Đang tải thêm hội thoại...</span>
                            </>
                          ) : (
                            <button
                              type="button"
                              className="msgdd-retry-btn"
                              onClick={() => chat?.loadMoreDirect?.()}
                            >
                              Tải thêm hội thoại
                            </button>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </>
            )}

            {/* 5. Footer xem tất cả tin nhắn cố định */}
            <footer className="msgdd-footer">
              <Link
                to={fullMessagesPath}
                className="msgdd-footer-link"
                onClick={() => closeDropdown(false)}
              >
                <span>Xem tất cả tin nhắn</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </footer>
          </div>,
          document.body
        )
      : null;

  return (
    <div className="msgdd-trigger-wrap">
      <button
        ref={triggerRef}
        type="button"
        className={`${className ? `${className} ` : ''}msgdd-trigger-btn${open ? ' is-open' : ''}${
          isRouteActive ? ' is-route-active' : ''
        }`}
        aria-label={ariaLabel}
        title={ariaLabel}
        aria-expanded={open}
        aria-haspopup="true"
        aria-controls={open ? popoverId : undefined}
        onClick={() => {
          if (open) closeDropdown(false);
          else openDropdown();
        }}
      >
        <MessageCircle size={22} strokeWidth={1.9} aria-hidden="true" />
        {navBadgeText && (
          <span className="msgdd-nav-badge" aria-hidden="true">
            {navBadgeText}
          </span>
        )}
      </button>
      {dropdownPortal}
    </div>
  );
}

export { ChatInboxDropdown as NavbarMessageButton };
