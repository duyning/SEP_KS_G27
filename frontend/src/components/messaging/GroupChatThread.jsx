import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  Download,
  FileText,
  ImagePlus,
  Info,
  Megaphone,
  Paperclip,
  Pin,
  PinOff,
  Reply,
  Search,
  Send,
  ShieldAlert,
  Users,
  X,
} from 'lucide-react';
import { useMessaging } from '../../context/messagingState.js';
import {
  ANNOUNCEMENT_CATEGORY_META,
  mergeMessages,
  messageDay,
  messageTime,
  messagingHubApi,
} from '../../services/messaging.js';
import AnnouncementModal from './AnnouncementModal.jsx';
import IncidentReportMessageCard from './IncidentReportMessageCard.jsx';

function GroupFileItem({ groupId, file }) {
  const [url, setUrl] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (file.type !== 'IMAGE') return undefined;
    const c = new AbortController();
    let objUrl = null;
    messagingHubApi
      .groupAttachment(groupId, file.id, c.signal)
      .then(blob => {
        if (c.signal.aborted) return;
        objUrl = URL.createObjectURL(blob);
        setUrl(objUrl);
      })
      .catch(() => {});
    return () => {
      c.abort();
      if (objUrl) URL.revokeObjectURL(objUrl);
    };
  }, [groupId, file.id, file.type]);

  async function handleDownload() {
    setLoading(true);
    try {
      const blob = await messagingHubApi.groupAttachment(groupId, file.id);
      const href = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = href;
      a.download = file.fileName;
      a.click();
      setTimeout(() => URL.revokeObjectURL(href), 1500);
    } finally {
      setLoading(false);
    }
  }

  if (file.type === 'IMAGE' && url) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className="msg-group-img-link">
        <img src={url} alt={file.fileName} />
      </a>
    );
  }
  return (
    <button type="button" className="msg-file-pill" disabled={loading} onClick={handleDownload}>
      <FileText size={15} aria-hidden="true" />
      <span>{file.fileName}</span>
      <Download size={14} aria-hidden="true" />
    </button>
  );
}

export default function GroupChatThread({
  groupId,
  pinnedMessages = [],
  canReportIncident = false,
  infoOpen = true,
  onToggleInfo,
  onOpenReportModal,
  onOpenIncident,
  onBack,
  onRefreshHub,
}) {
  const chat = useMessaging();
  const [state, setState] = useState({ group: null, items: [], hasMore: false, loading: true, error: '' });
  const [retry, setRetry] = useState(0);
  const [olderBusy, setOlderBusy] = useState(false);
  const [newMessages, setNewMessages] = useState(false);

  // Composer state (regular chat only — official announcements live in AnnouncementModal)
  const [text, setText] = useState('');
  const [files, setFiles] = useState([]);
  const [reply, setReply] = useState(null);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [announcementModalOpen, setAnnouncementModalOpen] = useState(false);

  // Search state
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const [searchResults, setSearchResults] = useState(null);

  const viewport = useRef(null);
  const textarea = useRef(null);
  const filePicker = useRef(null);
  const imagePicker = useRef(null);
  const nearEnd = useRef(true);
  const prepend = useRef(null);
  const readBusy = useRef(false);
  const snapshot = useRef(state);
  snapshot.current = state;

  const isOwner = state.group?.myRole === 'OWNER';

  useEffect(() => {
    setState({ group: null, items: [], hasMore: false, loading: true, error: '' });
    setReply(null);
    setFiles([]);
    setSendError('');
    setSearchOpen(false);
    setSearchQ('');
    setSearchResults(null);
    setAnnouncementModalOpen(false);
    nearEnd.current = true;
  }, [groupId]);

  // Auto-grow composer textarea from 1 line up to ~5 lines (132px)
  useLayoutEffect(() => {
    const el = textarea.current;
    if (!el) return;
    el.style.height = 'auto';
    const next = Math.min(132, Math.max(40, el.scrollHeight));
    el.style.height = `${next}px`;
    el.style.overflowY = el.scrollHeight > 132 ? 'auto' : 'hidden';
  }, [text]);

  useEffect(() => {
    const c = new AbortController();
    messagingHubApi
      .groupHistory(groupId, null, c.signal)
      .then(data => {
        if (c.signal.aborted) return;
        const prevLast = snapshot.current.items.at(-1)?.sequence ?? 0;
        const nextLast = data.items.at(-1)?.sequence ?? 0;
        const hasIncoming = nextLast > prevLast && prevLast > 0;
        setState(old => {
          const items = mergeMessages(old.items, data.items);
          return {
            group: data.group,
            items,
            hasMore:
              old.items.length &&
              items[0]?.sequence === old.items[0].sequence &&
              old.items[0].sequence < data.items[0]?.sequence
                ? old.hasMore
                : data.hasMore,
            loading: false,
            error: '',
          };
        });
        if (nearEnd.current) {
          requestAnimationFrame(() => {
            if (viewport.current) viewport.current.scrollTop = viewport.current.scrollHeight;
          });
        } else if (hasIncoming) {
          setNewMessages(true);
        }
      })
      .catch(err => {
        if (!c.signal.aborted) {
          setState(old => ({ ...old, loading: false, error: err.message || 'Không tải được tin nhắn nhóm.' }));
        }
      });
    return () => c.abort();
  }, [groupId, chat.revision, retry]);

  // Mark group read monotonically when viewing bottom
  useEffect(() => {
    const lastSeq = state.items.at(-1)?.sequence;
    if (!lastSeq || !state.group || lastSeq <= (state.group.readSequence ?? 0) || !nearEnd.current || readBusy.current) {
      return;
    }
    readBusy.current = true;
    messagingHubApi
      .markGroupRead(groupId, lastSeq)
      .then(summary => {
        setState(old => ({ ...old, group: summary }));
        onRefreshHub?.();
      })
      .catch(() => {})
      .finally(() => {
        readBusy.current = false;
      });
  }, [groupId, state.items, state.group?.readSequence, onRefreshHub]);

  // Inline search inside group
  useEffect(() => {
    if (!searchOpen || !searchQ.trim()) {
      setSearchResults(null);
      return undefined;
    }
    const c = new AbortController();
    const timer = setTimeout(() => {
      messagingHubApi
        .searchGroup(groupId, searchQ.trim(), c.signal)
        .then(res => {
          if (!c.signal.aborted) setSearchResults(res);
        })
        .catch(() => {});
    }, 250);
    return () => {
      clearTimeout(timer);
      c.abort();
    };
  }, [groupId, searchOpen, searchQ]);

  useLayoutEffect(() => {
    if (prepend.current && viewport.current) {
      viewport.current.scrollTop =
        prepend.current.top + viewport.current.scrollHeight - prepend.current.height;
      prepend.current = null;
    }
  }, [state.items]);

  async function loadOlder() {
    if (olderBusy || !state.hasMore || !state.items.length) return;
    setOlderBusy(true);
    try {
      const data = await messagingHubApi.groupHistory(groupId, state.items[0].sequence);
      prepend.current = {
        height: viewport.current?.scrollHeight || 0,
        top: viewport.current?.scrollTop || 0,
      };
      setState(old => ({
        ...old,
        items: mergeMessages(data.items, old.items),
        hasMore: data.hasMore,
      }));
    } catch (err) {
      setSendError(err.message);
    } finally {
      setOlderBusy(false);
    }
  }

  async function handleSend(e) {
    e?.preventDefault();
    if (sending || (!text.trim() && files.length === 0)) return;
    const draft = text;
    const uploads = files;
    const quoted = reply;
    setSending(true);
    setSendError('');
    try {
      const payload = {
        clientMessageId: crypto.randomUUID(),
        content: draft.trim(),
        messageType: 'TEXT',
        replyToId: quoted?.id ?? null,
        pin: false,
      };
      const created = await messagingHubApi.sendGroup(groupId, payload, undefined, uploads);
      setState(old => ({ ...old, items: mergeMessages(old.items, [created]) }));
      setText('');
      setFiles([]);
      setReply(null);
      nearEnd.current = true;
      onRefreshHub?.();
      requestAnimationFrame(() => {
        if (viewport.current) viewport.current.scrollTop = viewport.current.scrollHeight;
        textarea.current?.focus();
      });
    } catch (err) {
      setSendError(err.message || 'Không gửi được tin nhắn. Nội dung vẫn được giữ lại.');
    } finally {
      setSending(false);
    }
  }

  async function handleTogglePin(msg) {
    try {
      const updated = await messagingHubApi.togglePin(groupId, msg.id, !msg.pinned);
      setState(old => ({
        ...old,
        items: old.items.map(it => (it.id === updated.id ? updated : it)),
      }));
      onRefreshHub?.();
    } catch (err) {
      setSendError(err.message);
    }
  }

  function handleSelectFiles(event) {
    const added = [...(event.target.files || [])];
    event.target.value = '';
    if (!added.length) return;
    const merged = [...files, ...added];
    if (merged.length > 6) {
      setSendError('Tối đa 6 tệp đính kèm cho mỗi tin nhắn.');
      return;
    }
    setSendError('');
    setFiles(merged);
  }

  const latestPinned = pinnedMessages[0] || null;
  const pinnedHeadline = latestPinned
    ? latestPinned.announcementTitle || latestPinned.content
    : '';

  return (
    <section className="msg-thread" aria-label={state.group ? `Nhóm ${state.group.title}` : 'Nhóm nhà trọ'}>
      {/* Fixed Chat Header (64–72px) */}
      <header className="msg-thread-header">
        {onBack && (
          <button className="msg-mobile-back" type="button" aria-label="Quay lại danh sách" onClick={onBack}>
            <ArrowLeft size={20} />
          </button>
        )}
        <span className="msg-avatar is-group" aria-hidden="true">
          <Users size={19} />
        </span>
        <div className="msg-header-copy">
          <h2 title={state.group?.title || ''}>
            {state.group?.title || (state.error ? 'Không mở được nhóm' : 'Đang tải nhóm…')}
          </h2>
          {state.group && (
            <small>
              Nhóm nhà trọ · {state.group.memberCount} thành viên
              {state.group.myRoomNumber ? ` · Phòng ${state.group.myRoomNumber}` : ''}
            </small>
          )}
        </div>
        <div className="msg-header-actions">
          {isOwner && (
            <button
              type="button"
              className="msg-btn msg-btn-sm hmsg-btn-announce"
              onClick={() => setAnnouncementModalOpen(true)}
            >
              <Megaphone size={14} aria-hidden="true" />
              <span className="msg-hide-xs">Đăng thông báo</span>
            </button>
          )}
          <button
            type="button"
            className={`msg-icon-btn ${searchOpen ? 'is-active' : ''}`}
            title="Tìm tin nhắn trong nhóm"
            aria-label="Tìm tin nhắn trong nhóm"
            onClick={() => setSearchOpen(v => !v)}
          >
            <Search size={17} />
          </button>
          <button
            type="button"
            className={`msg-icon-btn ${infoOpen ? 'is-active' : ''}`}
            title={infoOpen ? 'Thu gọn thông tin nhóm' : 'Mở thông tin nhóm'}
            aria-label={infoOpen ? 'Thu gọn thông tin nhóm' : 'Mở thông tin nhóm'}
            onClick={onToggleInfo}
          >
            <Info size={17} />
          </button>
        </div>
      </header>

      {/* Inline Search Bar */}
      {searchOpen && (
        <div className="msg-inline-search ui-focus-field">
          <Search size={15} aria-hidden="true" />
          <input
            type="search"
            aria-label="Tìm tin nhắn trong nhóm"
            placeholder="Tìm tin nhắn trong nhóm..."
            value={searchQ}
            onChange={e => setSearchQ(e.target.value)}
            autoFocus
          />
          <button
            type="button"
            aria-label="Đóng tìm kiếm"
            onClick={() => {
              setSearchOpen(false);
              setSearchQ('');
              setSearchResults(null);
            }}
          >
            <X size={15} />
          </button>
        </div>
      )}

      {searchResults && (
        <div className="msg-search-results">
          <div className="msg-search-results-head">
            <span>Kết quả tìm kiếm ({searchResults.length})</span>
            <button type="button" onClick={() => { setSearchQ(''); setSearchResults(null); }}>
              Đóng
            </button>
          </div>
          {searchResults.length === 0 ? (
            <p className="msg-muted">Không tìm thấy tin nhắn phù hợp.</p>
          ) : (
            <ul>
              {searchResults.map(m => (
                <li key={m.id}>
                  <strong>{m.senderName}</strong> · <time>{messageDay(m.createdAt)} {messageTime(m.createdAt)}</time>
                  <p>{m.announcementTitle ? `${m.announcementTitle} — ${m.content}` : m.content}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Compact Single-Line Pinned Announcement Banner */}
      {latestPinned && (
        <div className="msg-pinned-bar is-compact" role="region" aria-label="Thông báo được ghim">
          <Pin size={14} aria-hidden="true" />
          <div className="msg-pinned-copy">
            <strong>Ghim{pinnedMessages.length > 1 ? ` (${pinnedMessages.length})` : ''}:</strong>
            <span title={pinnedHeadline}>{pinnedHeadline}</span>
          </div>
          {onToggleInfo && !infoOpen && (
            <button type="button" className="msg-pinned-link" onClick={onToggleInfo}>
              Xem
            </button>
          )}
          {isOwner && (
            <button
              type="button"
              className="msg-pinned-unpin"
              title="Bỏ ghim thông báo"
              aria-label="Bỏ ghim thông báo"
              onClick={() => handleTogglePin(latestPinned)}
            >
              <PinOff size={14} />
            </button>
          )}
        </div>
      )}

      {state.error && (
        <div className="msg-error" role="alert">
          {state.error}
          <button type="button" onClick={() => setRetry(v => v + 1)}>Thử lại</button>
        </div>
      )}

      {/* Independent Scroll Message List */}
      <div
        className="msg-history"
        ref={viewport}
        tabIndex={0}
        aria-label="Lịch sử tin nhắn nhóm"
        onScroll={() => {
          const el = viewport.current;
          if (!el) return;
          nearEnd.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
          if (nearEnd.current) setNewMessages(false);
        }}
      >
        {state.loading && <p className="msg-state" role="status">Đang tải tin nhắn nhóm…</p>}
        {state.hasMore && (
          <button type="button" className="msg-load" disabled={olderBusy} onClick={loadOlder}>
            {olderBusy ? 'Đang tải…' : 'Tải tin nhắn cũ hơn'}
          </button>
        )}
        {!state.loading && !state.error && state.items.length === 0 && (
          <p className="msg-state">Chưa có tin nhắn nào trong nhóm nhà trọ.</p>
        )}

        {state.items.map((m, idx) => {
          const prev = idx > 0 ? state.items[idx - 1] : null;
          const showDay = !prev || messageDay(prev.createdAt) !== messageDay(m.createdAt);
          const own = m.senderId != null && m.senderId === chat.user?.userId;
          const isGrouped =
            !showDay &&
            prev &&
            prev.messageType === 'TEXT' &&
            m.messageType === 'TEXT' &&
            prev.senderId === m.senderId;

          // System Message — strictly centered compact pill, never styled as a tenant bubble
          if (m.messageType === 'SYSTEM') {
            return (
              <div key={m.sequence} className="msg-row-block">
                {showDay && <p className="msg-day">{messageDay(m.createdAt)}</p>}
                <div className="msg-system-wrap">
                  <span className="msg-system-pill">{m.content}</span>
                </div>
              </div>
            );
          }

          // Official Announcement Card
          if (m.messageType === 'ANNOUNCEMENT') {
            const catMeta = m.announcementCategory
              ? ANNOUNCEMENT_CATEGORY_META[m.announcementCategory] || { label: m.announcementCategory, tone: 'teal' }
              : null;
            return (
              <div key={m.sequence} className="msg-row-block">
                {showDay && <p className="msg-day">{messageDay(m.createdAt)}</p>}
                <article className="msg-announcement-card">
                  <div className="msg-announcement-head">
                    <span className="msg-announcement-label">
                      <Megaphone size={15} aria-hidden="true" />
                      <strong>Thông báo nhà trọ</strong>
                      {catMeta && <span className={`msg-pill is-${catMeta.tone}`}>{catMeta.label}</span>}
                    </span>
                    <div className="msg-announcement-meta">
                      {m.pinned && <span className="msg-pill is-teal">Đã ghim</span>}
                      {isOwner && (
                        <button
                          type="button"
                          className="msg-icon-btn sm"
                          title={m.pinned ? 'Bỏ ghim thông báo' : 'Ghim thông báo'}
                          aria-label={m.pinned ? 'Bỏ ghim thông báo' : 'Ghim thông báo'}
                          onClick={() => handleTogglePin(m)}
                        >
                          {m.pinned ? <PinOff size={14} /> : <Pin size={14} />}
                        </button>
                      )}
                    </div>
                  </div>
                  {m.announcementTitle && (
                    <h4 className="msg-announcement-title">{m.announcementTitle}</h4>
                  )}
                  <p className="msg-announcement-body">{m.content}</p>
                  {m.attachments?.length > 0 && (
                    <div className="msg-group-files">
                      {m.attachments.map(f => (
                        <GroupFileItem key={f.id} groupId={groupId} file={f} />
                      ))}
                    </div>
                  )}
                  <footer className="msg-announcement-foot">
                    <span>{m.senderName} · Chủ trọ</span>
                    <time dateTime={m.createdAt}>{messageTime(m.createdAt)}</time>
                  </footer>
                </article>
              </div>
            );
          }

          // Shared Incident Card in Group (standalone card, aligned right for sender / left for receiver)
          if (m.messageType === 'INCIDENT_CARD' && m.incident) {
            return (
              <div key={m.sequence} className="msg-row-block">
                {showDay && <p className="msg-day">{messageDay(m.createdAt)}</p>}
                <div className={`msg-line ${own ? 'is-own' : ''}`}>
                  {!own && (
                    <span className="msg-bubble-avatar" aria-hidden="true">
                      {m.senderName?.charAt(0).toUpperCase() || '?'}
                    </span>
                  )}
                  <IncidentReportMessageCard
                    incident={{
                      ...m.incident,
                      propertyName: state.group?.propertyName,
                    }}
                    createdAt={m.createdAt}
                    canManage={isOwner}
                    onOpenDetail={onOpenIncident}
                    onStatusUpdated={onRefreshHub}
                  />
                </div>
              </div>
            );
          }

          // Standard Group Text / Media Message
          return (
            <div key={m.sequence} className={`msg-row-block ${isGrouped ? 'is-grouped' : ''}`}>
              {showDay && <p className="msg-day">{messageDay(m.createdAt)}</p>}
              <div className={`msg-line ${own ? 'is-own' : ''}`}>
                {!own && (
                  <span
                    className={`msg-bubble-avatar ${isGrouped ? 'is-spacer' : ''}`}
                    aria-hidden="true"
                  >
                    {!isGrouped && (m.senderName?.charAt(0).toUpperCase() || '?')}
                  </span>
                )}
                <div className="msg-bubble">
                  {!own && !isGrouped && (
                    <div className="msg-sender-meta">
                      <strong>{m.senderName}</strong>
                      {m.senderRole === 'OWNER' ? (
                        <span className="msg-role-tag is-owner">Chủ trọ</span>
                      ) : m.senderRoomNumber ? (
                        <span className="msg-role-tag">Phòng {m.senderRoomNumber}</span>
                      ) : null}
                    </div>
                  )}

                  {m.replyTo && (
                    <blockquote className="msg-quote">
                      <strong>{m.replyTo.senderName}</strong>
                      <span>{m.replyTo.content}</span>
                    </blockquote>
                  )}

                  {m.attachments?.length > 0 && (
                    <div className="msg-group-files">
                      {m.attachments.map(f => (
                        <GroupFileItem key={f.id} groupId={groupId} file={f} />
                      ))}
                    </div>
                  )}

                  {m.content && <p>{m.content}</p>}
                  <time dateTime={m.createdAt}>{messageTime(m.createdAt)}</time>
                </div>

                <div className="msg-bubble-actions">
                  <button
                    className="msg-reply-action"
                    type="button"
                    aria-label="Trả lời tin nhắn"
                    title="Trả lời"
                    onClick={() => {
                      setReply({
                        id: m.id,
                        senderName: own ? 'Bạn' : m.senderName,
                        content: m.content || 'Tệp đính kèm',
                      });
                      textarea.current?.focus();
                    }}
                  >
                    <Reply size={15} />
                  </button>
                  {isOwner && (
                    <button
                      className="msg-reply-action"
                      type="button"
                      aria-label={m.pinned ? 'Bỏ ghim tin nhắn' : 'Ghim tin nhắn'}
                      title={m.pinned ? 'Bỏ ghim' : 'Ghim tin nhắn'}
                      onClick={() => handleTogglePin(m)}
                    >
                      {m.pinned ? <PinOff size={14} /> : <Pin size={14} />}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {newMessages && (
        <button
          className="msg-new"
          type="button"
          onClick={() => {
            nearEnd.current = true;
            if (viewport.current) viewport.current.scrollTop = viewport.current.scrollHeight;
            setNewMessages(false);
          }}
        >
          <ArrowDown size={15} /> Có tin nhắn mới
        </button>
      )}

      {/* Single-Row Fixed Message Composer */}
      <form className="msg-composer" onSubmit={handleSend}>
        {reply && (
          <div className="msg-reply-draft">
            <Reply size={16} />
            <span>
              <strong>Trả lời {reply.senderName}</strong>
              <span>{reply.content}</span>
            </span>
            <button type="button" aria-label="Hủy trả lời" onClick={() => setReply(null)}>
              <X size={16} />
            </button>
          </div>
        )}

        {files.length > 0 && (
          <div className="msg-photo-chips" style={{ marginBottom: 8 }}>
            {files.map((f, i) => (
              <span key={`${f.name}-${i}`} className="msg-photo-chip">
                <span>{f.name}</span>
                <button
                  type="button"
                  aria-label={`Bỏ tệp ${f.name}`}
                  onClick={() => setFiles(prev => prev.filter((_, idx) => idx !== i))}
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        )}

        {sendError && <p className="msg-error" role="alert">{sendError}</p>}

        <input
          ref={filePicker}
          type="file"
          hidden
          multiple
          accept="application/pdf,video/mp4,image/jpeg,image/png,image/webp"
          onChange={handleSelectFiles}
        />
        <input
          ref={imagePicker}
          type="file"
          hidden
          multiple
          accept="image/jpeg,image/png,image/webp"
          onChange={handleSelectFiles}
        />

        <div className="msg-compose-row">
          <button
            type="button"
            className="msg-attach-action"
            aria-label="Đính kèm tệp"
            title="Đính kèm tệp PDF, video hoặc ảnh"
            disabled={sending}
            onClick={() => filePicker.current?.click()}
          >
            <Paperclip size={18} />
          </button>

          <button
            type="button"
            className="msg-attach-action"
            aria-label="Gửi hình ảnh"
            title="Gửi hình ảnh"
            disabled={sending}
            onClick={() => imagePicker.current?.click()}
          >
            <ImagePlus size={18} />
          </button>

          {canReportIncident && (
            <button
              type="button"
              className="msg-attach-action is-warn"
              aria-label="Báo cáo sự cố"
              title="Báo cáo sự cố phòng / nhà trọ"
              disabled={sending}
              onClick={() => onOpenReportModal?.(state.group?.propertyId)}
            >
              <AlertTriangle size={18} />
            </button>
          )}

          <textarea
            ref={textarea}
            aria-label="Nội dung tin nhắn nhóm"
            placeholder="Nhập tin nhắn..."
            maxLength={1800}
            rows={1}
            value={text}
            disabled={sending}
            onChange={e => setText(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                e.preventDefault();
                handleSend(e);
              }
            }}
          />

          <button
            type="submit"
            aria-label={sending ? 'Đang gửi' : 'Gửi tin nhắn'}
            disabled={sending || (!text.trim() && !files.length)}
          >
            <Send size={18} />
          </button>
        </div>
      </form>

      {/* Dedicated Official Announcement Modal (Landlord Owner only) */}
      {isOwner && (
        <AnnouncementModal
          open={announcementModalOpen}
          group={state.group}
          onClose={() => setAnnouncementModalOpen(false)}
          onPublished={created => {
            setState(old => ({ ...old, items: mergeMessages(old.items, [created]) }));
            nearEnd.current = true;
            onRefreshHub?.();
            requestAnimationFrame(() => {
              if (viewport.current) viewport.current.scrollTop = viewport.current.scrollHeight;
            });
          }}
        />
      )}
    </section>
  );
}
