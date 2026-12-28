/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp các thao tác dịch vụ · đánh giá cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «auth.js».
 * Được tham chiếu từ «AdminServiceSummary.jsx», «ServiceComplaints.jsx», «ServiceFeedbackMedia.jsx», «ServiceRatingUpload.jsx», «ServiceRatings.jsx», «ServicesCatalog.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «call», «multipart», «rating», «complaint», «detail», «verified», «ratings».
 * service-feedback.js · F00621 · docs/modules/M04.md.
 */
import { request, ApiError } from './auth.js';

/*
 * Điểm gọi chính gồm «request».
 * Nhận «path», «options = {}» từ bên gọi.
 * Điểm gọi trong mã gồm «ratings», «rate», «reply».
 * H03413 được tham chiếu từ serviceFeedbackApi.ratings, serviceFeedbackApi.rate.
 */
const call = (path, options = {}) => request(path, { basePath: '/api', ...options });
/*
 * Điểm gọi chính gồm «body.append», «images.forEach».
 * Nhận «details», «images = []» từ bên gọi.
 * Điểm gọi trong mã gồm «rate», «report», «explain».
 * H03414 được tham chiếu từ serviceFeedbackApi.rate, serviceFeedbackApi.report.
 */
const multipart = (details, images = []) => {
  const body = new FormData();
  body.append('details', new Blob([JSON.stringify(details)], { type: 'application/json' }));
  images.forEach(file => body.append('image', file));
  return body;
};
/*
 * Xử lý «rating» trong phạm vi dịch vụ · đánh giá.
 * Nhận «r» từ bên gọi.
 * Điểm gọi trong mã gồm «reply».
 * H03415 được tham chiếu từ serviceFeedbackApi.reply.
 */
const rating = r => r && Number.isInteger(r.ratingId) && Number.isInteger(r.stars) && r.stars >= 0 && r.stars <= 5 && Array.isArray(r.imageUrls);
export const complaintLabels = { PENDING: 'Chờ xử lý', RESOLVED: 'Đã xử lý' };
/*
 * Xử lý «complaint» trong phạm vi khiếu nại.
 * Nhận «c» từ bên gọi.
 * Điểm gọi trong mã gồm «detail».
 */
const complaint = c => c && Number.isInteger(c.complaintId) && Number.isInteger(c.revision) && Object.hasOwn(complaintLabels, c.status);
/*
 * Điểm gọi chính gồm «complaint».
 * Nhận «d» từ bên gọi.
 * Điểm gọi trong mã gồm «report», «complaint», «explain».
 * H03417 được tham chiếu từ serviceFeedbackApi.report, serviceFeedbackApi.complaint.
 */
const detail = d => d && complaint(d.complaint) && Array.isArray(d.history) && Array.isArray(d.imageUrls);
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!check(value)».
 * Nhận «value», «check» từ bên gọi.
 * Điểm gọi chính gồm «check».
 * Xử lý lỗi qua «ApiError».
 * Điểm gọi trong mã gồm «ratings», «rate», «reply».
 * H03418 được tham chiếu từ serviceFeedbackApi.ratings, serviceFeedbackApi.rate.
 */
const verified = (value, check) => { if (!check(value)) throw new ApiError('Chưa xác nhận được dữ liệu. Vui lòng tải lại để kiểm tra.', 502); return value; };
export const serviceFeedbackApi = {
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «stars === ''».
   * Nhận «id» · định danh, «stars», «page» · trang kết quả, «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «verified», «call», «d.items.every».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H03419 được tham chiếu từ ServiceRatings · A00359.
   */
  ratings: async (id, stars, page, signal) => verified(await call(`/services/${id}/ratings?page=${page}${stars === '' ? '' : `&stars=${stars}`}`, { signal }),
    d => d && Array.isArray(d.items) && d.items.every(rating) && Array.isArray(d.counts) && d.counts.length === 6 && Number.isInteger(d.total) && Number.isInteger(d.totalPages)),
  /*
   * Điểm gọi chính gồm «verified», «call», «multipart».
   * Nhận «id» · định danh, «stars», «content», «images» từ bên gọi.
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H03420 được tham chiếu từ submit · A00360.
   */
  rate: async (id, stars, content, images) => verified(await call(`/services/${id}/ratings`, { method: 'POST', body: multipart({ stars, content }, images) }), rating),
  /*
   * Điểm gọi chính gồm «verified», «call», «rating».
   * Nhận «id» · định danh, «content» từ bên gọi.
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H03421 được tham chiếu từ send.
   */
  reply: async (id, content) => verified(await call(`/service-ratings/${id}/reply`, { method: 'POST', body: { content } }), r => rating(r) && r.ratingId === id && typeof r.reply === 'string'),
  /*
   * Điểm gọi chính gồm «verified», «call», «multipart», «detail».
   * Nhận «serviceId», «content», «images» từ bên gọi.
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H03422 được tham chiếu từ submit · A00354.
   */
  report: async (serviceId, content, images) => verified(await call('/service-complaints', { method: 'POST', body: multipart({ serviceId, content }, images) }), d => detail(d) && d.complaint.status === 'PENDING'),
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «scope === 'staff'».
   * Nhận «scope», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «verified», «call», «rows.every».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H03423 được tham chiếu từ load, ServiceComplaints · A00352, A00351, A00350.
   */
  complaints: async (scope, signal) => verified(await call(scope === 'staff' ? '/staff/service-complaints' : `/service-complaints/${scope}`, { signal }), rows => Array.isArray(rows) && rows.every(complaint)),
  /*
   * Điểm gọi chính gồm «verified», «call», «detail».
   * Nhận «id» · định danh, «signal» · tín hiệu hủy từ bên gọi.
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * Điểm gọi trong mã gồm «detail».
   */
  complaint: async (id, signal) => verified(await call(`/service-complaints/${id}`, { signal }), d => detail(d) && d.complaint.complaintId === id),
  /*
   * Điểm gọi chính gồm «verified», «call», «multipart», «detail».
   * Nhận «id» · định danh, «revision», «content», «images» từ bên gọi.
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H03425 được tham chiếu từ send · A00355.
   */
  explain: async (id, revision, content, images) => verified(await call(`/service-complaints/${id}/explanation`, { method: 'POST', body: multipart({ revision, content }, images) }), d => detail(d) && d.complaint.complaintId === id && d.complaint.revision === revision + 1 && d.complaint.status === 'PENDING' && d.complaint.responseRequested === false),
  /*
   * Điểm gọi chính gồm «verified», «call», «detail».
   * Nhận «id» · định danh, «revision», «action», «content» từ bên gọi.
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H03426 được tham chiếu từ send · A00356.
   */
  decide: async (id, revision, action, content) => verified(await call(`/staff/service-complaints/${id}/review`, { method: 'POST', body: { revision, action, content } }), d => detail(d) && d.complaint.complaintId === id && d.complaint.revision === revision + 1),
  /*
   * Điểm gọi chính gồm «request».
   * Nhận «url» · địa chỉ, «signal» · tín hiệu hủy từ bên gọi.
   * H03427 được tham chiếu từ PrivateImage.
   */
  image: (url, signal) => request(url, { basePath: '', responseType: 'blob', signal }),
};
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «images.length > 5», «biểu thức tại chỗ».
 * Nhận «images» từ bên gọi.
 * Điểm gọi chính gồm «images.some», «includes».
 * H03428 nhận thao tác từ E01027.
 */
export function feedbackImageError(images) {
  if (images.length > 5) return 'Chọn tối đa 5 ảnh.';
  if (images.some(file => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || !file.size || file.size > 5 * 1024 * 1024)) return 'Ảnh phải là JPG, PNG hoặc WEBP, có nội dung và tối đa 5 MB/ảnh.';
  return '';
}
