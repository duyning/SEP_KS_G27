/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Cung cấp thành phần giao diện xử lý cộng đồng · bài đăng.
 * Phụ thuộc nội bộ gồm «CommunityCommentHistoryDialog.jsx», «CommunityCommentReportDialog.jsx», «PortalUI.jsx», «useCommunityLive.js», «comment-tree.js», «community.js».
 * Được tham chiếu từ «CommunityPostFooter.jsx», «CommunityPrototype.jsx», «CommunityCommentReportsPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ignoreCount», «useCommentPage», «CommunityPostComments», «CommentList», «deleted», «updateRoot», «create».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * CommunityPostComments.jsx · F00156 · docs/modules/M08.md. Các thao tác có thể đi qua A00038, A00040, A00041, A00042.
 */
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
/* Xử lý «ignoreCount» trong phạm vi cộng đồng · bài đăng. */
const ignoreCount = () => {};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «enabled», «!enabled», «current.scope === scope».
 * Nhận «postId», «parentId», «page» · trang kết quả, «revision», «enabled» · cờ kích hoạt, «onCount» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [postId, parentId, page, revision, liveRevision, enabled, onCount, api]».
 * Điểm gọi chính gồm «useContext», «useState», «useCommunityLive», «api.comments», «loadReplyThread», «catch».
 * Các lời gọi cập nhật gồm «setLiveRevision», «setState».
 * Điểm gọi trong mã gồm «CommentList», «CommentThread».
 * H00406 được tham chiếu từ CommentList, CommentThread.
 */
function useCommentPage(postId, parentId, page, revision, enabled, onCount) {
  /* Nhận «review» từ «CommentReview». */
  const review = useContext(CommentReview);
  const api = review?.api || communityApi;
  /* Trạng thái «liveRevision» được cập nhật qua «setLiveRevision» trong «useCommentPage». K00115 · Nơi đặt lại gồm useCommentPage. */
  const [liveRevision, setLiveRevision] = useState(0);
  useCommunityLive('comments', () => { if (enabled) setLiveRevision(value => value + 1); }, postId);
  /* Trạng thái «state» được cập nhật qua «setState» trong «useCommentPage». K00117 · Nơi đặt lại gồm useCommentPage, updateRoot, updateReply. */
  const [state, setState] = useState({ loading: true, result: null, error: '' });
  /* Hiệu ứng liên quan đến «setState», «api.comments», «loadReplyThread» khi phụ thuộc thay đổi, gồm «postId», «parentId», «page», «revision», «liveRevision», «enabled», «onCount», «api». Hàm trả về phụ trách dọn dẹp. K00118 · Có nhánh dọn tài nguyên qua controller.abort. */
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

/*
 * Trả về cây giao diện cho React render.
 * Nhận «{review = null, postAuthorId = null, ...props}» từ bên gọi.
 */
export default function CommunityPostComments({review = null, postAuthorId = null, ...props}) {
  return <CommentReview.Provider value={review}><PostAuthor.Provider value={postAuthorId}><CommentList {...props}/></PostAuthor.Provider></CommentReview.Provider>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «state.result && page >= Math.max(1, state.result.totalPages)», «collapseAuthorHidden», «focus?.rootId && hiddenComments.some(item => item.id === focus.rootId)».
 * Nhận «{ postId, panelId, user, onCount = ignoreCount, focus = null }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [page, state.result?.totalPages]», «useEffect [focus?.rootId, hiddenComments.length]».
 * Điểm gọi chính gồm «useContext», «Boolean», «useState», «useCommentPage», «allComments.filter», «hiddenComments.some».
 * Các lời gọi cập nhật gồm «setPage», «setShowHidden».
 * Trả về cây giao diện cho React render.
 */
function CommentList({ postId, panelId, user, onCount = ignoreCount, focus = null }) {
  /* Nhận «review» từ «CommentReview». */
  const review = useContext(CommentReview);
  /* Nhận «postAuthorId» từ «PostAuthor». */
  const postAuthorId = useContext(PostAuthor);
  const isPostOwner = Boolean(user?.userId && postAuthorId && user.userId === postAuthorId);
  const collapseAuthorHidden = isPostOwner && !review && user?.role !== 'ADMIN';
  /* Trạng thái «page» · trang kết quả được cập nhật qua «setPage» trong «CommentList». K00121 · Nơi đặt lại gồm deleted, create, sendReply. */
  const [page, setPage] = useState(focus?.page || 0);
  /* Trạng thái «revision» được cập nhật qua «setRevision». K00122 · Nơi đặt lại gồm deleted, create, sendReply. */
  const [revision, setRevision] = useState(0);
  /* Trạng thái «showHidden» được cập nhật qua «setShowHidden» trong «CommentList». K00123 · Nơi đặt lại gồm ReplyBranches. */
  const [showHidden, setShowHidden] = useState(false);
  const [state, setState] = useCommentPage(postId, null, page, revision, true, onCount);
  /* Hiệu ứng liên quan đến «Math.max», «setPage» khi phụ thuộc thay đổi, gồm «page», «state.result.totalPages». */
  useEffect(() => {
    if (state.result && page >= Math.max(1, state.result.totalPages)) setPage(Math.max(0, state.result.totalPages - 1));
  }, [page, state.result?.totalPages]);
  const allComments = state.result?.content || [];
  const visibleComments = collapseAuthorHidden ? allComments.filter(item => !item.hiddenByPostAuthor) : allComments;
  const hiddenComments = collapseAuthorHidden ? allComments.filter(item => item.hiddenByPostAuthor) : [];
  /* Hiệu ứng liên quan đến «hiddenComments.some», «setShowHidden» khi phụ thuộc thay đổi, gồm «focus.rootId», «hiddenComments.length». */
  useEffect(() => {
    if (focus?.rootId && hiddenComments.some(item => item.id === focus.rootId)) setShowHidden(true);
  }, [focus?.rootId, hiddenComments.length]);
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «root && state.result?.content.length === 1 && page > 0».
   * Nhận «root» từ bên gọi.
   * Các lời gọi cập nhật gồm «setPage», «setRevision».
   * H00409 nhận thao tác từ E00106, E00110.
   */
  const deleted = root => {
    if (root && state.result?.content.length === 1 && page > 0) setPage(value => value - 1);
    setRevision(value => value + 1);
  };
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «item.id === updated.id».
   * Nhận «updated» từ bên gọi.
   * Điểm gọi chính gồm «current.result.content.map».
   * Các lời gọi cập nhật gồm «setState».
   * H00410 nhận thao tác từ E00105, E00109.
   */
  const updateRoot = updated => setState(current => ({ ...current,
    result: { ...current.result, content: current.result.content.map(item => item.id === updated.id ? updated : item) } }));
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «signal.aborted».
   * Nhận «content», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «communityApi.addComment».
   * Các lời gọi cập nhật gồm «setPage», «setRevision».
   * H00411 nhận thao tác từ E00112.
   */
  const create = async (content, signal) => {
    await communityApi.addComment(postId, content, signal);
    if (signal.aborted) return;
    setPage(Math.floor((state.result?.totalElements || 0) / 20));
    setRevision(value => value + 1);
  };
  return <FocusedComment.Provider value={focus?.commentId}><section id={panelId} className="community-comments" aria-label="Bình luận bài viết">
    <h3>Bình luận</h3>
    <LoadFeedback state={state} /* cập nhật qua setRevision. E00103. Setter cục bộ, xem effect khi giá trị đổi. */ onRetry={() => setRevision(value => value + 1)} />
    {state.result && <>
      {!visibleComments.length && !hiddenComments.length && <p>Chưa có bình luận nào.</p>}
      {!visibleComments.length && hiddenComments.length > 0 && <p className="community-comments-clean-note">Không có bình luận công khai nào.</p>}
      {visibleComments.length > 0 && <ul className="community-comments-list">{visibleComments.map(comment => <CommentThread key={comment.id}
        postId={postId} comment={comment} user={user} /* hiển thị phụ thuộc visibleComments.length > 0. E00104. */ onCount={onCount} /* hiển thị phụ thuộc visibleComments.length > 0 · xét item.id === updated.id · cập nhật qua setState. E00105 → H00410. */ onRootUpdate={updateRoot} /* hiển thị phụ thuộc visibleComments.length > 0 · xét root && state.result?.content.length === 1 && page > 0 · cập nhật qua setPage, setRevision. E00106 → H00409. */ onDelete={deleted}
        initiallyOpen={comment.id === focus?.rootId && comment.id !== focus?.commentId} />)}</ul>}
      {hiddenComments.length > 0 && <div className="community-hidden-comments-section">
        <button type="button" className="community-hidden-comments-toggle" aria-expanded={showHidden} /* hiển thị phụ thuộc hiddenComments.length > 0 · cập nhật qua setShowHidden. E00107. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setShowHidden(value => !value)}>
          {showHidden ? <Eye size={15} aria-hidden="true" /> : <EyeOff size={15} aria-hidden="true" />}
          {showHidden ? `Thu gọn ${hiddenComments.length} bình luận đã ẩn` : `Xem ${hiddenComments.length} bình luận đã ẩn`}
        </button>
        {showHidden && <ul className="community-comments-list community-hidden-comments-list">{hiddenComments.map(comment => <CommentThread key={comment.id}
          postId={postId} comment={comment} user={user} /* hiển thị phụ thuộc showHidden. E00108. */ onCount={onCount} /* hiển thị phụ thuộc showHidden · xét item.id === updated.id · cập nhật qua setState. E00109 → H00410. */ onRootUpdate={updateRoot} /* hiển thị phụ thuộc showHidden · xét root && state.result?.content.length === 1 && page > 0 · cập nhật qua setPage, setRevision. E00110 → H00409. */ onDelete={deleted}
          initiallyOpen={comment.id === focus?.rootId && comment.id !== focus?.commentId} />)}</ul>}
      </div>}
      <Pagination result={state.result} page={page} /* «Trang bình luận» · hiển thị phụ thuộc state.result · cập nhật qua setPage. E00111. Setter cục bộ, xem effect khi giá trị đổi. */ onPage={setPage} label="Trang bình luận" />
    </>}
    {!review && (user ? <CommentForm key={user.userId} label="Viết bình luận" submitLabel="Gửi bình luận" disabled={state.loading || !state.result}
      /* «Viết bình luận» · khóa khi state.loading || !state.result · hiển thị phụ thuộc nhánh của user · xét signal.aborted · có thể gọi POST /api/community/posts/{}/comments · cập nhật qua setPage, setRevision. E00112 → H00411. Đích có thể có A00038. */ onSubmit={create} /> : <p><Link /* «Đăng nhập» · Đích «/login» · hiển thị phụ thuộc nhánh của user. E00113. */ to="/login">Đăng nhập</Link> để viết bình luận.</p>)}
  </section></FocusedComment.Provider>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «state.result», «replyCount > 0 || open», «open».
 * Nhận «{ postId, comment, user, onCount, onRootUpdate, onDelete, initiallyOpen = false }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [comment.replyCount]», «useEffect [state.result]».
 * Điểm gọi chính gồm «useState», «useCommentPage», «commentTree».
 * Các lời gọi cập nhật gồm «setReplyCount».
 * Trả về cây giao diện cho React render.
 */
function CommentThread({ postId, comment, user, onCount, onRootUpdate, onDelete, initiallyOpen = false }) {
  /* Trạng thái «open» được cập nhật qua «setOpen». K00127 · Nơi đặt lại gồm chooseReply. */
  const [open, setOpen] = useState(initiallyOpen);
  /* Trạng thái «target» được cập nhật qua «setTarget». K00128 · Nơi đặt lại gồm chooseReply, sendReply. */
  const [target, setTarget] = useState(null);
  /* Trạng thái «page» · trang kết quả được cập nhật qua «setPage» trong «CommentList», «deleted», «create». K00129 · Nơi đặt lại gồm CommentList, deleted, create. */
  const [page, setPage] = useState(0);
  /* Trạng thái «revision» được cập nhật qua «setRevision» trong «deleted», «create». K00130 · Nơi đặt lại gồm deleted, create, CommentList. */
  const [revision, setRevision] = useState(0);
  /* Trạng thái «replyCount» được cập nhật qua «setReplyCount» trong «CommentThread». */
  const [replyCount, setReplyCount] = useState(comment.replyCount);
  const [state, setState] = useCommentPage(postId, comment.id, page, revision, open, onCount);
  /* Hiệu ứng liên quan đến «setReplyCount» khi phụ thuộc thay đổi, gồm «comment.replyCount». */
  useEffect(() => setReplyCount(comment.replyCount), [comment.replyCount]);
  /* Hiệu ứng liên quan đến «setReplyCount» khi phụ thuộc thay đổi, gồm «state.result». */
  useEffect(() => { if (state.result) setReplyCount(state.result.totalElements); }, [state.result]);
  /*
   * Xử lý «chooseReply» trong phạm vi cộng đồng · bài đăng.
   * Nhận «value» từ bên gọi.
   * Các lời gọi cập nhật gồm «setTarget», «setOpen».
   * H00413 nhận thao tác từ E00116, E00121.
   */
  const chooseReply = value => { setTarget(value); setOpen(true); };
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «signal.aborted».
   * Nhận «content», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «communityApi.reply».
   * Các lời gọi cập nhật gồm «setTarget», «setPage», «setRevision».
   * H00414 nhận thao tác từ E00123.
   */
  const sendReply = async (content, signal) => {
    await communityApi.reply(postId, target.id, content, signal);
    if (signal.aborted) return;
    setTarget(null);
    setPage(Math.floor(replyCount / 20));
    setRevision(value => value + 1);
  };
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «item.id === updated.id».
   * Nhận «updated» từ bên gọi.
   * Điểm gọi chính gồm «current.result.content.map».
   * Các lời gọi cập nhật gồm «setState».
   * H00415 nhận thao tác từ E00119.
   */
  const updateReply = updated => setState(current => ({ ...current,
    result: { ...current.result, content: current.result.content.map(item => item.id === updated.id ? updated : item) } }));
  return <li className={`community-comment-thread${replyCount > 0 || open ? ' has-branches' : ''}`}>
    <CommentBody comment={comment} postId={postId} user={user} /* onUpdate của CommentBody chuyển tới onRootUpdate. E00114. */ onUpdate={onRootUpdate} /* onDelete của CommentBody chuyển tới onDelete. E00115. */ onDelete={() => onDelete(true)} /* cập nhật qua setTarget, setOpen. E00116 → H00413. */ onReply={() => chooseReply(comment)} />
    {replyCount > 0 && <button type="button" className="community-replies-toggle" aria-expanded={open} /* «phản hồi» · hiển thị phụ thuộc replyCount > 0 · cập nhật qua setTarget, setOpen. E00117. */ onClick={() => {
      if (open && target) setTarget(null);
      setOpen(value => !value);
    }}>{open ? 'Ẩn' : 'Xem'} {replyCount} phản hồi</button>}
    {open && <div className={`community-comment-replies${target && user ? ' has-composer' : ''}`}>
      <LoadFeedback state={state} /* hiển thị phụ thuộc open · cập nhật qua setRevision. E00118. Setter cục bộ, xem effect khi giá trị đổi. */ onRetry={() => setRevision(value => value + 1)} />
      {state.result && <>
        <ReplyBranches nodes={commentTree(state.result.content)} postId={postId} user={user}
          /* hiển thị phụ thuộc state.result · xét item.id === updated.id · cập nhật qua setState. E00119 → H00415. */ onUpdate={updateReply} /* hiển thị phụ thuộc state.result. E00120. */ onDelete={() => onDelete(false)} /* hiển thị phụ thuộc state.result · cập nhật qua setTarget, setOpen. E00121 → H00413. */ onReply={chooseReply} />
      </>}
      {target && user && <div className="community-reply-composer-branch">
        <CommentAvatar name={user.fullName} />
        <CommentForm key={target.id} label={`Trả lời ${target.authorName}`} submitLabel="Gửi phản hồi"
          autoFocus /* hiển thị phụ thuộc target && user · cập nhật qua setTarget. E00122. Setter cục bộ, xem effect khi giá trị đổi. */ onCancel={() => setTarget(null)} /* hiển thị phụ thuộc target && user · xét signal.aborted · có thể gọi POST /api/community/posts/{}/comments/{}/replies · cập nhật qua setTarget, setPage, setRevision. E00123 → H00414. Đích có thể có A00040. */ onSubmit={sendReply} />
      </div>}
    </div>}
  </li>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «collapseAuthorHidden», «focusedId && hiddenNodes.some(reply => reply.id === focusedId)», «showHidden».
 * Nhận «{ nodes, postId, user, onUpdate, onDelete, onReply }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [focusedId, hiddenNodes.length]».
 * Điểm gọi chính gồm «useContext», «Boolean», «nodes.filter», «useState», «hiddenNodes.some», «visibleNodes.map».
 * Các lời gọi cập nhật gồm «setShowHidden».
 * Trả về cây giao diện cho React render.
 */
function ReplyBranches({ nodes, postId, user, onUpdate, onDelete, onReply }) {
  /* Nhận «review» từ «CommentReview». */
  const review = useContext(CommentReview);
  /* Nhận «postAuthorId» từ «PostAuthor». */
  const postAuthorId = useContext(PostAuthor);
  /* Nhận «focusedId» từ «FocusedComment». */
  const focusedId = useContext(FocusedComment);
  const collapseAuthorHidden = Boolean(user?.userId && postAuthorId && user.userId === postAuthorId) && !review && user?.role !== 'ADMIN';
  const visibleNodes = collapseAuthorHidden ? nodes.filter(reply => !reply.hiddenByPostAuthor) : nodes;
  const hiddenNodes = collapseAuthorHidden ? nodes.filter(reply => reply.hiddenByPostAuthor) : [];
  /* Trạng thái «showHidden» được cập nhật qua «setShowHidden» trong «CommentList», «ReplyBranches». K00138 · Nơi đặt lại gồm CommentList. */
  const [showHidden, setShowHidden] = useState(false);
  /* Hiệu ứng liên quan đến «hiddenNodes.some», «setShowHidden» khi phụ thuộc thay đổi, gồm «focusedId», «hiddenNodes.length». */
  useEffect(() => {
    if (focusedId && hiddenNodes.some(reply => reply.id === focusedId)) setShowHidden(true);
  }, [focusedId, hiddenNodes.length]);
  return <>
    {visibleNodes.length > 0 && <ul className="community-comments-list">{visibleNodes.map(reply => <li key={reply.id}
      className="community-reply-branch">
      <CommentBody comment={reply} postId={postId} user={user} /* hiển thị phụ thuộc visibleNodes.length > 0. E00124. */ onUpdate={onUpdate} /* hiển thị phụ thuộc visibleNodes.length > 0. E00125. */ onDelete={onDelete} /* hiển thị phụ thuộc visibleNodes.length > 0. E00126. */ onReply={() => onReply(reply)} />
    </li>)}</ul>}
    {hiddenNodes.length > 0 && <div className="community-hidden-comments-section community-hidden-replies-section">
      <button type="button" className="community-hidden-comments-toggle" aria-expanded={showHidden} /* hiển thị phụ thuộc hiddenNodes.length > 0 · cập nhật qua setShowHidden. E00127. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setShowHidden(value => !value)}>
        {showHidden ? <Eye size={15} aria-hidden="true" /> : <EyeOff size={15} aria-hidden="true" />}
        {showHidden ? `Thu gọn ${hiddenNodes.length} phản hồi đã ẩn` : `Xem ${hiddenNodes.length} phản hồi đã ẩn`}
      </button>
      {showHidden && <ul className="community-comments-list community-hidden-comments-list">{hiddenNodes.map(reply => <li key={reply.id}
        className="community-reply-branch">
        <CommentBody comment={reply} postId={postId} user={user} /* hiển thị phụ thuộc showHidden. E00128. */ onUpdate={onUpdate} /* hiển thị phụ thuộc showHidden. E00129. */ onDelete={onDelete} /* hiển thị phụ thuộc showHidden. E00130. */ onReply={() => onReply(reply)} />
      </li>)}</ul>}
    </div>}
  </>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «focused», «!menuOpen», «!owner || comment.hidden».
 * Nhận «{ comment, postId, user, onUpdate, onReply, onDelete }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [focused]», «useEffect []», «useEffect [menuOpen]».
 * Điểm gọi chính gồm «useContext», «useToast», «Boolean», «useRef», «commentElement.current.scrollIntoView», «commentElement.current.focus».
 * Các lời gọi cập nhật gồm «setEditing», «setMenuOpen», «setReporting», «setConfirmHide», «setHistoryOpen».
 * Trả về cây giao diện cho React render.
 */
function CommentBody({ comment, postId, user, onUpdate, onReply, onDelete }) {
  /* Nhận «review» từ «CommentReview». */
  const review = useContext(CommentReview);
  /* Nhận «postAuthorId» từ «PostAuthor». */
  const postAuthorId = useContext(PostAuthor);
  const notify = useToast();
  const isPostOwner = Boolean(user?.userId && postAuthorId && user.userId === postAuthorId);
  const reported = review?.commentId === comment.id;
  const focused = useContext(FocusedComment) === comment.id;
  /* Giữ «commentElement» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const commentElement = useRef(null);
  useEffect(() => {
    if (focused) {
      commentElement.current?.scrollIntoView({ block: 'center' });
      commentElement.current?.focus({ preventScroll: true });
    }
  }, [focused]);
  /* Trạng thái «editing» được cập nhật qua «setEditing» trong «CommentBody». K00146 · Nơi đặt lại gồm save. */
  const [editing, setEditing] = useState(false);
  /* Trạng thái «reporting» được cập nhật qua «setReporting» trong «CommentBody». */
  const [reporting, setReporting] = useState(false);
  /* Trạng thái «confirmHide» được cập nhật qua «setConfirmHide» trong «CommentBody». K00148 · Nơi đặt lại gồm applyHidden, onHideClick. */
  const [confirmHide, setConfirmHide] = useState(false);
  /* Trạng thái «historyOpen» được cập nhật qua «setHistoryOpen» trong «CommentBody». */
  const [historyOpen, setHistoryOpen] = useState(false);
  /* Trạng thái «menuOpen» được cập nhật qua «setMenuOpen» trong «CommentBody». K00150 · Nơi đặt lại gồm outside, onHideClick, remove. */
  const [menuOpen, setMenuOpen] = useState(false);
  /* Trạng thái «deleting» được cập nhật qua «setDeleting». K00151 · Nơi đặt lại gồm remove. */
  const [deleting, setDeleting] = useState(false);
  /* Trạng thái «hiding» được cập nhật qua «setHiding». K00152 · Nơi đặt lại gồm applyHidden. */
  const [hiding, setHiding] = useState(false);
  /* Trạng thái «actionError» được cập nhật qua «setActionError». K00153 · Nơi đặt lại gồm applyHidden, onHideClick, remove. */
  const [actionError, setActionError] = useState('');
  /* Giữ «menu» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const menu = useRef(null);
  /* Giữ «trigger» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const trigger = useRef(null);
  /* Giữ «deletion» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const deletion = useRef(null);
  /* Giữ «hideRequest» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const hideRequest = useRef(null);
  const menuId = useId();
  useEffect(() => () => { deletion.current?.abort(); hideRequest.current?.abort(); }, []);
  /* Hiệu ứng liên quan đến «setMenuOpen», «document.addEventListener», «document.removeEventListener» khi phụ thuộc thay đổi, gồm «menuOpen». Hàm trả về phụ trách dọn dẹp. K00160 · Có nhánh dọn tài nguyên qua document.removeEventListener. */
  useEffect(() => {
    if (!menuOpen) return;
    menu.current?.querySelector('[role="menuitem"]')?.focus();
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
  const owner = user?.userId === comment.authorId;
  /* Hiệu ứng liên quan đến «setEditing», «setMenuOpen», «setReporting» khi phụ thuộc thay đổi, gồm «owner», «comment.hidden». */
  useEffect(() => { if (!owner || comment.hidden) setEditing(false); if(comment.hidden){setMenuOpen(false);setReporting(false);setConfirmHide(false);setHistoryOpen(false);} }, [owner, comment.hidden]);
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «signal.aborted».
   * Nhận «content», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «communityApi.updateComment», «onUpdate».
   * Các lời gọi cập nhật gồm «setEditing».
   * H00419 nhận thao tác từ E00132.
   */
  const save = async (content, signal) => {
    const updated = await communityApi.updateComment(postId, comment.id, content, signal);
    if (signal.aborted) return;
    onUpdate(updated); setEditing(false);
  };
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «hideRequest.current», «!controller.signal.aborted», «nextHidden».
   * Nhận «nextHidden» từ bên gọi.
   * Điểm gọi chính gồm «communityApi.setCommentHidden», «onUpdate», «notify».
   * Các lời gọi cập nhật gồm «setHiding», «setActionError», «setConfirmHide».
   * Xử lý lỗi qua «failure».
   * Điểm gọi trong mã gồm «onHideClick».
   * H00420 nhận thao tác từ E00143.
   */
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
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «comment.hiddenByPostAuthor».
   * Điểm gọi chính gồm «trigger.current.focus», «applyHidden».
   * Các lời gọi cập nhật gồm «setMenuOpen», «setActionError», «setConfirmHide».
   * H00421 nhận thao tác từ E00136.
   */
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
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ», «comment.replyCount > 0», «!controller.signal.aborted».
   * Điểm gọi chính gồm «trigger.current.focus», «window.confirm», «communityApi.deleteComment», «onDelete».
   * Các lời gọi cập nhật gồm «setMenuOpen», «setDeleting», «setActionError».
   * Xử lý lỗi qua «failure».
   * H00422 nhận thao tác từ E00138.
   */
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
      autoFocus /* «Chỉnh sửa bình luận» · hiển thị phụ thuộc nhánh của editing && !comment.hidden · cập nhật qua setEditing. E00131. Setter cục bộ, xem effect khi giá trị đổi. */ onCancel={() => setEditing(false)} /* «Chỉnh sửa bình luận» · hiển thị phụ thuộc nhánh của editing && !comment.hidden · xét signal.aborted · có thể gọi PUT /api/community/posts/{}/comments/{} · cập nhật qua setEditing. E00132 → H00419. Đích có thể có A00041. */ onSubmit={save} /> : <>
      <p className="community-comment-text">{comment.replyToAuthorName && <span className="community-reply-mention">{comment.replyToAuthorName} </span>}{comment.content}</p>
    </>}
    </div>
    {!review && !comment.hidden && !editing && <div className="community-comment-menu" ref={menu} /* hiển thị phụ thuộc !review && !comment.hidden && !editing · cập nhật qua setMenuOpen. E00133. */ onKeyDown={event => {
      if (event.key === 'Escape') { event.stopPropagation(); setMenuOpen(false); trigger.current?.focus(); }
      if (event.key === 'Tab') setMenuOpen(false);
      if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
        /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
        event.preventDefault();
        const items = [...menu.current.querySelectorAll('[role="menuitem"]')];
        const current = items.indexOf(document.activeElement);
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : (current + (event.key === 'ArrowUp' ? -1 : 1) + items.length) % items.length;
        items[next]?.focus();
      }
    }}>
      <button type="button" ref={trigger} className="community-comment-menu-trigger" aria-label="Tùy chọn bình luận"
        aria-haspopup="menu" aria-expanded={menuOpen} aria-controls={menuOpen ? menuId : undefined} disabled={deleting || hiding}
        /* «Tùy chọn bình luận» · khóa khi deleting || hiding · hiển thị phụ thuộc !review && !comment.hidden && !editing · cập nhật qua setMenuOpen. E00134. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setMenuOpen(value => !value)}><MoreHorizontal size={18} aria-hidden="true" /></button>
      {menuOpen && <div id={menuId} role="menu" aria-label="Thao tác bình luận" className="community-comment-menu-items">
        {owner && <button type="button" role="menuitem" /* «Chỉnh sửa» · hiển thị phụ thuộc owner · cập nhật qua setMenuOpen, setEditing. E00135. */ onClick={() => { setMenuOpen(false); setEditing(true); }}><Pencil size={16} aria-hidden="true" />Chỉnh sửa</button>}
        {isPostOwner && !owner && <button type="button" role="menuitem" /* hiển thị phụ thuộc isPostOwner && !owner · xét comment.hiddenByPostAuthor · có thể gọi PUT /api/community/posts/{}/comments/{}/hidden · cập nhật qua setMenuOpen, setActionError, setConfirmHide. E00136 → H00421. Đích có thể có A00042. */ onClick={onHideClick}>
          {comment.hiddenByPostAuthor ? <><Eye size={16} aria-hidden="true" />Hiện lại bình luận</> : <><EyeOff size={16} aria-hidden="true" />Ẩn bình luận</>}
        </button>}
        {!owner && (comment.reportedByMe ? <button /* Nút luôn bị khóa trong nhánh này và chỉ biểu thị trạng thái. */ type="button" role="menuitem" disabled><Flag size={16} aria-hidden="true"/>Đã báo cáo bình luận</button>
          : <button type="button" role="menuitem" /* «Báo cáo bình luận» · hiển thị phụ thuộc nhánh của comment.reportedByMe · cập nhật qua setMenuOpen, setReporting. E00137. */ onClick={()=>{setMenuOpen(false);trigger.current?.focus();setReporting(true);}}><Flag size={16} aria-hidden="true"/>Báo cáo bình luận</button>)}
        {owner && <button type="button" role="menuitem" className="community-comment-delete" /* «Xóa» · hiển thị phụ thuộc owner · xét biểu thức tại chỗ · có thể gọi DELETE /api/community/posts/{}/comments/{} · cập nhật qua setMenuOpen, setDeleting, setActionError. E00138 → H00422. Đích có thể có A00043. */ onClick={remove}><Trash2 size={16} aria-hidden="true" />Xóa</button>}
      </div>}
    </div>}
    </div>
    {((!review && !editing && !comment.hidden && !comment.hiddenByPostAuthor && user) || (comment.updatedAt && !comment.hidden)) && <div className="community-comment-meta">
      {!review && !editing && !comment.hidden && !comment.hiddenByPostAuthor && user && (
        <button type="button" className="community-comment-reply-btn" /* «Trả lời» · hiển thị phụ thuộc !review && !editing && !comment.hidden && !comment.hiddenByPostAuthor && user. E00139. */ onClick={onReply}>Trả lời</button>
      )}
      {comment.updatedAt&&!comment.hidden&&<button type="button" className="community-comment-history-trigger" aria-haspopup="dialog" /* «Đã chỉnh sửa» · hiển thị phụ thuộc comment.updatedAt&&!comment.hidden · cập nhật qua setHistoryOpen. E00140. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={()=>setHistoryOpen(true)}>Đã chỉnh sửa</button>}
    </div>}
    </div>
    {confirmHide && !comment.hidden && <Modal title="Ẩn bình luận này?" className="community-comment-hide-dialog" /* «Ẩn bình luận này?» · hiển thị phụ thuộc confirmHide && !comment.hidden · cập nhật qua setConfirmHide. E00141. */ onClose={() => { if (!hiding) { setConfirmHide(false); trigger.current?.focus(); } }}>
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
        <button type="button" className="p-button" disabled={hiding} /* «Hủy» · khóa khi hiding · hiển thị phụ thuộc confirmHide && !comment.hidden · cập nhật qua setConfirmHide. E00142. */ onClick={() => { setConfirmHide(false); trigger.current?.focus(); }}>Hủy</button>
        <button type="button" className="p-button primary" disabled={hiding} /* khóa khi hiding · hiển thị phụ thuộc confirmHide && !comment.hidden · xét hideRequest.current · có thể gọi PUT /api/community/posts/{}/comments/{}/hidden · cập nhật qua setHiding, setActionError, setConfirmHide. E00143 → H00420. Đích có thể có A00042. */ onClick={() => applyHidden(true)}>
          {hiding ? 'Đang ẩn...' : 'Xác nhận ẩn'}
        </button>
      </div>
    </Modal>}
    {reporting && !comment.hidden && <CommunityCommentReportDialog postId={postId} comment={comment} user={user} /* hiển thị phụ thuộc reporting && !comment.hidden. E00144. */ onReported={() => onUpdate({ ...comment, reportedByMe: true })} /* hiển thị phụ thuộc reporting && !comment.hidden · cập nhật qua setReporting. E00145. */ onClose={()=>{setReporting(false);trigger.current?.focus();}}/>}
    {historyOpen && !comment.hidden && <CommunityCommentHistoryDialog postId={postId} commentId={comment.id} /* hiển thị phụ thuộc historyOpen && !comment.hidden · cập nhật qua setHistoryOpen. E00146. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={()=>setHistoryOpen(false)}/>}
  </div>;
}

/*
 * Điểm gọi chính gồm «toUpperCase», «join», «map», «slice», «filter», «split».
 * Nhận «{ name = '' }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
function CommentAvatar({ name = '' }) {
  const initials = name.trim().split(/\s+/).filter(Boolean).slice(-2).map(part => part[0]).join('').toUpperCase() || '?';
  return <span className="community-comment-avatar" aria-hidden="true">{initials}</span>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!element», «autoFocus», «error».
 * Nhận «{ label, initialContent = '', submitLabel, disabled = false, autoFocus = false, onCancel, onSubmit }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useLayoutEffect [content]», «useEffect [autoFocus]».
 * Điểm gọi chính gồm «useId», «useRef», «useState», «resize», «observer.observe», «input.current.focus».
 * Trả về cây giao diện cho React render.
 */
function CommentForm({ label, initialContent = '', submitLabel, disabled = false, autoFocus = false, onCancel, onSubmit }) {
  const id = useId();
  /* Giữ «input» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const input = useRef(null);
  /* Giữ «submission» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const submission = useRef(null);
  /* Trạng thái «content» được cập nhật qua «setContent». K00165 · Nơi đặt lại gồm submit. */
  const [content, setContent] = useState(initialContent);
  /* Trạng thái «busy» được cập nhật qua «setBusy». K00166 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm submit. */
  const [busy, setBusy] = useState(false);
  /* Trạng thái «error» được cập nhật qua «setError». K00167 · Nơi đặt lại gồm submit. */
  const [error, setError] = useState('');
  /* Hiệu ứng liên quan đến «Math.min», «Math.max», «resize» khi phụ thuộc thay đổi, gồm «content». Hàm trả về phụ trách dọn dẹp. K00168 · Có nhánh dọn tài nguyên qua observer.disconnect. */
  useLayoutEffect(() => {
    const element = input.current;
    if (!element) return;
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «element.scrollHeight > element.clientHeight».
     * Điểm gọi trong mã gồm «CommentForm».
     * H00425 được tham chiếu từ CommentForm.
     */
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
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «submission.current», «!value || value.length > 2000», «!controller.signal.aborted».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «content.trim», «onSubmit».
   * Các lời gọi cập nhật gồm «setError», «setBusy», «setContent».
   * Xử lý lỗi qua «failure».
   * H00426 nhận thao tác từ E00147.
   */
  const submit = async event => {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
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
  return <form /* xét submission.current · cập nhật qua setError, setBusy, setContent. E00147 → H00426. */ onSubmit={submit} className="community-comment-form">
    <label htmlFor={id}>{label}</label>
    <textarea id={id} ref={input} rows={2} maxLength={2000} value={content} disabled={disabled || busy}
      /* khóa khi disabled || busy · cập nhật qua setContent, setError. E00148. */ onChange={event => { setContent(event.target.value); setError(''); }} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} />
    {error && <p id={`${id}-error`} role="alert">{error}</p>}
    <div><div className="community-comment-form-buttons">
      {onCancel && <button type="button" className="p-button" disabled={busy} /* «Hủy» · khóa khi busy · hiển thị phụ thuộc onCancel. E00149. */ onClick={onCancel}>Hủy</button>}
      <button /* Gửi biểu mẫu bao ngoài qua submit. Nút bị khóa khi disabled || busy || !content.trim() || Boolean(onCancel && content.trim() === initialContent.trim()). Tra E00147 tại biểu mẫu. */ type="submit" className="p-button primary" disabled={disabled || busy || !content.trim() || Boolean(onCancel && content.trim() === initialContent.trim())}>
        {busy ? 'Đang gửi...' : submitLabel}
      </button>
    </div></div>
  </form>;
}

/*
 * Trả về cây giao diện cho React render.
 * Nhận «{ state, onRetry }» từ bên gọi.
 */
function LoadFeedback({ state, onRetry }) {
  return <>{state.loading && <p role="status">Đang tải bình luận...</p>}
    {state.error && <p role="alert">{state.error} <button type="button" className="p-button" /* «Thử lại» · hiển thị phụ thuộc state.error. E00150. */ onClick={onRetry}>Thử lại</button></p>}</>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «result.totalPages < 2».
 * Nhận «{ result, page, onPage, label }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
function Pagination({ result, page, onPage, label }) {
  if (result.totalPages < 2) return null;
  return <nav className="community-comments-pagination" aria-label={label}>
    <button type="button" className="p-button" disabled={page === 0} /* «Trang trước» · khóa khi page === 0. E00151. */ onClick={() => onPage(page - 1)}>Trang trước</button>
    <span>{page + 1}/{result.totalPages}</span>
    <button type="button" className="p-button" disabled={page + 1 >= result.totalPages} /* «Trang sau» · khóa khi page + 1 >= result.totalPages. E00152. */ onClick={() => onPage(page + 1)}>Trang sau</button>
  </nav>;
}
