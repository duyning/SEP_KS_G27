/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Cung cấp thành phần giao diện xử lý hội thoại.
 * Phụ thuộc nội bộ gồm «messaging.js».
 * Điểm đọc đầu tiên gồm «ConversationInfoPanel», «handleSaveTitle», «handleRemoveMember», «handleDownloadFile».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * ConversationInfoPanel.jsx · F00344 · docs/modules/M13.md. Các thao tác có thể đi qua A00240, A00241, A00242, A00226.
 */
import { useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Check,
  Download,
  Edit3,
  FileText,
  Mail,
  Pin,
  ShieldAlert,
  UserMinus,
  Users,
  X,
} from 'lucide-react';
import {
  INCIDENT_STATUS_META,
  messagingApi,
  messagingHubApi,
} from '../../services/messaging.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «mode === 'GROUP'», «mode === 'GROUP' && groupDetail», «editingTitle».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useState», «toUpperCase», «directConversation.peer.name.charAt», «groupDetail.members.map», «m.name.charAt», «groupDetail.pendingInvitations.map».
 * Trả về cây giao diện cho React render.
 */
export default function ConversationInfoPanel({
  mode, // 'GROUP' | 'DIRECT'
  groupDetail = null,
  directConversation = null,
  directAttachments = [],
  incidents = [],
  canReportIncident = false,
  reportPropertyId = null,
  onOpenReportModal,
  onOpenIncident,
  onGroupMutated,
  onClose,
}) {
  /* Trạng thái «editingTitle» được cập nhật qua «setEditingTitle». K01509 · Nơi đặt lại gồm handleSaveTitle. */
  const [editingTitle, setEditingTitle] = useState(false);
  /* Trạng thái «titleDraft» được cập nhật qua «setTitleDraft». */
  const [titleDraft, setTitleDraft] = useState('');
  /* Trạng thái «busy» được cập nhật qua «setBusy». K01511 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm handleSaveTitle, handleRemoveMember. */
  const [busy, setBusy] = useState(false);
  /* Trạng thái «error» được cập nhật qua «setError». K01512 · Nơi đặt lại gồm handleSaveTitle, handleRemoveMember, handleDownloadFile. */
  const [error, setError] = useState('');

  const isOwner = mode === 'GROUP' && groupDetail?.summary?.myRole === 'OWNER';

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!groupDetail || !titleDraft.trim() || busy».
   * Nhận «e» từ bên gọi.
   * Điểm gọi chính gồm «e.preventDefault», «titleDraft.trim», «messagingHubApi.renameGroup», «onGroupMutated».
   * Các lời gọi cập nhật gồm «setBusy», «setError», «setEditingTitle».
   * Xử lý lỗi qua «err».
   * H01426 nhận thao tác từ E01720.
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
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!groupDetail || busy».
   * Nhận «member» từ bên gọi.
   * Điểm gọi chính gồm «messagingHubApi.removeMember», «onGroupMutated».
   * Các lời gọi cập nhật gồm «setBusy», «setError».
   * Xử lý lỗi qua «err».
   * H01427 nhận thao tác từ E01725.
   */
  async function handleRemoveMember(member) {
    if (!groupDetail || busy) return;
    setBusy(true);
    setError('');
    try {
      await messagingHubApi.removeMember(groupDetail.summary.id, member.userId);
      onGroupMutated?.();
    } catch (err) {
      setError(err.message);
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
   * H01428 nhận thao tác từ E01727.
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
      setError(err.message || 'Không tải được tệp.');
    }
  }

  const sharedFiles = mode === 'GROUP' ? (groupDetail?.sharedAttachments || []) : directAttachments;

  return (
    <aside className="msg-info-panel" aria-label="Thông tin hội thoại">
      <header className="msg-info-head">
        <h3>{mode === 'GROUP' ? 'Thông tin nhóm' : 'Thông tin hội thoại'}</h3>
        <button type="button" className="msg-icon-btn sm" aria-label="Thu gọn bảng thông tin" /* «Thu gọn bảng thông tin» · điểm xử lý onClose. E01719. */ onClick={onClose}>
          <X size={16} />
        </button>
      </header>

      <div className="msg-info-body">
        {error && <div className="msg-alert is-danger">{error}</div>}

        {/* Identity Section */}
        {mode === 'GROUP' && groupDetail ? (
          <section className="msg-info-section">
            <div className="msg-info-hero">
              <span className="msg-avatar is-group lg" aria-hidden="true">
                <Building2 size={22} />
              </span>
              {editingTitle ? (
                <form className="msg-rename-form" /* hiển thị phụ thuộc nhánh của editingTitle · xét !groupDetail || !titleDraft.trim() || busy · có thể gọi PATCH /api/messaging/groups/{}/title · cập nhật qua setBusy, setError, setEditingTitle. E01720 → H01426. Đích có thể có A00240. */ onSubmit={handleSaveTitle}>
                  <input
                    className="msg-input"
                    value={titleDraft}
                    maxLength={180}
                    disabled={busy}
                    /* khóa khi busy · hiển thị phụ thuộc nhánh của editingTitle · cập nhật qua setTitleDraft. E01721. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setTitleDraft(e.target.value)}
                  />
                  <button /* Gửi biểu mẫu bao ngoài qua handleSaveTitle. Nút bị khóa khi busy. Tra E01720 tại biểu mẫu. */ type="submit" className="msg-btn msg-btn-primary msg-btn-sm" disabled={busy}>
                    <Check size={14} />
                  </button>
                  <button type="button" className="msg-btn msg-btn-sm" /* hiển thị phụ thuộc nhánh của editingTitle · cập nhật qua setEditingTitle. E01722. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setEditingTitle(false)}>
                    <X size={14} />
                  </button>
                </form>
              ) : (
                <div className="msg-info-title-row">
                  <strong>{groupDetail.summary.title}</strong>
                  {isOwner && (
                    <button
                      type="button"
                      className="msg-icon-btn sm"
                      title="Đổi tên nhóm"
                      /* «Đổi tên nhóm» · hiển thị phụ thuộc isOwner · cập nhật qua setTitleDraft, setEditingTitle. E01723. */ onClick={() => {
                        setTitleDraft(groupDetail.summary.title);
                        setEditingTitle(true);
                      }}
                    >
                      <Edit3 size={14} />
                    </button>
                  )}
                </div>
              )}
              {groupDetail.summary.propertyAddress && (
                <small>{groupDetail.summary.propertyAddress}</small>
              )}
            </div>
          </section>
        ) : directConversation ? (
          <section className="msg-info-section">
            <div className="msg-info-hero">
              <span className="msg-avatar lg" aria-hidden="true">
                {directConversation.peer?.name?.charAt(0).toUpperCase()}
              </span>
              <strong>{directConversation.peer?.name}</strong>
              <small>Hội thoại cá nhân 1-1 trên NestHub</small>
            </div>
          </section>
        ) : null}

        {/* Quick Incident CTA */}
        {canReportIncident && (
          <section className="msg-info-section">
            <button
              type="button"
              className="msg-btn msg-btn-warn msg-btn-block"
              /* hiển thị phụ thuộc canReportIncident. E01724. */ onClick={() => onOpenReportModal?.(reportPropertyId)}
            >
              <AlertTriangle size={15} aria-hidden="true" />
              <span>Báo cáo sự cố mới</span>
            </button>
          </section>
        )}

        {/* Group Members (Email & Phone NEVER exposed) */}
        {mode === 'GROUP' && groupDetail && (
          <section className="msg-info-section">
            <div className="msg-info-section-head">
              <h4>
                <Users size={14} aria-hidden="true" /> Thành viên ({groupDetail.members.length})
              </h4>
            </div>
            <ul className="msg-member-list">
              {groupDetail.members.map(m => (
                <li key={m.userId}>
                  <span className="msg-avatar sm" aria-hidden="true">
                    {m.name?.charAt(0).toUpperCase()}
                  </span>
                  <div className="msg-member-copy">
                    <strong>{m.name}</strong>
                    <span>
                      {m.role === 'OWNER' ? 'Chủ trọ' : m.roomNumber ? `Phòng ${m.roomNumber}` : 'Người thuê'}
                    </span>
                  </div>
                  {isOwner && m.role !== 'OWNER' && (
                    <button
                      type="button"
                      className="msg-icon-btn sm is-danger"
                      title="Gỡ thành viên khỏi nhóm"
                      disabled={busy}
                      /* «Gỡ thành viên khỏi nhóm» · khóa khi busy · hiển thị phụ thuộc isOwner && m.role !== 'OWNER' · xét !groupDetail || busy · có thể gọi DELETE /api/messaging/groups/{}/members/{} · cập nhật qua setBusy, setError. E01725 → H01427. Đích có thể có A00241. */ onClick={() => handleRemoveMember(m)}
                    >
                      <UserMinus size={14} />
                    </button>
                  )}
                </li>
              ))}
            </ul>

            {isOwner && groupDetail.pendingInvitations?.length > 0 && (
              <div className="msg-pending-invites">
                <h5>
                  <Mail size={13} aria-hidden="true" /> Đang chờ tham gia ({groupDetail.pendingInvitations.length})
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
          </section>
        )}

        {/* Pinned Announcements */}
        {mode === 'GROUP' && groupDetail && (
          <section className="msg-info-section">
            <h4>
              <Pin size={14} aria-hidden="true" /> Thông báo được ghim ({groupDetail.pinnedMessages.length})
            </h4>
            {groupDetail.pinnedMessages.length === 0 ? (
              <p className="msg-muted">Chưa có thông báo nào được ghim.</p>
            ) : (
              <ul className="msg-pinned-list">
                {groupDetail.pinnedMessages.map(p => (
                  <li key={p.id}>
                    <p>{p.content}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {/* Incident Reports History */}
        <section className="msg-info-section">
          <h4>
            <ShieldAlert size={14} aria-hidden="true" /> Báo cáo sự cố ({incidents.length})
          </h4>
          {incidents.length === 0 ? (
            <p className="msg-muted">Chưa có báo cáo sự cố nào.</p>
          ) : (
            <ul className="msg-info-incident-list">
              {incidents.slice(0, 6).map(item => {
                const st = INCIDENT_STATUS_META[item.status] || { label: item.status, tone: 'neutral' };
                return (
                  <li key={item.id}>
                    <button type="button" /* hiển thị phụ thuộc nhánh của incidents.length === 0. E01726. */ onClick={() => onOpenIncident?.(item.id)}>
                      <div className="msg-info-inc-top">
                        <strong className="msg-mono">{item.reportCode}</strong>
                        <span className={`msg-pill is-${st.tone}`}>{st.label}</span>
                      </div>
                      <span className="msg-info-inc-title">{item.title}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Shared Files & Media */}
        <section className="msg-info-section">
          <h4>
            <FileText size={14} aria-hidden="true" /> Ảnh &amp; Tệp đã chia sẻ ({sharedFiles.length})
          </h4>
          {sharedFiles.length === 0 ? (
            <p className="msg-muted">Chưa có ảnh hoặc tệp đính kèm nào.</p>
          ) : (
            <ul className="msg-shared-file-list">
              {sharedFiles.slice(0, 10).map(file => (
                <li key={file.id}>
                  <button type="button" /* hiển thị phụ thuộc nhánh của sharedFiles.length === 0 · xét mode === 'GROUP' · có thể gọi GET /api/messaging/groups/{}/attachments/{}, GET /api/messaging/conversations/{}/attachments/{} · cập nhật qua setTimeout, setError. E01727 → H01428. Đích có thể có A00242, A00226. */ onClick={() => handleDownloadFile(file)}>
                    <FileText size={14} aria-hidden="true" />
                    <span>{file.fileName}</span>
                    <Download size={13} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </aside>
  );
}
