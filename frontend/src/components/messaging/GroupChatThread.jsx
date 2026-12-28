/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Cung cấp thành phần giao diện xử lý nhóm.
 * Phụ thuộc nội bộ gồm «AnnouncementModal.jsx», «IncidentReportMessageCard.jsx», «messagingState.js», «messaging.js».
 * Được tham chiếu từ «MessagesPage.jsx», «HostMessagesPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «GroupFileItem», «handleDownload», «GroupChatThread», «loadOlder», «handleSend», «handleTogglePin», «handleSelectFiles».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * GroupChatThread.jsx · F00346 · docs/modules/M13.md. Các thao tác có thể đi qua A00242, A00238, A00234, A00236.
 */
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «file.type !== 'IMAGE'», «c.signal.aborted», «file.type === 'IMAGE' && url».
 * Nhận «{ groupId, file }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [groupId, file.id, file.type]».
 * Điểm gọi chính gồm «useState», «catch», «then», «messagingHubApi.groupAttachment», «URL.createObjectURL».
 * Các lời gọi cập nhật gồm «setUrl».
 * Trả về cây giao diện cho React render.
 */
function GroupFileItem({ groupId, file }) {
  /* Trạng thái «url» · địa chỉ được cập nhật qua «setUrl» trong «GroupFileItem». */
  const [url, setUrl] = useState(null);
  /* Trạng thái «loading» được cập nhật qua «setLoading». K01522 · Ban đầu false. true là đang chờ dữ liệu, false là đã ra khỏi trạng thái chờ. Nơi đặt lại gồm handleDownload. */
  const [loading, setLoading] = useState(false);

  /* Hiệu ứng liên quan đến «catch», «then», «messagingHubApi.groupAttachment» khi phụ thuộc thay đổi, gồm «groupId», «file.id», «file.type». Hàm trả về phụ trách dọn dẹp. K01523 · Có nhánh dọn tài nguyên qua c.abort. */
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

  /*
   * Điểm gọi chính gồm «messagingHubApi.groupAttachment», «URL.createObjectURL», «document.createElement», «a.click», «URL.revokeObjectURL».
   * Các lời gọi cập nhật gồm «setLoading», «setTimeout».
   * H01433 nhận thao tác từ E01735.
   */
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
      <a /* Đích theo href. E01734. */ href={url} target="_blank" rel="noopener noreferrer" className="msg-group-img-link">
        <img src={url} alt={file.fileName} />
      </a>
    );
  }
  return (
    <button type="button" className="msg-file-pill" disabled={loading} /* khóa khi loading · có thể gọi GET /api/messaging/groups/{}/attachments/{} · cập nhật qua setLoading, setTimeout. E01735 → H01433. Đích có thể có A00242. */ onClick={handleDownload}>
      <FileText size={15} aria-hidden="true" />
      <span>{file.fileName}</span>
      <Download size={14} aria-hidden="true" />
    </button>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!el», «el.scrollHeight > 132», «c.signal.aborted».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [groupId]», «useLayoutEffect [text]», «useEffect [groupId, chat.revision, retry]».
 * Điểm gọi chính gồm «useMessaging», «useState», «useRef», «catch», «then», «messagingHubApi.groupHistory».
 * Các lời gọi cập nhật gồm «setState», «setReply», «setFiles», «setSendError», «setSearchOpen», «setSearchQ».
 * Trả về cây giao diện cho React render.
 */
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
  /* Trạng thái «state» được cập nhật qua «setState» trong «GroupChatThread». K01525 · Nơi đặt lại gồm loadOlder, handleSend, handleTogglePin. */
  const [state, setState] = useState({ group: null, items: [], hasMore: false, loading: true, error: '' });
  /* Trạng thái «retry» được cập nhật qua «setRetry». */
  const [retry, setRetry] = useState(0);
  /* Trạng thái «olderBusy» được cập nhật qua «setOlderBusy». K01527 · Nơi đặt lại gồm loadOlder. */
  const [olderBusy, setOlderBusy] = useState(false);
  /* Trạng thái «newMessages» được cập nhật qua «setNewMessages» trong «GroupChatThread». */
  const [newMessages, setNewMessages] = useState(false);

  // Composer state (regular chat only — official announcements live in AnnouncementModal)
  /* Trạng thái «text» được cập nhật qua «setText». K01529 · Nơi đặt lại gồm handleSend. */
  const [text, setText] = useState('');
  /* Trạng thái «files» · các tệp được cập nhật qua «setFiles» trong «GroupChatThread». K01530 · Nơi đặt lại gồm handleSend, handleSelectFiles. */
  const [files, setFiles] = useState([]);
  /* Trạng thái «reply» được cập nhật qua «setReply» trong «GroupChatThread». K01531 · Nơi đặt lại gồm handleSend. */
  const [reply, setReply] = useState(null);
  /* Trạng thái «sending» được cập nhật qua «setSending». K01532 · Ban đầu false. true là đang gửi, false là không có lượt gửi đang chạy. Nơi đặt lại gồm handleSend. */
  const [sending, setSending] = useState(false);
  /* Trạng thái «sendError» được cập nhật qua «setSendError» trong «GroupChatThread». K01533 · Nơi đặt lại gồm loadOlder, handleSend, handleTogglePin. */
  const [sendError, setSendError] = useState('');
  /* Trạng thái «announcementModalOpen» được cập nhật qua «setAnnouncementModalOpen» trong «GroupChatThread». */
  const [announcementModalOpen, setAnnouncementModalOpen] = useState(false);

  // Search state
  /* Trạng thái «searchOpen» được cập nhật qua «setSearchOpen» trong «GroupChatThread». */
  const [searchOpen, setSearchOpen] = useState(false);
  /* Trạng thái «searchQ» được cập nhật qua «setSearchQ» trong «GroupChatThread». */
  const [searchQ, setSearchQ] = useState('');
  /* Trạng thái «searchResults» được cập nhật qua «setSearchResults» trong «GroupChatThread». */
  const [searchResults, setSearchResults] = useState(null);

  /* Giữ «viewport» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const viewport = useRef(null);
  /* Giữ «textarea» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const textarea = useRef(null);
  /* Giữ «filePicker» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const filePicker = useRef(null);
  /* Giữ «imagePicker» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const imagePicker = useRef(null);
  /* Giữ «nearEnd» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const nearEnd = useRef(true);
  /* Giữ «prepend» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const prepend = useRef(null);
  /* Giữ «readBusy» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const readBusy = useRef(false);
  /* Giữ «snapshot» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const snapshot = useRef(state);
  snapshot.current = state;

  const isOwner = state.group?.myRole === 'OWNER';

  /* Hiệu ứng liên quan đến «setState», «setReply», «setFiles» khi phụ thuộc thay đổi, gồm «groupId». */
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
  /* Hiệu ứng liên quan đến «Math.min», «Math.max» khi phụ thuộc thay đổi, gồm «text». */
  useLayoutEffect(() => {
    const el = textarea.current;
    if (!el) return;
    el.style.height = 'auto';
    const next = Math.min(132, Math.max(40, el.scrollHeight));
    el.style.height = `${next}px`;
    el.style.overflowY = el.scrollHeight > 132 ? 'auto' : 'hidden';
  }, [text]);

  /* Hiệu ứng liên quan đến «catch», «then», «messagingHubApi.groupHistory» khi phụ thuộc thay đổi, gồm «groupId», «chat.revision», «retry». Hàm trả về phụ trách dọn dẹp. K01548 · Có nhánh dọn tài nguyên qua c.abort. */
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
  /* Hiệu ứng liên quan đến «state.items.at», «finally», «catch» khi phụ thuộc thay đổi, gồm «groupId», «state.items», «state.group.readSequence», «onRefreshHub». */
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
  /* Hiệu ứng liên quan đến «searchQ.trim», «setSearchResults», «setTimeout» khi phụ thuộc thay đổi, gồm «groupId», «searchOpen», «searchQ». Hàm trả về phụ trách dọn dẹp. K01550 · Có nhánh dọn tài nguyên qua clearTimeout, c.abort. */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «olderBusy || !state.hasMore || !state.items.length».
   * Điểm gọi chính gồm «messagingHubApi.groupHistory», «mergeMessages».
   * Các lời gọi cập nhật gồm «setOlderBusy», «setState», «setSendError».
   * Xử lý lỗi qua «err».
   * H01435 nhận thao tác từ E01747.
   */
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

  /*
   * Gộp tin được máy chủ trả về vào danh sách rồi xóa nội dung, tệp và tin trích dẫn đã gửi. Callback làm mới hộp thư của thành phần cha. Các điều kiện ảnh hưởng đến kết quả gồm «sending || (!text.trim() && files.length === 0)», «viewport.current».
   * Nhận «e» từ bên gọi.
   * Điểm gọi chính gồm «e.preventDefault», «text.trim», «crypto.randomUUID», «draft.trim», «messagingHubApi.sendGroup», «mergeMessages».
   * Các lời gọi cập nhật gồm «setSending», «setSendError», «setState», «setText», «setFiles», «setReply».
   * Xử lý lỗi qua «err».
   * H01436 nhận thao tác từ E01754, E01763.
   */
  async function handleSend(e) {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «it.id === updated.id».
   * Nhận «msg» từ bên gọi.
   * Điểm gọi chính gồm «messagingHubApi.togglePin», «old.items.map», «onRefreshHub».
   * Các lời gọi cập nhật gồm «setState», «setSendError».
   * Xử lý lỗi qua «err».
   * H01437 nhận thao tác từ E01744, E01748, E01752.
   */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!added.length», «merged.length > 6».
   * Nhận «event» · sự kiện từ bên gọi.
   * Các lời gọi cập nhật gồm «setSendError», «setFiles».
   * H01438 nhận thao tác từ E01757, E01758.
   */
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
          <button className="msg-mobile-back" type="button" aria-label="Quay lại danh sách" /* «Quay lại danh sách» · hiển thị phụ thuộc onBack. E01736. Tra nơi truyền E02553, E03082. */ onClick={onBack}>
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
              /* hiển thị phụ thuộc isOwner · cập nhật qua setAnnouncementModalOpen. E01737. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setAnnouncementModalOpen(true)}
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
            /* «Tìm tin nhắn trong nhóm» · cập nhật qua setSearchOpen. E01738. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setSearchOpen(v => !v)}
          >
            <Search size={17} />
          </button>
          <button
            type="button"
            className={`msg-icon-btn ${infoOpen ? 'is-active' : ''}`}
            title={infoOpen ? 'Thu gọn thông tin nhóm' : 'Mở thông tin nhóm'}
            aria-label={infoOpen ? 'Thu gọn thông tin nhóm' : 'Mở thông tin nhóm'}
            /* onClick của button chuyển tới onToggleInfo. E01739. Tra nơi truyền E02550, E03080. */ onClick={onToggleInfo}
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
            /* «Tìm tin nhắn trong nhóm...» · hiển thị phụ thuộc searchOpen · cập nhật qua setSearchQ. E01740. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setSearchQ(e.target.value)}
            autoFocus
          />
          <button
            type="button"
            aria-label="Đóng tìm kiếm"
            /* «Đóng tìm kiếm» · hiển thị phụ thuộc searchOpen · cập nhật qua setSearchOpen, setSearchQ, setSearchResults. E01741. */ onClick={() => {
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
            <button type="button" /* «Đóng» · hiển thị phụ thuộc searchResults · cập nhật qua setSearchQ, setSearchResults. E01742. */ onClick={() => { setSearchQ(''); setSearchResults(null); }}>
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
            <button type="button" className="msg-pinned-link" /* «Xem» · hiển thị phụ thuộc onToggleInfo && !infoOpen. E01743. Tra nơi truyền E02550, E03080. */ onClick={onToggleInfo}>
              Xem
            </button>
          )}
          {isOwner && (
            <button
              type="button"
              className="msg-pinned-unpin"
              title="Bỏ ghim thông báo"
              aria-label="Bỏ ghim thông báo"
              /* «Bỏ ghim thông báo» · hiển thị phụ thuộc isOwner · xét it.id === updated.id · có thể gọi PATCH /api/messaging/groups/{}/messages/{}/pin · cập nhật qua setState, setSendError. E01744 → H01437. Tra nơi truyền E02554, E03083. Đích có thể có A00238. */ onClick={() => handleTogglePin(latestPinned)}
            >
              <PinOff size={14} />
            </button>
          )}
        </div>
      )}

      {state.error && (
        <div className="msg-error" role="alert">
          {state.error}
          <button type="button" /* «Thử lại» · hiển thị phụ thuộc state.error · cập nhật qua setRetry. E01745. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setRetry(v => v + 1)}>Thử lại</button>
        </div>
      )}

      {/* Independent Scroll Message List */}
      <div
        className="msg-history"
        ref={viewport}
        tabIndex={0}
        aria-label="Lịch sử tin nhắn nhóm"
        /* «Lịch sử tin nhắn nhóm» · cập nhật qua setNewMessages. E01746. */ onScroll={() => {
          const el = viewport.current;
          if (!el) return;
          nearEnd.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
          if (nearEnd.current) setNewMessages(false);
        }}
      >
        {state.loading && <p className="msg-state" role="status">Đang tải tin nhắn nhóm…</p>}
        {state.hasMore && (
          <button type="button" className="msg-load" disabled={olderBusy} /* khóa khi olderBusy · hiển thị phụ thuộc state.hasMore · xét olderBusy || !state.hasMore || !state.items.length · có thể gọi GET /api/messaging/groups/{}/messages · cập nhật qua setOlderBusy, setState, setSendError. E01747 → H01435. Đích có thể có A00234. */ onClick={loadOlder}>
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
                          /* «m.pinned ? 'Bỏ ghim thông báo' : 'Ghim thông báo'» · hiển thị phụ thuộc isOwner · xét it.id === updated.id · có thể gọi PATCH /api/messaging/groups/{}/messages/{}/pin · cập nhật qua setState, setSendError. E01748 → H01437. Tra nơi truyền E02554, E03083. Đích có thể có A00238. */ onClick={() => handleTogglePin(m)}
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
                    /* onOpenDetail của IncidentReportMessageCard chuyển tới onOpenIncident. E01749. Tra nơi truyền E02552, E03081. */ onOpenDetail={onOpenIncident}
                    /* onStatusUpdated của IncidentReportMessageCard chuyển tới onRefreshHub. E01750. Tra nơi truyền E02554, E03083. */ onStatusUpdated={onRefreshHub}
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
                    /* «Trả lời tin nhắn» · cập nhật qua setReply. E01751. */ onClick={() => {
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
                      /* «m.pinned ? 'Bỏ ghim tin nhắn' : 'Ghim tin nhắn'» · hiển thị phụ thuộc isOwner · xét it.id === updated.id · có thể gọi PATCH /api/messaging/groups/{}/messages/{}/pin · cập nhật qua setState, setSendError. E01752 → H01437. Tra nơi truyền E02554, E03083. Đích có thể có A00238. */ onClick={() => handleTogglePin(m)}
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
          /* «Có tin nhắn mới» · hiển thị phụ thuộc newMessages · cập nhật qua setNewMessages. E01753. */ onClick={() => {
            nearEnd.current = true;
            if (viewport.current) viewport.current.scrollTop = viewport.current.scrollHeight;
            setNewMessages(false);
          }}
        >
          <ArrowDown size={15} /> Có tin nhắn mới
        </button>
      )}

      {/* Single-Row Fixed Message Composer */}
      <form className="msg-composer" /* xét sending || (!text.trim() && files.length === 0) · có thể gọi POST /api/messaging/groups/{}/messages · cập nhật qua setSending, setSendError, setState. E01754 → H01436. Tra nơi truyền E02554, E03083. Đích có thể có A00236, A00237. */ onSubmit={handleSend}>
        {reply && (
          <div className="msg-reply-draft">
            <Reply size={16} />
            <span>
              <strong>Trả lời {reply.senderName}</strong>
              <span>{reply.content}</span>
            </span>
            <button type="button" aria-label="Hủy trả lời" /* «Hủy trả lời» · hiển thị phụ thuộc reply · cập nhật qua setReply. E01755. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setReply(null)}>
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
                  /* hiển thị phụ thuộc files.length > 0 · cập nhật qua setFiles. E01756. */ onClick={() => setFiles(prev => prev.filter((_, idx) => idx !== i))}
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
          /* xét !added.length · cập nhật qua setSendError, setFiles. E01757 → H01438. */ onChange={handleSelectFiles}
        />
        <input
          ref={imagePicker}
          type="file"
          hidden
          multiple
          accept="image/jpeg,image/png,image/webp"
          /* xét !added.length · cập nhật qua setSendError, setFiles. E01758 → H01438. */ onChange={handleSelectFiles}
        />

        <div className="msg-compose-row">
          <button
            type="button"
            className="msg-attach-action"
            aria-label="Đính kèm tệp"
            title="Đính kèm tệp PDF, video hoặc ảnh"
            disabled={sending}
            /* «Đính kèm tệp» · khóa khi sending. E01759. */ onClick={() => filePicker.current?.click()}
          >
            <Paperclip size={18} />
          </button>

          <button
            type="button"
            className="msg-attach-action"
            aria-label="Gửi hình ảnh"
            title="Gửi hình ảnh"
            disabled={sending}
            /* «Gửi hình ảnh» · khóa khi sending. E01760. */ onClick={() => imagePicker.current?.click()}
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
              /* «Báo cáo sự cố» · khóa khi sending · hiển thị phụ thuộc canReportIncident. E01761. Tra nơi truyền E02551. */ onClick={() => onOpenReportModal?.(state.group?.propertyId)}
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
            /* «Nội dung tin nhắn nhóm» · khóa khi sending · cập nhật qua setText. E01762. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setText(e.target.value)}
            /* «Nội dung tin nhắn nhóm» · khóa khi sending · xét sending || (!text.trim() && files.length === 0) · có thể gọi POST /api/messaging/groups/{}/messages · cập nhật qua setSending, setSendError, setState. E01763 → H01436. Tra nơi truyền E02554, E03083. Đích có thể có A00236, A00237. */ onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
                e.preventDefault();
                handleSend(e);
              }
            }}
          />

          <button /* Gửi biểu mẫu bao ngoài qua handleSend. Nút bị khóa khi sending || (!text.trim() && !files.length). Tra E01754 tại biểu mẫu. */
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
          /* hiển thị phụ thuộc isOwner · cập nhật qua setAnnouncementModalOpen. E01764. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setAnnouncementModalOpen(false)}
          /* hiển thị phụ thuộc isOwner · cập nhật qua setState. E01765 → H02912. Tra nơi truyền E02554, E03083. */ onPublished={created => {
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
