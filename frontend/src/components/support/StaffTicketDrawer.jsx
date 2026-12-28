/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Cung cấp thành phần giao diện xử lý vận hành.
 * Phụ thuộc nội bộ gồm «Modal.jsx», «support-helpers.js».
 * Được tham chiếu từ «StaffAssistanceRequestsPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «StaffSupportStatusBadge», «StaffTicketDrawer», «messages», «groupedMessages», «handleKeyDown», «handleTextareaChange», «submitReply».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * StaffTicketDrawer.jsx · F00412 · docs/modules/M13.md.
 */
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  MessageSquare,
  Paperclip,
  Phone,
  PlayCircle,
  Send,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import Modal from '../common/Modal.jsx';
import {
  buildSupportTimeline,
  formatSupportDateTime,
  getCategoryLabel,
  getInitials,
  groupSupportRepliesByDate,
  isSupportTicketClosed,
  normalizeSupportStatus,
} from './support-helpers.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «meta.bucket === 'RESOLVED'».
 * Nhận «{ status, label }» từ bên gọi.
 * Điểm gọi chính gồm «normalizeSupportStatus».
 * Trả về cây giao diện cho React render.
 */
export function StaffSupportStatusBadge({ status, label }) {
  const meta = normalizeSupportStatus(status);
  const displayLabel =
    meta.bucket === 'RESOLVED' ? 'Đã giải quyết' : label || meta.label;
  return (
    <span className={`ssc-status-badge tone-${meta.tone}`}>
      <span className="ssc-status-dot" aria-hidden="true" />
      <span>{displayLabel}</span>
    </span>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Array.isArray(ticket?.messages)», «textareaRef.current», «!ticket».
 * Nhận «{ ticket, canProcess = false, onClose, onTransitionStatus, onSendReply, }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useMemo [ticket?.messages]», «useMemo [messages]», «useEffect [ticket?.id]».
 * Điểm gọi chính gồm «useId», «useRef», «useState», «groupSupportRepliesByDate», «threadEndRef.current.scrollIntoView», «focus».
 * Các lời gọi cập nhật gồm «setReplyText», «setSendingReply», «setReplyError», «setActionBusy», «setResolveModalOpen», «setResolutionNote».
 * Trả về cây giao diện cho React render.
 */
export default function StaffTicketDrawer({
  ticket,
  canProcess = false,
  onClose,
  onTransitionStatus,
  onSendReply,
}) {
  const titleId = useId();
  /* Giữ «drawerRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const drawerRef = useRef(null);
  /* Giữ «textareaRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const textareaRef = useRef(null);
  /* Giữ «threadEndRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const threadEndRef = useRef(null);
  /* Giữ «prevReplyCountRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const prevReplyCountRef = useRef(0);
  /* Giữ «actionInFlightRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const actionInFlightRef = useRef(false);
  /* Giữ «closeRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  /* Trạng thái «replyText» được cập nhật qua «setReplyText» trong «StaffTicketDrawer». K02007 · Nơi đặt lại gồm handleTextareaChange, submitReply. */
  const [replyText, setReplyText] = useState('');
  /* Trạng thái «sendingReply» được cập nhật qua «setSendingReply» trong «StaffTicketDrawer». K02008 · Nơi đặt lại gồm submitReply. */
  const [sendingReply, setSendingReply] = useState(false);
  /* Trạng thái «replyError» được cập nhật qua «setReplyError» trong «StaffTicketDrawer». K02009 · Nơi đặt lại gồm handleTextareaChange, submitReply. */
  const [replyError, setReplyError] = useState('');
  /* Trạng thái «actionBusy» được cập nhật qua «setActionBusy» trong «StaffTicketDrawer». K02010 · Nơi đặt lại gồm executeTransition. */
  const [actionBusy, setActionBusy] = useState(false);
  /* Trạng thái «resolveModalOpen» được cập nhật qua «setResolveModalOpen» trong «StaffTicketDrawer». K02011 · Nơi đặt lại gồm executeTransition. */
  const [resolveModalOpen, setResolveModalOpen] = useState(false);
  /* Trạng thái «resolutionNote» được cập nhật qua «setResolutionNote» trong «StaffTicketDrawer». K02012 · Nơi đặt lại gồm executeTransition. */
  const [resolutionNote, setResolutionNote] = useState('');

  /* Tính lại «messages» khi phụ thuộc thay đổi, gồm «ticket.messages». */
  /* Các điều kiện ảnh hưởng đến kết quả gồm «Array.isArray(ticket?.messages)». */
  const messages = useMemo(
    () => (Array.isArray(ticket?.messages) ? ticket.messages : []),
    [ticket?.messages]
  );

  /* Tính lại «groupedMessages» khi phụ thuộc thay đổi, gồm «messages». */
  /* Điểm gọi chính gồm «groupSupportRepliesByDate». */
  const groupedMessages = useMemo(
    () => groupSupportRepliesByDate(messages),
    [messages]
  );

  /* Hiệu ứng liên quan đến «setReplyText», «setSendingReply», «setReplyError» khi phụ thuộc thay đổi, gồm «ticket.id». */
  useEffect(() => {
    setReplyText('');
    setSendingReply(false);
    setReplyError('');
    setActionBusy(false);
    setResolveModalOpen(false);
    setResolutionNote('');
    actionInFlightRef.current = false;
    prevReplyCountRef.current = Array.isArray(ticket?.messages)
      ? ticket.messages.length
      : 0;
    if (textareaRef.current) {
      textareaRef.current.style.height = '44px';
    }
  }, [ticket?.id]);

  useEffect(() => {
    if (!ticket) return;
    if (messages.length > prevReplyCountRef.current) {
      threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
    prevReplyCountRef.current = messages.length;
  }, [messages.length, ticket]);

  /* Hiệu ứng liên quan đến «event.preventDefault», «filter», «drawerRef.current.querySelectorAll» khi phụ thuộc thay đổi, gồm «ticket», «resolveModalOpen». Hàm trả về phụ trách dọn dẹp. K02017 · Có nhánh dọn tài nguyên qua window.removeEventListener. */
  useEffect(() => {
    if (!ticket || resolveModalOpen) return undefined;
    const previousFocus = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    drawerRef.current?.querySelector('button')?.focus({ preventScroll: true });

    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «event.key === 'Escape'», «event.key === 'Tab' && drawerRef.current», «event.shiftKey && document.activeElement === first».
     * Nhận «event» · sự kiện từ bên gọi.
     * Điểm gọi chính gồm «event.preventDefault», «closeRef.current», «filter», «drawerRef.current.querySelectorAll», «el.getClientRects», «focusable.at».
     */
    const handleKeyDown = event => {
      if (event.key === 'Escape') {
        /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
        event.preventDefault();
        closeRef.current?.();
      }
      if (event.key === 'Tab' && drawerRef.current) {
        const focusable = [
          ...drawerRef.current.querySelectorAll(
            'button:not(:disabled),a[href],input:not(:disabled),textarea:not(:disabled),[tabindex="0"]'
          ),
        ].filter(el => el.getClientRects().length);
        const first = focusable[0];
        const last = focusable.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
          event.preventDefault();
          first?.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, [ticket, resolveModalOpen]);

  if (!ticket) return null;

  const title = ticket.title || ticket.subject;
  const description = ticket.description || ticket.content;
  const categoryText = getCategoryLabel(ticket.category, ticket.categoryLabel);
  const statusMeta = normalizeSupportStatus(ticket.status);
  const closed = isSupportTicketClosed(ticket.status);
  const timeline = buildSupportTimeline(ticket);
  const attachments = Array.isArray(ticket.attachments) ? ticket.attachments : [];

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «replyError».
   * Nhận «event» · sự kiện từ bên gọi.
   * Các lời gọi cập nhật gồm «setReplyText», «setReplyError».
   * H01796 nhận thao tác từ E02203.
   */
  const handleTextareaChange = event => {
    const el = event.target;
    setReplyText(el.value);
    if (replyError) setReplyError('');
    el.style.height = 'auto';
    el.style.height = `${Math.max(44, Math.min(el.scrollHeight, 120))}px`;
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!text || sendingReply || closed || !canProcess», «textareaRef.current».
   * Điểm gọi chính gồm «replyText.trim», «onSendReply».
   * Các lời gọi cập nhật gồm «setSendingReply», «setReplyError», «setReplyText».
   * Xử lý lỗi qua «err».
   * H01797 nhận thao tác từ E02202, E02204.
   */
  const submitReply = async () => {
    const text = replyText.trim();
    if (!text || sendingReply || closed || !canProcess) return;
    setSendingReply(true);
    setReplyError('');
    try {
      await onSendReply(ticket.id, text);
      setReplyText('');
      if (textareaRef.current) {
        textareaRef.current.style.height = '44px';
      }
    } catch (err) {
      setReplyError(err?.message || 'Không thể gửi phản hồi. Vui lòng thử lại.');
    } finally {
      setSendingReply(false);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!canProcess || actionInFlightRef.current || actionBusy», «nextStatus === 'RESOLVED'».
   * Nhận «nextStatus», «note = ''» từ bên gọi.
   * Điểm gọi chính gồm «onTransitionStatus».
   * Các lời gọi cập nhật gồm «setActionBusy», «setResolveModalOpen», «setResolutionNote».
   * H01798 nhận thao tác từ E02205, E02206, E02210.
   */
  const executeTransition = async (nextStatus, note = '') => {
    if (!canProcess || actionInFlightRef.current || actionBusy) return;
    actionInFlightRef.current = true;
    setActionBusy(true);
    try {
      await onTransitionStatus(ticket.id, nextStatus, note);
      if (nextStatus === 'RESOLVED') {
        setResolveModalOpen(false);
        setResolutionNote('');
      }
    } finally {
      actionInFlightRef.current = false;
      setActionBusy(false);
    }
  };

  return (
    <>
      <div
        className="ssc-drawer-backdrop"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        /* onClick của div chuyển tới onClose. E02200. Tra nơi truyền E03481. */ onClick={e => {
          if (e.target === e.currentTarget && !actionBusy) onClose();
        }}
      >
        <aside className="ssc-drawer" ref={drawerRef}>
          {/* Fixed Header */}
          <header className="ssc-drawer-header">
            <div className="ssc-drawer-title-block">
              <div className="ssc-drawer-code-row">
                <StaffSupportStatusBadge
                  status={ticket.status}
                  label={ticket.statusLabel}
                />
              </div>
              <h2 id={titleId} className="ssc-drawer-title">
                {title}
              </h2>
              <div className="ssc-drawer-date">
                <Clock size={13} aria-hidden="true" />
                <span>Gửi lúc {formatSupportDateTime(ticket.createdAt)}</span>
              </div>
            </div>

            <button
              type="button"
              className="ssc-icon-btn"
              /* «Đóng chi tiết yêu cầu» · điểm xử lý onClose. E02201. Tra nơi truyền E03481. */ onClick={onClose}
              aria-label="Đóng chi tiết yêu cầu"
              title="Đóng"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </header>

          {/* Scrollable Body */}
          <div className="ssc-drawer-body">
            {/* Metadata Info Cards */}
            <section className="ssc-info-cards" aria-label="Thông tin đối tác và yêu cầu">
              <div className="ssc-info-card">
                <div className="ssc-info-card-icon" aria-hidden="true">
                  <User size={17} />
                </div>
                <div className="ssc-info-card-body">
                  <span className="ssc-info-card-label">Chủ trọ gửi yêu cầu</span>
                  <span className="ssc-info-card-value">{ticket.hostName}</span>
                  {ticket.hostPhone && (
                    <span className="ssc-info-card-sub">
                      <Phone
                        size={11}
                        style={{ display: 'inline', verticalAlign: '-1px', marginRight: 4 }}
                        aria-hidden="true"
                      />
                      {ticket.hostPhone}
                    </span>
                  )}
                </div>
              </div>

              <div className="ssc-info-card">
                <div className="ssc-info-card-icon" aria-hidden="true">
                  <Building2 size={17} />
                </div>
                <div className="ssc-info-card-body">
                  <span className="ssc-info-card-label">Nhà trọ liên quan</span>
                  <span className="ssc-info-card-value">
                    {ticket.propertyTitle || 'Chưa gắn nhà trọ cụ thể'}
                  </span>
                </div>
              </div>

              <div className="ssc-info-card">
                <div className="ssc-info-card-icon" aria-hidden="true">
                  <ShieldCheck size={17} />
                </div>
                <div className="ssc-info-card-body">
                  <span className="ssc-info-card-label">Loại vấn đề</span>
                  <span className="ssc-info-card-value">{categoryText}</span>
                </div>
              </div>

              <div className="ssc-info-card">
                <div className="ssc-info-card-icon" aria-hidden="true">
                  <CheckCircle2 size={17} />
                </div>
                <div className="ssc-info-card-body">
                  <span className="ssc-info-card-label">Nhân viên phụ trách</span>
                  <span className="ssc-info-card-value">
                    {ticket.assignedStaff || 'Chưa phân công'}
                  </span>
                </div>
              </div>
            </section>

            {/* Request Content */}
            <section className="ssc-drawer-section">
              <h3 className="ssc-section-title">
                <FileText size={15} aria-hidden="true" />
                <span>Nội dung yêu cầu</span>
              </h3>
              <div className="ssc-content-box">{description}</div>
              {attachments.length > 0 && (
                <div className="ssc-attachments-list" aria-label="Tệp đính kèm">
                  {attachments.map((file, idx) => (
                    <span key={file.id || idx} className="ssc-attachment-chip">
                      <Paperclip size={13} aria-hidden="true" />
                      <span>
                        {file.name || file.fileName || `Tệp đính kèm ${idx + 1}`}
                      </span>
                    </span>
                  ))}
                </div>
              )}
              {ticket.resolutionNote && closed && (
                <div className="ssc-resolution-box">
                  <strong>Kết quả xử lý:</strong> {ticket.resolutionNote}
                </div>
              )}
            </section>

            {/* Vertical Progress Timeline */}
            <section className="ssc-drawer-section">
              <h3 className="ssc-section-title">
                <Clock size={15} aria-hidden="true" />
                <span>Tiến độ xử lý</span>
              </h3>
              <ol className="ssc-timeline">
                {timeline.map(step => (
                  <li
                    key={step.id}
                    className={`ssc-timeline-item is-${step.state} tone-${step.tone}`}
                  >
                    <span className="ssc-timeline-dot" aria-hidden="true">
                      {step.state === 'done' ? (
                        <Check size={11} strokeWidth={3} />
                      ) : step.state === 'current' ? (
                        <Clock size={11} />
                      ) : (
                        <span className="ssc-timeline-inner-dot" />
                      )}
                    </span>
                    <div className="ssc-timeline-card">
                      <div className="ssc-timeline-title">{step.title}</div>
                      <div className="ssc-timeline-detail">{step.detail}</div>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            {/* Chat Conversation with Host (Host left, Staff right teal) */}
            <section className="ssc-drawer-section">
              <h3 className="ssc-section-title">
                <MessageSquare size={15} aria-hidden="true" />
                <span>Lịch sử trao đổi với chủ trọ ({messages.length})</span>
              </h3>

              {groupedMessages.length > 0 ? (
                <div className="ssc-chat-list">
                  {groupedMessages.map(group => (
                    <div key={group.key} className="ssc-chat-day-group">
                      <div className="ssc-chat-day-divider">
                        <span>{group.label}</span>
                      </div>

                      {group.items.map(msg => {
                        const isStaff =
                          String(msg.role || msg.senderRole || '').toUpperCase() ===
                          'STAFF';
                        const msgAttachments = Array.isArray(msg.attachments)
                          ? msg.attachments
                          : [];
                        return (
                          <div
                            key={msg.id}
                            className={`ssc-chat-row ${isStaff ? 'is-staff' : 'is-host'}`}
                          >
                            {!isStaff && (
                              <div
                                className="ssc-chat-avatar is-host"
                                aria-hidden="true"
                              >
                                {getInitials(msg.author, 'CT')}
                              </div>
                            )}

                            <div className="ssc-chat-bubble-wrap">
                              <div className="ssc-chat-sender">
                                <strong>{msg.author}</strong>
                                <span>{msg.formattedTime}</span>
                              </div>
                              <div
                                className={`ssc-chat-bubble ${isStaff ? 'is-staff' : 'is-host'}`}
                              >
                                <div>{msg.text}</div>
                                {msgAttachments.length > 0 && (
                                  <div className="ssc-attachments-list">
                                    {msgAttachments.map((att, idx) => (
                                      <span
                                        key={att.id || idx}
                                        className="ssc-attachment-chip"
                                      >
                                        <Paperclip size={12} aria-hidden="true" />
                                        <span>
                                          {att.name ||
                                            att.fileName ||
                                            `Tệp ${idx + 1}`}
                                        </span>
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>

                            {isStaff && (
                              <div
                                className="ssc-chat-avatar is-staff"
                                aria-hidden="true"
                              >
                                {getInitials(msg.author, 'ST')}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                  <div ref={threadEndRef} />
                </div>
              ) : (
                <div className="ssc-thread-empty">
                  Chưa có trao đổi nào với chủ trọ trên phiếu này.
                </div>
              )}
            </section>
          </div>

          {/* Sticky Footer: Reply Composer + Workflow Actions */}
          <footer className="ssc-drawer-footer">
            {!closed && canProcess && (
              <>
                {replyError && (
                  <div className="ssc-composer-error" role="alert">
                    <AlertCircle size={14} aria-hidden="true" />
                    <span>{replyError}</span>
                  </div>
                )}
                <form
                  className="ssc-composer"
                  /* hiển thị phụ thuộc !closed && canProcess · xét !text || sendingReply || closed || !canProcess · cập nhật qua setSendingReply, setReplyError, setReplyText. E02202 → H01797. Tra nơi truyền E03483. */ onSubmit={e => {
                    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
                    e.preventDefault();
                    void submitReply();
                  }}
                >
                  <textarea
                    ref={textareaRef}
                    rows={1}
                    className="ssc-composer-textarea"
                    placeholder="Nhập phản hồi gửi chủ trọ..."
                    value={replyText}
                    /* «Nhập phản hồi gửi chủ trọ» · khóa khi sendingReply · hiển thị phụ thuộc !closed && canProcess · xét replyError · cập nhật qua setReplyText, setReplyError. E02203 → H01796. */ onChange={handleTextareaChange}
                    /* «Nhập phản hồi gửi chủ trọ» · khóa khi sendingReply · hiển thị phụ thuộc !closed && canProcess · xét !text || sendingReply || closed || !canProcess · cập nhật qua setSendingReply, setReplyError, setReplyText. E02204 → H01797. Tra nơi truyền E03483. */ onKeyDown={e => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
                        e.preventDefault();
                        void submitReply();
                      }
                    }}
                    disabled={sendingReply}
                    aria-label="Nhập phản hồi gửi chủ trọ"
                  />
                  <button /* Gửi biểu mẫu bao ngoài qua onSubmit tại dòng 506. Nút bị khóa khi sendingReply || !replyText.trim(). Tra E02202 tại biểu mẫu. */
                    type="submit"
                    className="ssc-composer-send"
                    disabled={sendingReply || !replyText.trim()}
                  >
                    {sendingReply ? (
                      <Loader2 size={16} className="ssc-spin" aria-hidden="true" />
                    ) : (
                      <Send size={15} aria-hidden="true" />
                    )}
                    <span>{sendingReply ? 'Đang gửi...' : 'Gửi'}</span>
                  </button>
                </form>
              </>
            )}

            <div className="ssc-workflow-bar">
              <div className="ssc-workflow-status">
                <span>Trạng thái:</span>
                <StaffSupportStatusBadge
                  status={ticket.status}
                  label={ticket.statusLabel}
                />
              </div>

              <div className="ssc-workflow-actions">
                {!closed && canProcess && statusMeta.bucket === 'PENDING' && (
                  <button
                    type="button"
                    className="ssc-btn ssc-btn-primary ssc-btn-sm"
                    disabled={actionBusy}
                    /* khóa khi actionBusy · hiển thị phụ thuộc !closed && canProcess && statusMeta.bucket === 'PENDING' · xét !canProcess || actionInFlightRef.current || actionBusy · cập nhật qua setActionBusy, setResolveModalOpen, setResolutionNote. E02205 → H01798. Tra nơi truyền E03482. */ onClick={() => void executeTransition('IN_PROGRESS')}
                  >
                    {actionBusy ? (
                      <Loader2 size={14} className="ssc-spin" aria-hidden="true" />
                    ) : (
                      <PlayCircle size={14} aria-hidden="true" />
                    )}
                    <span>Xác nhận tiếp nhận</span>
                  </button>
                )}

                {!closed && canProcess && statusMeta.bucket === 'IN_PROGRESS' && (
                  <>
                    {ticket.status !== 'WAITING_FOR_HOST' && (
                      <button
                        type="button"
                        className="ssc-btn ssc-btn-warn ssc-btn-sm"
                        disabled={actionBusy}
                        /* khóa khi actionBusy · hiển thị phụ thuộc ticket.status !== 'WAITING_FOR_HOST' · xét !canProcess || actionInFlightRef.current || actionBusy · cập nhật qua setActionBusy, setResolveModalOpen, setResolutionNote. E02206 → H01798. Tra nơi truyền E03482. */ onClick={() => void executeTransition('WAITING_FOR_HOST')}
                      >
                        <span>Chờ chủ trọ bổ sung</span>
                      </button>
                    )}
                    <button
                      type="button"
                      className="ssc-btn ssc-btn-success ssc-btn-sm"
                      disabled={actionBusy}
                      /* khóa khi actionBusy · hiển thị phụ thuộc !closed && canProcess && statusMeta.bucket === 'IN_PROGRESS' · cập nhật qua setResolutionNote, setResolveModalOpen. E02207. */ onClick={() => {
                        setResolutionNote('');
                        setResolveModalOpen(true);
                      }}
                    >
                      <CheckCircle2 size={14} aria-hidden="true" />
                      <span>Hoàn tất xử lý</span>
                    </button>
                  </>
                )}

                {closed && (
                  <button
                    type="button"
                    className="ssc-btn ssc-btn-outline ssc-btn-sm"
                    /* «Đóng» · hiển thị phụ thuộc closed. E02208. Tra nơi truyền E03481. */ onClick={onClose}
                  >
                    Đóng
                  </button>
                )}
              </div>
            </div>
          </footer>
        </aside>
      </div>

      {/* Resolution Confirmation Modal */}
      <Modal
        isOpen={resolveModalOpen}
        /* «Xác nhận hoàn tất xử lý» · cập nhật qua setResolveModalOpen. E02209. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => !actionBusy && setResolveModalOpen(false)}
        closeDisabled={actionBusy}
        maxWidth="480px"
        title="Xác nhận hoàn tất xử lý"
        subtitle="Yêu cầu sẽ chuyển sang trạng thái Đã giải quyết và đồng bộ tới chủ trọ."
        icon={<CheckCircle2 size={20} color="#059669" />}
      >
        <form
          className="ssc-modal-form"
          /* xét !canProcess || actionInFlightRef.current || actionBusy · cập nhật qua setActionBusy, setResolveModalOpen, setResolutionNote. E02210 → H01798. Tra nơi truyền E03482. */ onSubmit={e => {
            /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
            e.preventDefault();
            void executeTransition('RESOLVED', resolutionNote);
          }}
        >
          <p className="ssc-modal-desc">
            Vui lòng xác nhận yêu cầu đã được kiểm tra và phản hồi đầy đủ cho chủ trọ.
          </p>
          <div>
            <label className="ssc-modal-label" htmlFor="ssc-resolution-note">
              Kết quả xử lý (tùy chọn)
            </label>
            <textarea
              id="ssc-resolution-note"
              className="ssc-modal-textarea"
              placeholder="Ghi nhận ngắn gọn kết quả xử lý để lưu lịch sử và thông báo cho chủ trọ..."
              maxLength={600}
              value={resolutionNote}
              /* «Ghi nhận ngắn gọn kết quả xử lý để lưu lịch sử và thông báo cho chủ trọ...» · khóa khi actionBusy · cập nhật qua setResolutionNote. E02211. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setResolutionNote(e.target.value)}
              disabled={actionBusy}
            />
          </div>
          <div className="ssc-modal-footer">
            <button
              type="button"
              className="ssc-btn ssc-btn-outline"
              disabled={actionBusy}
              /* «Hủy bỏ» · khóa khi actionBusy · cập nhật qua setResolveModalOpen. E02212. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setResolveModalOpen(false)}
            >
              Hủy bỏ
            </button>
            <button /* Gửi biểu mẫu bao ngoài qua onSubmit tại dòng 623. Nút bị khóa khi actionBusy. Tra E02210 tại biểu mẫu. */
              type="submit"
              className="ssc-btn ssc-btn-success"
              disabled={actionBusy}
            >
              {actionBusy && (
                <Loader2 size={15} className="ssc-spin" aria-hidden="true" />
              )}
              <span>Xác nhận hoàn tất</span>
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
