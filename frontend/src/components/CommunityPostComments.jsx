import { createContext, useContext, useEffect, useLayoutEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Reply, CornerDownRight, MoreHorizontal, Trash2, Flag, Eye, EyeOff, AlertTriangle } from 'lucide-react';
import { Modal, useToast } from './PortalUI.jsx';
import CommunityCommentReportDialog from './CommunityCommentReportDialog.jsx';
import CommunityCommentHistoryDialog from './CommunityCommentHistoryDialog.jsx';
import { communityApi } from '../services/community.js';
import { commentTree, loadReplyThread } from '../services/comment-tree.js';
import useCommunityLive from './useCommunityLive.js';
const FocusedComment = createContext(null);
const CommentReview = createContext(null);
const PostAuthor = createContext(null);
const ignoreCount = () => {};

function useCommentPage(postId, parentId, page, revision, enabled, onCount) {
  const review = useContext(CommentReview);
  const api = review?.api || communityApi;
  const [liveRevision, setLiveRevision] = useState(0);
  useCommunityLive('comments', () => { if (enabled) setLiveRevision(value => value + 1); }, postId);
  const [state, setState] = useState({ loading: true, result: null, error: '' });
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    const scope = `${postId}:${parentId}:${page}`;
    setState(current => ({ loading: !(current.scope === scope && current.result), result: current.scope === scope ? current.result : null, error: '', scope }));
    const task = parentId == null ? api.comments(postId, page, controller.signal)
      : loadReplyThread(api, postId, parentId, controller.signal);
    task.then(result => {
      if (controller.signal.aborted) return;
      onCount(result.commentCount);
      setState({ loading: false, result, error: '', scope });
    }).catch(error => { if (!controller.signal.aborted) setState(current => ({ ...current, loading: false, result: error.status === 404 ? null : current.result, error: error.message })); });
    return () => controller.abort();
  }, [postId, parentId, page, revision, liveRevision, enabled, onCount, api]);
  return [state, setState];
}

export default function CommunityPostComments({review = null, postAuthorId = null, ...props}) {
  return <CommentReview.Provider value={review}><PostAuthor.Provider value={postAuthorId}><CommentList {...props}/></PostAuthor.Provider></CommentReview.Provider>;
}

function CommentList({ postId, panelId, user, onCount = ignoreCount, focus = null }) {
  const review = useContext(CommentReview);
  const postAuthorId = useContext(PostAuthor);
  const isPostOwner = Boolean(user?.userId && postAuthorId && user.userId === postAuthorId);
  const collapseAuthorHidden = isPostOwner && !review && user?.role !== 'ADMIN';
  const [page, setPage] = useState(focus?.page || 0);
  const [revision, setRevision] = useState(0);
  const [showHidden, setShowHidden] = useState(false);
  const [state, setState] = useCommentPage(postId, null, page, revision, true, onCount);
  useEffect(() => {
    if (state.result && page >= Math.max(1, state.result.totalPages)) setPage(Math.max(0, state.result.totalPages - 1));
  }, [page, state.result?.totalPages]);
  const allComments = state.result?.content || [];
  const visibleComments = collapseAuthorHidden ? allComments.filter(item => !item.hiddenByPostAuthor) : allComments;
  const hiddenComments = collapseAuthorHidden ? allComments.filter(item => item.hiddenByPostAuthor) : [];
  useEffect(() => {
    if (focus?.rootId && hiddenComments.some(item => item.id === focus.rootId)) setShowHidden(true);
  }, [focus?.rootId, hiddenComments.length]);
  const deleted = root => {
    if (root && state.result?.content.length === 1 && page > 0) setPage(value => value - 1);
    setRevision(value => value + 1);
  };
  const updateRoot = updated => setState(current => ({ ...current,
    result: { ...current.result, content: current.result.content.map(item => item.id === updated.id ? updated : item) } }));
  const create = async (content, signal) => {
    await communityApi.addComment(postId, content, signal);
    if (signal.aborted) return;
    setPage(Math.floor((state.result?.totalElements || 0) / 20));
    setRevision(value => value + 1);
  };
  return <FocusedComment.Provider value={focus?.commentId}><section id={panelId} className="community-comments" aria-label="Bình luận bài viết">
    <h3>Bình luận</h3>
    <LoadFeedback state={state} onRetry={() => setRevision(value => value + 1)} />
    {state.result && <>
      {!visibleComments.length && !hiddenComments.length && <p>Chưa có bình luận nào.</p>}
      {!visibleComments.length && hiddenComments.length > 0 && <p className="community-comments-clean-note">Không có bình luận công khai nào.</p>}
      {visibleComments.length > 0 && <ul className="community-comments-list">{visibleComments.map(comment => <CommentThread key={comment.id}
        postId={postId} comment={comment} user={user} onCount={onCount} onRootUpdate={updateRoot} onDelete={deleted}
        initiallyOpen={comment.id === focus?.rootId && comment.id !== focus?.commentId} />)}</ul>}
      {hiddenComments.length > 0 && <div className="community-hidden-comments-section">
        <button type="button" className="community-hidden-comments-toggle" aria-expanded={showHidden} onClick={() => setShowHidden(value => !value)}>
          {showHidden ? <Eye size={15} aria-hidden="true" /> : <EyeOff size={15} aria-hidden="true" />}
          {showHidden ? `Thu gọn ${hiddenComments.length} bình luận đã ẩn` : `Xem ${hiddenComments.length} bình luận đã ẩn`}
        </button>
        {showHidden && <ul className="community-comments-list community-hidden-comments-list">{hiddenComments.map(comment => <CommentThread key={comment.id}
          postId={postId} comment={comment} user={user} onCount={onCount} onRootUpdate={updateRoot} onDelete={deleted}
          initiallyOpen={comment.id === focus?.rootId && comment.id !== focus?.commentId} />)}</ul>}
      </div>}
      <Pagination result={state.result} page={page} onPage={setPage} label="Trang bình luận" />
    </>}
    {!review && (user ? <CommentForm key={user.userId} label="Viết bình luận" submitLabel="Gửi bình luận" disabled={state.loading || !state.result}
      onSubmit={create} /> : <p><Link to="/login">Đăng nhập</Link> để viết bình luận.</p>)}
  </section></FocusedComment.Provider>;
}

function CommentThread({ postId, comment, user, onCount, onRootUpdate, onDelete, initiallyOpen = false }) {
  const [open, setOpen] = useState(initiallyOpen);
  const [target, setTarget] = useState(null);
  const [page, setPage] = useState(0);
  const [revision, setRevision] = useState(0);
  const [replyCount, setReplyCount] = useState(comment.replyCount);
  const [state, setState] = useCommentPage(postId, comment.id, page, revision, open, onCount);
  useEffect(() => setReplyCount(comment.replyCount), [comment.replyCount]);
  useEffect(() => { if (state.result) setReplyCount(state.result.totalElements); }, [state.result]);
  const chooseReply = value => { setTarget(value); setOpen(true); };
  const sendReply = async (content, signal) => {
    await communityApi.reply(postId, target.id, content, signal);
    if (signal.aborted) return;
    setTarget(null);
    setPage(Math.floor(replyCount / 20));
    setRevision(value => value + 1);
  };
  const updateReply = updated => setState(current => ({ ...current,
    result: { ...current.result, content: current.result.content.map(item => item.id === updated.id ? updated : item) } }));
  return <li className={`community-comment-thread${replyCount > 0 || open ? ' has-branches' : ''}`}>
    <CommentBody comment={comment} postId={postId} user={user} onUpdate={onRootUpdate} onDelete={() => onDelete(true)} onReply={() => chooseReply(comment)} />
    {replyCount > 0 && <button type="button" className="community-replies-toggle" aria-expanded={open} onClick={() => {
      if (open && target) setTarget(null);
      setOpen(value => !value);
    }}>{open ? 'Ẩn' : 'Xem'} {replyCount} phản hồi</button>}
    {open && <div className={`community-comment-replies${target && user ? ' has-composer' : ''}`}>
      <LoadFeedback state={state} onRetry={() => setRevision(value => value + 1)} />
      {state.result && <>
        <ReplyBranches nodes={commentTree(state.result.content)} postId={postId} user={user}
          onUpdate={updateReply} onDelete={() => onDelete(false)} onReply={chooseReply} />
      </>}
      {target && user && <div className="community-reply-composer-branch">
        <CommentAvatar name={user.fullName} />
        <CommentForm key={target.id} label={`Trả lời ${target.authorName}`} submitLabel="Gửi phản hồi"
          autoFocus onCancel={() => setTarget(null)} onSubmit={sendReply} />
      </div>}
    </div>}
  </li>;
}

function ReplyBranches({ nodes, postId, user, onUpdate, onDelete, onReply }) {
  const review = useContext(CommentReview);
  const postAuthorId = useContext(PostAuthor);
  const focusedId = useContext(FocusedComment);
  const collapseAuthorHidden = Boolean(user?.userId && postAuthorId && user.userId === postAuthorId) && !review && user?.role !== 'ADMIN';
  const visibleNodes = collapseAuthorHidden ? nodes.filter(reply => !reply.hiddenByPostAuthor) : nodes;
  const hiddenNodes = collapseAuthorHidden ? nodes.filter(reply => reply.hiddenByPostAuthor) : [];
  const [showHidden, setShowHidden] = useState(false);
  useEffect(() => {
    if (focusedId && hiddenNodes.some(reply => reply.id === focusedId)) setShowHidden(true);
  }, [focusedId, hiddenNodes.length]);
  return <>
    {visibleNodes.length > 0 && <ul className="community-comments-list">{visibleNodes.map(reply => <li key={reply.id}
      className="community-reply-branch">
      <CommentBody comment={reply} postId={postId} user={user} onUpdate={onUpdate} onDelete={onDelete} onReply={() => onReply(reply)} />
    </li>)}</ul>}
    {hiddenNodes.length > 0 && <div className="community-hidden-comments-section community-hidden-replies-section">
      <button type="button" className="community-hidden-comments-toggle" aria-expanded={showHidden} onClick={() => setShowHidden(value => !value)}>
        {showHidden ? <Eye size={15} aria-hidden="true" /> : <EyeOff size={15} aria-hidden="true" />}
        {showHidden ? `Thu gọn ${hiddenNodes.length} phản hồi đã ẩn` : `Xem ${hiddenNodes.length} phản hồi đã ẩn`}
      </button>
      {showHidden && <ul className="community-comments-list community-hidden-comments-list">{hiddenNodes.map(reply => <li key={reply.id}
        className="community-reply-branch">
        <CommentBody comment={reply} postId={postId} user={user} onUpdate={onUpdate} onDelete={onDelete} onReply={() => onReply(reply)} />
      </li>)}</ul>}
    </div>}
  </>;
}

function CommentBody({ comment, postId, user, onUpdate, onReply, onDelete }) {
  const review = useContext(CommentReview);
  const postAuthorId = useContext(PostAuthor);
  const notify = useToast();
  const isPostOwner = Boolean(user?.userId && postAuthorId && user.userId === postAuthorId);
  const reported = review?.commentId === comment.id;
  const focused = useContext(FocusedComment) === comment.id;
  const commentElement = useRef(null);
  useEffect(() => {
    if (focused) {
      commentElement.current?.scrollIntoView({ block: 'center' });
      commentElement.current?.focus({ preventScroll: true });
    }
  }, [focused]);
  const [editing, setEditing] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [confirmHide, setConfirmHide] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [hiding, setHiding] = useState(false);
  const [actionError, setActionError] = useState('');
  const menu = useRef(null);
  const trigger = useRef(null);
  const deletion = useRef(null);
  const hideRequest = useRef(null);
  const menuId = useId();
  useEffect(() => () => { deletion.current?.abort(); hideRequest.current?.abort(); }, []);
  useEffect(() => {
    if (!menuOpen) return;
    menu.current?.querySelector('[role="menuitem"]')?.focus();
    const outside = event => { if (!menu.current?.contains(event.target)) setMenuOpen(false); };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [menuOpen]);
  const owner = user?.userId === comment.authorId;
  useEffect(() => { if (!owner || comment.hidden) setEditing(false); if(comment.hidden){setMenuOpen(false);setReporting(false);setConfirmHide(false);setHistoryOpen(false);} }, [owner, comment.hidden]);
  const save = async (content, signal) => {
    const updated = await communityApi.updateComment(postId, comment.id, content, signal);
    if (signal.aborted) return;
    onUpdate(updated); setEditing(false);
  };
  const applyHidden = async nextHidden => {
    if (hideRequest.current) return;
    const controller = new AbortController();
    hideRequest.current = controller;
    setHiding(true); setActionError('');
    try {
      const updated = await communityApi.setCommentHidden(postId, comment.id, nextHidden, controller.signal);
      if (!controller.signal.aborted) {
        setConfirmHide(false);
        onUpdate(updated);
        notify?.(nextHidden ? 'Đã ẩn bình luận khỏi bài viết.' : 'Đã hiện lại bình luận.', 'success');
      }
    } catch (failure) { if (!controller.signal.aborted) setActionError(failure.message); }
    finally { if (!controller.signal.aborted) { hideRequest.current = null; setHiding(false); } }
  };
  const onHideClick = () => {
    setMenuOpen(false);
    setActionError('');
    if (comment.hiddenByPostAuthor) {
      trigger.current?.focus();
      applyHidden(false);
    } else {
      setConfirmHide(true);
    }
  };
  const remove = async () => {
    setMenuOpen(false);
    trigger.current?.focus();
    if (deletion.current || !window.confirm(comment.replyCount > 0
      ? `Xóa bình luận này và ${comment.replyCount} phản hồi bên dưới? Thao tác này không thể hoàn tác.`
      : 'Xóa bình luận này? Thao tác này không thể hoàn tác.')) return;
    const controller = new AbortController();
    deletion.current = controller;
    setDeleting(true); setActionError('');
    try {
      await communityApi.deleteComment(postId, comment.id, controller.signal);
      if (!controller.signal.aborted) onDelete();
    } catch (failure) { if (!controller.signal.aborted) setActionError(failure.message); }
    finally { if (!controller.signal.aborted) { deletion.current = null; setDeleting(false); } }
  };
  const reportedByMe = Boolean(comment.reportedByMe && !review && !comment.hidden);
  return <div ref={commentElement} tabIndex={focused ? -1 : undefined} className={`community-comment-body${focused ? ' cn-focused-comment' : ''}${reported ? ' ccr-reported-comment' : ''}${reportedByMe ? ' community-comment-body--reported-by-me' : ''}${comment.hiddenByPostAuthor && !comment.hidden ? ' community-comment-body--author-hidden' : ''}`}>
    <CommentAvatar name={comment.authorName} />
    <div className="community-comment-content">
    <div className="community-comment-bubble-row">
    <div className="community-comment-bubble">
      <div className="community-comment-author-row">
        <strong>{comment.authorName}</strong>
        <time className="community-comment-timestamp" dateTime={comment.createdAt}>
          <span>{new Date(comment.createdAt).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})}</span><span aria-hidden="true">·</span><span>{new Date(comment.createdAt).toLocaleDateString('vi-VN')}</span>
        </time>
        {reported && <span className="ccr-reported-label">Bình luận bị báo cáo{review.reportCount != null ? ` · ${review.reportCount} lượt` : ''}</span>}
        {reportedByMe && <span className="community-reported-badge"><Flag size={11} aria-hidden="true" />Bạn đã báo cáo</span>}
        {comment.hiddenByPostAuthor && !comment.hidden && <span className="community-comment-author-hidden-badge"><EyeOff size={12} aria-hidden="true" />Đã bị chủ bài viết ẩn</span>}
      </div>
      {deleting && <p role="status">Đang xóa bình luận...</p>}
      {hiding && <p role="status">{comment.hiddenByPostAuthor ? 'Đang hiện lại bình luận...' : 'Đang ẩn bình luận...'}</p>}
      {actionError && <p role="alert">{actionError}</p>}
    {editing && !comment.hidden ? <CommentForm label="Chỉnh sửa bình luận" initialContent={comment.content} submitLabel="Lưu thay đổi"
      autoFocus onCancel={() => setEditing(false)} onSubmit={save} /> : <>
      <p className="community-comment-text">{comment.replyToAuthorName && <span className="community-reply-mention">{comment.replyToAuthorName} </span>}{comment.content}</p>
    </>}
    </div>
    {!review && !comment.hidden && !editing && <div className="community-comment-menu" ref={menu} onKeyDown={event => {
      if (event.key === 'Escape') { event.stopPropagation(); setMenuOpen(false); trigger.current?.focus(); }
      if (event.key === 'Tab') setMenuOpen(false);
      if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
        event.preventDefault();
        const items = [...menu.current.querySelectorAll('[role="menuitem"]')];
        const current = items.indexOf(document.activeElement);
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : (current + (event.key === 'ArrowUp' ? -1 : 1) + items.length) % items.length;
        items[next]?.focus();
      }
    }}>
      <button type="button" ref={trigger} className="community-comment-menu-trigger" aria-label="Tùy chọn bình luận"
        aria-haspopup="menu" aria-expanded={menuOpen} aria-controls={menuOpen ? menuId : undefined} disabled={deleting || hiding}
        onClick={() => setMenuOpen(value => !value)}><MoreHorizontal size={18} aria-hidden="true" /></button>
      {menuOpen && <div id={menuId} role="menu" aria-label="Thao tác bình luận" className="community-comment-menu-items">
        {owner && <button type="button" role="menuitem" onClick={() => { setMenuOpen(false); setEditing(true); }}><Pencil size={16} aria-hidden="true" />Chỉnh sửa</button>}
        {isPostOwner && !owner && <button type="button" role="menuitem" onClick={onHideClick}>
          {comment.hiddenByPostAuthor ? <><Eye size={16} aria-hidden="true" />Hiện lại bình luận</> : <><EyeOff size={16} aria-hidden="true" />Ẩn bình luận</>}
        </button>}
        {!owner && (comment.reportedByMe ? <button type="button" role="menuitem" disabled><Flag size={16} aria-hidden="true"/>Đã báo cáo bình luận</button>
          : <button type="button" role="menuitem" onClick={()=>{setMenuOpen(false);trigger.current?.focus();setReporting(true);}}><Flag size={16} aria-hidden="true"/>Báo cáo bình luận</button>)}
        {owner && <button type="button" role="menuitem" className="community-comment-delete" onClick={remove}><Trash2 size={16} aria-hidden="true" />Xóa</button>}
      </div>}
    </div>}
    </div>
    {((!review && !editing && !comment.hidden && !comment.hiddenByPostAuthor && user) || (comment.updatedAt && !comment.hidden)) && <div className="community-comment-meta">
      {!review && !editing && !comment.hidden && !comment.hiddenByPostAuthor && user && (
        <button type="button" className="community-comment-reply-btn" onClick={onReply}>Trả lời</button>
      )}
      {comment.updatedAt&&!comment.hidden&&<button type="button" className="community-comment-history-trigger" aria-haspopup="dialog" onClick={()=>setHistoryOpen(true)}>Đã chỉnh sửa</button>}
    </div>}
    </div>
    {confirmHide && !comment.hidden && <Modal title="Ẩn bình luận này?" className="community-comment-hide-dialog" onClose={() => { if (!hiding) { setConfirmHide(false); trigger.current?.focus(); } }}>
      <div className="community-comment-hide-warning" role="alert">
        <AlertTriangle size={20} aria-hidden="true" />
        <div>
          <p>Bình luận của <strong>{comment.authorName}</strong> sẽ bị ẩn khỏi bài viết đối với tất cả mọi người, kể cả người viết bình luận.</p>
          {comment.replyCount > 0 && <p>Toàn bộ {comment.replyCount} phản hồi bên dưới bình luận này cũng sẽ tạm ẩn khỏi người xem công khai.</p>}
        </div>
      </div>
      <p className="community-comment-hide-note">Bình luận không bị xóa — chỉ bạn và quản trị viên vẫn có thể xem, báo cáo vi phạm hoặc hiện lại sau.</p>
      {actionError && <p role="alert" className="portal-form-alert">{actionError}</p>}
      <div className="community-comment-hide-actions">
        <button type="button" className="p-button" disabled={hiding} onClick={() => { setConfirmHide(false); trigger.current?.focus(); }}>Hủy</button>
        <button type="button" className="p-button primary" disabled={hiding} onClick={() => applyHidden(true)}>
          {hiding ? 'Đang ẩn...' : 'Xác nhận ẩn'}
        </button>
      </div>
    </Modal>}
    {reporting && !comment.hidden && <CommunityCommentReportDialog postId={postId} comment={comment} user={user} onReported={() => onUpdate({ ...comment, reportedByMe: true })} onClose={()=>{setReporting(false);trigger.current?.focus();}}/>}
    {historyOpen && !comment.hidden && <CommunityCommentHistoryDialog postId={postId} commentId={comment.id} onClose={()=>setHistoryOpen(false)}/>}
  </div>;
}

function CommentAvatar({ name = '' }) {
  const initials = name.trim().split(/\s+/).filter(Boolean).slice(-2).map(part => part[0]).join('').toUpperCase() || '?';
  return <span className="community-comment-avatar" aria-hidden="true">{initials}</span>;
}

function CommentForm({ label, initialContent = '', submitLabel, disabled = false, autoFocus = false, onCancel, onSubmit }) {
  const id = useId();
  const input = useRef(null);
  const submission = useRef(null);
  const [content, setContent] = useState(initialContent);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useLayoutEffect(() => {
    const element = input.current;
    if (!element) return;
    const resize = () => {
      element.style.height = '0px';
      const height = Math.min(180, Math.max(64, element.scrollHeight + 2));
      element.style.height = `${height}px`;
      element.style.overflowY = element.scrollHeight > element.clientHeight ? 'auto' : 'hidden';
    };
    resize();
    let width = element.parentElement.clientWidth;
    const observer = new ResizeObserver(() => {
      const nextWidth = element.parentElement.clientWidth;
      if (nextWidth !== width) { width = nextWidth; resize(); }
    });
    // Observe the form width so wrapping also adjusts after a viewport change.
    observer.observe(element.parentElement);
    return () => observer.disconnect();
  }, [content]);
  useEffect(() => { if (autoFocus) input.current?.focus(); return () => submission.current?.abort(); }, [autoFocus]);
  const submit = async event => {
    event.preventDefault();
    if (submission.current) return;
    const value = content.trim();
    if (!value || value.length > 2000) { setError('Nội dung cần từ 1 đến 2.000 ký tự.'); return; }
    const controller = new AbortController(); submission.current = controller;
    setBusy(true); setError('');
    try {
      await onSubmit(value, controller.signal);
      if (!controller.signal.aborted) setContent('');
    } catch (failure) { if (!controller.signal.aborted) setError(failure.message); }
    finally { if (!controller.signal.aborted) { submission.current = null; setBusy(false); } }
  };
  return <form onSubmit={submit} className="community-comment-form">
    <label htmlFor={id}>{label}</label>
    <textarea id={id} ref={input} rows={2} maxLength={2000} value={content} disabled={disabled || busy}
      onChange={event => { setContent(event.target.value); setError(''); }} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} />
    {error && <p id={`${id}-error`} role="alert">{error}</p>}
    <div><div className="community-comment-form-buttons">
      {onCancel && <button type="button" className="p-button" disabled={busy} onClick={onCancel}>Hủy</button>}
      <button type="submit" className="p-button primary" disabled={disabled || busy || !content.trim() || Boolean(onCancel && content.trim() === initialContent.trim())}>
        {busy ? 'Đang gửi...' : submitLabel}
      </button>
    </div></div>
  </form>;
}

function LoadFeedback({ state, onRetry }) {
  return <>{state.loading && <p role="status">Đang tải bình luận...</p>}
    {state.error && <p role="alert">{state.error} <button type="button" className="p-button" onClick={onRetry}>Thử lại</button></p>}</>;
}

function Pagination({ result, page, onPage, label }) {
  if (result.totalPages < 2) return null;
  return <nav className="community-comments-pagination" aria-label={label}>
    <button type="button" className="p-button" disabled={page === 0} onClick={() => onPage(page - 1)}>Trang trước</button>
    <span>{page + 1}/{result.totalPages}</span>
    <button type="button" className="p-button" disabled={page + 1 >= result.totalPages} onClick={() => onPage(page + 1)}>Trang sau</button>
  </nav>;
}
