/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp các thao tác dịch vụ cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «auth.js».
 * Được tham chiếu từ «ServiceRequests.jsx», «service-requests.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «valid», «one», «list», «id», «vietnamSchedule», «requestTime», «mine».
 * service-requests.js · F00626 · docs/modules/M04.md.
 */
import { request, ApiError } from './auth.js';
const basePath = '/api/service-requests';
const statuses = ['PENDING', 'ACCEPTED', 'REJECTED'];
/*
 * Điểm gọi chính gồm «statuses.includes».
 * Nhận «row» từ bên gọi.
 * Điểm gọi trong mã gồm «one».
 * H03455 được tham chiếu từ one.
 */
const valid = row => Number.isInteger(row?.requestId) && Number.isInteger(row.revision) && statuses.includes(row.status) && typeof row.serviceName === 'string';
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!valid(row)».
 * Nhận «row» từ bên gọi.
 * Điểm gọi chính gồm «valid».
 * Xử lý lỗi qua «ApiError».
 */
const one = row => { if (!valid(row)) throw new ApiError('Phản hồi yêu cầu không hợp lệ.', 502); return row; };
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!Array.isArray(rows) || !rows.every(valid)».
 * Nhận «rows» từ bên gọi.
 * Điểm gọi chính gồm «rows.every».
 * Xử lý lỗi qua «ApiError».
 */
const list = rows => { if (!Array.isArray(rows) || !rows.every(valid)) throw new ApiError('Danh sách yêu cầu không hợp lệ.', 502); return rows; };
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!Number.isInteger(value) || value <= 0».
 * Nhận «value» từ bên gọi.
 * Xử lý lỗi qua «ApiError».
 * Điểm gọi trong mã gồm «respond».
 * H03458 được tham chiếu từ serviceRequestsApi.respond.
 */
const id = value => { if (!Number.isInteger(value) || value <= 0) throw new ApiError('Mã yêu cầu không hợp lệ.', 400); return value; };
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)», «!Number.isFinite(Date.parse(result)) || Date.parse(result) <= Date.now()».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «test», «Date.parse», «Date.now».
 * Xử lý lỗi qua «Error».
 * H03459 được tham chiếu từ validate, submit.
 */
export function vietnamSchedule(value) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) throw new Error('Chọn ngày và giờ sử dụng dịch vụ.');
  const result = `${value}:00+07:00`;
  if (!Number.isFinite(Date.parse(result)) || Date.parse(result) <= Date.now()) throw new Error('Lịch sử dụng dịch vụ phải nằm trong tương lai.');
  return result;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «value».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «toLocaleString».
 * H03460 được tham chiếu từ ServiceRequests.
 */
export const requestTime = value => value ? new Date(value).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }) : '—';
export const serviceRequestsApi = {
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/service-requests/mine → ServiceRequestController.mine».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «then», «request».
   * H03461 · A00374.
   */
  mine: signal => request('/mine', { basePath, signal }).then(list),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/service-requests/incoming → ServiceRequestController.incoming».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «then», «request».
   * H03462 · A00375.
   */
  incoming: signal => request('/incoming', { basePath, signal }).then(list),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/service-requests → ServiceRequestController.submit».
   * Nhận «body» · nội dung gửi từ bên gọi.
   * Điểm gọi chính gồm «then», «request».
   * H03463 được tham chiếu từ submit · A00377.
   */
  submit: body => request('', { basePath, method: 'POST', body }).then(one),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/service-requests/{id}/response → ServiceRequestController.respond».
   * Nhận «requestId», «body» · nội dung gửi từ bên gọi.
   * Điểm gọi chính gồm «then», «request», «id».
   * H03464 được tham chiếu từ respond · A00378.
   */
  respond: (requestId, body) => request(`/${id(requestId)}/response`, { basePath, method: 'POST', body }).then(one),
};
