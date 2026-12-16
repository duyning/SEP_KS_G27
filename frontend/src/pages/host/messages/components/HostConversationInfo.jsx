import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  Download,
  Edit3,
  ExternalLink,
  FileText,
  Home,
  Mail,
  MapPin,
  MessageSquare,
  MoreHorizontal,
  Pin,
  PinOff,
  Settings,
  ShieldAlert,
  UserMinus,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import {
  INCIDENT_CATEGORY_META,
  INCIDENT_STATUS_META,
  messagingApi,
  messagingHubApi,
} from '../../../../services/messaging.js';

const CONTRACT_STATUS_META = {
  ACTIVE: { label: 'Đang hiệu lực', tone: 'ok' },
  SCHEDULED: { label: 'Chờ hiệu lực', tone: 'info' },
  CLOSED: { label: 'Đã kết thúc', tone: 'neutral' },
};

function AccordionSection({ id, icon: Icon, title, count = null, open, onToggle, children }) {
  return (
    <section className={`hmsg-acc ${open ? 'is-open' : ''}`}>
      <button
        type="button"
        className="hmsg-acc-trigger"
        aria-expanded={open}
        aria-controls={`hmsg-acc-body-${id}`}
        onClick={onToggle}
      >
        <span className="hmsg-acc-title">
          <Icon size={14} aria-hidden="true" />
          <span>{title}</span>
          {count !== null && count > 0 && <span className="hmsg-acc-count">{count}</span>}
        </span>
        {open ? <ChevronDown size={15} aria-hidden="true" /> : <ChevronRight size={15} aria-hidden="true" />}
      </button>
      {open && (
        <div id={`hmsg-acc-body-${id}`} className="hmsg-acc-body">
          {children}
        </div>
      )}
    </section>
  );
}

export default function HostConversationInfo({
  mode, // 'GROUP' | 'DIRECT'
  groupDetail = null,
  directConversation = null,
  tenantContact = null,
  directAttachments = [],
  incidents = [],
  onOpenIncident,
  onMessageMember,
  onGroupMutated,
  onClose,
}) {
  // Accordion state: Members open by default, others collapsed (per V2 §13)
  const [openSections, setOpenSections] = useState({
    members: true,
    pinned: false,
    incidents: false,
    files: false,
    settings: false,
  });

  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState('');
  const [menuMemberId, setMenuMemberId] = useState(null);
  const [profileMember, setProfileMember] = useState(null);
  const [confirmRemoveMember, setConfirmRemoveMember] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const panelRef = useRef(null);

  useEffect(() => {
    setMenuMemberId(null);
    setProfileMember(null);
    setConfirmRemoveMember(null);
    setEditingTitle(false);
    setError('');
  }, [mode, groupDetail?.summary?.id, directConversation?.id]);

  useEffect(() => {
    if (!menuMemberId) return undefined;
    const onOutside = e => {
      if (!e.target.closest?.('.hmsg-member-menu-wrap')) setMenuMemberId(null);
    };
    const onEsc = e => {
      if (e.key === 'Escape') setMenuMemberId(null);
    };
    document.addEventListener('pointerdown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('pointerdown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [menuMemberId]);

  const toggleSection = key =>
    setOpenSections(prev => ({ ...prev, [key]: !prev[key] }));

  const isOwner = mode === 'GROUP' && groupDetail?.summary?.myRole === 'OWNER';
  const sharedFiles = mode === 'GROUP' ? groupDetail?.sharedAttachments || [] : directAttachments;
  const actionableIncidents = incidents.filter(item =>
    ['PENDING', 'ACKNOWLEDGED', 'IN_PROGRESS'].includes(item.status)
  );

  async function handleSaveTitle(e) {
    e.preventDefault();
    if (!groupDetail || !titleDraft.trim() || busy) return;
    setBusy(true);
    setError('');
    try {
      await messagingHubApi.renameGroup(groupDetail.summary.id, titleDraft.trim());
      setEditingTitle(false);
      onGroupMutated?.();
    } catch (err) {
      setError(err.message || 'Không thể đổi tên nhóm.');
    } finally {
      setBusy(false);
    }
  }

  async function handleConfirmRemove() {
    if (!groupDetail || !confirmRemoveMember || busy) return;
    setBusy(true);
    setError('');
    try {
      await messagingHubApi.removeMember(groupDetail.summary.id, confirmRemoveMember.userId);
      setConfirmRemoveMember(null);
      onGroupMutated?.();
    } catch (err) {
      setError(err.message || 'Không thể gỡ thành viên khỏi nhóm.');
    } finally {
      setBusy(false);
    }
  }

  async function handleUnpin(messageId) {
    if (!groupDetail || busy) return;
    setBusy(true);
    setError('');
    try {
      await messagingHubApi.togglePin(groupDetail.summary.id, messageId, false);
      onGroupMutated?.();
    } catch (err) {
      setError(err.message || 'Không thể bỏ ghim thông báo.');
    } finally {
      setBusy(false);
    }
  }

  async function handleDownloadFile(file) {
    try {
      const blob =
        mode === 'GROUP'
          ? await messagingHubApi.groupAttachment(groupDetail.summary.id, file.id)
          : await messagingApi.attachment(directConversation.id, file.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.fileName;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    } catch (err) {
      setError(err.message || 'Không thể tải tệp đính kèm.');
    }
  }

  const contractBadge = tenantContact?.contractStatus
    ? CONTRACT_STATUS_META[tenantContact.contractStatus] || {
        label: tenantContact.contractStatus,
        tone: 'neutral',
      }
    : null;

  return (
    <aside className="hmsg-info-panel" ref={panelRef} aria-label="Thông tin hội thoại">
      <header className="hmsg-info-header">
        <h3>{mode === 'GROUP' ? 'Thông tin nhóm' : 'Thông tin người thuê'}</h3>
        <button type="button" className="msg-icon-btn sm" aria-label="Đóng bảng thông tin" onClick={onClose}>
          <X size={17} />
        </button>
      </header>

      <div className="hmsg-info-scroll">
        {error && (
          <p className="msg-alert is-danger" role="alert">
            {error}
          </p>
        )}

        {/* Actionable Incidents Strip for Landlord ("Sự cố cần xử lý") */}
        {actionableIncidents.length > 0 && (
          <section className="hmsg-action-incidents" aria-label="Sự cố cần xử lý">
            <div className="hmsg-action-incidents-head">
              <ShieldAlert size={14} aria-hidden="true" />
              <span>Sự cố cần xử lý ({actionableIncidents.length})</span>
            </div>
            <ul>
              {actionableIncidents.slice(0, 3).map(item => {
                const st = INCIDENT_STATUS_META[item.status] || { label: item.status, tone: 'neutral' };
                return (
                  <li key={item.id}>
                    <button type="button" onClick={() => onOpenIncident?.(item.id)}>
                      <span className="hmsg-action-inc-title" title={item.title}>{item.title}</span>
                      <span className={`msg-pill is-${st.tone}`}>{st.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* ===== GROUP PROFILE ===== */}
        {mode === 'GROUP' && groupDetail && (
          <>
            <section className="hmsg-info-hero">
              <span className="hmsg-avatar lg is-group" aria-hidden="true">
                <Building2 size={22} />
              </span>
              <h4 title={groupDetail.summary.title}>{groupDetail.summary.title}</h4>
              <p className="hmsg-info-sub">
                <Users size={13} aria-hidden="true" /> {groupDetail.summary.memberCount} thành viên
              </p>
              {groupDetail.summary.propertyAddress && (
                <p className="hmsg-info-address" title={groupDetail.summary.propertyAddress}>
                  <MapPin size={13} aria-hidden="true" />
                  <span>{groupDetail.summary.propertyAddress}</span>
                </p>
              )}
              <div className="hmsg-profile-quick-actions">
                <Link
                  to={`/host/property?propertyId=${groupDetail.summary.propertyId}`}
                  className="msg-btn msg-btn-sm"
                >
                  <Building2 size={13} aria-hidden="true" />
                  <span>Nhà trọ</span>
                </Link>
                <button
                  type="button"
                  className="msg-btn msg-btn-sm"
                  onClick={() => setOpenSections(prev => ({ ...prev, members: true }))}
                >
                  <Users size={13} aria-hidden="true" />
                  <span>Thành viên</span>
                </button>
              </div>
            </section>

            {/* 1. Accordion: Thành viên (mặc định mở) */}
            <AccordionSection
              id="members"
              icon={Users}
              title="Thành viên"
              count={groupDetail.members.length}
              open={openSections.members}
              onToggle={() => toggleSection('members')}
            >
              <ul className="hmsg-member-list">
                {groupDetail.members.map(m => {
                  const menuOpen = menuMemberId === m.userId;
                  return (
                    <li key={m.userId} className="hmsg-member-row">
                      <span className="hmsg-avatar sm is-user" aria-hidden="true">
                        {m.name?.charAt(0).toUpperCase() || '?'}
                      </span>
                      <div className="hmsg-member-copy">
                        <strong title={m.name}>{m.name}</strong>
                        <span>
                          {m.role === 'OWNER'
                            ? 'Chủ trọ'
                            : m.roomNumber
                            ? `Người thuê · Phòng ${m.roomNumber}`
                            : 'Người thuê'}
                        </span>
                      </div>

                      {m.role !== 'OWNER' && (
                        <div className="hmsg-member-menu-wrap">
                          <button
                            type="button"
                            className={`msg-icon-btn sm ${menuOpen ? 'is-active' : ''}`}
                            aria-label={`Thao tác với ${m.name}`}
                            aria-expanded={menuOpen}
                            aria-haspopup="menu"
                            onClick={() => setMenuMemberId(menuOpen ? null : m.userId)}
                          >
                            <MoreHorizontal size={15} />
                          </button>

                          {menuOpen && (
                            <div className="hmsg-member-menu" role="menu">
                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  setMenuMemberId(null);
                                  setProfileMember(m);
                                }}
                              >
                                <UserRound size={14} aria-hidden="true" />
                                <span>Xem thông tin người thuê</span>
                              </button>
                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  setMenuMemberId(null);
                                  onMessageMember?.(m);
                                }}
                              >
                                <MessageSquare size={14} aria-hidden="true" />
                                <span>Nhắn tin riêng</span>
                              </button>
                              <Link
                                role="menuitem"
                                to={`/host/rooms?propertyId=${groupDetail.summary.propertyId}`}
                                onClick={() => setMenuMemberId(null)}
                              >
                                <ExternalLink size={14} aria-hidden="true" />
                                <span>Xem hợp đồng</span>
                              </Link>
                              {isOwner && (
                                <button
                                  type="button"
                                  role="menuitem"
                                  className="is-danger"
                                  onClick={() => {
                                    setMenuMemberId(null);
                                    setConfirmRemoveMember(m);
                                  }}
                                >
                                  <UserMinus size={14} aria-hidden="true" />
                                  <span>Thu hồi quyền nhóm</span>
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>

              {isOwner && groupDetail.pendingInvitations?.length > 0 && (
                <div className="msg-pending-invites">
                  <h5>
                    <Mail size={12} aria-hidden="true" /> Chờ tham gia ({groupDetail.pendingInvitations.length})
                  </h5>
                  <ul>
                    {groupDetail.pendingInvitations.map(inv => (
                      <li key={inv.id}>
                        <span>Phòng {inv.roomNumber} · {inv.maskedEmail}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </AccordionSection>

            {/* 2. Accordion: Thông báo được ghim */}
            <AccordionSection
              id="pinned"
              icon={Pin}
              title="Thông báo được ghim"
              count={groupDetail.pinnedMessages.length}
              open={openSections.pinned}
              onToggle={() => toggleSection('pinned')}
            >
              {groupDetail.pinnedMessages.length === 0 ? (
                <p className="hmsg-empty-line">Chưa có thông báo được ghim.</p>
              ) : (
                <ul className="msg-pinned-list">
                  {groupDetail.pinnedMessages.map(p => (
                    <li key={p.id} className="hmsg-pinned-item">
                      <div>
                        {p.announcementTitle && <strong className="hmsg-pinned-title">{p.announcementTitle}</strong>}
                        <p>{p.content}</p>
                      </div>
                      {isOwner && (
                        <button
                          type="button"
                          className="msg-icon-btn sm"
                          title="Bỏ ghim thông báo"
                          aria-label="Bỏ ghim thông báo"
                          disabled={busy}
                          onClick={() => handleUnpin(p.id)}
                        >
                          <PinOff size={13} />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </AccordionSection>

            {/* 3. Accordion: Báo cáo sự cố */}
            <AccordionSection
              id="incidents"
              icon={ShieldAlert}
              title="Báo cáo sự cố"
              count={incidents.length}
              open={openSections.incidents}
              onToggle={() => toggleSection('incidents')}
            >
              {incidents.length === 0 ? (
                <p className="hmsg-empty-line">Chưa có báo cáo sự cố.</p>
              ) : (
                <ul className="msg-info-incident-list">
                  {incidents.slice(0, 6).map(item => {
                    const st = INCIDENT_STATUS_META[item.status] || { label: item.status, tone: 'neutral' };
                    return (
                      <li key={item.id}>
                        <button type="button" onClick={() => onOpenIncident?.(item.id)}>
                          <div className="msg-info-inc-top">
                            <span>{INCIDENT_CATEGORY_META[item.category]?.label || 'Sự cố'}</span>
                            <span className={`msg-pill is-${st.tone}`}>{st.label}</span>
                          </div>
                          <span className="msg-info-inc-title">{item.title}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </AccordionSection>

            {/* 4. Accordion: Ảnh và tệp chia sẻ */}
            <AccordionSection
              id="files"
              icon={FileText}
              title="Ảnh và tệp chia sẻ"
              count={sharedFiles.length}
              open={openSections.files}
              onToggle={() => toggleSection('files')}
            >
              {sharedFiles.length === 0 ? (
                <p className="hmsg-empty-line">Chưa có ảnh hoặc tệp chia sẻ.</p>
              ) : (
                <ul className="msg-shared-file-list">
                  {sharedFiles.slice(0, 10).map(file => (
                    <li key={file.id}>
                      <button type="button" onClick={() => handleDownloadFile(file)}>
                        <FileText size={14} aria-hidden="true" />
                        <span>{file.fileName}</span>
                        <Download size={13} aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </AccordionSection>

            {/* 5. Accordion: Cài đặt nhóm */}
            {isOwner && (
              <AccordionSection
                id="settings"
                icon={Settings}
                title="Cài đặt nhóm"
                open={openSections.settings}
                onToggle={() => toggleSection('settings')}
              >
                {!editingTitle ? (
                  <div className="hmsg-setting-row">
                    <div>
                      <span>Tên nhóm nhà trọ</span>
                      <strong>{groupDetail.summary.title}</strong>
                    </div>
                    <button
                      type="button"
                      className="msg-btn msg-btn-sm"
                      onClick={() => {
                        setTitleDraft(groupDetail.summary.title);
                        setEditingTitle(true);
                      }}
                    >
                      <Edit3 size={13} aria-hidden="true" />
                      <span>Đổi tên</span>
                    </button>
                  </div>
                ) : (
                  <form className="hmsg-rename-form" onSubmit={handleSaveTitle}>
                    <input
                      value={titleDraft}
                      maxLength={140}
                      onChange={e => setTitleDraft(e.target.value)}
                      aria-label="Tên nhóm nhà trọ mới"
                      autoFocus
                    />
                    <button type="submit" className="msg-icon-btn sm is-active" disabled={busy} aria-label="Lưu tên nhóm">
                      <Check size={14} />
                    </button>
                    <button type="button" className="msg-icon-btn sm" onClick={() => setEditingTitle(false)} aria-label="Hủy">
                      <X size={14} />
                    </button>
                  </form>
                )}
                <p className="hmsg-empty-line">
                  Thành viên tự động đồng bộ theo hợp đồng thuê đang hiệu lực.
                </p>
              </AccordionSection>
            )}
          </>
        )}

        {/* ===== DIRECT CONVERSATION DETAILS ===== */}
        {mode === 'DIRECT' && directConversation && (
          <>
            <section className="hmsg-info-hero">
              <span className="hmsg-avatar lg is-user" aria-hidden="true">
                {directConversation.peer?.name?.charAt(0).toUpperCase() || '?'}
              </span>
              <h4>{directConversation.peer?.name || 'Người thuê'}</h4>
              <p className="hmsg-info-sub">
                {tenantContact
                  ? `${tenantContact.roomNumber ? `Phòng ${tenantContact.roomNumber}` : 'Phòng'} · ${tenantContact.propertyName}`
                  : 'Hội thoại cá nhân'}
              </p>
            </section>

            {tenantContact && (
              <section className="hmsg-direct-contract-box">
                <h5 className="hmsg-info-sec-title">
                  <Home size={14} aria-hidden="true" /> Hợp đồng &amp; phòng thuê
                </h5>
                <dl className="hmsg-contract-dl">
                  <div>
                    <dt>Nhà trọ</dt>
                    <dd>{tenantContact.propertyName}</dd>
                  </div>
                  <div>
                    <dt>Phòng đang thuê</dt>
                    <dd>{tenantContact.roomNumber ? `Phòng ${tenantContact.roomNumber}` : '—'}</dd>
                  </div>
                  <div>
                    <dt>Trạng thái hợp đồng</dt>
                    <dd>
                      {contractBadge && (
                        <span className={`msg-pill is-${contractBadge.tone}`}>{contractBadge.label}</span>
                      )}
                    </dd>
                  </div>
                </dl>
                <Link
                  to={`/host/rooms?propertyId=${tenantContact.propertyId}`}
                  className="msg-btn msg-btn-sm hmsg-full-btn"
                >
                  <span>Xem hợp đồng</span>
                  <ExternalLink size={13} aria-hidden="true" />
                </Link>
              </section>
            )}

            <AccordionSection
              id="direct-incidents"
              icon={ShieldAlert}
              title="Báo cáo sự cố liên quan"
              count={incidents.length}
              open={openSections.incidents}
              onToggle={() => toggleSection('incidents')}
            >
              {incidents.length === 0 ? (
                <p className="hmsg-empty-line">Chưa có báo cáo sự cố liên quan.</p>
              ) : (
                <ul className="msg-info-incident-list">
                  {incidents.slice(0, 6).map(item => {
                    const st = INCIDENT_STATUS_META[item.status] || { label: item.status, tone: 'neutral' };
                    return (
                      <li key={item.id}>
                        <button type="button" onClick={() => onOpenIncident?.(item.id)}>
                          <div className="msg-info-inc-top">
                            <span>{INCIDENT_CATEGORY_META[item.category]?.label || 'Sự cố'}</span>
                            <span className={`msg-pill is-${st.tone}`}>{st.label}</span>
                          </div>
                          <span className="msg-info-inc-title">{item.title}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </AccordionSection>

            <AccordionSection
              id="direct-files"
              icon={FileText}
              title="Ảnh và tệp chia sẻ"
              count={sharedFiles.length}
              open={openSections.files}
              onToggle={() => toggleSection('files')}
            >
              {sharedFiles.length === 0 ? (
                <p className="hmsg-empty-line">Chưa có ảnh hoặc tệp chia sẻ.</p>
              ) : (
                <ul className="msg-shared-file-list">
                  {sharedFiles.slice(0, 10).map(file => (
                    <li key={file.id}>
                      <button type="button" onClick={() => handleDownloadFile(file)}>
                        <FileText size={14} aria-hidden="true" />
                        <span>{file.fileName}</span>
                        <Download size={13} aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </AccordionSection>
          </>
        )}
      </div>

      {/* Member Quick Profile Modal */}
      {profileMember && groupDetail && (
        <div
          className="msg-modal-backdrop"
          role="presentation"
          onClick={e => {
            if (e.target === e.currentTarget) setProfileMember(null);
          }}
        >
          <div className="msg-modal hmsg-compact-modal" role="dialog" aria-modal="true" aria-label="Thông tin thành viên">
            <header className="msg-modal-head">
              <div className="msg-modal-head-copy">
                <span className="hmsg-avatar is-user" aria-hidden="true">
                  {profileMember.name?.charAt(0).toUpperCase() || '?'}
                </span>
                <div>
                  <h3>{profileMember.name}</h3>
                  <p>
                    {profileMember.roomNumber ? `Phòng ${profileMember.roomNumber}` : 'Người thuê'} · {groupDetail.summary.propertyName}
                  </p>
                </div>
              </div>
              <button type="button" className="msg-icon-btn sm" aria-label="Đóng" onClick={() => setProfileMember(null)}>
                <X size={17} />
              </button>
            </header>
            <div className="msg-modal-body msg-form-stack">
              <dl className="hmsg-contract-dl">
                <div>
                  <dt>Vai trò trong nhóm</dt>
                  <dd>Người thuê</dd>
                </div>
                <div>
                  <dt>Phòng</dt>
                  <dd>{profileMember.roomNumber ? `Phòng ${profileMember.roomNumber}` : '—'}</dd>
                </div>
                <div>
                  <dt>Nhà trọ</dt>
                  <dd>{groupDetail.summary.propertyName}</dd>
                </div>
              </dl>
              <footer className="msg-modal-footer">
                <Link
                  to={`/host/rooms?propertyId=${groupDetail.summary.propertyId}`}
                  className="msg-btn msg-btn-sm"
                  onClick={() => setProfileMember(null)}
                >
                  <ExternalLink size={14} />
                  <span>Xem hợp đồng</span>
                </Link>
                <button
                  type="button"
                  className="msg-btn msg-btn-primary msg-btn-sm"
                  onClick={() => {
                    const target = profileMember;
                    setProfileMember(null);
                    onMessageMember?.(target);
                  }}
                >
                  <MessageSquare size={14} />
                  <span>Nhắn tin riêng</span>
                </button>
              </footer>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialog for Revoking Group Access (never 1-click delete) */}
      {confirmRemoveMember && (
        <div
          className="msg-modal-backdrop"
          role="presentation"
          onClick={e => {
            if (e.target === e.currentTarget && !busy) setConfirmRemoveMember(null);
          }}
        >
          <div className="msg-modal hmsg-compact-modal" role="dialog" aria-modal="true" aria-labelledby="hmsg-remove-title">
            <header className="msg-modal-head">
              <div className="msg-modal-head-copy">
                <span className="msg-modal-icon is-warn" aria-hidden="true">
                  <AlertTriangle size={18} />
                </span>
                <div>
                  <h3 id="hmsg-remove-title">Thu hồi quyền tham gia nhóm?</h3>
                  <p>Xác nhận trước khi gỡ {confirmRemoveMember.name} khỏi nhóm.</p>
                </div>
              </div>
              <button
                type="button"
                className="msg-icon-btn sm"
                aria-label="Đóng"
                disabled={busy}
                onClick={() => setConfirmRemoveMember(null)}
              >
                <X size={17} />
              </button>
            </header>
            <div className="msg-modal-body msg-form-stack">
              <p className="hmsg-confirm-copy">
                Thành viên <strong>{confirmRemoveMember.name}</strong>
                {confirmRemoveMember.roomNumber ? ` (Phòng ${confirmRemoveMember.roomNumber})` : ''} sẽ không còn
                xem hoặc gửi tin nhắn mới trong nhóm này. Lịch sử tin nhắn trước đó vẫn được giữ nguyên.
              </p>
              <p className="hmsg-confirm-note">
                Lưu ý: Nếu người thuê vẫn còn hợp đồng đang hiệu lực, hãy cập nhật hoặc thanh lý hợp đồng để
                tránh đồng bộ lại tự động khi hợp đồng được gia hạn.
              </p>
              <footer className="msg-modal-footer">
                <button
                  type="button"
                  className="msg-btn"
                  disabled={busy}
                  onClick={() => setConfirmRemoveMember(null)}
                >
                  Hủy
                </button>
                <button
                  type="button"
                  className="msg-btn msg-btn-danger"
                  disabled={busy}
                  onClick={handleConfirmRemove}
                >
                  <UserMinus size={14} />
                  <span>{busy ? 'Đang xử lý…' : 'Xác nhận thu hồi'}</span>
                </button>
              </footer>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
