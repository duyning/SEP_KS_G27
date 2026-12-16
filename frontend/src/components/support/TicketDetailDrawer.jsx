import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Building2,
  Check,
  Clock,
  FileText,
  Loader2,
  MessageSquare,
  Paperclip,
  Send,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import {
  buildSupportTimeline,
  formatSupportDateTime,
  getCategoryLabel,
  getInitials,
  groupSupportRepliesByDate,
  isSupportTicketClosed,
  normalizeSupportStatus,
} from './support-helpers.js';

export function SupportStatusBadge({ status, label }) {
  const meta = normalizeSupportStatus(status);
  return (
    <span className={`hsc-status-badge tone-${meta.tone}`}>
      <span className="hsc-status-dot" aria-hidden="true" />
      <span>{label || meta.label}</span>
    </span>
  );
}

export default function TicketDetailDrawer({
  ticket,
  onClose,
  onSendReply,
}) {
  const titleId = useId();
  const drawerRef = useRef(null);
  const textareaRef = useRef(null);
  const threadEndRef = useRef(null);
  const prevReplyCountRef = useRef(0);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  const [replyText, setReplyText] = useState('');
  const [sending, setSending] = useState(false);
  const [replyError, setReplyError] = useState('');

  const replies = useMemo(
    () => (Array.isArray(ticket?.replies) ? ticket.replies : []),
    [ticket?.replies]
  );

  const groupedReplies = useMemo(
    () => groupSupportRepliesByDate(replies),
    [replies]
  );

  // Reset composer when switching tickets
  useEffect(() => {
    setReplyText('');
    setSending(false);
    setReplyError('');
    prevReplyCountRef.current = Array.isArray(ticket?.replies)
      ? ticket.replies.length
      : 0;
    if (textareaRef.current) {
      textareaRef.current.style.height = '44px';
    }
  }, [ticket?.id]);

  // Auto-scroll to newest message when a reply is added
  useEffect(() => {
    if (!ticket) return;
    if (replies.length > prevReplyCountRef.current) {
      threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
    prevReplyCountRef.current = replies.length;
  }, [replies.length, ticket]);

  // Focus trap, Escape key, and body scroll lock
  useEffect(() => {
    if (!ticket) return undefined;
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
  }, [ticket]);

  if (!ticket) return null;

  const title = ticket.subject || ticket.title;
  const content = ticket.content || ticket.description;
  const categoryText = getCategoryLabel(ticket.category, ticket.categoryLabel);
  const closed = isSupportTicketClosed(ticket.status);
  const timeline = buildSupportTimeline(ticket);
  const attachments = Array.isArray(ticket.attachments) ? ticket.attachments : [];
  const hasStaff = Boolean(ticket.assignedStaff && String(ticket.assignedStaff).trim());

  const handleTextareaChange = event => {
    const el = event.target;
    setReplyText(el.value);
    if (replyError) setReplyError('');
    el.style.height = 'auto';
    el.style.height = `${Math.max(44, Math.min(el.scrollHeight, 120))}px`;
  };

  const submitReply = async () => {
    const text = replyText.trim();
    if (!text || sending || closed) return;
    setSending(true);
    setReplyError('');
    try {
      await onSendReply(ticket.id, text);
      setReplyText('');
      if (textareaRef.current) {
        textareaRef.current.style.height = '44px';
      }
    } catch (err) {
      setReplyError(
        err?.message || 'Không thể gửi phản hồi. Vui lòng thử lại.'
      );
    } finally {
      setSending(false);
    }
  };

  const handleFormSubmit = event => {
    event.preventDefault();
    void submitReply();
  };

  const handleTextareaKeyDown = event => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void submitReply();
    }
  };

  return (
    <div
      className="hsc-drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="hsc-drawer" ref={drawerRef}>
        {/* Fixed Header */}
        <header className="hsc-drawer-header">
          <div className="hsc-drawer-title-block">
            <div className="hsc-drawer-eyebrow-row">
              <span className="hsc-drawer-eyebrow">Chi tiết yêu cầu hỗ trợ</span>
              <SupportStatusBadge status={ticket.status} label={ticket.statusLabel} />
            </div>
            <h2 id={titleId} className="hsc-drawer-title">
              {title}
            </h2>
            <div className="hsc-drawer-date">
              <Clock size={13} aria-hidden="true" />
              <span>Gửi lúc {formatSupportDateTime(ticket.createdAt)}</span>
            </div>
          </div>

          <button
            type="button"
            className="hsc-drawer-close"
            onClick={onClose}
            aria-label="Đóng chi tiết yêu cầu"
            title="Đóng"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        {/* Scrollable Body */}
        <div className="hsc-drawer-body">
          {/* 2 Metadata Info Cards */}
          <section className="hsc-info-cards" aria-label="Thông tin yêu cầu">
            <div className="hsc-info-card">
              <div className="hsc-info-card-icon" aria-hidden="true">
                <ShieldCheck size={18} />
              </div>
              <div className="hsc-info-card-body">
                <span className="hsc-info-card-label">Loại vấn đề</span>
                <span className="hsc-info-card-value">{categoryText}</span>
              </div>
            </div>

            <div className="hsc-info-card">
              <div
                className={`hsc-staff-avatar${hasStaff ? '' : ' is-unassigned'}`}
                aria-hidden="true"
              >
                {hasStaff ? (
                  getInitials(ticket.assignedStaff, 'ST')
                ) : (
                  <UserCheck size={16} />
                )}
              </div>
              <div className="hsc-info-card-body">
                <span className="hsc-info-card-label">Nhân viên phụ trách</span>
                <span className="hsc-info-card-value">
                  {hasStaff ? ticket.assignedStaff : 'Đang phân công'}
                </span>
                {hasStaff && (
                  <span className="hsc-info-card-role">Staff NestHub</span>
                )}
              </div>
            </div>

            {ticket.propertyName && (
              <div className="hsc-info-card hsc-info-card-full">
                <div className="hsc-info-card-icon" aria-hidden="true">
                  <Building2 size={17} />
                </div>
                <div className="hsc-info-card-body">
                  <span className="hsc-info-card-label">Nhà trọ liên quan</span>
                  <span className="hsc-info-card-value">{ticket.propertyName}</span>
                </div>
              </div>
            )}
          </section>

          {/* Request Content */}
          <section className="hsc-drawer-section">
            <h3 className="hsc-section-title">
              <FileText size={15} aria-hidden="true" />
              <span>Nội dung yêu cầu</span>
            </h3>
            <div className="hsc-content-box">{content}</div>
            {attachments.length > 0 && (
              <div className="hsc-attachments-list" aria-label="Tệp đính kèm">
                {attachments.map((file, idx) => (
                  <span key={file.id || idx} className="hsc-attachment-chip">
                    <Paperclip size={13} aria-hidden="true" />
                    <span>{file.name || file.fileName || `Tệp đính kèm ${idx + 1}`}</span>
                  </span>
                ))}
              </div>
            )}
          </section>

          {/* Honest Vertical Progress Timeline */}
          <section className="hsc-drawer-section">
            <h3 className="hsc-section-title">
              <Clock size={15} aria-hidden="true" />
              <span>Tiến độ xử lý</span>
            </h3>
            <ol className="hsc-timeline">
              {timeline.map(step => (
                <li
                  key={step.id}
                  className={`hsc-timeline-item is-${step.state} tone-${step.tone}`}
                >
                  <span className="hsc-timeline-dot" aria-hidden="true">
                    {step.state === 'done' ? (
                      <Check size={11} strokeWidth={3} />
                    ) : step.state === 'current' ? (
                      <Clock size={11} />
                    ) : (
                      <span className="hsc-timeline-inner-dot" />
                    )}
                  </span>
                  <div className="hsc-timeline-card">
                    <div className="hsc-timeline-title">{step.title}</div>
                    <div className="hsc-timeline-detail">{step.detail}</div>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Chat Conversation with Staff */}
          <section className="hsc-drawer-section">
            <h3 className="hsc-section-title">
              <MessageSquare size={15} aria-hidden="true" />
              <span>Trao đổi với Staff ({replies.length})</span>
            </h3>

            {groupedReplies.length > 0 ? (
              <div className="hsc-chat-list">
                {groupedReplies.map(group => (
                  <div key={group.key} className="hsc-chat-day-group">
                    <div className="hsc-chat-day-divider">
                      <span>{group.label}</span>
                    </div>

                    {group.items.map(msg => {
                      const isHost = msg.role === 'HOST';
                      const msgAttachments = Array.isArray(msg.attachments)
                        ? msg.attachments
                        : [];
                      return (
                        <div
                          key={msg.id}
                          className={`hsc-chat-row ${isHost ? 'is-host' : 'is-staff'}`}
                        >
                          {!isHost && (
                            <div
                              className="hsc-chat-avatar is-staff"
                              aria-hidden="true"
                            >
                              {getInitials(msg.author, 'ST')}
                            </div>
                          )}

                          <div className="hsc-chat-bubble-wrap">
                            <div className="hsc-chat-sender">
                              <strong>{msg.author}</strong>
                              <span>{msg.formattedTime}</span>
                            </div>
                            <div
                              className={`hsc-chat-bubble ${isHost ? 'is-host' : 'is-staff'}`}
                            >
                              <div className="hsc-chat-text">{msg.text}</div>
                              {msgAttachments.length > 0 && (
                                <div className="hsc-attachments-list">
                                  {msgAttachments.map((att, idx) => (
                                    <span
                                      key={att.id || idx}
                                      className="hsc-attachment-chip"
                                    >
                                      <Paperclip size={12} aria-hidden="true" />
                                      <span>
                                        {att.name || att.fileName || `Tệp ${idx + 1}`}
                                      </span>
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>

                          {isHost && (
                            <div
                              className="hsc-chat-avatar is-host"
                              aria-hidden="true"
                            >
                              {getInitials(msg.author, 'CT')}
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
              <div className="hsc-thread-empty">
                Chưa có trao đổi nào. Nhân viên NestHub sẽ phản hồi trực tiếp tại đây.
              </div>
            )}
          </section>
        </div>

        {/* Fixed Sticky Reply Composer Footer */}
        <footer className="hsc-drawer-footer">
          {closed ? (
            <div className="hsc-closed-note">
              <span>Yêu cầu này đã hoàn tất xử lý và không nhận thêm phản hồi.</span>
              <button type="button" className="hsc-btn hsc-btn-sm" onClick={onClose}>
                Đóng
              </button>
            </div>
          ) : (
            <div className="hsc-composer-wrap">
              {replyError && (
                <div className="hsc-composer-error" role="alert">
                  <AlertCircle size={14} aria-hidden="true" />
                  <span>{replyError}</span>
                </div>
              )}
              <form className="hsc-composer" onSubmit={handleFormSubmit}>
                <textarea
                  ref={textareaRef}
                  rows={1}
                  className="hsc-composer-textarea"
                  placeholder="Nhập phản hồi bổ sung gửi Staff..."
                  value={replyText}
                  onChange={handleTextareaChange}
                  onKeyDown={handleTextareaKeyDown}
                  disabled={sending}
                  aria-label="Nhập phản hồi bổ sung gửi Staff"
                />
                <button
                  type="submit"
                  className="hsc-composer-send"
                  disabled={sending || !replyText.trim()}
                >
                  {sending ? (
                    <Loader2 size={16} className="hsc-spin" aria-hidden="true" />
                  ) : (
                    <Send size={15} aria-hidden="true" />
                  )}
                  <span>{sending ? 'Đang gửi...' : 'Gửi'}</span>
                </button>
              </form>
            </div>
          )}
        </footer>
      </aside>
    </div>
  );
}
