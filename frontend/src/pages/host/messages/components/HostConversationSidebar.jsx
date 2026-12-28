/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Màn hình hoặc route cho chủ trọ · hội thoại.
 * Phụ thuộc nội bộ gồm «messaging.js».
 * Được tham chiếu từ «HostMessagesPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostConversationSidebar», «onOutside», «onEsc».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * HostConversationSidebar.jsx · F00499 · docs/modules/M13.md. Các thao tác có thể đi qua A00222.
 */
import { useEffect, useRef, useState } from 'react';
import {
  Building2,
  Home,
  Search,
  SlidersHorizontal,
  SquarePen,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import { cleanMessagingText, messageTime } from '../../../../services/messaging.js';

const PRIMARY_FILTERS = [
  { key: 'ALL', label: 'Tất cả' },
  { key: 'UNREAD', label: 'Chưa đọc' },
  { key: 'GROUP', label: 'Nhóm' },
];

const ADVANCED_FILTERS = [
  { key: 'ALL', label: 'Tất cả hội thoại' },
  { key: 'INQUIRY', label: 'Khách hỏi phòng' },
  { key: 'DIRECT', label: 'Người thuê' },
  { key: 'GROUP', label: 'Nhóm nhà trọ' },
];

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!pickerOpen», «!q», «pickerOpen».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [pickerOpen]».
 * Điểm gọi chính gồm «useState», «useRef», «document.addEventListener», «allTenantContacts.filter», «toLowerCase», «pickerQ.trim».
 * Trả về cây giao diện cho React render.
 */
export default function HostConversationSidebar({
  searchQ,
  onSearchChange,
  selectedPropertyId,
  onPropertyChange,
  hostProperties = [],
  filter,
  onFilterChange,
  groups = [],
  tenantContacts = [],
  allTenantContacts = [],
  inquiryConversations = [],
  otherConversations = [],
  totalConversations = 0,
  totalUnread = 0,
  selectedGroupId,
  selectedConvId,
  loading = false,
  openingTenantId = null,
  onSelectGroup,
  onSelectConversation,
  onOpenTenantContact,
}) {
  /* Trạng thái «pickerOpen» được cập nhật qua «setPickerOpen». K02837 · Nơi đặt lại gồm onOutside, onEsc. */
  const [pickerOpen, setPickerOpen] = useState(false);
  /* Trạng thái «pickerQ» được cập nhật qua «setPickerQ». */
  const [pickerQ, setPickerQ] = useState('');
  const [advFilterOpen, setAdvFilterOpen] = useState(false);
  /* Giữ «pickerRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const pickerRef = useRef(null);
  const advFilterRef = useRef(null);

  useEffect(() => {
    if (!advFilterOpen) return undefined;
    const onOutside = e => {
      if (!advFilterRef.current?.contains(e.target)) setAdvFilterOpen(false);
    };
    const onEsc = e => {
      if (e.key === 'Escape') setAdvFilterOpen(false);
    };
    document.addEventListener('pointerdown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('pointerdown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [advFilterOpen]);

  /* Hiệu ứng liên quan đến «setPickerOpen», «document.addEventListener», «document.removeEventListener» khi phụ thuộc thay đổi, gồm «pickerOpen». Hàm trả về phụ trách dọn dẹp. K02840 · Có nhánh dọn tài nguyên qua document.removeEventListener. */
  useEffect(() => {
    if (!pickerOpen) return undefined;
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «!pickerRef.current?.contains(e.target)».
     * Nhận «e» từ bên gọi.
     * Điểm gọi chính gồm «pickerRef.current.contains».
     * Các lời gọi cập nhật gồm «setPickerOpen».
     */
    const onOutside = e => {
      if (!pickerRef.current?.contains(e.target)) setPickerOpen(false);
    };
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «e.key === 'Escape'».
     * Nhận «e» từ bên gọi.
     * Các lời gọi cập nhật gồm «setPickerOpen».
     */
    const onEsc = e => {
      if (e.key === 'Escape') setPickerOpen(false);
    };
    document.addEventListener('pointerdown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('pointerdown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [pickerOpen]);

  const showGroups = filter === 'ALL' || filter === 'GROUP' || filter === 'UNREAD';
  const showInquiry = filter === 'ALL' || filter === 'INQUIRY' || filter === 'UNREAD';
  const showDirect = filter === 'ALL' || filter === 'DIRECT' || filter === 'UNREAD';
  const activeAdvancedLabel =
    filter === 'INQUIRY' ? 'Khách hỏi phòng' : filter === 'DIRECT' ? 'Người thuê' : '';

  const hasAnyItem =
    (showGroups && groups.length > 0) ||
    (showInquiry && inquiryConversations.length > 0) ||
    (showDirect && (tenantContacts.length > 0 || otherConversations.length > 0));

  const pickerMatches = allTenantContacts.filter(c => {
    const q = pickerQ.trim().toLowerCase();
    if (!q) return true;
    return `${c.tenantName || ''} ${c.roomNumber || ''} ${c.propertyName || ''}`
      .toLowerCase()
      .includes(q);
  });

  return (
    <aside className="hmsg-sidebar" aria-label="Danh sách hội thoại chủ trọ">
      <div className="hmsg-sidebar-top">
        <div className="hmsg-sidebar-title-row" ref={pickerRef}>
          <div className="hmsg-sidebar-heading">
            <h2>Hội thoại</h2>
            <span className="hmsg-count-pill" aria-label={`${totalConversations} hội thoại`}>
              {totalConversations}
            </span>
          </div>
          {allTenantContacts.length > 0 && (
            <div className="hmsg-new-chat-wrap">
              <button
                type="button"
                className={`msg-icon-btn sm ${pickerOpen ? 'is-active' : ''}`}
                title="Bắt đầu hội thoại với người thuê"
                aria-label="Bắt đầu hội thoại với người thuê"
                aria-expanded={pickerOpen}
                /* «Bắt đầu hội thoại với người thuê» · hiển thị phụ thuộc allTenantContacts.length > 0 · cập nhật qua setPickerOpen, setPickerQ. E03132. */ onClick={() => {
                  setPickerOpen(v => !v);
                  setPickerQ('');
                }}
              >
                <SquarePen size={16} />
              </button>
              {pickerOpen && (
                <div className="hmsg-new-chat-popover" role="dialog" aria-label="Chọn người thuê để nhắn tin">
                  <div className="hmsg-popover-head">
                    <strong>Nhắn tin cho người thuê</strong>
                    <button type="button" aria-label="Đóng" /* «Đóng» · hiển thị phụ thuộc pickerOpen · cập nhật qua setPickerOpen. E03133. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setPickerOpen(false)}>
                      <X size={14} />
                    </button>
                  </div>
                  <input
                    type="search"
                    className="hmsg-popover-search"
                    placeholder="Tìm tên hoặc phòng..."
                    value={pickerQ}
                    /* «Tìm tên hoặc phòng...» · hiển thị phụ thuộc pickerOpen · cập nhật qua setPickerQ. E03134. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setPickerQ(e.target.value)}
                    autoFocus
                  />
                  <ul className="hmsg-popover-list">
                    {pickerMatches.length === 0 ? (
                      <li className="hmsg-popover-empty">Không tìm thấy người thuê phù hợp.</li>
                    ) : (
                      pickerMatches.map(c => (
                        <li key={`${c.tenantId}-${c.propertyId}-${c.roomId || 0}`}>
                          <button
                            type="button"
                            /* hiển thị phụ thuộc nhánh của pickerMatches.length === 0 · cập nhật qua setPickerOpen. E03135. Tra nơi truyền E03079. Đích có thể có A00222. */ onClick={() => {
                              setPickerOpen(false);
                              onOpenTenantContact(c, null);
                            }}
                          >
                            <span className="hmsg-avatar sm is-user" aria-hidden="true">
                              {c.tenantName?.charAt(0).toUpperCase() || 'N'}
                            </span>
                            <div>
                              <strong>{c.tenantName}</strong>
                              <span>
                                {c.roomNumber ? `Phòng ${c.roomNumber}` : 'Phòng'} · {c.propertyName}
                              </span>
                            </div>
                          </button>
                        </li>
                      ))
                    )}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        <label className="hmsg-search">
          <Search size={15} aria-hidden="true" />
          <input
            type="search"
            placeholder="Tìm người, phòng hoặc nhóm..."
            value={searchQ}
            /* «Tìm kiếm người thuê hoặc nhóm» · điểm xử lý onSearchChange. E03136. Tra nơi truyền E03074. */ onChange={e => onSearchChange(e.target.value)}
            aria-label="Tìm người, phòng hoặc nhóm"
          />
          {searchQ && (
            <button type="button" aria-label="Xóa từ khóa tìm kiếm" /* «Xóa từ khóa tìm kiếm» · hiển thị phụ thuộc searchQ. E03137. Tra nơi truyền E03074. */ onClick={() => onSearchChange('')}>
              <X size={14} />
            </button>
          )}
        </label>

        {hostProperties.length > 0 && (
          <label className="hmsg-property-filter">
            <Building2 size={14} aria-hidden="true" />
            <select
              aria-label="Lọc theo nhà trọ"
              value={selectedPropertyId || ''}
              /* «Lọc theo nhà trọ» · hiển thị phụ thuộc hostProperties.length > 0. E03138. Tra nơi truyền E03075. */ onChange={e => onPropertyChange(e.target.value ? Number(e.target.value) : null)}
            >
              <option value="">Tất cả nhà trọ ({hostProperties.length})</option>
              {hostProperties.map(p => (
                <option key={p.propertyId} value={p.propertyId}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
        )}

        <div className="hmsg-filter-row" ref={advFilterRef}>
          <div className="hmsg-filter-pills" role="tablist" aria-label="Bộ lọc hội thoại">
            {PRIMARY_FILTERS.map(f => (
              <button
                key={f.key}
                type="button"
                role="tab"
                aria-selected={filter === f.key}
                className={`hmsg-filter-pill${filter === f.key ? ' is-active' : ''}`}
                /* onClick của button chuyển tới onFilterChange. E03139. Tra nơi truyền E03076. */ onClick={() => onFilterChange(f.key)}
              >
                <span>{f.label}</span>
                {f.key === 'UNREAD' && totalUnread > 0 && (
                  <span className="hmsg-pill-count">{totalUnread > 99 ? '99+' : totalUnread}</span>
                )}
              </button>
            ))}
          </div>
          <div className="hmsg-adv-filter-wrap">
            <button
              type="button"
              className={`hmsg-adv-filter-btn${advFilterOpen || activeAdvancedLabel ? ' is-active' : ''}`}
              aria-label="Bộ lọc nâng cao"
              title="Bộ lọc nâng cao"
              aria-expanded={advFilterOpen}
              onClick={() => setAdvFilterOpen(v => !v)}
            >
              <SlidersHorizontal size={15} aria-hidden="true" />
            </button>
            {advFilterOpen && (
              <div className="hmsg-adv-filter-menu" role="menu" aria-label="Bộ lọc theo đối tượng">
                {ADVANCED_FILTERS.map(opt => (
                  <button
                    key={opt.key}
                    type="button"
                    role="menuitemradio"
                    aria-checked={filter === opt.key}
                    className={filter === opt.key ? 'is-active' : ''}
                    onClick={() => {
                      onFilterChange(opt.key);
                      setAdvFilterOpen(false);
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        {activeAdvancedLabel && (
          <div className="hmsg-active-filter-chip">
            <span>Đang lọc: <strong>{activeAdvancedLabel}</strong></span>
            <button type="button" aria-label="Xóa bộ lọc nâng cao" onClick={() => onFilterChange('ALL')}>
              <X size={13} />
            </button>
          </div>
        )}
      </div>

      <div className="hmsg-sidebar-scroll">
        {/* KHÁCH HỎI PHÒNG (từ chi tiết nhà trọ/loại phòng) */}
        {showInquiry && inquiryConversations.length > 0 && (
          <section className="hmsg-section" aria-label="Khách hỏi phòng">
            <h3 className="hmsg-section-label">
              <Home size={12} aria-hidden="true" /> KHÁCH HỎI PHÒNG ({inquiryConversations.length})
            </h3>
            <ul className="hmsg-list">
              {inquiryConversations.map(conv => {
                const active = selectedConvId === conv.id;
                return (
                  <li key={`inquiry-${conv.id}`}>
                    <button
                      type="button"
                      className={`hmsg-item ${active ? 'is-active' : ''} ${conv.unreadCount > 0 ? 'is-unread' : ''}`}
                      onClick={() => onSelectConversation(conv.id)}
                    >
                      <span className="hmsg-avatar is-user" aria-hidden="true">
                        {conv.peer?.name?.charAt(0).toUpperCase() || '?'}
                      </span>
                      <div className="hmsg-item-body">
                        <div className="hmsg-item-row">
                          <strong title={conv.peer?.name || ''}>{conv.peer?.name || 'Khách quan tâm'}</strong>
                          <time>{messageTime(conv.updatedAt)}</time>
                        </div>
                        {conv.inquiryRoomLabel && (
                          <div className="hmsg-item-sub">
                            <span className="ric-inquiry-room-sub" title={conv.inquiryRoomLabel}>
                              {conv.inquiryRoomLabel}
                            </span>
                          </div>
                        )}
                        <div className="hmsg-item-row">
                          <span className="hmsg-item-preview" title={cleanMessagingText(conv.lastMessage) || ''}>
                            {cleanMessagingText(conv.lastMessage) || 'Quan tâm đến phòng trọ'}
                          </span>
                          {conv.unreadCount > 0 && (
                            <span className="hmsg-unread-badge">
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

        {/* NHÓM NHÀ TRỌ */}
        {showGroups && groups.length > 0 && (
          <section className="hmsg-section" aria-label="Nhóm nhà trọ">
            <h3 className="hmsg-section-label">
              <Users size={12} aria-hidden="true" /> NHÓM NHÀ TRỌ ({groups.length})
            </h3>
            <ul className="hmsg-list">
              {groups.map(g => {
                const active = selectedGroupId === g.id;
                return (
                  <li key={g.id}>
                    <button
                      type="button"
                      className={`hmsg-item ${active ? 'is-active' : ''} ${g.unreadCount > 0 ? 'is-unread' : ''}`}
                      /* hiển thị phụ thuộc showGroups && groups.length > 0. E03140. Tra nơi truyền E03077. */ onClick={() => onSelectGroup(g.id)}
                    >
                      <span className="hmsg-avatar is-group" aria-hidden="true">
                        <Building2 size={17} />
                      </span>
                      <div className="hmsg-item-body">
                        <div className="hmsg-item-row">
                          <strong title={g.title}>{g.title}</strong>
                          <time>{messageTime(g.updatedAt)}</time>
                        </div>
                        <div className="hmsg-item-row">
                          <span className="hmsg-item-preview" title={cleanMessagingText(g.lastMessage) || ''}>
                            {cleanMessagingText(g.lastMessage) || `${g.memberCount} thành viên`}
                          </span>
                          {g.unreadCount > 0 && (
                            <span className="hmsg-unread-badge">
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

        {/* NGƯỜI THUÊ */}
        {showDirect && tenantContacts.length > 0 && (
          <section className="hmsg-section" aria-label="Người thuê theo hợp đồng">
            <h3 className="hmsg-section-label">
              <Home size={12} aria-hidden="true" /> NGƯỜI THUÊ ({tenantContacts.length})
            </h3>
            <ul className="hmsg-list">
              {tenantContacts.map(item => {
                const { contact, conversation } = item;
                const active = Boolean(conversation && selectedConvId === conversation.id);
                const unread = conversation?.unreadCount || 0;
                const busy = openingTenantId === contact.tenantId;
                const roomMeta = `${contact.roomNumber ? `Phòng ${contact.roomNumber}` : 'Phòng'} · ${contact.propertyName}`;
                return (
                  <li key={`${contact.tenantId}-${contact.propertyId}-${contact.roomId || 0}`}>
                    <button
                      type="button"
                      disabled={busy}
                      className={`hmsg-item ${active ? 'is-active' : ''} ${unread > 0 ? 'is-unread' : ''}`}
                      /* khóa khi busy · hiển thị phụ thuộc showDirect && tenantContacts.length > 0. E03141. Tra nơi truyền E03079. Đích có thể có A00222. */ onClick={() => onOpenTenantContact(contact, conversation)}
                    >
                      <span className="hmsg-avatar is-user" aria-hidden="true">
                        {contact.tenantName?.charAt(0).toUpperCase() || 'N'}
                      </span>
                      <div className="hmsg-item-body">
                        <div className="hmsg-item-row">
                          <strong title={contact.tenantName}>{contact.tenantName}</strong>
                          <time>{conversation?.updatedAt ? messageTime(conversation.updatedAt) : ''}</time>
                        </div>
                        <div className="hmsg-item-sub">
                          <span title={roomMeta}>{roomMeta}</span>
                        </div>
                        <div className="hmsg-item-row">
                          <span className="hmsg-item-preview" title={cleanMessagingText(conversation?.lastMessage) || ''}>
                            {busy
                              ? 'Đang mở hội thoại…'
                              : cleanMessagingText(conversation?.lastMessage) || 'Chưa nhắn tin · Nhấn để trao đổi'}
                          </span>
                          {unread > 0 && (
                            <span className="hmsg-unread-badge">{unread > 99 ? '99+' : unread}</span>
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

        {/* HỘI THOẠI KHÁC */}
        {showDirect && otherConversations.length > 0 && (
          <section className="hmsg-section" aria-label="Hội thoại khác">
            <h3 className="hmsg-section-label">
              <UserRound size={12} aria-hidden="true" /> HỘI THOẠI KHÁC ({otherConversations.length})
            </h3>
            <ul className="hmsg-list">
              {otherConversations.map(conv => {
                const active = selectedConvId === conv.id;
                return (
                  <li key={conv.id}>
                    <button
                      type="button"
                      className={`hmsg-item ${active ? 'is-active' : ''} ${conv.unreadCount > 0 ? 'is-unread' : ''}`}
                      /* hiển thị phụ thuộc showDirect && otherConversations.length > 0. E03142. Tra nơi truyền E03078. */ onClick={() => onSelectConversation(conv.id)}
                    >
                      <span className="hmsg-avatar is-user is-muted" aria-hidden="true">
                        {conv.peer?.name?.charAt(0).toUpperCase() || '?'}
                      </span>
                      <div className="hmsg-item-body">
                        <div className="hmsg-item-row">
                          <strong title={conv.peer?.name || ''}>{conv.peer?.name || 'Người dùng'}</strong>
                          <time>{messageTime(conv.updatedAt)}</time>
                        </div>
                        <div className="hmsg-item-row">
                          <span className="hmsg-item-preview" title={cleanMessagingText(conv.lastMessage) || ''}>
                            {cleanMessagingText(conv.lastMessage) || 'Hội thoại cá nhân'}
                          </span>
                          {conv.unreadCount > 0 && (
                            <span className="hmsg-unread-badge">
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

        {!loading && !hasAnyItem && (
          <div className="hmsg-sidebar-empty">
            <p>
              {filter === 'UNREAD'
                ? 'Không có tin nhắn chưa đọc.'
                : selectedPropertyId
                ? 'Chưa có nhóm hoặc người thuê phù hợp tại nhà trọ này.'
                : 'Chưa có hội thoại nào.'}
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}
