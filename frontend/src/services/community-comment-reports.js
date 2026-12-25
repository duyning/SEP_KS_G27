/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Cung cấp các thao tác cộng đồng · bình luận · báo cáo cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «auth.js», «community.js».
 * Được tham chiếu từ «CommunityCommentReportDialog.jsx», «CommunityReportAiPanel.jsx», «CommunityReportedComments.jsx», «CommunityCommentReportsPage.jsx», «community-comment-reports.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «commentReportReviewUrl», «submit», «queue», «posts», «stats», «ai», «detail».
 * community-comment-reports.js · F00553 · docs/modules/M08.md.
 */
import {request} from './auth.js';
import {normalizeCommunityPost} from './community.js';

const adminPath = '/api/admin/community/comment-reports';
// Keep the post and navigation page, but reset a reason filter from the previous comment.
/*
 * Điểm gọi chính gồm «next.set», «String», «next.delete».
 * Nhận «params», «postId», «reportId» từ bên gọi.
 * H02683 nhận thao tác từ E00214.
 */
export function commentReportReviewUrl(params, postId, reportId) {
  const next = new URLSearchParams(params);
  next.set('post', String(postId));
  next.set('id', String(reportId));
  next.set('review', '1');
  next.delete('reason');
  next.delete('comment'); next.delete('root'); next.delete('commentPage');
  return `/admin/community/comment-reports?${next}`;
}
export const commentReportsApi = {
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/community/posts/{postId}/comments/{commentId}/reports → CommunityCommentReportController.submit».
   * Nhận «postId», «commentId», «reason» · lý do, «details» từ bên gọi.
   * H02684 được tham chiếu từ submit · A00048.
   */
  submit: (postId, commentId, reason, details) => request(`/posts/${postId}/comments/${commentId}/reports`, {
    basePath: '/api/community', method: 'POST', body: {reason, details},
  }),
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «postId».
   * Nhận «status» · trạng thái, «page» · trang kết quả, «signal» · tín hiệu hủy, «postId» từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «GET /api/admin/community/comment-reports → CommunityCommentReportController.queue».
   * Điểm gọi chính gồm «request», «encodeURIComponent».
   * H02685 được tham chiếu từ CommunityReportedComments, openPostCommentReview · A00049.
   */
  queue: (status, page, signal, postId) => request(`?status=${encodeURIComponent(status)}&page=${page}${postId ? `&postId=${postId}` : ''}`, {basePath: adminPath, signal}),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/admin/community/comment-reports/posts → CommunityCommentReportController.posts».
   * Nhận «status» · trạng thái, «page» · trang kết quả, «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «request», «encodeURIComponent».
   * H02686 được tham chiếu từ CommunityCommentReportsPage · A00050.
   */
  posts: (status, page, signal) => request(`/posts?status=${encodeURIComponent(status)}&page=${page}`, {basePath: adminPath, signal}),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/admin/community/comment-reports/stats → CommunityCommentReportController.stats».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * H02687 được tham chiếu từ CommunityCommentReportsPage · A00051.
   */
  stats: signal => request('/stats', {basePath: adminPath, signal}),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/admin/community/comment-reports/{id}/ai → CommunityCommentReportController.ai».
   * Nhận «id» · định danh, «signal» · tín hiệu hủy từ bên gọi.
   * H02688 · A00045.
   */
  ai: (id,signal) => request(`/${id}/ai`, {basePath:adminPath,signal}),
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «data.post».
   * Nhận «id» · định danh, «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «GET /api/admin/community/comment-reports/{id} → CommunityCommentReportController.detail».
   * Điểm gọi chính gồm «then», «request», «normalizeCommunityPost».
   * H02689 được tham chiếu từ CommunityCommentReportsPage, openPostCommentReview · A00052.
   */
  detail: (id, signal) => request(`/${id}`, {basePath: adminPath, signal}).then(data=>({...data,post:data.post?normalizeCommunityPost(data.post):null})),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/admin/community/comment-reports/{id}/decision → CommunityCommentReportController.resolve».
   * Nhận «id» · định danh, «action», «reason» · lý do, «version» từ bên gọi.
   * H02690 được tham chiếu từ submit · A00053.
   */
  resolve: (id, action, reason, version) => request(`/${id}/decision`, {basePath: adminPath, method: 'POST', body: {action, reason, version}}),
};

export const commentReviewContextApi = {
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/admin/community/comment-reports/context/{postId}/comments → CommunityCommentReportController.context».
   * Nhận «postId», «page» · trang kết quả, «signal» · tín hiệu hủy từ bên gọi.
   * H02691 · A00047.
   */
  comments: (postId,page,signal) => request(`/context/${postId}/comments?page=${page}`,{basePath:adminPath,signal}),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/admin/community/comment-reports/context/{postId}/comments → CommunityCommentReportController.context».
   * Nhận «postId», «parentId», «page» · trang kết quả, «signal» · tín hiệu hủy từ bên gọi.
   * H02692 · A00047.
   */
  replies: (postId,parentId,page,signal) => request(`/context/${postId}/comments?parentId=${parentId}&page=${page}`,{basePath:adminPath,signal}),
};

// Resolve old post-only links directly into review, without rendering a second queue.
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!queue.content.length && status !== 'ALL'», «!row».
 * Nhận «postId», «status» · trạng thái, «signal» · tín hiệu hủy từ bên gọi.
 * Điểm gọi chính gồm «commentReportsApi.queue», «commentReportsApi.detail».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H02693 được tham chiếu từ CommunityCommentReportsPage.
 */
export async function openPostCommentReview(postId, status, signal) {
  let queue = await commentReportsApi.queue(status, 0, signal, postId);
  if (!queue.content.length && status !== 'ALL') queue = await commentReportsApi.queue('ALL', 0, signal, postId);
  const row = queue.content[0];
  if (!row) return null;
  const detail = await commentReportsApi.detail(row.selectedId, signal);
  return {...detail, selectedReportId:row.selectedId};
}
