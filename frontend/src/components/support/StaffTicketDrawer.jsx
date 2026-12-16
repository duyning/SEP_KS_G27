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

export default function StaffTicketDrawer({
  ticket,
  canProcess = false,
  onClose,
  onTransitionStatus,
  onSendReply,
}) {
  const titleId = useId();
  const drawerRef = useRef(null);
  const textareaRef = useRef(null);
  const threadEndRef = useRef(null);
  const prevReplyCountRef = useRef(0);
  const actionInFlightRef = useRef(false);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const [replyError, setReplyError] = useState('');
  const [actionBusy, setActionBusy] = useState(false);
  const [resolveModalOpen, setResolveModalOpen] = useState(false);
  const [resolutionNote, setResolutionNote] = useState('');

  const messages = useMemo(
    () => (Array.isArray(ticket?.messages) ? ticket.messages : []),
    [ticket?.messages]
  );

  const groupedMessages = useMemo(
    () => groupSupportRepliesByDate(messages),
    [messages]
  );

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

  useEffect(() => {
    if (!ticket || resolveModalOpen) return undefined;
    const previousFocus = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    drawerRef.current?.querySelector('button')?.focus({ preventScroll: true });

    const handleKeyDown = event => {
      if (event.key === 'Escape') {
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
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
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

  const handleTextareaChange = event => {
    const el = event.target;
    setReplyText(el.value);
    if (replyError) setReplyError('');
    el.style.height = 'auto';
    el.style.height = `${Math.max(44, Math.min(el.scrollHeight, 120))}px`;
  };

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
        onClick={e => {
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
              onClick={onClose}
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
                  onSubmit={e => {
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
                    onChange={handleTextareaChange}
                    onKeyDown={e => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        void submitReply();
                      }
                    }}
                    disabled={sendingReply}
                    aria-label="Nhập phản hồi gửi chủ trọ"
                  />
                  <button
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
                    onClick={() => void executeTransition('IN_PROGRESS')}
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
                        onClick={() => void executeTransition('WAITING_FOR_HOST')}
                      >
                        <span>Chờ chủ trọ bổ sung</span>
                      </button>
                    )}
                    <button
                      type="button"
                      className="ssc-btn ssc-btn-success ssc-btn-sm"
                      disabled={actionBusy}
                      onClick={() => {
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
                    onClick={onClose}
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
        onClose={() => !actionBusy && setResolveModalOpen(false)}
        closeDisabled={actionBusy}
        maxWidth="480px"
        title="Xác nhận hoàn tất xử lý"
        subtitle="Yêu cầu sẽ chuyển sang trạng thái Đã giải quyết và đồng bộ tới chủ trọ."
        icon={<CheckCircle2 size={20} color="#059669" />}
      >
        <form
          className="ssc-modal-form"
          onSubmit={e => {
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
              onChange={e => setResolutionNote(e.target.value)}
              disabled={actionBusy}
            />
          </div>
          <div className="ssc-modal-footer">
            <button
              type="button"
              className="ssc-btn ssc-btn-outline"
              disabled={actionBusy}
              onClick={() => setResolveModalOpen(false)}
            >
              Hủy bỏ
            </button>
            <button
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
