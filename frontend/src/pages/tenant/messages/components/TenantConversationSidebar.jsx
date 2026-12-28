/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Màn hình hoặc route cho người thuê · hội thoại.
 * Phụ thuộc nội bộ gồm «messaging.js».
 * Được tham chiếu từ «MessagesPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «TenantConversationSidebar».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * TenantConversationSidebar.jsx · F00536 · docs/modules/M13.md. Các thao tác có thể đi qua A00222.
 */
import {
  Building2,
  Home,
  MessageSquare,
  Pin,
  Search,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { cleanMessagingText, messageTime } from '../../../../services/messaging.js';

const FILTERS = [
  { key: 'ALL', label: 'Tất cả' },
  { key: 'DIRECT', label: 'Cá nhân' },
  { key: 'GROUP', label: 'Nhóm' },
  { key: 'UNREAD', label: 'Chưa đọc' },
];

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «filter === f.key», «rentals.length > 1», «active».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «rentals.find», «FILTERS.map», «rentals.map», «landlordItems.map», «Boolean», «toUpperCase».
 * Trả về cây giao diện cho React render.
 */
export default function TenantConversationSidebar({
  searchQ,
  onSearchChange,
  filter,
  onFilterChange,
  rentals = [],
  activeRentalKey,
  onSelectRentalKey,
  landlordItems = [], // [{ contact, conversation, roomsLabel }] — deduplicated by landlordId & conversationId
  groups = [],
  otherDirectItems = [], // direct conversations strictly excluding any landlord in landlordItems
  selectedConvId,
  selectedGroupId,
  loading = false,
  directError = '',
  openingLandlordId = null,
  onOpenLandlord,
  onSelectGroup,
  onSelectConversation,
}) {
  const activeRental =
    rentals.find(r => `${r.propertyId}:${r.roomId}` === activeRentalKey) || rentals[0] || null;

  const showLandlords = filter !== 'GROUP';
  const showGroups = filter !== 'DIRECT';
  const showOtherDirect = filter !== 'GROUP';

  const hasAny =
    (showLandlords && landlordItems.length > 0) ||
    (showGroups && groups.length > 0) ||
    (showOtherDirect && otherDirectItems.length > 0);

  return (
    <aside className="tm-sidebar" aria-label="Danh sách hội thoại của bạn">
      <div className="tm-sidebar-top">
        <div className="tm-sidebar-title-row">
          <h2>Hội thoại</h2>
        </div>

        <label className="tm-search">
          <Search size={15} aria-hidden="true" />
          <input
            type="search"
            aria-label="Tìm chủ trọ hoặc nhóm nhà trọ"
            placeholder="Tìm chủ trọ hoặc nhóm nhà trọ..."
            maxLength={100}
            value={searchQ}
            /* «Tìm chủ trọ hoặc nhóm nhà trọ» · điểm xử lý onSearchChange. E03633. Tra nơi truyền E02544. */ onChange={e => onSearchChange(e.target.value)}
          />
          {searchQ && (
            <button type="button" aria-label="Xóa từ khóa tìm kiếm" /* «Xóa từ khóa tìm kiếm» · hiển thị phụ thuộc searchQ. E03634. Tra nơi truyền E02544. */ onClick={() => onSearchChange('')}>
              <X size={14} />
            </button>
          )}
        </label>

        {/* Compact single-row 4 tabs (never wraps on desktop) */}
        <div className="tm-filter-tabs" role="tablist" aria-label="Bộ lọc hội thoại">
          {FILTERS.map(f => (
            <button
              key={f.key}
              type="button"
              role="tab"
              aria-selected={filter === f.key}
              className={filter === f.key ? 'is-active' : ''}
              /* onClick của button chuyển tới onFilterChange. E03635. Tra nơi truyền E02545. */ onClick={() => onFilterChange(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="tm-sidebar-scroll">
        {/* Compact Current Rental Switcher (detailed rental card lives in right panel to avoid duplication) */}
        {activeRental && (
          <div className="tm-rental-strip" aria-label="Nhà trọ của bạn">
            <Home size={14} aria-hidden="true" />
            {rentals.length > 1 ? (
              <select
                aria-label="Chọn nhà trọ và phòng đang thuê"
                value={`${activeRental.propertyId}:${activeRental.roomId}`}
                /* «Chọn nhà trọ và phòng đang thuê» · hiển thị phụ thuộc nhánh của rentals.length > 1. E03636. Tra nơi truyền E02546. */ onChange={e => onSelectRentalKey?.(e.target.value)}
              >
                {rentals.map(r => (
                  <option key={`${r.propertyId}:${r.roomId}`} value={`${r.propertyId}:${r.roomId}`}>
                    {r.propertyName} · Phòng {r.roomNumber}
                  </option>
                ))}
              </select>
            ) : (
              <span title={`${activeRental.propertyName} · Phòng ${activeRental.roomNumber}`}>
                <strong>{activeRental.propertyName}</strong> · Phòng {activeRental.roomNumber}
              </span>
            )}
          </div>
        )}

        {/* Section 1: Unified Landlord Contacts (Pinned at top — ZERO duplicate in direct list) */}
        {showLandlords && landlordItems.length > 0 && (
          <section className="tm-section" aria-label="Chủ trọ của bạn">
            <h3 className="tm-section-label">
              <UserCheck size={12} aria-hidden="true" />
              <span>CHỦ TRỌ CỦA BẠN ({landlordItems.length})</span>
            </h3>
            <ul className="tm-list">
              {landlordItems.map(({ contact, conversation, roomsLabel }) => {
                const active = Boolean(conversation && selectedConvId === conversation.id);
                const unread = conversation?.unreadCount || 0;
                const busy = openingLandlordId === contact.landlordId;
                return (
                  <li key={`landlord-${contact.landlordId}`}>
                    <button
                      type="button"
                      disabled={busy}
                      className={`tm-item ${active ? 'is-active' : ''} ${unread > 0 ? 'is-unread' : ''}`}
                      /* khóa khi busy · hiển thị phụ thuộc showLandlords && landlordItems.length > 0. E03637. Tra nơi truyền E02547. Đích có thể có A00222. */ onClick={() => onOpenLandlord(contact, conversation)}
                    >
                      <span className="tm-avatar is-user is-landlord" aria-hidden="true">
                        {contact.landlordName?.charAt(0).toUpperCase() || 'C'}
                      </span>
                      <div className="tm-item-body">
                        <div className="tm-item-row">
                          <span className="tm-item-name-wrap">
                            <strong title={contact.landlordName}>{contact.landlordName}</strong>
                            <span className="tm-role-pill">Chủ trọ</span>
                          </span>
                          <span className="tm-item-right">
                            <Pin size={11} className="tm-pin-icon" aria-label="Đã ghim" />
                            {conversation?.updatedAt && <time>{messageTime(conversation.updatedAt)}</time>}
                          </span>
                        </div>
                        {roomsLabel && (
                          <div className="tm-item-sub">
                            <span title={roomsLabel}>{roomsLabel}</span>
                          </div>
                        )}
                        <div className="tm-item-row">
                          <span className="tm-item-preview" title={cleanMessagingText(conversation?.lastMessage) || ''}>
                            {busy
                              ? 'Đang mở hội thoại…'
                              : cleanMessagingText(conversation?.lastMessage) || 'Bắt đầu trò chuyện'}
                          </span>
                          {unread > 0 && (
                            <span className="tm-unread-badge">{unread > 99 ? '99+' : unread}</span>
                          )}
                        </div>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* Section 2: Official Property Groups */}
        {showGroups && groups.length > 0 && (
          <section className="tm-section" aria-label="Nhóm nhà trọ">
            <h3 className="tm-section-label">
              <Users size={12} aria-hidden="true" />
              <span>NHÓM NHÀ TRỌ ({groups.length})</span>
            </h3>
            <ul className="tm-list">
              {groups.map(g => {
                const active = selectedGroupId === g.id;
                return (
                  <li key={g.id}>
                    <button
                      type="button"
                      className={`tm-item ${active ? 'is-active' : ''} ${g.unreadCount > 0 ? 'is-unread' : ''}`}
                      /* hiển thị phụ thuộc showGroups && groups.length > 0. E03638. Tra nơi truyền E02548. */ onClick={() => onSelectGroup(g.id)}
                    >
                      <span className="tm-avatar is-group" aria-hidden="true">
                        <Building2 size={17} />
                      </span>
                      <div className="tm-item-body">
                        <div className="tm-item-row">
                          <strong title={g.title}>{g.title}</strong>
                          <time>{messageTime(g.updatedAt)}</time>
                        </div>
                        <div className="tm-item-row">
                          <span className="tm-item-preview" title={cleanMessagingText(g.lastMessage) || ''}>
                            {cleanMessagingText(g.lastMessage) || `${g.memberCount} thành viên`}
                          </span>
                          {g.unreadCount > 0 && (
                            <span className="tm-unread-badge">
                              {g.unreadCount > 99 ? '99+' : g.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* Section 3: Other Direct Conversations (strictly excluding landlords shown above) */}
        {showOtherDirect && otherDirectItems.length > 0 && (
          <section className="tm-section" aria-label="Hội thoại cá nhân khác">
            <h3 className="tm-section-label">
              <MessageSquare size={12} aria-hidden="true" />
              <span>HỘI THOẠI CÁ NHÂN ({otherDirectItems.length})</span>
            </h3>
            <ul className="tm-list">
              {otherDirectItems.map(conv => {
                const active = selectedConvId === conv.id;
                return (
                  <li key={conv.id}>
                    <button
                      type="button"
                      className={`tm-item ${active ? 'is-active' : ''} ${conv.unreadCount > 0 ? 'is-unread' : ''}`}
                      /* hiển thị phụ thuộc showOtherDirect && otherDirectItems.length > 0. E03639. Tra nơi truyền E02549. */ onClick={() => onSelectConversation(conv.id)}
                    >
                      <span className="tm-avatar is-user is-muted" aria-hidden="true">
                        {conv.peer?.name?.charAt(0).toUpperCase() || '?'}
                      </span>
                      <div className="tm-item-body">
                        <div className="tm-item-row">
                          <span className="tm-item-name-wrap">
                            <strong title={conv.peer?.name || ''}>{conv.peer?.name || 'Người dùng'}</strong>
                            {conv.hasRoomInquiry && <span className="ric-inquiry-pill">Hỏi phòng</span>}
                          </span>
                          <time>{messageTime(conv.updatedAt)}</time>
                        </div>
                        {conv.inquiryRoomLabel && (
                          <div className="tm-item-sub">
                            <span className="ric-inquiry-room-sub" title={conv.inquiryRoomLabel}>
                              {conv.inquiryRoomLabel}
                            </span>
                          </div>
                        )}
                        <div className="tm-item-row">
                          <span className="tm-item-preview" title={cleanMessagingText(conv.lastMessage) || ''}>
                            {cleanMessagingText(conv.lastMessage) || 'Hội thoại cá nhân'}
                          </span>
                          {conv.unreadCount > 0 && (
                            <span className="tm-unread-badge">
                              {conv.unreadCount > 99 ? '99+' : conv.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {directError && (
          <p className="msg-error" role="alert">
            {directError}
          </p>
        )}

        {!loading && !directError && !hasAny && (
          <div className="tm-sidebar-empty">
            <p>
              {filter === 'UNREAD'
                ? 'Bạn không có tin nhắn chưa đọc.'
                : searchQ
                ? 'Không tìm thấy chủ trọ hoặc nhóm phù hợp.'
                : 'Chưa có hội thoại nào.'}
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}
