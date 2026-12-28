/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Màn hình hoặc route cho chủ trọ · hội thoại.
 * Phụ thuộc nội bộ gồm «messaging.js».
 * Được tham chiếu từ «HostMessagesPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «AccordionSection», «HostConversationInfo», «onOutside», «onEsc», «toggleSection», «handleSaveTitle», «handleConfirmRemove».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * HostConversationInfo.jsx · F00498 · docs/modules/M13.md. Các thao tác có thể đi qua A00222, A00238, A00242, A00226.
 */
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Building2,
  Calendar,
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
import {
  formatRoomCardPrice,
  formatShortLocation,
} from '../../../../components/messaging/room-inquiry-helpers.js';

const CONTRACT_STATUS_META = {
  ACTIVE: { label: 'Đang hiệu lực', tone: 'ok' },
  SCHEDULED: { label: 'Chờ hiệu lực', tone: 'info' },
  CLOSED: { label: 'Đã kết thúc', tone: 'neutral' },
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «open».
 * Nhận «{ id, icon: Icon, title, count = null, open, onToggle, children }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
function AccordionSection({ id, icon: Icon, title, count = null, open, onToggle, children }) {
  return (
    <section className={`hmsg-acc ${open ? 'is-open' : ''}`}>
      <button
        type="button"
        className="hmsg-acc-trigger"
        aria-expanded={open}
        aria-controls={`hmsg-acc-body-${id}`}
        /* onClick của button chuyển tới onToggle. E03095. */ onClick={onToggle}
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!menuMemberId», «mode === 'GROUP'», «tenantContact?.contractStatus».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [mode, groupDetail?.summary?.id, directConversation?.id]», «useEffect [menuMemberId]».
 * Điểm gọi chính gồm «useState», «useRef», «document.addEventListener», «incidents.filter», «includes», «map».
 * Các lời gọi cập nhật gồm «setMenuMemberId», «setProfileMember», «setConfirmRemoveMember», «setEditingTitle», «setError».
 * Trả về cây giao diện cho React render.
 */
export default function HostConversationInfo({
  mode, // 'GROUP' | 'DIRECT'
  groupDetail = null,
  directConversation = null,
  tenantContact = null,
  activeRoomCard = null,
  discussedRooms = [],
  onSelectRoomCard,
  directAttachments = [],
  incidents = [],
  onOpenIncident,
  onMessageMember,
  onGroupMutated,
  onClose,
}) {
  // Accordion state: Members & Room context open by default, others collapsed
  /* Trạng thái «openSections» được cập nhật qua «setOpenSections». K02826 · Nơi đặt lại gồm toggleSection. */
  const [openSections, setOpenSections] = useState({
    roomContext: true,
    discussedRooms: false,
    userInfo: false,
    members: true,
    pinned: false,
    incidents: false,
    files: false,
    settings: false,
  });

  /* Trạng thái «editingTitle» được cập nhật qua «setEditingTitle» trong «HostConversationInfo». K02827 · Nơi đặt lại gồm handleSaveTitle. */
  const [editingTitle, setEditingTitle] = useState(false);
  /* Trạng thái «titleDraft» được cập nhật qua «setTitleDraft». */
  const [titleDraft, setTitleDraft] = useState('');
  /* Trạng thái «menuMemberId» được cập nhật qua «setMenuMemberId» trong «HostConversationInfo». K02829 · Nơi đặt lại gồm onOutside, onEsc. */
  const [menuMemberId, setMenuMemberId] = useState(null);
  /* Trạng thái «profileMember» được cập nhật qua «setProfileMember» trong «HostConversationInfo». */
  const [profileMember, setProfileMember] = useState(null);
  /* Trạng thái «confirmRemoveMember» được cập nhật qua «setConfirmRemoveMember» trong «HostConversationInfo». K02831 · Nơi đặt lại gồm handleConfirmRemove. */
  const [confirmRemoveMember, setConfirmRemoveMember] = useState(null);
  /* Trạng thái «busy» được cập nhật qua «setBusy». K02832 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm handleSaveTitle, handleConfirmRemove, handleUnpin. */
  const [busy, setBusy] = useState(false);
  /* Trạng thái «error» được cập nhật qua «setError» trong «HostConversationInfo». K02833 · Nơi đặt lại gồm handleSaveTitle, handleConfirmRemove, handleUnpin. */
  const [error, setError] = useState('');

  /* Giữ «panelRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const panelRef = useRef(null);

  /* Hiệu ứng liên quan đến «setMenuMemberId», «setProfileMember», «setConfirmRemoveMember» khi phụ thuộc thay đổi, gồm «mode», «groupDetail.summary.id», «directConversation.id». */
  useEffect(() => {
    setMenuMemberId(null);
    setProfileMember(null);
    setConfirmRemoveMember(null);
    setEditingTitle(false);
    setError('');
  }, [mode, groupDetail?.summary?.id, directConversation?.id]);

  /* Hiệu ứng liên quan đến «setMenuMemberId», «document.addEventListener», «document.removeEventListener» khi phụ thuộc thay đổi, gồm «menuMemberId». Hàm trả về phụ trách dọn dẹp. K02836 · Có nhánh dọn tài nguyên qua document.removeEventListener. */
  useEffect(() => {
    if (!menuMemberId) return undefined;
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «!e.target.closest?.('.hmsg-member-menu-wrap')».
     * Nhận «e» từ bên gọi.
     * Điểm gọi chính gồm «e.target.closest».
     * Các lời gọi cập nhật gồm «setMenuMemberId».
     */
    const onOutside = e => {
      if (!e.target.closest?.('.hmsg-member-menu-wrap')) setMenuMemberId(null);
    };
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «e.key === 'Escape'».
     * Nhận «e» từ bên gọi.
     * Các lời gọi cập nhật gồm «setMenuMemberId».
     */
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

  /*
   * Đồng bộ hoặc cập nhật «toggleSection» trong phạm vi chủ trọ · hội thoại.
   * Nhận «key» từ bên gọi.
   * Các lời gọi cập nhật gồm «setOpenSections».
   * H02334 nhận thao tác từ E03100, E03107, E03109.
   */
  const toggleSection = key =>
    setOpenSections(prev => ({ ...prev, [key]: !prev[key] }));

  const isOwner = mode === 'GROUP' && groupDetail?.summary?.myRole === 'OWNER';
  const sharedFiles = mode === 'GROUP' ? groupDetail?.sharedAttachments || [] : directAttachments;
  const actionableIncidents = incidents.filter(item =>
    ['PENDING', 'ACKNOWLEDGED', 'IN_PROGRESS'].includes(item.status)
  );

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!groupDetail || !titleDraft.trim() || busy».
   * Nhận «e» từ bên gọi.
   * Điểm gọi chính gồm «e.preventDefault», «titleDraft.trim», «messagingHubApi.renameGroup», «onGroupMutated».
   * Các lời gọi cập nhật gồm «setBusy», «setError», «setEditingTitle».
   * Xử lý lỗi qua «err».
   * H02335 nhận thao tác từ E03115.
   */
  async function handleSaveTitle(e) {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!groupDetail || !confirmRemoveMember || busy».
   * Điểm gọi chính gồm «messagingHubApi.removeMember», «onGroupMutated».
   * Các lời gọi cập nhật gồm «setBusy», «setError», «setConfirmRemoveMember».
   * Xử lý lỗi qua «err».
   * H02336 nhận thao tác từ E03131.
   */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!groupDetail || busy».
   * Nhận «messageId» · tin nhắn từ bên gọi.
   * Điểm gọi chính gồm «messagingHubApi.togglePin», «onGroupMutated».
   * Các lời gọi cập nhật gồm «setBusy», «setError».
   * Xử lý lỗi qua «err».
   * H02337 nhận thao tác từ E03108.
   */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «mode === 'GROUP'».
   * Nhận «file» · tệp từ bên gọi.
   * Điểm gọi chính gồm «messagingHubApi.groupAttachment», «messagingApi.attachment», «URL.createObjectURL», «document.createElement», «a.click», «URL.revokeObjectURL».
   * Các lời gọi cập nhật gồm «setTimeout», «setError».
   * Xử lý lỗi qua «err».
   * H02338 nhận thao tác từ E03112, E03122.
   */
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
        <h3>
          {mode === 'GROUP'
            ? 'Thông tin nhóm'
            : activeRoomCard
            ? 'Phòng đang hỏi'
            : 'Thông tin người thuê'}
        </h3>
        <button type="button" className="msg-icon-btn sm" aria-label="Đóng bảng thông tin" /* «Đóng bảng thông tin» · điểm xử lý onClose. E03096. Tra nơi truyền E03092. */ onClick={onClose}>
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
                    <button type="button" /* hiển thị phụ thuộc actionableIncidents.length > 0. E03097. Tra nơi truyền E03089. */ onClick={() => onOpenIncident?.(item.id)}>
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
                  /* Đích theo to · hiển thị phụ thuộc mode === 'GROUP' && groupDetail. E03098. */ to={`/host/property?propertyId=${groupDetail.summary.propertyId}`}
                  className="msg-btn msg-btn-sm"
                >
                  <Building2 size={13} aria-hidden="true" />
                  <span>Nhà trọ</span>
                </Link>
                <button
                  type="button"
                  className="msg-btn msg-btn-sm"
                  /* hiển thị phụ thuộc mode === 'GROUP' && groupDetail · cập nhật qua setOpenSections. E03099. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setOpenSections(prev => ({ ...prev, members: true }))}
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
              /* «Thành viên» · hiển thị phụ thuộc mode === 'GROUP' && groupDetail · cập nhật qua setOpenSections. E03100 → H02334. */ onToggle={() => toggleSection('members')}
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
                            /* hiển thị phụ thuộc m.role !== 'OWNER' · cập nhật qua setMenuMemberId. E03101. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setMenuMemberId(menuOpen ? null : m.userId)}
                          >
                            <MoreHorizontal size={15} />
                          </button>

                          {menuOpen && (
                            <div className="hmsg-member-menu" role="menu">
                              <button
                                type="button"
                                role="menuitem"
                                /* hiển thị phụ thuộc menuOpen · cập nhật qua setMenuMemberId, setProfileMember. E03102. */ onClick={() => {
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
                                /* hiển thị phụ thuộc menuOpen · cập nhật qua setMenuMemberId. E03103. Tra nơi truyền E03090. Đích có thể có A00222. */ onClick={() => {
                                  setMenuMemberId(null);
                                  onMessageMember?.(m);
                                }}
                              >
                                <MessageSquare size={14} aria-hidden="true" />
                                <span>Nhắn tin riêng</span>
                              </button>
                              <Link
                                role="menuitem"
                                /* Đích theo to · hiển thị phụ thuộc menuOpen. E03104. */ to={`/host/rooms?propertyId=${groupDetail.summary.propertyId}`}
                                /* hiển thị phụ thuộc menuOpen · cập nhật qua setMenuMemberId. E03105. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setMenuMemberId(null)}
                              >
                                <ExternalLink size={14} aria-hidden="true" />
                                <span>Xem hợp đồng</span>
                              </Link>
                              {isOwner && (
                                <button
                                  type="button"
                                  role="menuitem"
                                  className="is-danger"
                                  /* hiển thị phụ thuộc isOwner · cập nhật qua setMenuMemberId, setConfirmRemoveMember. E03106. */ onClick={() => {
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
              /* «Thông báo được ghim» · hiển thị phụ thuộc mode === 'GROUP' && groupDetail · cập nhật qua setOpenSections. E03107 → H02334. */ onToggle={() => toggleSection('pinned')}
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
                          /* «Bỏ ghim thông báo» · khóa khi busy · hiển thị phụ thuộc isOwner · xét !groupDetail || busy · có thể gọi PATCH /api/messaging/groups/{}/messages/{}/pin · cập nhật qua setBusy, setError. E03108 → H02337. Tra nơi truyền E03091. Đích có thể có A00238. */ onClick={() => handleUnpin(p.id)}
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
              /* «Báo cáo sự cố» · hiển thị phụ thuộc mode === 'GROUP' && groupDetail · cập nhật qua setOpenSections. E03109 → H02334. */ onToggle={() => toggleSection('incidents')}
            >
              {incidents.length === 0 ? (
                <p className="hmsg-empty-line">Chưa có báo cáo sự cố.</p>
              ) : (
                <ul className="msg-info-incident-list">
                  {incidents.slice(0, 6).map(item => {
                    const st = INCIDENT_STATUS_META[item.status] || { label: item.status, tone: 'neutral' };
                    return (
                      <li key={item.id}>
                        <button type="button" /* hiển thị phụ thuộc nhánh của incidents.length === 0. E03110. Tra nơi truyền E03089. */ onClick={() => onOpenIncident?.(item.id)}>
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
              /* «Ảnh và tệp chia sẻ» · hiển thị phụ thuộc mode === 'GROUP' && groupDetail · cập nhật qua setOpenSections. E03111 → H02334. */ onToggle={() => toggleSection('files')}
            >
              {sharedFiles.length === 0 ? (
                <p className="hmsg-empty-line">Chưa có ảnh hoặc tệp chia sẻ.</p>
              ) : (
                <ul className="msg-shared-file-list">
                  {sharedFiles.slice(0, 10).map(file => (
                    <li key={file.id}>
                      <button type="button" /* hiển thị phụ thuộc nhánh của sharedFiles.length === 0 · xét mode === 'GROUP' · có thể gọi GET /api/messaging/groups/{}/attachments/{}, GET /api/messaging/conversations/{}/attachments/{} · cập nhật qua setTimeout, setError. E03112 → H02338. Đích có thể có A00242, A00226. */ onClick={() => handleDownloadFile(file)}>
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
                /* «Cài đặt nhóm» · hiển thị phụ thuộc isOwner · cập nhật qua setOpenSections. E03113 → H02334. */ onToggle={() => toggleSection('settings')}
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
                      /* hiển thị phụ thuộc nhánh của !editingTitle · cập nhật qua setTitleDraft, setEditingTitle. E03114. */ onClick={() => {
                        setTitleDraft(groupDetail.summary.title);
                        setEditingTitle(true);
                      }}
                    >
                      <Edit3 size={13} aria-hidden="true" />
                      <span>Đổi tên</span>
                    </button>
                  </div>
                ) : (
                  <form className="hmsg-rename-form" /* hiển thị phụ thuộc nhánh của !editingTitle · xét !groupDetail || !titleDraft.trim() || busy · có thể gọi PATCH /api/messaging/groups/{}/title · cập nhật qua setBusy, setError, setEditingTitle. E03115 → H02335. Tra nơi truyền E03091. Đích có thể có A00240. */ onSubmit={handleSaveTitle}>
                    <input
                      value={titleDraft}
                      maxLength={140}
                      /* «Tên nhóm nhà trọ mới» · hiển thị phụ thuộc nhánh của !editingTitle · cập nhật qua setTitleDraft. E03116. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setTitleDraft(e.target.value)}
                      aria-label="Tên nhóm nhà trọ mới"
                      autoFocus
                    />
                    <button /* Gửi biểu mẫu bao ngoài qua handleSaveTitle. Nút bị khóa khi busy. Tra E03115 tại biểu mẫu. */ type="submit" className="msg-icon-btn sm is-active" disabled={busy} aria-label="Lưu tên nhóm">
                      <Check size={14} />
                    </button>
                    <button type="button" className="msg-icon-btn sm" /* «Hủy» · hiển thị phụ thuộc nhánh của !editingTitle · cập nhật qua setEditingTitle. E03117. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setEditingTitle(false)} aria-label="Hủy">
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
            {/* Panel "Phòng đang hỏi" (hiển thị nổi bật khi có thẻ phòng trong hội thoại) */}
            {activeRoomCard && (
              <section className="hmsg-room-ctx-card" aria-label="Phòng đang hỏi">
                <button
                  type="button"
                  className="hmsg-room-ctx-toggle"
                  aria-expanded={openSections.roomContext}
                  onClick={() => toggleSection('roomContext')}
                >
                  <span>
                    <Home size={14} aria-hidden="true" />
                    <strong>Phòng đang hỏi</strong>
                  </span>
                  {openSections.roomContext ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                </button>

                {openSections.roomContext && (
                  <div className="hmsg-room-ctx-body">
                    <div className="hmsg-room-ctx-media">
                      {activeRoomCard.thumbnailUrl ? (
                        <img
                          src={activeRoomCard.thumbnailUrl}
                          alt={activeRoomCard.roomTypeName || activeRoomCard.propertyName || 'Ảnh phòng'}
                        />
                      ) : (
                        <div className="hmsg-room-ctx-fallback" aria-hidden="true">
                          <Building2 size={26} />
                        </div>
                      )}
                    </div>

                    <div className="hmsg-room-ctx-heading">
                      <h4>{activeRoomCard.roomTypeName || activeRoomCard.propertyName}</h4>
                      {activeRoomCard.propertyName &&
                        activeRoomCard.propertyName !== activeRoomCard.roomTypeName && (
                          <p>{activeRoomCard.propertyName}</p>
                        )}
                    </div>

                    <dl className="hmsg-room-ctx-dl">
                      <div>
                        <dt>Giá thuê</dt>
                        <dd className="is-price">
                          {formatRoomCardPrice(activeRoomCard.price, activeRoomCard.priceUnit)}
                        </dd>
                      </div>
                      {Number.isFinite(Number(activeRoomCard.areaSqm)) && Number(activeRoomCard.areaSqm) > 0 && (
                        <div>
                          <dt>Diện tích</dt>
                          <dd>{activeRoomCard.areaSqm} m²</dd>
                        </div>
                      )}
                      {activeRoomCard.location && (
                        <div>
                          <dt>Khu vực</dt>
                          <dd title={activeRoomCard.location}>
                            {formatShortLocation(activeRoomCard.location)}
                          </dd>
                        </div>
                      )}
                    </dl>

                    {!activeRoomCard.available ? (
                      <p className="hmsg-room-ctx-unavail">Phòng không còn khả dụng</p>
                    ) : (
                      <div className="hmsg-room-ctx-actions">
                        {(activeRoomCard.targetUrl || activeRoomCard.publicDetailUrl) && (
                          <Link
                            to={activeRoomCard.targetUrl || activeRoomCard.publicDetailUrl}
                            className="hmsg-room-ctx-btn is-outline"
                          >
                            <ExternalLink size={14} aria-hidden="true" />
                            <span>Xem chi tiết phòng</span>
                          </Link>
                        )}
                        <Link
                          to={`/host/viewings${activeRoomCard.propertyId ? `?propertyId=${activeRoomCard.propertyId}` : ''}`}
                          className="hmsg-room-ctx-btn is-primary"
                        >
                          <Calendar size={14} aria-hidden="true" />
                          <span>Hẹn xem phòng</span>
                        </Link>
                      </div>
                    )}
                  </div>
                )}
              </section>
            )}

            {!activeRoomCard && (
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
            )}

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
                  /* Đích theo to · hiển thị phụ thuộc tenantContact. E03118. */ to={`/host/rooms?propertyId=${tenantContact.propertyId}`}
                  className="msg-btn msg-btn-sm hmsg-full-btn"
                >
                  <span>Xem hợp đồng</span>
                  <ExternalLink size={13} aria-hidden="true" />
                </Link>
              </section>
            )}

            <AccordionSection
              id="direct-files"
              icon={FileText}
              title="Ảnh và tài liệu"
              count={sharedFiles.length}
              open={openSections.files}
              /* «Ảnh và tệp chia sẻ» · hiển thị phụ thuộc mode === 'DIRECT' && directConversation · cập nhật qua setOpenSections. E03121 → H02334. */ onToggle={() => toggleSection('files')}
            >
              {sharedFiles.length === 0 ? (
                <p className="hmsg-empty-line">Chưa có ảnh hoặc tài liệu chia sẻ.</p>
              ) : (
                <ul className="msg-shared-file-list">
                  {sharedFiles.slice(0, 10).map(file => (
                    <li key={file.id}>
                      <button type="button" /* hiển thị phụ thuộc nhánh của sharedFiles.length === 0 · xét mode === 'GROUP' · có thể gọi GET /api/messaging/groups/{}/attachments/{}, GET /api/messaging/conversations/{}/attachments/{} · cập nhật qua setTimeout, setError. E03122 → H02338. Đích có thể có A00242, A00226. */ onClick={() => handleDownloadFile(file)}>
                        <FileText size={14} aria-hidden="true" />
                        <span>{file.fileName}</span>
                        <Download size={13} aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </AccordionSection>

            {discussedRooms.length > 0 && (
              <AccordionSection
                id="discussed-rooms"
                icon={Home}
                title="Phòng đã trao đổi"
                count={discussedRooms.length}
                open={openSections.discussedRooms}
                onToggle={() => toggleSection('discussedRooms')}
              >
                <ul className="hmsg-discussed-rooms">
                  {discussedRooms.map(room => {
                    const key = `${room.propertyId || 0}:${room.roomTypeId || 0}`;
                    const isSelected =
                      activeRoomCard &&
                      `${activeRoomCard.propertyId || 0}:${activeRoomCard.roomTypeId || 0}` === key;
                    return (
                      <li key={key}>
                        <button
                          type="button"
                          className={`hmsg-discussed-room-item${isSelected ? ' is-selected' : ''}`}
                          onClick={() => {
                            onSelectRoomCard?.(room);
                            setOpenSections(prev => ({ ...prev, roomContext: true }));
                          }}
                        >
                          <strong>{room.roomTypeName || room.propertyName}</strong>
                          <span>
                            {room.propertyName} · {formatRoomCardPrice(room.price, room.priceUnit)}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </AccordionSection>
            )}

            {activeRoomCard && (
              <AccordionSection
                id="direct-user-info"
                icon={UserRound}
                title="Thông tin người dùng"
                open={openSections.userInfo}
                onToggle={() => toggleSection('userInfo')}
              >
                <div className="hmsg-user-brief">
                  <span className="hmsg-avatar sm is-user" aria-hidden="true">
                    {directConversation.peer?.name?.charAt(0).toUpperCase() || '?'}
                  </span>
                  <div>
                    <strong>{directConversation.peer?.name || 'Người dùng'}</strong>
                    <span>{tenantContact ? 'Người thuê đang có hợp đồng' : 'Khách hỏi phòng'}</span>
                  </div>
                </div>
              </AccordionSection>
            )}

            <AccordionSection
              id="direct-incidents"
              icon={ShieldAlert}
              title="Báo cáo sự cố liên quan"
              count={incidents.length}
              open={openSections.incidents}
              /* «Báo cáo sự cố liên quan» · hiển thị phụ thuộc mode === 'DIRECT' && directConversation · cập nhật qua setOpenSections. E03119 → H02334. */ onToggle={() => toggleSection('incidents')}
            >
              {incidents.length === 0 ? (
                <p className="hmsg-empty-line">Chưa có báo cáo sự cố liên quan.</p>
              ) : (
                <ul className="msg-info-incident-list">
                  {incidents.slice(0, 6).map(item => {
                    const st = INCIDENT_STATUS_META[item.status] || { label: item.status, tone: 'neutral' };
                    return (
                      <li key={item.id}>
                        <button type="button" /* hiển thị phụ thuộc nhánh của incidents.length === 0. E03120. Tra nơi truyền E03089. */ onClick={() => onOpenIncident?.(item.id)}>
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
          </>
        )}
      </div>

      {/* Member Quick Profile Modal */}
      {profileMember && groupDetail && (
        <div
          className="msg-modal-backdrop"
          role="presentation"
          /* hiển thị phụ thuộc profileMember && groupDetail · cập nhật qua setProfileMember. E03123. */ onClick={e => {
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
              <button type="button" className="msg-icon-btn sm" aria-label="Đóng" /* «Đóng» · hiển thị phụ thuộc profileMember && groupDetail · cập nhật qua setProfileMember. E03124. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setProfileMember(null)}>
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
                  /* Đích theo to · hiển thị phụ thuộc profileMember && groupDetail. E03125. */ to={`/host/rooms?propertyId=${groupDetail.summary.propertyId}`}
                  className="msg-btn msg-btn-sm"
                  /* hiển thị phụ thuộc profileMember && groupDetail · cập nhật qua setProfileMember. E03126. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setProfileMember(null)}
                >
                  <ExternalLink size={14} />
                  <span>Xem hợp đồng</span>
                </Link>
                <button
                  type="button"
                  className="msg-btn msg-btn-primary msg-btn-sm"
                  /* hiển thị phụ thuộc profileMember && groupDetail · cập nhật qua setProfileMember. E03127. Tra nơi truyền E03090. Đích có thể có A00222. */ onClick={() => {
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
          /* hiển thị phụ thuộc confirmRemoveMember · cập nhật qua setConfirmRemoveMember. E03128. */ onClick={e => {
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
                /* «Đóng» · khóa khi busy · hiển thị phụ thuộc confirmRemoveMember · cập nhật qua setConfirmRemoveMember. E03129. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setConfirmRemoveMember(null)}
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
                  /* «Hủy» · khóa khi busy · hiển thị phụ thuộc confirmRemoveMember · cập nhật qua setConfirmRemoveMember. E03130. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setConfirmRemoveMember(null)}
                >
                  Hủy
                </button>
                <button
                  type="button"
                  className="msg-btn msg-btn-danger"
                  disabled={busy}
                  /* khóa khi busy · hiển thị phụ thuộc confirmRemoveMember · xét !groupDetail || !confirmRemoveMember || busy · có thể gọi DELETE /api/messaging/groups/{}/members/{} · cập nhật qua setBusy, setError, setConfirmRemoveMember. E03131 → H02336. Tra nơi truyền E03091. Đích có thể có A00241. */ onClick={handleConfirmRemove}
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
