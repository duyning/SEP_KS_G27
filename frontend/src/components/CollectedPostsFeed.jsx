/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Cung cấp thành phần giao diện xử lý tổng hợp.
 * Phụ thuộc nội bộ gồm «PortalUI.jsx», «collected-posts.js», «collected-posts.css».
 * Được tham chiếu từ «CollectedPostsPage.jsx», «StaffCollectedPostsPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «useCollectedFeed», «loadMore», «PostImage», «CollectedPostCard», «check», «CollectedGallery», «CollectedFeed».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * CollectedPostsFeed.jsx · F00147 · docs/modules/M08.md. Khi effect chạy, đối chiếu A00029, A00028.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Newspaper } from 'lucide-react';
import { Modal } from './PortalUI.jsx';
import { collectedPostsApi } from '../services/collected-posts.js';
import '../styles/collected-posts.css';

/*
 * Điểm gọi chính gồm «useState», «useRef», «next.current».
 * Nhận «{ staff = false, published = false, revision = 0 } = {}» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useCallback []», «useEffect [staff, published, revision]».
 * Các lời gọi cập nhật gồm «setState».
 * H00377 được tham chiếu từ CollectedPostsPage, StaffCollectedPostsPage.
 */
export function useCollectedFeed({ staff = false, published = false, revision = 0 } = {}) {
  /* Trạng thái «state» được cập nhật qua «setState» trong «useCollectedFeed». K00061 · Nơi đặt lại gồm useCollectedFeed. */
  const [state, setState] = useState({ posts: [], loading: true, error: '', more: false });
  /* Giữ «next» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const next = useRef(() => {});
  /* Giữ tham chiếu hàm «loadMore» với danh sách phụ thuộc rỗng. */
  /* Điểm gọi chính gồm «next.current». */
  const loadMore = useCallback(() => next.current(), []);
  /* Hiệu ứng liên quan đến «setState», «collectedPostsApi.feed», «values» khi phụ thuộc thay đổi, gồm «staff», «published», «revision». Hàm trả về phụ trách dọn dẹp. K00064 · Có nhánh dọn tài nguyên qua controller.abort. Đường gọi có thể tới A00029, A00028. */
  useEffect(() => {
    const controller = new AbortController();
    let busy = false, done = false, before = null;
    setState({ posts: [], loading: true, error: '', more: false });
    next.current = async () => {
      if (busy || done || controller.signal.aborted) return;
      busy = true;
      setState(old => ({ ...old, loading: true, error: '' }));
      try {
        const data = await collectedPostsApi.feed({ staff, published, before, signal: controller.signal });
        if (controller.signal.aborted) return;
        before = data.nextCursor;
        done = before === null;
        setState(old => ({ posts: [...new Map([...old.posts, ...data.posts].map(p => [p.id, p])).values()], loading: false, error: '', more: !done }));
      } catch (error) {
        if (!controller.signal.aborted) setState(old => ({ ...old, loading: false, error: error.message }));
      } finally { busy = false; }
    };
    next.current();
    return () => controller.abort();
  }, [staff, published, revision]);
  return { ...state, loadMore };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «failed».
 * Nhận «{ src, author, index }» từ bên gọi.
 * Điểm gọi chính gồm «useState».
 */
function PostImage({ src, author, index }) {
  /* Trạng thái «failed» được cập nhật qua «setFailed». */
  const [failed, setFailed] = useState(false);
  return failed ? <div className="collected-image-fallback" role="img" aria-label={`Ảnh ${index + 1} không khả dụng`}>Ảnh từ nguồn hiện không tải được</div>
    : <div className="collected-photo">
      <img className="collected-photo-backdrop" src={src} alt="" aria-hidden="true" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
      <img className="collected-photo-original" src={src} alt={`Ảnh ${index + 1} trong bài của ${author}`} loading="lazy" decoding="async" referrerPolicy="no-referrer" /* hiển thị phụ thuộc nhánh của failed · cập nhật qua setFailed. E00057. Setter cục bộ, xem effect khi giá trị đổi. */ onError={() => setFailed(true)} />
    </div>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «typeof ResizeObserver === 'undefined'», «children», «post.images.length».
 * Nhận «{ post, children }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [post.caption, post.images.length]».
 * Điểm gọi chính gồm «useState», «useRef», «check», «document.fonts.ready.then», «observer.observe», «toUpperCase».
 * Trả về cây giao diện cho React render.
 */
export function CollectedPostCard({ post, children }) {
  /* Trạng thái «open» được cập nhật qua «setOpen». K00066 · Ban đầu false. true là đang mở, false là đang đóng. */
  const [open, setOpen] = useState(false);
  /* Trạng thái «overflow» được cập nhật qua «setOverflow». K00067 · Nơi đặt lại gồm check. */
  const [overflow, setOverflow] = useState(false);
  /* Giữ «caption» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const caption = useRef(null);
  /* Hiệu ứng liên quan đến «setOverflow», «check» khi phụ thuộc thay đổi, gồm «post.caption», «post.images.length». Hàm trả về phụ trách dọn dẹp. K00069 · Có nhánh dọn tài nguyên qua observer?.disconnect. */
  useEffect(() => {
    const element = caption.current;
    let active = true;
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «active».
     * Các lời gọi cập nhật gồm «setOverflow».
     * Điểm gọi trong mã gồm «CollectedPostCard».
     * H00381 được tham chiếu từ CollectedPostCard.
     */
    const check = () => { if (active) setOverflow(element.scrollHeight > element.clientHeight + 1); };
    check();
    document.fonts?.ready.then(check);
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(check);
    observer?.observe(element);
    return () => { active = false; observer?.disconnect(); };
  }, [post.caption, post.images.length]);
  return <><article className={`collected-card${children ? ' has-actions' : ''}${post.images.length ? '' : ' collected-text-only'}`}>
    <header className="collected-post-header"><span className="collected-avatar" aria-hidden="true">{post.author.slice(0, 1).toUpperCase()}</span><div><h2>{post.author}</h2><time dateTime={post.sourcePublishedAt}>{new Date(post.sourcePublishedAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}</time></div><span className="collected-source">Facebook</span></header>
    {children && <div className="collected-card-actions">{children}</div>}
    <p ref={caption} className="collected-caption collected-caption-preview">{post.caption || 'Bài đăng chỉ có hình ảnh.'}</p>
    <div className="collected-read-more">{overflow && <button className="collected-text-button" type="button" aria-haspopup="dialog" /* «Xem thêm nội dung» · hiển thị phụ thuộc overflow · cập nhật qua setOpen. E00058. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setOpen(true)}>Xem thêm nội dung</button>}</div>
    <CollectedGallery images={post.images} author={post.author} />
    <footer><span>Nội dung tổng hợp từ nhóm Facebook</span><a /* «Xem bài gốc» · Đích theo href. E00059. */ href={post.sourceUrl} target="_blank" rel="noopener noreferrer">Xem bài gốc <ExternalLink size={15} aria-hidden="true" /></a></footer>
  </article>{open && <Modal className="collected-dialog" title={`Bài viết của ${post.author}`} /* hiển thị phụ thuộc open · cập nhật qua setOpen. E00060. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setOpen(false)}>
    <div className="collected-dialog-body"><p className="collected-caption">{post.caption}</p><CollectedGallery images={post.images} author={post.author} /><a className="collected-button" /* «Xem bài gốc» · Đích theo href · hiển thị phụ thuộc open. E00061. */ href={post.sourceUrl} target="_blank" rel="noopener noreferrer">Xem bài gốc <ExternalLink size={16} /></a></div>
  </Modal>}</>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!images.length».
 * Nhận «{ images, author }» từ bên gọi.
 * Điểm gọi chính gồm «useState».
 * Trả về cây giao diện cho React render.
 */
function CollectedGallery({ images, author }) {
  /* Trạng thái «index» được cập nhật qua «setIndex». */
  const [index, setIndex] = useState(0);
  const active = Math.min(index, Math.max(0, images.length - 1));
  if (!images.length) return null;
  return <div className="collected-gallery" role="group" aria-label={`Bộ ảnh của ${author}`}>
    <PostImage key={images[active]} src={images[active]} author={author} index={active} />
    {images.length > 1 && <><button className="collected-gallery-prev" type="button" aria-label="Ảnh trước" /* «Ảnh trước» · hiển thị phụ thuộc images.length > 1 · cập nhật qua setIndex. E00062. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setIndex((active - 1 + images.length) % images.length)}><ChevronLeft size={20} /></button><button className="collected-gallery-next" type="button" aria-label="Ảnh tiếp theo" /* «Ảnh tiếp theo» · hiển thị phụ thuộc images.length > 1 · cập nhật qua setIndex. E00063. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setIndex((active + 1) % images.length)}><ChevronRight size={20} /></button><span className="collected-gallery-count" aria-live="polite">{active + 1} / {images.length}</span></>}
  </div>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!more || loading || error || !('IntersectionObserver' in window)», «sentinel.current», «renderPost».
 * Nhận «{ feed, renderPost }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [loading, error, more, loadMore]».
 * Điểm gọi chính gồm «useRef», «observer.observe», «posts.map», «renderPost».
 * Trả về cây giao diện cho React render.
 */
export function CollectedFeed({ feed, renderPost }) {
  /* Giữ «sentinel» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const sentinel = useRef(null);
  const { loading, error, more, loadMore, posts } = feed;
  /* Hiệu ứng liên quan đến «entries.some», «loadMore», «observer.observe» khi phụ thuộc thay đổi, gồm «loading», «error», «more», «loadMore». Hàm trả về phụ trách dọn dẹp. K00072 · Có nhánh dọn tài nguyên qua observer.disconnect. */
  useEffect(() => {
    if (!more || loading || error || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) loadMore(); }, { rootMargin: '400px' });
    if (sentinel.current) observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [loading, error, more, loadMore]);
  return <>
    <div className="collected-list" aria-busy={loading}>{posts.map(post => renderPost ? renderPost(post) : <CollectedPostCard key={post.id} post={post} />)}</div>
    {error && <div className="collected-feedback" role="alert"><p>{error}</p><button type="button" className="collected-button" /* «Thử lại» · hiển thị phụ thuộc error. E00064 → H00378. */ onClick={loadMore}>Thử lại</button></div>}
    {loading && <p className="collected-feedback" role="status">Đang tải bài viết…</p>}
    {!loading && !error && !posts.length && <div className="collected-empty"><Newspaper size={40} aria-hidden="true" /><h2>Chưa có bài viết</h2><p>Các bài được chọn và công khai sẽ xuất hiện tại đây.</p></div>}
    <div ref={sentinel} className="collected-sentinel">{more && !loading && !error && <button type="button" className="collected-button" /* «Tải thêm bài viết» · hiển thị phụ thuộc more && !loading && !error. E00065 → H00378. */ onClick={loadMore}>Tải thêm bài viết</button>}</div>
    {!more && !!posts.length && !loading && !error && <p className="collected-feedback">Bạn đã xem hết các bài hiện có.</p>}
  </>;
}
