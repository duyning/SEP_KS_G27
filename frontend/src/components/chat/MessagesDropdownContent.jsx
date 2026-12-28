/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Các thành phần hiển thị bên trong MessagesDropdown:
 * - ConversationAvatar
 * - ConversationPreviewItem
 * - MessagesDropdownSkeleton
 * - MessagesDropdownEmptyState
 */
import { AlertCircle, Building2, CheckCircle2, MessageCircle, RefreshCw, SearchX } from 'lucide-react';
import { formatDropdownTime, formatUnreadBadge } from './messages-dropdown-helpers.js';

export function ConversationAvatar({ kind = 'DIRECT', name = '', avatar = null, isOnline = false }) {
  return (
    <span className="msgdd-avatar-wrap" aria-hidden="true">
      <span className={`msgdd-avatar${kind === 'GROUP' ? ' is-group' : ''}`}>
        {kind === 'GROUP' ? (
          avatar ? <img src={avatar} alt="" /> : <Building2 size={22} strokeWidth={1.9} />
        ) : avatar ? (
          <img src={avatar} alt="" />
        ) : (
          (name || 'N').trim().charAt(0).toUpperCase()
        )}
      </span>
      {kind === 'DIRECT' && isOnline && <span className="msgdd-online-dot" />}
    </span>
  );
}

export function ConversationPreviewItem({ item, isOpenInChatBox = false, onSelect }) {
  const isUnread = item.unreadCount > 0;
  const badgeText = formatUnreadBadge(item.unreadCount);
  const timeText = formatDropdownTime(item.updatedAt);

  return (
    <li>
      <button
        type="button"
        className={`msgdd-item${isUnread ? ' is-unread' : ''}${isOpenInChatBox ? ' is-open-box' : ''}`}
        onClick={() => onSelect(item)}
      >
        <ConversationAvatar
          kind={item.kind}
          name={item.name}
          avatar={item.avatar}
          isOnline={item.isOnline}
        />

        <span className="msgdd-item-body">
          <span className="msgdd-item-top">
            <span className="msgdd-item-name" title={item.name}>
              {item.name}
            </span>
            {timeText && (
              <time className="msgdd-item-time" dateTime={item.updatedAt || undefined}>
                {timeText}
              </time>
            )}
          </span>

          {item.contextLine && (
            <span className="msgdd-item-context" title={item.contextLine}>
              {item.contextLine}
            </span>
          )}

          <span className="msgdd-item-bottom">
            <span className="msgdd-item-preview" title={item.preview}>
              {item.preview}
            </span>
            {badgeText && (
              <span className="msgdd-item-badge" aria-label={`${item.unreadCount} tin nhắn chưa đọc`}>
                {badgeText}
              </span>
            )}
          </span>
        </span>
      </button>
    </li>
  );
}

export function MessagesDropdownSkeleton() {
  return (
    <div className="msgdd-skeleton-list" role="status" aria-label="Đang tải danh sách tin nhắn">
      {[1, 2, 3, 4, 5].map(idx => (
        <div key={idx} className="msgdd-skeleton-row" aria-hidden="true">
          <span className="msgdd-skel-avatar" />
          <span className="msgdd-skel-lines">
            <span className="msgdd-skel-bar is-title" />
            <span className="msgdd-skel-bar is-sub" />
            <span className="msgdd-skel-bar is-msg" />
          </span>
        </div>
      ))}
    </div>
  );
}

export function MessagesDropdownEmptyState({
  mode = 'tenant',
  tab = 'ALL',
  hasSearch = false,
  error = '',
  onRetry,
}) {
  if (error) {
    return (
      <div className="msgdd-empty is-error" role="alert">
        <AlertCircle size={28} aria-hidden="true" />
        <strong>Không thể tải danh sách tin nhắn.</strong>
        <p>{error}</p>
        {onRetry && (
          <button type="button" className="msgdd-retry-btn" onClick={onRetry}>
            <RefreshCw size={14} aria-hidden="true" />
            <span>Thử lại</span>
          </button>
        )}
      </div>
    );
  }

  if (hasSearch) {
    return (
      <div className="msgdd-empty" role="status">
        <SearchX size={28} aria-hidden="true" />
        <p>Không tìm thấy cuộc trò chuyện phù hợp.</p>
      </div>
    );
  }

  if (tab === 'UNREAD') {
    return (
      <div className="msgdd-empty is-success" role="status">
        <CheckCircle2 size={30} aria-hidden="true" />
        <strong>Bạn đã đọc tất cả tin nhắn.</strong>
      </div>
    );
  }

  if (tab === 'GROUP') {
    return (
      <div className="msgdd-empty" role="status">
        <Building2 size={28} aria-hidden="true" />
        <strong>Chưa có nhóm nhà trọ nào</strong>
        <p>
          {mode === 'host'
            ? 'Nhóm nhà trọ bạn quản lý sẽ hiển thị tại đây.'
            : 'Các nhóm nhà trọ bạn đang tham gia sẽ hiển thị tại đây.'}
        </p>
      </div>
    );
  }

  if (tab === 'LANDLORD') {
    return (
      <div className="msgdd-empty" role="status">
        <MessageCircle size={28} aria-hidden="true" />
        <strong>Chưa có cuộc trò chuyện với chủ trọ</strong>
        <p>Liên hệ với chủ trọ để bắt đầu trò chuyện.</p>
      </div>
    );
  }

  if (tab === 'INQUIRY') {
    return (
      <div className="msgdd-empty" role="status">
        <MessageCircle size={28} aria-hidden="true" />
        <strong>Chưa có khách hỏi phòng nào</strong>
        <p>Tin nhắn từ khách hỏi phòng từ trang chi tiết sẽ xuất hiện tại đây.</p>
      </div>
    );
  }

  if (tab === 'TENANT') {
    return (
      <div className="msgdd-empty" role="status">
        <MessageCircle size={28} aria-hidden="true" />
        <strong>Chưa có tin nhắn từ người thuê</strong>
        <p>Các cuộc trò chuyện với người đang có hợp đồng thuê phòng sẽ hiển thị tại đây.</p>
      </div>
    );
  }

  return (
    <div className="msgdd-empty" role="status">
      <MessageCircle size={30} aria-hidden="true" />
      <strong>Chưa có cuộc trò chuyện nào</strong>
      <p>
        {mode === 'host'
          ? 'Tin nhắn từ khách hỏi phòng và người thuê sẽ xuất hiện tại đây.'
          : 'Liên hệ với chủ trọ để bắt đầu trò chuyện.'}
      </p>
    </div>
  );
}
