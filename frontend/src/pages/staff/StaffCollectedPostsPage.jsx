/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Màn hình hoặc route cho vận hành · tổng hợp.
 * Phụ thuộc nội bộ gồm «CollectedPostsFeed.jsx», «OperationsLink.jsx», «PortalUI.jsx», «useRealtime.js», «collected-posts.js».
 * Được tham chiếu từ «PortalScreens.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «StaffCollectedPostsPage», «refresh», «run», «scrape», «changeVisibility», «auth», «removePost».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * StaffCollectedPostsPage.jsx · F00520 · docs/modules/M08.md. Mở qua /staff/collected-posts, /admin/collected-posts. STAFF, ADMIN, ADMIN. Các thao tác có thể đi qua A00030, A00034, A00035, A00036.
 */
import Link from '../../components/OperationsLink.jsx';
import { useEffect, useRef, useState } from 'react';
import useRealtime from '../../hooks/useRealtime.js';

import { Check, Download, ExternalLink, RefreshCw, Trash2 } from 'lucide-react';
import { Modal } from '../../components/PortalUI.jsx';
import { collectedPostsApi } from '../../services/collected-posts.js';
import { CollectedFeed, CollectedPostCard, useCollectedFeed } from '../../components/CollectedPostsFeed.jsx';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «waiting», «busy === 'scrape'», «value».
 * Hook và phụ thuộc trực tiếp gồm «useEffect []».
 * Điểm gọi chính gồm «useState», «useRef», «useCollectedFeed», «includes», «useRealtime», «catch».
 * Các lời gọi cập nhật gồm «setError».
 * Trả về cây giao diện cho React render.
 */
export default function StaffCollectedPostsPage() {
  /* Trạng thái «url» · địa chỉ được cập nhật qua «setUrl». */
  const [url, setUrl] = useState('');
  /* Trạng thái «published» được cập nhật qua «setPublished». K03145 · Nơi đặt lại gồm scrape. */
  const [published, setPublished] = useState(false);
  /* Trạng thái «selected» được cập nhật qua «setSelected». K03146 · Nơi đặt lại gồm refresh. */
  const [selected, setSelected] = useState([]);
  /* Trạng thái «revision» được cập nhật qua «setRevision». K03147 · Nơi đặt lại gồm refresh. */
  const [revision, setRevision] = useState(0);
  /* Trạng thái «busy» được cập nhật qua «setBusy». K03148 · Nơi đặt lại gồm run. */
  const [busy, setBusy] = useState('');
  /* Trạng thái «error» được cập nhật qua «setError» trong «StaffCollectedPostsPage». K03149 · Nơi đặt lại gồm run. */
  const [error, setError] = useState('');
  /* Trạng thái «message» được cập nhật qua «setMessage». K03150 · Nơi đặt lại gồm run, scrape, changeVisibility. */
  const [message, setMessage] = useState('');
  /* Trạng thái «session» được cập nhật qua «setSession». K03151 · Nơi đặt lại gồm auth. */
  const [session, setSession] = useState(null);
  /* Trạng thái «deleting» được cập nhật qua «setDeleting». K03152 · Nơi đặt lại gồm removePost. */
  const [deleting, setDeleting] = useState(null);
  /* Giữ «action» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const action = useRef(null);
  const feed = useCollectedFeed({ staff: true, published, revision });
  const waiting = ['opening', 'waiting'].includes(session?.status);
  useEffect(() => () => action.current?.abort(), []);
  useRealtime(()=>{if(waiting)collectedPostsApi.auth('status').then(setSession).catch(err=>setError(err.message));},{types:['worker.session.updated'],enabled:waiting});

  /*
   * Đồng bộ hoặc cập nhật «refresh» trong phạm vi vận hành · tổng hợp.
   * Các lời gọi cập nhật gồm «setSelected», «setRevision».
   * Điểm gọi trong mã gồm «scrape», «changeVisibility», «removePost».
   * H02516 nhận thao tác từ E03492.
   */
  function refresh() { setSelected([]); setRevision(v => v + 1); }
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «action.current», «!controller.signal.aborted».
   * Nhận «name» · tên, «operation» từ bên gọi.
   * Điểm gọi chính gồm «operation».
   * Các lời gọi cập nhật gồm «setBusy», «setError», «setMessage».
   * Xử lý lỗi qua «err».
   * Điểm gọi trong mã gồm «scrape», «changeVisibility», «auth».
   * H02517 được tham chiếu từ scrape, changeVisibility.
   */
  async function run(name, operation) {
    if (action.current) return;
    const controller = new AbortController(); action.current = controller;
    setBusy(name); setError(''); setMessage('');
    try { await operation(controller.signal); }
    catch (err) { if (!controller.signal.aborted) setError(err.message); }
    finally { if (!controller.signal.aborted) setBusy(''); action.current = null; }
  }
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «signal.aborted».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «run», «collectedPostsApi.scrape», «url.trim», «result.warnings.join», «refresh».
   * Các lời gọi cập nhật gồm «setMessage», «setPublished».
   * H02518 nhận thao tác từ E03485.
   */
  function scrape(event) {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    event.preventDefault();
    run('scrape', async signal => {
      const result = await collectedPostsApi.scrape(url.trim(), signal);
      if (signal.aborted) return;
      setMessage(`Đã lưu ${result.imported} bài chờ đăng; bỏ qua ${result.skipped} bài trùng hoặc không hợp lệ. ${result.warnings.join(' ')}`);
      setPublished(false); refresh();
    });
  }
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «signal.aborted», «published».
   * Nhận «ids = [...selected]» từ bên gọi.
   * Điểm gọi chính gồm «run», «collectedPostsApi.publish», «refresh».
   * Các lời gọi cập nhật gồm «setMessage».
   * H02519 nhận thao tác từ E03491, E03494.
   */
  function changeVisibility(ids = [...selected]) {
    run('publish', async signal => {
      const count = await collectedPostsApi.publish(ids, !published, signal);
      if (signal.aborted) return;
      setMessage(published ? `Đã gỡ công khai ${count} bài.` : `Đã công khai ${count} bài trên trang Bài đăng tổng hợp.`);
      refresh();
    });
  }
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!signal.aborted».
   * Nhận «actionName» từ bên gọi.
   * Điểm gọi chính gồm «run», «collectedPostsApi.auth».
   * Các lời gọi cập nhật gồm «setSession».
   * H02520 nhận thao tác từ E03487, E03488.
   */
  function auth(actionName) {
    run('auth', async signal => { const status = await collectedPostsApi.auth(actionName, signal); if (!signal.aborted) setSession(status); });
  }
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «signal.aborted».
   * Điểm gọi chính gồm «run», «collectedPostsApi.remove», «refresh».
   * Các lời gọi cập nhật gồm «setDeleting», «setMessage».
   * H02521 nhận thao tác từ E03498.
   */
  function removePost() {
    run('delete', async signal => {
      await collectedPostsApi.remove(deleting.id, signal);
      if (signal.aborted) return;
      setDeleting(null); setMessage('Đã xóa bài khỏi danh sách và trang công khai.'); refresh();
    });
  }
  return <main className="collected-page collected-management">
    <div className="collected-heading"><div><span className="collected-eyebrow">THU THẬP · CHỌN LỌC · CÔNG KHAI</span><h1>Quản lý bài tổng hợp</h1><p>Thu thập bài trong 24 giờ gần nhất. Xem trước và chọn nội dung trước khi đăng.</p></div><Link className="collected-button" /* «Xem trang công khai» · Đích «/collected-posts». E03484. */ to="/collected-posts">Xem trang công khai <ExternalLink size={16} /></Link></div>
    <section className="collected-source-panel" aria-labelledby="source-title">
      <h2 id="source-title">Nguồn bài viết</h2>
      <form /* xét signal.aborted · có thể gọi POST /api/staff/collected-posts/scrape · cập nhật qua setMessage, setPublished. E03485 → H02518. Đích có thể có A00030. */ onSubmit={scrape}>
        <label htmlFor="collected-group">Đường dẫn nhóm Facebook</label>
        <div className="collected-input-row">
          <input id="collected-group" type="url" required maxLength={512} pattern="https://(www\.|m\.)?facebook\.com/groups/[A-Za-z0-9._\-]+/?(\?[^#]*)?" value={url} /* khóa khi !!busy · cập nhật qua setUrl. E03486. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setUrl(e.target.value)} placeholder="https://www.facebook.com/groups/ten-nhom" aria-describedby="collected-session-help" disabled={!!busy} />
          <button /* Gửi biểu mẫu bao ngoài qua scrape. Nút bị khóa khi !!busy || waiting. Tra E03485 tại biểu mẫu. */ className="collected-button primary" disabled={!!busy || waiting} type="submit"><Download size={17} />{busy === 'scrape' ? 'Đang thu thập…' : 'Thu thập bài viết'}</button>
          <button type="button" className="collected-button" disabled={!!busy} /* khóa khi !!busy · xét !signal.aborted · cập nhật qua setSession. E03487 → H02520. Đích có thể có A00034, A00035, A00036. */ onClick={() => auth(waiting ? 'cancel' : 'login')}>{waiting ? 'Hủy đăng nhập' : 'Đăng nhập Facebook'}</button>
          {waiting && <button type="button" className="collected-button" disabled={!!busy} /* «Kiểm tra đăng nhập» · khóa khi !!busy · hiển thị phụ thuộc waiting · xét !signal.aborted · cập nhật qua setSession. E03488 → H02520. Đích có thể có A00034, A00035, A00036. */ onClick={() => auth('status')}><RefreshCw size={17} />Kiểm tra đăng nhập</button>}
        </div>
      </form>
      <p id="collected-session-help" className="collected-session-help">Phiên Facebook được lưu và cửa sổ đăng nhập được mở trên máy chạy Python.</p>
      {session && <p className="collected-session-status" role="status">{session.message}{session.status === 'authenticated' && ' Bạn có thể thu thập bài viết.'}</p>}
    </section>
    {error && <div className="collected-feedback error" role="alert">{error}</div>}
    {message && <div className="collected-feedback success" role="status">{message}</div>}
    {busy === 'scrape' && <p role="status">Đang đọc bài viết từ Facebook, có thể mất tối đa 3 phút. Bài đã lưu vẫn được giữ khi tải lại trang.</p>}
    <div className="collected-toolbar">
      <div className="collected-tabs" role="group" aria-label="Trạng thái bài viết">{[false, true].map(value => <button type="button" key={String(value)} aria-pressed={published === value} disabled={!!busy} /* khóa khi !!busy · cập nhật qua setPublished, setSelected. E03489. */ onClick={() => { setPublished(value); setSelected([]); }}>{value ? 'Đã công khai' : 'Chờ đăng'}</button>)}</div>
      {!!feed.posts.length && <div className="collected-selection"><label><input type="checkbox" disabled={!!busy} checked={feed.posts.slice(0, 100).every(p => selected.includes(p.id))} /* khóa khi !!busy · hiển thị phụ thuộc !!feed.posts.length · cập nhật qua setSelected. E03490. */ onChange={e => setSelected(e.target.checked ? feed.posts.slice(0, 100).map(p => p.id) : [])} />Chọn bài đã tải (tối đa 100)</label><button className={`collected-button ${published ? '' : 'primary'}`} type="button" disabled={!!busy || !selected.length} /* khóa khi !!busy || !selected.length · hiển thị phụ thuộc !!feed.posts.length · xét signal.aborted · cập nhật qua setMessage. E03491 → H02519. Đích có thể có A00031, A00032. */ onClick={() => changeVisibility()}><Check size={16} />{busy === 'publish' ? 'Đang lưu…' : `${published ? 'Gỡ công khai' : 'Đăng công khai'} (${selected.length})`}</button></div>}
      <button type="button" className="collected-button" disabled={!!busy || feed.loading} /* «Làm mới» · khóa khi !!busy || feed.loading · cập nhật qua setSelected, setRevision. E03492 → H02516. */ onClick={refresh}><RefreshCw size={16} />Làm mới</button>
    </div>
    <CollectedFeed feed={feed} renderPost={post => <CollectedPostCard key={post.id} post={post}><label className="collected-select-post"><input type="checkbox" aria-label={`Chọn bài của ${post.author}`} disabled={!!busy || (!selected.includes(post.id) && selected.length >= 100)} checked={selected.includes(post.id)} /* khóa khi !!busy || (!selected.includes(post.id) && selected.length >= 100) · cập nhật qua setSelected. E03493. */ onChange={e => setSelected(old => e.target.checked ? [...old, post.id] : old.filter(id => id !== post.id))} />Chọn</label><button className="collected-button" type="button" disabled={!!busy} /* khóa khi !!busy · xét signal.aborted · cập nhật qua setMessage. E03494 → H02519. Đích có thể có A00031, A00032. */ onClick={() => changeVisibility([post.id])}>{published ? 'Gỡ công khai' : 'Đăng bài'}</button><button className="collected-button danger" type="button" disabled={!!busy} /* «Xóa» · khóa khi !!busy · cập nhật qua setDeleting. E03495. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setDeleting(post)}><Trash2 size={16} />Xóa</button></CollectedPostCard>} />
    {deleting && <Modal className="collected-dialog collected-delete-dialog" title="Xóa bài viết?" /* «Xóa bài viết?» · hiển thị phụ thuộc deleting · cập nhật qua setDeleting. E03496. */ onClose={() => { if (busy !== 'delete') setDeleting(null); }}><div className="collected-dialog-body"><p>Xóa bài của <strong>{deleting.author}</strong> khỏi danh sách{deleting.published ? ' và trang công khai' : ''}? Bài đã xóa sẽ không tự xuất hiện lại khi thu thập.</p>{error && <p role="alert">{error}</p>}<div className="collected-actions"><button type="button" className="collected-button" disabled={!!busy} /* «Giữ lại» · khóa khi !!busy · hiển thị phụ thuộc deleting · cập nhật qua setDeleting. E03497. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setDeleting(null)}>Giữ lại</button><button type="button" className="collected-button danger" disabled={!!busy} /* khóa khi !!busy · hiển thị phụ thuộc deleting · xét signal.aborted · có thể gọi DELETE /api/staff/collected-posts/{} · cập nhật qua setDeleting, setMessage. E03498 → H02521. Đích có thể có A00033. */ onClick={removePost}>{busy === 'delete' ? 'Đang xóa…' : 'Xóa bài viết'}</button></div></div></Modal>}
  </main>;
}
