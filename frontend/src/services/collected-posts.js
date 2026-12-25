/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Cung cấp các thao tác tổng hợp cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «auth.js».
 * Được tham chiếu từ «CollectedPostsFeed.jsx», «StaffCollectedPostsPage.jsx», «collected-posts.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «feed», «scrape», «remove», «publish», «auth».
 * collected-posts.js · F00551 · docs/modules/M08.md.
 */
import { request } from './auth.js';

const basePath = '/api/staff/collected-posts';
export const collectedPostsApi = {
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «staff», «before !== null».
   * Nhận «{ staff = false, published = false, before = null, signal } = {}» từ bên gọi.
   * Gọi GET /api/staff/collected-posts → CollectedPostController.drafts hoặc GET /api/public/collected-posts → CollectedPostController.publicFeed. «String», «request».
   * H02676 được tham chiếu từ useCollectedFeed · A00029, A00028.
   */
  feed({ staff = false, published = false, before = null, signal } = {}) {
    const params = new URLSearchParams();
    if (staff) params.set('published', String(published));
    if (before !== null) params.set('before', String(before));
    return request(`?${params}`, { basePath: staff ? basePath : '/api/public/collected-posts', authenticated: staff, signal });
  },
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/staff/collected-posts/scrape → CollectedPostController.scrape».
   * Nhận «groupUrl», «signal» · tín hiệu hủy từ bên gọi.
   * H02677 được tham chiếu từ scrape · A00030.
   */
  scrape: (groupUrl, signal) => request('/scrape', { basePath, method: 'POST', body: { groupUrl }, signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «DELETE /api/staff/collected-posts/{id} → CollectedPostController.delete».
   * Nhận «id» · định danh, «signal» · tín hiệu hủy từ bên gọi.
   * H02678 được tham chiếu từ removePost · A00033.
   */
  remove: (id, signal) => request(`/${id}`, { basePath, method: 'DELETE', signal }),
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «published».
   * Nhận «postIds», «published», «signal» · tín hiệu hủy từ bên gọi.
   * Gọi POST /api/staff/collected-posts/publish → CollectedPostController.publish hoặc POST /api/staff/collected-posts/unpublish → CollectedPostController.unpublish.
   * H02679 được tham chiếu từ changeVisibility · A00031, A00032.
   */
  publish: (postIds, published, signal) => request(published ? '/publish' : '/unpublish', { basePath, method: 'POST', body: { postIds }, signal }),
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «action === 'status'».
   * Nhận «action», «signal» · tín hiệu hủy từ bên gọi.
   * Gọi GET /api/staff/collected-posts/auth/status → CollectedPostController.authStatus hoặc POST /api/staff/collected-posts/auth/login → CollectedPostController.login hoặc POST /api/staff/collected-posts/auth/cancel → CollectedPostController.cancel.
   * H02680 được tham chiếu từ StaffCollectedPostsPage, auth · A00034, A00035, A00036.
   */
  auth: (action, signal) => request(`/auth/${action}`, { basePath, method: action === 'status' ? 'GET' : 'POST', signal }),
};
