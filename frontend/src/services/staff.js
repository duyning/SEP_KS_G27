/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp các thao tác vận hành cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «auth.js».
 * Được tham chiếu từ «StaffUI.jsx», «VerificationDetailSections.jsx», «PortalLayout.jsx», «StaffPropertyVerificationDetailPage.jsx», «staff-api.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «positive», «validSummary», «detail», «dashboard», «verifications», «file», «review».
 * staff.js · F00631 · docs/modules/M04.md.
 */
import { ApiError, request } from './auth.js';
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!/^\d+$/.test(String(id)) || Number(id) < 1 || Number(id) > 2147483647».
 * Nhận «id» · định danh từ bên gọi.
 * Điểm gọi chính gồm «test», «String», «Number».
 * Xử lý lỗi qua «ApiError».
 * Điểm gọi trong mã gồm «detail», «file», «review».
 * H03497 được tham chiếu từ staffApi.detail, staffApi.file.
 */
const positive = id => { if (!/^\d+$/.test(String(id)) || Number(id) < 1 || Number(id) > 2147483647) throw new ApiError('Mã hồ sơ không hợp lệ.', 400); return id; };
/*
 * Điểm gọi chính gồm «includes».
 * Nhận «data» từ bên gọi.
 * Điểm gọi trong mã gồm «detail».
 * H03498 được tham chiếu từ detail.
 */
const validSummary = data => data && Number.isInteger(data.registrationId) && typeof data.name === 'string' && ['PENDING', 'NEEDS_SUPPLEMENT', 'APPROVED', 'REJECTED'].includes(data.status);
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
 * Nhận «data» từ bên gọi.
 * Điểm gọi chính gồm «validSummary», «every».
 * Xử lý lỗi qua «ApiError».
 * Điểm gọi trong mã gồm «detail», «review».
 */
function detail(data) {
  if (!validSummary(data?.summary) || !['photos', 'documents', 'history'].every(key => Array.isArray(data[key]))) throw new ApiError('Dữ liệu hồ sơ không hợp lệ.', 502);
  return data;
}
export const staffApi = {
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «GET /api/staff/dashboard → StaffController.dashboard».
   * Điểm gọi chính gồm «request», «every».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H03500 được tham chiếu từ OperationsLayout.
   */
  async dashboard(signal) {
    const data = await request('/dashboard', { basePath: '/api/staff', signal });
    if (!data || !Array.isArray(data.queue) || !Array.isArray(data.activities) || !['pendingVerifications', 'pendingReports', 'pendingSupport', 'pendingCommunity', 'activeProperties', 'processedTasks'].every(key => Number.isInteger(data[key]) && data[key] >= 0)) throw new ApiError('Dữ liệu bảng điều khiển không hợp lệ.', 502);
    return data;
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!Array.isArray(data) || !data.every(validSummary)».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «GET /api/staff/verifications → StaffController.verifications».
   * Điểm gọi chính gồm «request», «data.every».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   */
  async verifications(signal) {
    const data = await request('/verifications', { basePath: '/api/staff', signal });
    if (!Array.isArray(data) || !data.every(validSummary)) throw new ApiError('Danh sách hồ sơ không hợp lệ.', 502);
    return data;
  },
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/staff/verifications/{id} → StaffController.detail».
   * Nhận «signal» · tín hiệu hủy, «id» · định danh từ bên gọi.
   * Điểm gọi chính gồm «detail», «request», «positive».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * Điểm gọi trong mã gồm «review».
   * H03502 · A00386.
   */
  async detail(signal, id) { return detail(await request(`/verifications/${positive(id)}`, { basePath: '/api/staff', signal })); },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!['image/jpeg', 'image/png', 'image/webp', 'application/pdf'].includes(blob.type) || blob.size === 0».
   * Nhận «id» · định danh, «fileId», «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «GET /api/staff/verifications/{id}/files/{fileId} → StaffController.file».
   * Điểm gọi chính gồm «request», «positive», «includes».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H03503 được tham chiếu từ StaffThumbnail, openFile.
   */
  async file(id, fileId, signal) {
    const blob = await request(`/verifications/${positive(id)}/files/${positive(fileId)}`, { basePath: '/api/staff', signal, responseType: 'blob' });
    if (!['image/jpeg', 'image/png', 'image/webp', 'application/pdf'].includes(blob.type) || blob.size === 0) throw new ApiError('Không tải được tài liệu.', 502);
    return blob;
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!Number.isSafeInteger(assignmentVersion) || assignmentVersion < 0», «requestedFields», «hasFieldNotes».
   * Nhận «id» · định danh, «decision», «note», «signal» · tín hiệu hủy, «requestedFields», «assignmentVersion», «fieldNotes» từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «POST /api/staff/verifications/{id}/review → StaffController.review».
   * Điểm gọi chính gồm «detail», «request», «positive».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H03504 được tham chiếu từ review.
   */
  async review(id, decision, note, signal, requestedFields, assignmentVersion, fieldNotes) {
    if (!Number.isSafeInteger(assignmentVersion) || assignmentVersion < 0) throw new ApiError('Chưa xác minh được phiên bản phân công. Vui lòng tải lại hồ sơ.', 409);
    const hasFieldNotes = fieldNotes && typeof fieldNotes === 'object' && Object.keys(fieldNotes).length > 0;
    return detail(await request(`/verifications/${positive(id)}/review`, { basePath: '/api/staff', method: 'POST', body: { decision, note, assignmentVersion, ...(requestedFields ? { requestedFields } : {}), ...(hasFieldNotes ? { fieldNotes } : {}) }, signal }));
  },
  /*
   * Đọc chi tiết báo cáo thông tin nhà trọ:
   * GET /api/staff/property-reports/{reportId} -> StaffController.propertyReportDetail
   */
  async propertyReportDetail(reportId, signal) {
    return request(`/property-reports/${positive(reportId)}`, { basePath: '/api/staff', signal });
  },
  /*
   * Xử lý & phản hồi báo cáo thông tin nhà trọ:
   * POST /api/staff/property-reports/{reportId}/resolve -> StaffController.resolvePropertyReport
   */
  async resolvePropertyReport(reportId, { decision, resolutionNote, notifyHost = true }) {
    return request(`/property-reports/${positive(reportId)}/resolve`, {
      basePath: '/api/staff',
      method: 'POST',
      body: { decision, resolutionNote, notifyHost },
    });
  },
};
