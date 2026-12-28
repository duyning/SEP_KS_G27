/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Màn hình hoặc route cho người thuê · hội thoại.
 * Phụ thuộc nội bộ gồm «messaging.js».
 * Được tham chiếu từ «MessagesPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «AccordionSection», «TenantConversationDetails», «toggleSection», «handleDownloadFile».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * TenantConversationDetails.jsx · F00535 · docs/modules/M13.md. Các thao tác có thể đi qua A00242, A00226.
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTenantBillingAccess } from '../../../../context/TenantBillingAccess.jsx';
import {
  Building2,
  ChevronDown,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  Home,
  MapPin,
  Pin,
  ShieldAlert,
  Users,
  X,
} from 'lucide-react';
import {
  INCIDENT_CATEGORY_META,
  INCIDENT_STATUS_META,
  messagingApi,
  messagingHubApi,
} from '../../../../services/messaging.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «open».
 * Nhận «{ id, icon: Icon, title, count = null, open, onToggle, children }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
function AccordionSection({ id, icon: Icon, title, count = null, open, onToggle, children }) {
  return (
    <section className={`tm-acc ${open ? 'is-open' : ''}`}>
      <button
        type="button"
        className="tm-acc-trigger"
        aria-expanded={open}
        aria-controls={`tm-acc-body-${id}`}
        /* onClick của button chuyển tới onToggle. E03615. */ onClick={onToggle}
      >
        <span className="tm-acc-title">
          <Icon size={14} aria-hidden="true" />
          <span>{title}</span>
          {count !== null && count > 0 && <span className="tm-acc-count">{count}</span>}
        </span>
        {open ? <ChevronDown size={15} aria-hidden="true" /> : <ChevronRight size={15} aria-hidden="true" />}
      </button>
      {open && (
        <div id={`tm-acc-body-${id}`} className="tm-acc-body">
          {children}
        </div>
      )}
    </section>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «mode === 'GROUP'», «matchedLandlord», «groupDetail.summary.myRoomNumber».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useState», «groupDetail.members.map», «toUpperCase», «m.name.charAt», «groupDetail.pinnedMessages.map», «map».
 * Trả về cây giao diện cho React render.
 */
/**
 * Tenant-only right conversation details panel (V2 §18 & §19).
 * Strictly enforces tenant permissions: NO group rename, NO member removal,
 * NO pinning/unpinning, NO exposing member email/phone.
 */
export default function TenantConversationDetails({
  mode, // 'GROUP' | 'DIRECT'
  groupDetail = null,
  directConversation = null,
  matchedLandlord = null,
  myReportsStats = { pending: 0, inProgress: 0, resolved: 0 },
  directAttachments = [],
  incidents = [],
  onOpenIncident,
  onOpenMyReports,
  onClose,
}) {
  const canViewBills = useTenantBillingAccess();
  // Collapse accordions by default to keep panel clean and compact (per V2 §18)
  /* Trạng thái «openSections» được cập nhật qua «setOpenSections». K03285 · Nơi đặt lại gồm toggleSection. */
  const [openSections, setOpenSections] = useState({
    members: false,
    pinned: false,
    incidents: false,
    files: false,
  });
  /* Trạng thái «error» được cập nhật qua «setError». K03286 · Nơi đặt lại gồm handleDownloadFile. */
  const [error, setError] = useState('');

  /*
   * Đồng bộ hoặc cập nhật «toggleSection» trong phạm vi người thuê · hội thoại.
   * Nhận «key» từ bên gọi.
   * Các lời gọi cập nhật gồm «setOpenSections».
   * H02598 nhận thao tác từ E03622, E03623, E03624.
   */
  const toggleSection = key =>
    setOpenSections(prev => ({ ...prev, [key]: !prev[key] }));

  const sharedFiles = mode === 'GROUP' ? groupDetail?.sharedAttachments || [] : directAttachments;

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «mode === 'GROUP'».
   * Nhận «file» · tệp từ bên gọi.
   * Điểm gọi chính gồm «messagingHubApi.groupAttachment», «messagingApi.attachment», «URL.createObjectURL», «document.createElement», «a.click», «URL.revokeObjectURL».
   * Các lời gọi cập nhật gồm «setError», «setTimeout».
   * Xử lý lỗi qua «err».
   * H02599 nhận thao tác từ E03627, E03632.
   */
  async function handleDownloadFile(file) {
    setError('');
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

  return (
    <aside className="tm-info-panel" aria-label="Thông tin hội thoại">
      <header className="tm-info-header">
        <h3>{mode === 'GROUP' ? 'Thông tin nhóm' : matchedLandlord ? 'Thông tin chủ trọ' : 'Thông tin hội thoại'}</h3>
        <button type="button" className="msg-icon-btn sm" aria-label="Đóng bảng thông tin" /* «Đóng bảng thông tin» · điểm xử lý onClose. E03616. Tra nơi truyền E02565. */ onClick={onClose}>
          <X size={17} />
        </button>
      </header>

      <div className="tm-info-scroll">
        {error && (
          <p className="msg-alert is-danger" role="alert">
            {error}
          </p>
        )}

        {/* ===== GROUP MODE (§18) ===== */}
        {mode === 'GROUP' && groupDetail && (
          <>
            <section className="tm-info-hero">
              <span className="tm-avatar lg is-group" aria-hidden="true">
                <Building2 size={22} />
              </span>
              <h4 title={groupDetail.summary.title}>{groupDetail.summary.title}</h4>
              <p className="tm-info-sub">
                <Users size={13} aria-hidden="true" /> {groupDetail.summary.memberCount} thành viên
              </p>
              {groupDetail.summary.propertyAddress && (
                <p className="tm-info-address" title={groupDetail.summary.propertyAddress}>
                  <MapPin size={13} aria-hidden="true" />
                  <span>{groupDetail.summary.propertyAddress}</span>
                </p>
              )}
            </section>

            {/* Card: Phòng của bạn */}
            <section className="tm-your-room-card" aria-label="Phòng của bạn">
              <div className="tm-your-room-head">
                <Home size={14} aria-hidden="true" />
                <span>Phòng của bạn</span>
              </div>
              <dl className="tm-kv-list">
                <div>
                  <dt>Số phòng</dt>
                  <dd>{groupDetail.summary.myRoomNumber ? `Phòng ${groupDetail.summary.myRoomNumber}` : '—'}</dd>
                </div>
                <div>
                  <dt>Nhà trọ</dt>
                  <dd>{groupDetail.summary.propertyName}</dd>
                </div>
              </dl>
              {canViewBills && (
                <Link to="/my-bills" className="msg-btn msg-btn-sm tm-full-btn">
                  <span>Xem thông tin thuê phòng</span>
                  <ExternalLink size={13} aria-hidden="true" />
                </Link>
              )}
            </section>

            {/* Summary: Báo cáo của tôi */}
            <section className="tm-my-reports-card" aria-label="Tóm tắt báo cáo của tôi">
              <div className="tm-my-reports-head">
                <span>
                  <ShieldAlert size={14} aria-hidden="true" /> Báo cáo của tôi
                </span>
                <button type="button" className="tm-link-btn" /* «Xem tất cả» · hiển thị phụ thuộc mode === 'GROUP' && groupDetail. E03618. Tra nơi truyền E02564. */ onClick={onOpenMyReports}>
                  Xem tất cả
                </button>
              </div>
              <div className="tm-mini-stats">
                <button type="button" /* hiển thị phụ thuộc mode === 'GROUP' && groupDetail. E03619. Tra nơi truyền E02564. */ onClick={onOpenMyReports}>
                  <strong className="is-warn">{myReportsStats.pending}</strong>
                  <span>Chờ tiếp nhận</span>
                </button>
                <button type="button" /* hiển thị phụ thuộc mode === 'GROUP' && groupDetail. E03620. Tra nơi truyền E02564. */ onClick={onOpenMyReports}>
                  <strong className="is-teal">{myReportsStats.inProgress}</strong>
                  <span>Đang xử lý</span>
                </button>
                <button type="button" /* hiển thị phụ thuộc mode === 'GROUP' && groupDetail. E03621. Tra nơi truyền E02564. */ onClick={onOpenMyReports}>
                  <strong className="is-ok">{myReportsStats.resolved}</strong>
                  <span>Hoàn thành</span>
                </button>
              </div>
            </section>

            {/* Accordions (collapsed by default, read-only for tenants) */}
            <AccordionSection
              id="members"
              icon={Users}
              title="Thành viên"
              count={groupDetail.members.length}
              open={openSections.members}
              /* «Thành viên» · hiển thị phụ thuộc mode === 'GROUP' && groupDetail · cập nhật qua setOpenSections. E03622 → H02598. */ onToggle={() => toggleSection('members')}
            >
              <ul className="tm-member-list">
                {groupDetail.members.map(m => (
                  <li key={m.userId} className="tm-member-row">
                    <span className="tm-avatar sm is-user" aria-hidden="true">
                      {m.name?.charAt(0).toUpperCase() || '?'}
                    </span>
                    <div className="tm-member-copy">
                      <strong title={m.name}>{m.name}</strong>
                      <span>
                        {m.role === 'OWNER'
                          ? 'Chủ trọ'
                          : m.roomNumber
                          ? `Phòng ${m.roomNumber}`
                          : 'Thành viên'}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </AccordionSection>

            <AccordionSection
              id="pinned"
              icon={Pin}
              title="Thông báo được ghim"
              count={groupDetail.pinnedMessages.length}
              open={openSections.pinned}
              /* «Thông báo được ghim» · hiển thị phụ thuộc mode === 'GROUP' && groupDetail · cập nhật qua setOpenSections. E03623 → H02598. */ onToggle={() => toggleSection('pinned')}
            >
              {groupDetail.pinnedMessages.length === 0 ? (
                <p className="tm-empty-line">Chưa có thông báo được ghim.</p>
              ) : (
                <ul className="msg-pinned-list">
                  {groupDetail.pinnedMessages.map(p => (
                    <li key={p.id}>
                      {p.announcementTitle && <strong className="tm-pinned-title">{p.announcementTitle}</strong>}
                      <p>{p.content}</p>
                    </li>
                  ))}
                </ul>
              )}
            </AccordionSection>

            <AccordionSection
              id="incidents"
              icon={ShieldAlert}
              title="Lịch sử báo cáo"
              count={incidents.length}
              open={openSections.incidents}
              /* «Lịch sử báo cáo» · hiển thị phụ thuộc mode === 'GROUP' && groupDetail · cập nhật qua setOpenSections. E03624 → H02598. */ onToggle={() => toggleSection('incidents')}
            >
              {incidents.length === 0 ? (
                <p className="tm-empty-line">Chưa có báo cáo sự cố nào.</p>
              ) : (
                <ul className="msg-info-incident-list">
                  {incidents.slice(0, 6).map(item => {
                    const st = INCIDENT_STATUS_META[item.status] || { label: item.status, tone: 'neutral' };
                    return (
                      <li key={item.id}>
                        <button type="button" /* hiển thị phụ thuộc nhánh của incidents.length === 0. E03625. Tra nơi truyền E02563. */ onClick={() => onOpenIncident?.(item.id)}>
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
              id="files"
              icon={FileText}
              title="Ảnh và tệp chia sẻ"
              count={sharedFiles.length}
              open={openSections.files}
              /* «Ảnh và tệp chia sẻ» · hiển thị phụ thuộc mode === 'GROUP' && groupDetail · cập nhật qua setOpenSections. E03626 → H02598. */ onToggle={() => toggleSection('files')}
            >
              {sharedFiles.length === 0 ? (
                <p className="tm-empty-line">Chưa có ảnh hoặc tệp chia sẻ.</p>
              ) : (
                <ul className="msg-shared-file-list">
                  {sharedFiles.slice(0, 10).map(file => (
                    <li key={file.id}>
                      <button type="button" /* hiển thị phụ thuộc nhánh của sharedFiles.length === 0 · xét mode === 'GROUP' · có thể gọi GET /api/messaging/groups/{}/attachments/{}, GET /api/messaging/conversations/{}/attachments/{} · cập nhật qua setError, setTimeout. E03627 → H02599. Đích có thể có A00242, A00226. */ onClick={() => handleDownloadFile(file)}>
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

        {/* ===== DIRECT CONVERSATION WITH LANDLORD (§19) ===== */}
        {mode === 'DIRECT' && directConversation && (
          <>
            <section className="tm-info-hero">
              <span className="tm-avatar lg is-user is-landlord" aria-hidden="true">
                {directConversation.peer?.name?.charAt(0).toUpperCase() || '?'}
              </span>
              <h4>{directConversation.peer?.name || 'Liên hệ'}</h4>
              {matchedLandlord ? (
                <span className="msg-pill is-teal">Chủ trọ</span>
              ) : (
                <p className="tm-info-sub">Hội thoại cá nhân</p>
              )}
            </section>

            {matchedLandlord && (
              <section className="tm-your-room-card" aria-label="Thông tin thuê phòng liên quan">
                <div className="tm-your-room-head">
                  <Home size={14} aria-hidden="true" />
                  <span>Phòng bạn đang thuê</span>
                </div>
                <dl className="tm-kv-list">
                  <div>
                    <dt>Nhà trọ</dt>
                    <dd>{matchedLandlord.propertyName}</dd>
                  </div>
                  <div>
                    <dt>Phòng</dt>
                    <dd>{matchedLandlord.roomNumber ? `Phòng ${matchedLandlord.roomNumber}` : '—'}</dd>
                  </div>
                </dl>
                {canViewBills && (
                  <Link to="/my-bills" className="msg-btn msg-btn-sm tm-full-btn">
                    <span>Xem thông tin thuê phòng</span>
                    <ExternalLink size={13} aria-hidden="true" />
                  </Link>
                )}
              </section>
            )}

            <AccordionSection
              id="direct-incidents"
              icon={ShieldAlert}
              title="Báo cáo sự cố liên quan"
              count={incidents.length}
              open={openSections.incidents}
              /* «Báo cáo sự cố liên quan» · hiển thị phụ thuộc mode === 'DIRECT' && directConversation · cập nhật qua setOpenSections. E03629 → H02598. */ onToggle={() => toggleSection('incidents')}
            >
              {incidents.length === 0 ? (
                <p className="tm-empty-line">Chưa có báo cáo sự cố liên quan.</p>
              ) : (
                <ul className="msg-info-incident-list">
                  {incidents.slice(0, 6).map(item => {
                    const st = INCIDENT_STATUS_META[item.status] || { label: item.status, tone: 'neutral' };
                    return (
                      <li key={item.id}>
                        <button type="button" /* hiển thị phụ thuộc nhánh của incidents.length === 0. E03630. Tra nơi truyền E02563. */ onClick={() => onOpenIncident?.(item.id)}>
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
              title="Ảnh và tệp đã chia sẻ"
              count={sharedFiles.length}
              open={openSections.files}
              /* «Ảnh và tệp đã chia sẻ» · hiển thị phụ thuộc mode === 'DIRECT' && directConversation · cập nhật qua setOpenSections. E03631 → H02598. */ onToggle={() => toggleSection('files')}
            >
              {sharedFiles.length === 0 ? (
                <p className="tm-empty-line">Chưa có ảnh hoặc tệp chia sẻ.</p>
              ) : (
                <ul className="msg-shared-file-list">
                  {sharedFiles.slice(0, 10).map(file => (
                    <li key={file.id}>
                      <button type="button" /* hiển thị phụ thuộc nhánh của sharedFiles.length === 0 · xét mode === 'GROUP' · có thể gọi GET /api/messaging/groups/{}/attachments/{}, GET /api/messaging/conversations/{}/attachments/{} · cập nhật qua setError, setTimeout. E03632 → H02599. Đích có thể có A00242, A00226. */ onClick={() => handleDownloadFile(file)}>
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
    </aside>
  );
}
