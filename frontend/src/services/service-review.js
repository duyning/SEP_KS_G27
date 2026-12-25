/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp các thao tác dịch vụ cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «auth.js».
 * Được tham chiếu từ «AdminServiceSummary.jsx», «StaffServiceApplicationsPage.jsx», «service-cancellation.test.js», «service-review.test.js», «service-supplement.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «id», «application», «detail», «validateServiceReview», «list», «review», «supplement».
 * service-review.js · F00627 · docs/modules/M04.md.
 */
import { ApiError, request } from './auth.js';
const basePath = '/api/staff/service-applications';
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!/^[1-9]\d*$/.test(String(value)) || Number(value) > 2147483647».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «test», «String», «Number».
 * Xử lý lỗi qua «ApiError».
 * Điểm gọi trong mã gồm «detail», «review», «supplement».
 * H03465 được tham chiếu từ serviceReviewApi.detail, serviceReviewApi.review.
 */
const id = value => {
  if (!/^[1-9]\d*$/.test(String(value)) || Number(value) > 2147483647) throw new ApiError('Mã hồ sơ không hợp lệ.', 400);
  return value;
};
/*
 * Điểm gọi chính gồm «includes».
 * Nhận «row» từ bên gọi.
 * Điểm gọi trong mã gồm «detail».
 * H03466 được tham chiếu từ detail.
 */
const application = row => row && Number.isInteger(row.registrationId) && typeof row.serviceName === 'string'
  && ['PENDING', 'APPROVED', 'REJECTED', 'NEEDS_SUPPLEMENT', 'CANCELLED'].includes(row.status) && Array.isArray(row.documents);
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!application(row?.application) || !Array.isArray(row.history)».
 * Nhận «row» từ bên gọi.
 * Điểm gọi chính gồm «application».
 * Xử lý lỗi qua «ApiError».
 * Điểm gọi trong mã gồm «detail», «review», «supplement».
 */
const detail = row => {
  if (!application(row?.application) || !Array.isArray(row.history)) throw new ApiError('Phản hồi hồ sơ không hợp lệ.', 502);
  return row;
};
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!['APPROVE', 'SUPPLEMENT', 'REJECT'].includes(decision)», «decision !== 'APPROVE' && (reason.trim().length < 10 || reason.length > 2000)», «decision === 'SUPPLEMENT'».
 * Nhận «decision», «reason» · lý do từ bên gọi.
 * Điểm gọi chính gồm «includes», «reason.trim».
 * H03468 nhận thao tác từ E03604.
 */
export function validateServiceReview(decision, reason) {
  const errors = {};
  if (!['APPROVE', 'SUPPLEMENT', 'REJECT'].includes(decision)) errors.decision = 'Vui lòng chọn duyệt, yêu cầu bổ sung hoặc từ chối hồ sơ.';
  if (decision !== 'APPROVE' && (reason.trim().length < 10 || reason.length > 2000)) {
    const label = decision === 'SUPPLEMENT' ? 'Nội dung cần bổ sung' : decision === 'REJECT' ? 'Lý do từ chối' : 'Nhận xét xét duyệt';
    errors.reason = label + ' phải có từ 10 đến 2000 ký tự.';
  }
  return errors;
}
export const serviceReviewApi = {
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!Array.isArray(rows) || !rows.every(application)».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «GET /api/staff/service-applications → ServiceReviewController.list».
   * Điểm gọi chính gồm «request», «rows.every».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H03469 được tham chiếu từ load, StaffServiceApplicationsPage.
   */
  async list(signal) {
    const rows = await request('', { basePath, signal });
    if (!Array.isArray(rows) || !rows.every(application)) throw new ApiError('Danh sách hồ sơ không hợp lệ.', 502);
    return rows;
  },
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/staff/service-applications/{id} → ServiceReviewController.detail».
   * Nhận «value», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «detail», «request», «id».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * Điểm gọi trong mã gồm «review», «supplement».
   * H03470 · A00381.
   */
  detail: async (value, signal) => detail(await request(`/${id(value)}`, { basePath, signal })),
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «capabilityDecision === 'APPROVE' && listingDecision === 'APPROVE' && !reason?.trim()».
   * Nhận «value», «capabilityDecision», «listingDecision», «reason» · lý do, «revision» từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «POST /api/staff/service-applications/{id}/review → ServiceReviewController.review».
   * Điểm gọi chính gồm «detail», «request», «id», «reason.trim».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H03471 được tham chiếu từ review · A00382.
   */
  review: async (value, capabilityDecision, listingDecision, reason, revision) => detail(await request(`/${id(value)}/review`, { basePath, method: 'POST', body: { capabilityDecision, listingDecision, reason: capabilityDecision === 'APPROVE' && listingDecision === 'APPROVE' && !reason?.trim() ? 'Đã kiểm tra và duyệt thành công.' : reason, revision } })),
  /*
   * Điểm gọi chính gồm «detail», «request», «id».
   * Nhận «value», «reason» · lý do, «revision» từ bên gọi.
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H03472 được tham chiếu từ review · A00379.
   */
  supplement: async (value, reason, revision) => detail(await request('/' + id(value) + '/supplement-request', { basePath, method: 'POST', body: { reason, revision } })),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/staff/service-applications/{id}/files/{fileId} → ServiceReviewController.file».
   * Nhận «value», «fileId» từ bên gọi.
   * Điểm gọi chính gồm «request», «id».
   * H03473 được tham chiếu từ ReviewDocument, retry · A00383.
   */
  file: (value, fileId) => request(`/${id(value)}/files/${id(fileId)}`, { basePath, responseType: 'blob' }),
};
