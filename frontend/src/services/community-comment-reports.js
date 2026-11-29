import {request} from './auth.js';
import {normalizeCommunityPost} from './community.js';

const adminPath = '/api/admin/community/comment-reports';
// Keep the post and navigation page, but reset a reason filter from the previous comment.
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
  submit: (postId, commentId, reason, details) => request(`/posts/${postId}/comments/${commentId}/reports`, {
    basePath: '/api/community', method: 'POST', body: {reason, details},
  }),
  queue: (status, page, signal, postId) => request(`?status=${encodeURIComponent(status)}&page=${page}${postId ? `&postId=${postId}` : ''}`, {basePath: adminPath, signal}),
  posts: (status, page, signal) => request(`/posts?status=${encodeURIComponent(status)}&page=${page}`, {basePath: adminPath, signal}),
  stats: signal => request('/stats', {basePath: adminPath, signal}),
  ai: (id,signal) => request(`/${id}/ai`, {basePath:adminPath,signal}),
  detail: (id, signal) => request(`/${id}`, {basePath: adminPath, signal}).then(data=>({...data,post:data.post?normalizeCommunityPost(data.post):null})),
  resolve: (id, action, reason, version) => request(`/${id}/decision`, {basePath: adminPath, method: 'POST', body: {action, reason, version}}),
};

export const commentReviewContextApi = {
  comments: (postId,page,signal) => request(`/context/${postId}/comments?page=${page}`,{basePath:adminPath,signal}),
  replies: (postId,parentId,page,signal) => request(`/context/${postId}/comments?parentId=${parentId}&page=${page}`,{basePath:adminPath,signal}),
};

// Resolve old post-only links directly into review, without rendering a second queue.
export async function openPostCommentReview(postId, status, signal) {
  let queue = await commentReportsApi.queue(status, 0, signal, postId);
  if (!queue.content.length && status !== 'ALL') queue = await commentReportsApi.queue('ALL', 0, signal, postId);
  const row = queue.content[0];
  if (!row) return null;
  const detail = await commentReportsApi.detail(row.selectedId, signal);
  return {...detail, selectedReportId:row.selectedId};
}
