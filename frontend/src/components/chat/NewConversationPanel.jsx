/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Panel "Tin nhắn mới" hiển thị ngay bên trong MessagesDropdown (không chuyển trang).
 * - Chỉ hiển thị danh sách liên hệ hợp lệ theo vai trò hiện tại (không tìm tùy ý toàn hệ thống).
 * - Hỗ trợ tìm kiếm không dấu và nút quay lại danh sách hội thoại.
 */
import { useMemo, useState } from 'react';
import { ArrowLeft, Building2, LoaderCircle, Search, SearchX, Users, X } from 'lucide-react';
import { buildAuthorizedNewContacts } from './messages-dropdown-helpers.js';

export default function NewConversationPanel({
  mode,
  summary,
  onBack,
  onSelectContact,
  openingKey = null,
}) {
  const [query, setQuery] = useState('');

  const contacts = useMemo(
    () =>
      buildAuthorizedNewContacts({
        mode,
        directItems: summary?.directItems || [],
        groups: summary?.groups || [],
        hostTenantContacts: summary?.hostTenantContacts || [],
        landlordContacts: summary?.landlordContacts || [],
        query,
      }),
    [mode, summary, query]
  );

  return (
    <div className="msgdd-new-panel" role="region" aria-label="Bắt đầu tin nhắn mới">
      <header className="msgdd-head is-subview">
        <button
          type="button"
          className="msgdd-icon-btn"
          aria-label="Quay lại danh sách tin nhắn"
          title="Quay lại"
          onClick={onBack}
        >
          <ArrowLeft size={18} aria-hidden="true" />
        </button>
        <h2>Tin nhắn mới</h2>
      </header>

      <div className="msgdd-search-wrap">
        <label className="msgdd-search-box">
          <Search size={17} aria-hidden="true" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={
              mode === 'host'
                ? 'Tìm người thuê, khách hỏi phòng, nhóm...'
                : 'Tìm chủ trọ hoặc liên hệ hợp lệ...'
            }
            aria-label="Tìm người nhận"
          />
          {query && (
            <button
              type="button"
              className="msgdd-search-clear"
              aria-label="Xóa từ khóa"
              onClick={() => setQuery('')}
            >
              <X size={14} aria-hidden="true" />
            </button>
          )}
        </label>
      </div>

      <div className="msgdd-list">
        {contacts.length === 0 ? (
          <div className="msgdd-empty">
            {query.trim() ? (
              <>
                <SearchX size={28} aria-hidden="true" />
                <strong>Không tìm thấy liên hệ phù hợp</strong>
                <p>Chỉ hiển thị các liên hệ bạn được phép nhắn tin.</p>
              </>
            ) : (
              <>
                <Users size={28} aria-hidden="true" />
                <strong>Chưa có liên hệ khả dụng</strong>
                <p>
                  {mode === 'host'
                    ? 'Người đang thuê phòng, khách hỏi phòng và nhóm nhà trọ của bạn sẽ hiển thị tại đây.'
                    : 'Chủ trọ bạn đang thuê hoặc đã từng liên hệ sẽ hiển thị tại đây.'}
                </p>
              </>
            )}
          </div>
        ) : (
          <ul className="msgdd-items" role="list">
            {contacts.map(contact => {
              const busy = openingKey === contact.key;
              return (
                <li key={contact.key}>
                  <button
                    type="button"
                    className="msgdd-item is-contact"
                    disabled={Boolean(openingKey)}
                    onClick={() => onSelectContact(contact)}
                  >
                    <span className={`msgdd-avatar${contact.kind === 'GROUP' ? ' is-group' : ''}`} aria-hidden="true">
                      {contact.kind === 'GROUP' ? (
                        <Building2 size={21} strokeWidth={1.9} />
                      ) : contact.avatar ? (
                        <img src={contact.avatar} alt="" />
                      ) : (
                        (contact.name || 'N').charAt(0).toUpperCase()
                      )}
                    </span>

                    <span className="msgdd-item-body">
                      <span className="msgdd-item-name">{contact.name}</span>
                      <span className="msgdd-item-context">{contact.subtitle}</span>
                    </span>

                    {busy && <LoaderCircle size={16} className="spin msgdd-item-spinner" aria-hidden="true" />}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
