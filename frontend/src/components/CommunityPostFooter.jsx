/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Cung cấp thành phần giao diện xử lý cộng đồng · bài đăng.
 * Phụ thuộc nội bộ gồm «CommunityPostComments.jsx», «PortalUI.jsx», «useCommunityLive.js», «AuthContext.jsx», «community.js».
 * Được tham chiếu từ «CommunityPrototype.jsx», «CommunityReportsPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityPostFooter», «outside», «escape», «copy».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * CommunityPostFooter.jsx · F00160 · docs/modules/M08.md.
 */
import { useEffect, useId, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Copy, Flag, Link as LinkIcon, Megaphone, MessageCircle, MoreHorizontal, RotateCw, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from './PortalUI.jsx';
import Comments from './CommunityPostComments.jsx';
import AdvertisementPurchaseModal from './ads/AdvertisementPurchaseModal.jsx';
import { getOwnerAdActionMeta } from './advertising/AdvertisementTierConfig.js';
import { canReportCommunityPost, isOwnCommunityPost } from '../services/community.js';
import { communityApi } from '../services/community.js';
import useCommunityLive from './useCommunityLive.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!controller.signal.aborted», «focus?.commentId», «!menuOpen».
 * Nhận «{ post, deleting, onDelete, onReport, preview = false, focus = null, reported = false }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [post.id, owner]», «useEffect [focus?.commentId]», «useEffect [post.commentCount]».
 * Điểm gọi chính gồm «useAuth», «useToast», «useState», «useRef», «useId», «isOwnCommunityPost».
 * Các lời gọi cập nhật gồm «setCount», «setExpanded».
 * Trả về cây giao diện cho React render.
 */
export default function CommunityPostFooter({ post, deleting, onDelete, onReport, preview = false, focus = null, reported = false }) {
  const { user } = useAuth();
  const notify = useToast();
  const navigate = useNavigate();
  const ownerAdMeta = getOwnerAdActionMeta(post);
  /* Trạng thái «expanded» được cập nhật qua «setExpanded» trong «CommunityPostFooter». K00185 · Ban đầu false. true là mở rộng, false là thu gọn. */
  const [expanded, setExpanded] = useState(false);
  /* Trạng thái «menuOpen» được cập nhật qua «setMenuOpen». K00186 · Nơi đặt lại gồm outside, escape, copy. */
  const [menuOpen, setMenuOpen] = useState(false);
  const [purchaseMode, setPurchaseMode] = useState(null);
  /* Trạng thái «count» được cập nhật qua «setCount» trong «CommunityPostFooter». */
  const [count, setCount] = useState(post.commentCount);
  /* Giữ «menuRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const menuRef = useRef(null);
  /* Giữ «countRequest» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const countRequest = useRef(null);
  /* Giữ «trigger» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const trigger = useRef(null);
  const panelId = useId();
  const menuId = useId();
  const approved = post.status === 'APPROVED';
  const owner = isOwnCommunityPost(post, user);
  const canPromote = !preview && approved && owner;
  useEffect(() => () => countRequest.current?.abort(), [post.id, owner]);
  useCommunityLive('comments', () => {
    countRequest.current?.abort();
    const controller = new AbortController(); countRequest.current = controller;
    communityApi.feedPost(post.id, owner, controller.signal).then(value => {
      if (!controller.signal.aborted) setCount(value.commentCount);
    }).catch(() => {});
  }, post.id);
  /* Hiệu ứng liên quan đến «setExpanded» khi phụ thuộc thay đổi, gồm «focus.commentId». */
  useEffect(() => { if (focus?.commentId) setExpanded(true); }, [focus?.commentId]);
  /* Hiệu ứng liên quan đến «setCount» khi phụ thuộc thay đổi, gồm «post.commentCount». */
  useEffect(() => setCount(post.commentCount), [post.commentCount]);
  /* Hiệu ứng liên quan đến «setMenuOpen», «event.preventDefault», «document.addEventListener» khi phụ thuộc thay đổi, gồm «menuOpen». Hàm trả về phụ trách dọn dẹp. K00197 · Có nhánh dọn tài nguyên qua document.removeEventListener. */
  useEffect(() => {
    if (!menuOpen) return;
    menuRef.current?.querySelector('.community-post-options-panel button:not(:disabled)')?.focus();
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «!menuRef.current?.contains(event.target)».
     * Nhận «event» · sự kiện từ bên gọi.
     * Điểm gọi chính gồm «menuRef.current.contains».
     * Các lời gọi cập nhật gồm «setMenuOpen».
     */
    const outside = event => { if (!menuRef.current?.contains(event.target)) setMenuOpen(false); };
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «event.key === 'Escape'».
     * Nhận «event» · sự kiện từ bên gọi.
     * Điểm gọi chính gồm «event.preventDefault», «trigger.current.focus».
     * Các lời gọi cập nhật gồm «setMenuOpen».
     */
    const escape = event => {
      if (event.key === 'Escape') { event.preventDefault(); setMenuOpen(false); trigger.current?.focus(); }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, [menuOpen]);
  /*
   * Điểm gọi chính gồm «trigger.current.focus», «navigator.clipboard.writeText», «notify».
   * Nhận «value», «message» từ bên gọi.
   * Các lời gọi cập nhật gồm «setMenuOpen».
   * Xử lý lỗi qua «catch».
   * H00445 nhận thao tác từ E00162, E00163.
   */
  const copy = async (value, message) => {
    setMenuOpen(false);
    trigger.current?.focus();
    try { await navigator.clipboard.writeText(value); notify?.(message, 'success'); }
    catch { notify?.('Không thể sao chép. Vui lòng thử lại.', 'error'); }
  };
  return <>
    <footer className="community-feed-card-footer">
      {preview ? <span className="community-comment-toggle"><MessageCircle size={20} aria-hidden="true" />{count} bình luận</span> :
      <button type="button" className="community-comment-toggle" aria-expanded={expanded} aria-controls={panelId}
        disabled={!approved} title={!approved ? 'Bình luận khả dụng sau khi bài được duyệt' : undefined}
        /* khóa khi !approved · hiển thị phụ thuộc nhánh của preview · cập nhật qua setExpanded. E00160. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setExpanded(value => !value)}>
        <MessageCircle size={20} aria-hidden="true" /><span>{count} bình luận</span>
      </button>}
      <div className="community-post-footer-actions">
        {canPromote && ownerAdMeta.canRenew && (
          <button
            type="button"
            className="community-post-promote-btn is-renew"
            onClick={() => setPurchaseMode('RENEW')}
          >
            <RotateCw size={16} aria-hidden="true" />
            <span>Gia hạn gói</span>
          </button>
        )}
        {canPromote && (
          <button
            type="button"
            className="community-post-promote-btn"
            onClick={() => {
              if (ownerAdMeta.mode === 'manage') navigate('/my-advertisements');
              else setPurchaseMode('CREATE');
            }}
          >
            <Megaphone size={16} aria-hidden="true" />
            <span>{ownerAdMeta.label || 'Quảng cáo bài viết'}</span>
          </button>
        )}
        <div className="community-post-options" ref={menuRef}>
          <button type="button" ref={trigger} className="community-post-options-trigger" aria-label={`Tùy chọn bài viết ${post.title}`}
            aria-expanded={menuOpen} aria-controls={menuId} /* cập nhật qua setMenuOpen. E00161. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setMenuOpen(value => !value)}><MoreHorizontal size={22} aria-hidden="true" /></button>
          {menuOpen && <div className="community-post-options-panel" id={menuId}>
            <button type="button" disabled={!post.authorPhone} /* «Sao chép số điện thoại» · khóa khi !post.authorPhone · hiển thị phụ thuộc menuOpen · cập nhật qua setMenuOpen. E00162 → H00445. */ onClick={() => copy(post.authorPhone, 'Đã sao chép số điện thoại')}>
              <Copy size={17} aria-hidden="true" /> Sao chép số điện thoại
            </button>
            <button type="button" disabled={!approved} /* «Sao chép liên kết bài viết» · khóa khi !approved · hiển thị phụ thuộc menuOpen · cập nhật qua setMenuOpen. E00163 → H00445. */ onClick={() => copy(`${window.location.origin}/community#post-${post.id}`, 'Đã sao chép liên kết bài viết')}>
              <LinkIcon size={17} aria-hidden="true" /> Sao chép liên kết bài viết
            </button>
            {!preview && approved && !owner && post.authorId && (
              <Link /* «Nhắn tin cho tác giả» · Đích theo to · hiển thị phụ thuộc !preview && approved && !owner && post.authorId. E00164. */ to={`/messages?recipient=${post.authorId}&post=${post.id}`} /* «Nhắn tin cho tác giả» · hiển thị phụ thuộc !preview && approved && !owner && post.authorId · cập nhật qua setMenuOpen. E00165. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setMenuOpen(false)}>
                <MessageCircle size={17} aria-hidden="true" /> Nhắn tin cho tác giả
              </Link>
            )}
            {onReport && canReportCommunityPost(post, user) && ((post.reportedByMe || reported) ? <button /* Nút luôn bị khóa trong nhánh này và chỉ biểu thị trạng thái. */ type="button" disabled>
              <Flag size={17} aria-hidden="true" /> Đã báo cáo bài viết
            </button> : <button type="button" /* «Báo cáo bài viết» · hiển thị phụ thuộc nhánh của post.reportedByMe || reported · cập nhật qua setMenuOpen. E00166. Tra nơi truyền E00192. */ onClick={() => {
              setMenuOpen(false);
              trigger.current?.focus();
              onReport(post);
            }}><Flag size={17} aria-hidden="true" /> Báo cáo bài viết</button>)}
            {owner && onDelete && <button type="button" className="community-post-delete-option" disabled={deleting} /* «Xóa bài viết» · khóa khi deleting · hiển thị phụ thuộc owner && onDelete · cập nhật qua setMenuOpen. E00167. Tra nơi truyền E00191, E03196. */ onClick={() => {
              setMenuOpen(false);
              trigger.current?.focus();
              onDelete();
            }}><Trash2 size={17} aria-hidden="true" /> Xóa bài viết</button>}
          </div>}
        </div>
      </div>
    </footer>
    {expanded && approved && <Comments key={focus?.commentId || 'comments'} postId={post.id} postAuthorId={post.authorId} panelId={panelId} user={user} /* hiển thị phụ thuộc expanded && approved · cập nhật qua setCount. E00168. Setter cục bộ, xem effect khi giá trị đổi. */ onCount={setCount} focus={focus} />}
    {purchaseMode && canPromote && (
      <AdvertisementPurchaseModal
        open
        mode={purchaseMode}
        onClose={() => setPurchaseMode(null)}
        targetType="COMMUNITY_POST"
        targetId={post.id}
        targetTitle={post.title}
        targetSubtitle={post.typeLabel || 'Bài viết cộng đồng'}
        manageLink="/my-advertisements"
        onCompleted={() => {
          window.dispatchEvent(new CustomEvent('hlrcs:community-live', { detail: { type: 'posts', postId: post.id } }));
        }}
      />
    )}
  </>;
}
