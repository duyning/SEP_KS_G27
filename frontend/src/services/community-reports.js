/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Cung cấp các thao tác cộng đồng · báo cáo cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «auth.js», «community.js».
 * Được tham chiếu từ «CommunityCommentReportDialog.jsx», «CommunityReportAiPanel.jsx», «CommunityReportDialog.jsx», «CommunityReportedComments.jsx», «CommunityCommentReportsPage.jsx», «CommunityReportsPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «reportPage», «reportDate», «normalizeDetail», «submit», «mine», «queue», «stats».
 * community-reports.js · F00560 · docs/modules/M08.md.
 */
import { request } from './auth.js';
import { normalizeCommunityPost } from './community.js';

export const reportReasons = {
  FRAUD: 'Có dấu hiệu lừa đảo',
  SPAM: 'Spam hoặc đăng trùng',
  INAPPROPRIATE: 'Nội dung không phù hợp',
  MISLEADING: 'Thông tin sai lệch',
  OTHER: 'Lý do khác',
};

export const reportStatuses = { OPEN: 'Chờ xử lý', RESOLVED: 'Đã xử lý', DISMISSED: 'Đã bỏ qua' };
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «/^\d{1,9}$/.test(value ?? '')».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «test», «Number».
 * H02718 được tham chiếu từ CommunityReportedComments, CommunityCommentReportsPage.
 */
export const reportPage = value => /^\d{1,9}$/.test(value ?? '') ? Number(value) : 0;
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «value».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «toLocaleString».
 * H02719 được tham chiếu từ CommunityReportsPage.
 */
export const reportDate = value => value ? new Date(value).toLocaleString('vi-VN') : '—';

const adminPath = '/api/admin/community/reports';
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «data.post».
 * Nhận «data» từ bên gọi.
 * Điểm gọi chính gồm «normalizeCommunityPost».
 */
const normalizeDetail = data => ({ ...data, post: data.post ? normalizeCommunityPost(data.post) : null });

export const communityReportsApi = {
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «evidence».
   * Nhận «postId», «reason» · lý do, «details», «evidence» từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «POST /api/community/posts/{postId}/reports → CommunityReportController.submit».
   * Điểm gọi chính gồm «body.append», «request».
   * H02721 được tham chiếu từ submit.
   */
  submit(postId, reason, details, evidence) {
    const body = new FormData();
    body.append('report', new Blob([JSON.stringify({ reason, details })], { type: 'application/json' }));
    if (evidence) body.append('evidence', evidence);
    return request(`/posts/${postId}/reports`, { basePath: '/api/community', method: 'POST', body });
  },
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/community/reports/mine → CommunityReportController.mine».
   * Nhận «page» · trang kết quả, «signal» · tín hiệu hủy từ bên gọi.
   * H02722 được tham chiếu từ CommunityReportsPage · A00083.
   */
  mine: (page, signal) => request(`/mine?page=${page}`, { basePath: '/api/community/reports', signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/admin/community/reports → CommunityReportController.queue».
   * Nhận «status» · trạng thái, «page» · trang kết quả, «signal» · tín hiệu hủy từ bên gọi.
   * H02723 được tham chiếu từ CommunityReportsPage · A00084.
   */
  queue: (status, page, signal) => request(`?status=${status}&page=${page}`, { basePath: adminPath, signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/admin/community/reports/stats → CommunityReportController.stats».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * H02724 được tham chiếu từ CommunityReportsPage · A00086.
   */
  stats: signal => request('/stats', { basePath: adminPath, signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/admin/community/reports/{id} → CommunityReportController.detail».
   * Nhận «id» · định danh, «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «then», «request».
   * H02725 được tham chiếu từ CommunityReportsPage · A00085.
   */
  detail: (id, signal) => request(`/${id}`, { basePath: adminPath, signal }).then(normalizeDetail),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/admin/community/reports/{id}/ai → CommunityReportAiController.view».
   * Nhận «id» · định danh, «signal» · tín hiệu hủy từ bên gọi.
   * H02726 · A00080.
   */
  ai: (id, signal) => request(`/${id}/ai`, { basePath: adminPath, signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/admin/community/reports/{id}/ai → CommunityReportAiController.request».
   * Nhận «id» · định danh từ bên gọi.
   * H02727 · A00081.
   */
  analyze: id => request(`/${id}/ai`, { basePath: adminPath, method: 'POST' }),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/admin/community/reports/{id}/evidence → CommunityReportController.evidence».
   * Nhận «id» · định danh, «signal» · tín hiệu hủy từ bên gọi.
   * H02728 được tham chiếu từ ReportEvidence · A00088.
   */
  evidence: (id, signal) => request(`/${id}/evidence`, { basePath: adminPath, signal, responseType: 'blob' }),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/admin/community/reports/{id}/decision → CommunityReportController.resolve».
   * Nhận «id» · định danh, «action», «reason» · lý do từ bên gọi.
   * Điểm gọi chính gồm «then», «request».
   * H02729 được tham chiếu từ submit · A00087.
   */
  resolve: (id, action, reason) => request(`/${id}/decision`, { basePath: adminPath, method: 'POST', body: { action, reason } }).then(normalizeDetail),
};
