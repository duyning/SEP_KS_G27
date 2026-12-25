/*
 * Module Thông báo và realtime · Web React.
 * Cung cấp thành phần giao diện xử lý cộng đồng · thông báo.
 * Phụ thuộc nội bộ gồm «PortalUI.jsx», «useCommunityLive.js», «community-notifications.js», «community-notifications.css».
 * Được tham chiếu từ «NotificationBell.jsx», «NotificationsPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityNotificationInbox», «outside», «act», «filter», «menuAction».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * CommunityNotificationInbox.jsx · F00154 · docs/modules/M10.md. Khi effect chạy, đối chiếu A00073. Các thao tác có thể đi qua A00078, A00077, A00076, A00075.
 */
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, MessageCircle, ShieldCheck, MoreHorizontal, Trash2 } from 'lucide-react';
import { StateView } from './PortalUI.jsx';
import useCommunityLive from './useCommunityLive.js';
import { communityNotifications, notificationChanged, notificationDate, notificationLabels, notificationText } from '../services/community-notifications.js';
import '../styles/community-notifications.css';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!controller.signal.aborted», «[401,403,404].includes(error.status)||current.scope!==scope», «state.scope === scope».
 * Nhận «{ compact = false, onOpen, refreshToken = 0 }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [key, page, unread]», «useEffect [page, data]», «useEffect [menuOpen]».
 * Điểm gọi chính gồm «useNavigate», «useState», «useRef», «useCommunityLive», «catch», «then».
 * Các lời gọi cập nhật gồm «setRevision», «setState», «setPage».
 * Trả về cây giao diện cho React render.
 */
export default function CommunityNotificationInbox({ compact = false, onOpen, refreshToken = 0 }) {
  const navigate = useNavigate();
  /* Trạng thái «unread» được cập nhật qua «setUnread». K00098 · Nơi đặt lại gồm filter. */
  const [unread, setUnread] = useState(false);
  /* Trạng thái «page» · trang kết quả được cập nhật qua «setPage» trong «CommunityNotificationInbox». K00099 · Nơi đặt lại gồm act, filter. */
  const [page, setPage] = useState(0);
  /* Trạng thái «revision» được cập nhật qua «setRevision» trong «CommunityNotificationInbox». K00100 · Nơi đặt lại gồm act. */
  const [revision, setRevision] = useState(0);
  /* Trạng thái «state» được cập nhật qua «setState» trong «CommunityNotificationInbox». */
  const [state, setState] = useState({});
  /* Trạng thái «busy» được cập nhật qua «setBusy». K00102 · Nơi đặt lại gồm act. */
  const [busy, setBusy] = useState(null);
  /* Trạng thái «actionError» được cập nhật qua «setActionError». K00103 · Nơi đặt lại gồm act, filter. */
  const [actionError, setActionError] = useState('');
  /* Trạng thái «menuOpen» được cập nhật qua «setMenuOpen». K00104 · Nơi đặt lại gồm outside, menuAction. */
  const [menuOpen, setMenuOpen] = useState(false);
  /* Trạng thái «success» được cập nhật qua «setSuccess». K00105 · Nơi đặt lại gồm act. */
  const [success, setSuccess] = useState('');
  /* Giữ «menu» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const menu = useRef(null);
  /* Giữ «menuTrigger» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const menuTrigger = useRef(null);
  /* Giữ «inFlight» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const inFlight = useRef(false);
  const key = `${page}:${unread}:${revision}:${refreshToken}`;
  const scope = `${page}:${unread}`;
  useCommunityLive('notifications', () => setRevision(value => value + 1));
  /* Hiệu ứng liên quan đến «catch», «then», «communityNotifications.inbox» khi phụ thuộc thay đổi, gồm «key», «page», «unread». Hàm trả về phụ trách dọn dẹp. K00110 · Có nhánh dọn tài nguyên qua controller.abort. Đường gọi có thể tới A00073. */
  useEffect(() => {
    const controller = new AbortController();
    communityNotifications.inbox(page, unread, controller.signal).then(data => {
      if (!controller.signal.aborted) setState({ key, scope, data });
    }).catch(error => { if (!controller.signal.aborted) setState(current=>({...([401,403,404].includes(error.status)||current.scope!==scope?{}:current),key,error:error.message})); });
    return () => controller.abort();
  }, [key, page, unread]);
  const data = state.scope === scope ? state.data : null;
  /* Hiệu ứng liên quan đến «setPage» khi phụ thuộc thay đổi, gồm «page», «data». */
  useEffect(() => { if (page > 0 && data && !data.items.length) setPage(0); }, [page, data]);
  const error = state.key === key ? state.error : null;
  /* Hiệu ứng liên quan đến «setMenuOpen», «document.addEventListener», «document.removeEventListener» khi phụ thuộc thay đổi, gồm «menuOpen». Hàm trả về phụ trách dọn dẹp. K00112 · Có nhánh dọn tài nguyên qua document.removeEventListener. */
  useEffect(() => {
    if (!menuOpen) return;
    menu.current?.querySelector('.cn-options button:not(:disabled)')?.focus();
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «!menu.current?.contains(event.target)».
     * Nhận «event» · sự kiện từ bên gọi.
     * Điểm gọi chính gồm «menu.current.contains».
     * Các lời gọi cập nhật gồm «setMenuOpen».
     */
    const outside = event => { if (!menu.current?.contains(event.target)) setMenuOpen(false); };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [menuOpen]);
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «inFlight.current», «open», «id === 'delete-read'».
   * Nhận «id» · định danh, «open = false» từ bên gọi.
   * Điểm gọi chính gồm «communityNotifications.destination», «communityNotifications.deleteRead», «communityNotifications.readAll», «communityNotifications.read», «notificationChanged», «onOpen».
   * Các lời gọi cập nhật gồm «setBusy», «setActionError», «setSuccess», «setPage», «setRevision».
   * Xử lý lỗi qua «failure».
   * Điểm gọi trong mã gồm «menuAction».
   * H00400 nhận thao tác từ E00095, E00096.
   */
  async function act(id, open = false) {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(id);
    setActionError('');
    setSuccess('');
    try {
      const destination = open ? await communityNotifications.destination(id) : null;
      if (id === 'delete-read') {
        const deleted = await communityNotifications.deleteRead();
        setSuccess(deleted ? `Đã xóa ${deleted} thông báo đã đọc.` : 'Không có thông báo đã đọc để xóa.');
      } else if (id === 'all') await communityNotifications.readAll();
      else await communityNotifications.read(id);
      notificationChanged();
      if (open) {
        onOpen?.();
        navigate(destination);
      } else if ((unread || id === 'delete-read') && page > 0) setPage(0);
      else setRevision(value => value + 1);
    } catch (failure) { setActionError(failure.message); }
    finally { inFlight.current = false; setBusy(null); }
  }
  /*
   * Xử lý «filter» trong phạm vi cộng đồng · thông báo.
   * Nhận «value» từ bên gọi.
   * Các lời gọi cập nhật gồm «setUnread», «setPage», «setActionError».
   * H00401 nhận thao tác từ E00092, E00093.
   */
  function filter(value) { setUnread(value); setPage(0); setActionError(''); }
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
   * Nhận «action» từ bên gọi.
   * Điểm gọi chính gồm «menuTrigger.current.focus», «window.confirm», «act».
   * Các lời gọi cập nhật gồm «setMenuOpen».
   * H00402 nhận thao tác từ E00090, E00091.
   */
  function menuAction(action) {
    setMenuOpen(false);
    menuTrigger.current?.focus();
    if (action === 'delete-read' && !window.confirm('Xóa tất cả thông báo cộng đồng đã đọc? Thao tác này không thể khôi phục. Thông báo chưa đọc sẽ được giữ lại.')) return;
    act(action);
  }
  return <section className={`community-inbox${compact ? ' is-compact' : ''}`} aria-label="Thông báo cộng đồng">
    <header className="community-inbox-heading">
      <h2>Thông báo cộng đồng</h2>
      <div className="cn-menu" ref={menu} /* cập nhật qua setMenuOpen. E00087. */ onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false);
      }} /* cập nhật qua setMenuOpen. E00088. */ onKeyDown={event => {
        if (event.key === 'Escape' && menuOpen) { event.stopPropagation(); setMenuOpen(false); menuTrigger.current?.focus(); }
      }}>
        <button ref={menuTrigger} type="button" className="cn-action" aria-label="Tùy chọn thông báo" aria-expanded={menuOpen}
          disabled={busy !== null} /* «Tùy chọn thông báo» · khóa khi busy !== null · cập nhật qua setMenuOpen. E00089. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setMenuOpen(value => !value)}><MoreHorizontal size={22} aria-hidden="true" /></button>
        {menuOpen && <div className="cn-options">
          <button type="button" disabled={busy !== null || !data?.unreadCount} /* «Đọc tất cả» · khóa khi busy !== null || !data?.unreadCount · hiển thị phụ thuộc menuOpen · xét biểu thức tại chỗ · có thể gọi GET /api/community/notifications/{}/destination, DELETE /api/community/notifications/read · cập nhật qua setMenuOpen. E00090 → H00402. Đích có thể có A00078, A00077, A00076. */ onClick={() => menuAction('all')}><CheckCheck size={18} aria-hidden="true" />Đọc tất cả</button>
          <button type="button" disabled={busy !== null || !data} /* «Xóa tất cả thông báo đã đọc» · khóa khi busy !== null || !data · hiển thị phụ thuộc menuOpen · xét biểu thức tại chỗ · có thể gọi GET /api/community/notifications/{}/destination, DELETE /api/community/notifications/read · cập nhật qua setMenuOpen. E00091 → H00402. Đích có thể có A00078, A00077, A00076. */ onClick={() => menuAction('delete-read')}><Trash2 size={18} aria-hidden="true" />Xóa tất cả thông báo đã đọc</button>
        </div>}
      </div>
    </header>
    <div className="cn-filters" role="group" aria-label="Lọc thông báo cộng đồng">
      <button type="button" aria-pressed={!unread} /* «Tất cả» · cập nhật qua setUnread, setPage, setActionError. E00092 → H00401. */ onClick={() => filter(false)}>Tất cả</button>
      <button type="button" aria-pressed={unread} /* «Chưa đọc» · cập nhật qua setUnread, setPage, setActionError. E00093 → H00401. */ onClick={() => filter(true)}>Chưa đọc{data ? ` (${data.unreadCount})` : ''}</button>
    </div>
    {actionError && <p role="alert" className="cn-error">{actionError}</p>}
    {success && <p role="status" className="cn-success">{success}</p>}
    {error ? <StateView kind="error" message={error}><button type="button" className="cn-action" /* «Thử lại» · hiển thị phụ thuộc nhánh của error · cập nhật qua setRevision. E00094. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setRevision(value => value + 1)}>Thử lại</button></StateView>
      : !data ? <p className="cn-empty" role="status">Đang tải thông báo…</p> : <>
        {!data.items.length && <div className="cn-empty" role="status"><Bell size={25} aria-hidden="true" /><p>{unread ? 'Bạn đã đọc hết thông báo ở trang này.' : 'Chưa có thông báo cộng đồng ở trang này.'}</p></div>}
        <ul className="cn-list">{data.items.map(item => {
          const interaction = ['COMMENT', 'REPLY'].includes(item.kind);
          const Icon = interaction ? MessageCircle : ShieldCheck;
          return <li key={item.notificationId} className={item.read ? '' : 'is-unread'}>
            <button className="cn-open" type="button" disabled={busy !== null} /* khóa khi busy !== null · hiển thị phụ thuộc nhánh của !data · xét inFlight.current · có thể gọi GET /api/community/notifications/{}/destination, DELETE /api/community/notifications/read · cập nhật qua setBusy, setActionError, setSuccess. E00095 → H00400. Tra nơi truyền E00478. Đích có thể có A00078, A00077, A00076. */ onClick={() => act(item.notificationId, true)}>
              <span className={`cn-avatar${interaction ? '' : ' is-system'}`} aria-hidden="true">{interaction ? item.actor?.slice(0, 2).toUpperCase() : <Icon size={22} />}</span>
              <span className="cn-copy"><strong>{notificationLabels[item.kind]}</strong><span>{notificationText(item)}</span>
                {item.reason && <span className="cn-reason">{item.reason}</span>}
                <time dateTime={item.createdAt}>{notificationDate(item.createdAt)}</time>
              </span>
              {!item.read && <span className="cn-unread-dot" aria-label="Chưa đọc" />}
            </button>
            {!item.read && <button className="cn-read" type="button" disabled={busy !== null} /* khóa khi busy !== null · hiển thị phụ thuộc !item.read · xét inFlight.current · có thể gọi GET /api/community/notifications/{}/destination, DELETE /api/community/notifications/read · cập nhật qua setBusy, setActionError, setSuccess. E00096 → H00400. Tra nơi truyền E00478. Đích có thể có A00078, A00077, A00076. */ onClick={() => act(item.notificationId)}>
              {busy === item.notificationId ? 'Đang lưu…' : 'Đánh dấu đã đọc'}
            </button>}
          </li>;
        })}</ul>
        {(page > 0 || data.hasNext) && <nav className="cn-pagination" aria-label="Phân trang thông báo cộng đồng">
          <button type="button" disabled={!page || busy !== null} /* «Trang trước» · khóa khi !page || busy !== null · hiển thị phụ thuộc page > 0 || data.hasNext · cập nhật qua setPage. E00097. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setPage(value => value - 1)}>Trang trước</button>
          <span>Trang {page + 1}</span>
          <button type="button" disabled={!data.hasNext || busy !== null} /* «Trang sau» · khóa khi !data.hasNext || busy !== null · hiển thị phụ thuộc page > 0 || data.hasNext · cập nhật qua setPage. E00098. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setPage(value => value + 1)}>Trang sau</button>
        </nav>}
      </>}
  </section>;
}
