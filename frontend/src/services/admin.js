/*
 * Module Gói chủ trọ và quản trị · Web React.
 * Cung cấp các thao tác quản trị cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «auth.js».
 * Được tham chiếu từ «AdminDashboardPage.jsx», «StaffAccountForm.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «page», «createStaff», «dashboard», «list», «changeAccountStatus».
 * admin.js · F00546 · docs/modules/M07.md.
 */
import {ApiError, request} from './auth.js';
const basePath='/api/admin';
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
 * Nhận «data» từ bên gọi.
 * Xử lý lỗi qua «ApiError».
 * Điểm gọi trong mã gồm «list».
 * H02634 được tham chiếu từ adminApi.list.
 */
function page(data) {
  if(!data || !Array.isArray(data.content) || !Number.isInteger(data.totalElements) || !Number.isInteger(data.totalPages) || !Number.isInteger(data.number) || !Number.isInteger(data.size))throw new ApiError('Dữ liệu quản trị không hợp lệ. Vui lòng thử lại.',502);
  return data;
}
export const adminApi={
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
   * Nhận «values» từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «POST /api/admin/accounts/staff → AdminOverviewController.createStaff».
   * Điểm gọi chính gồm «request», «includes».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02635 được tham chiếu từ submit.
   */
  async createStaff(values) {
    const data = await request('/accounts/staff', {basePath, method: 'POST', body: values});
    if (!Number.isInteger(data?.userId) || typeof data.identifier !== 'string'
      || data.role !== 'STAFF' || !['EMAIL', 'SMS'].includes(data.channel)) {
      throw new ApiError('Không xác minh được kết quả tạo tài khoản Staff.', 502);
    }
    return data;
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «GET /api/admin/dashboard → AdminOverviewController.dashboard».
   * Điểm gọi chính gồm «request», «every».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02636 được tham chiếu từ AdminDashboardPage · A00010.
   */
  async dashboard(signal){const data=await request('/dashboard',{basePath,signal});if(!data || !['totalAccounts','activeAccounts','totalProperties','pendingVerifications','unassignedVerifications'].every(key=>Number.isInteger(data[key])&&data[key]>=0) || !['roles','staff','recentApplications','activities'].every(key=>Array.isArray(data[key])))throw new ApiError('Không xác minh được dữ liệu tổng quan.',502);return data;},
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!endpoint».
   * Nhận «view», «filters», «signal» · tín hiệu hủy từ bên gọi.
   * Gọi GET /api/admin/accounts → AdminOverviewController.accounts hoặc GET /api/admin/assignments → AdminOverviewController.assignments hoặc GET /api/admin/activity → AdminOverviewController.activity.
   * Điểm gọi chính gồm «page», «request».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02637 được tham chiếu từ AdminDashboardPage · A00011, A00014, A00015.
   */
  async list(view,filters,signal){const endpoint={accounts:'accounts',assignment:'assignments',activity:'activity'}[view];if(!endpoint)throw new ApiError('Mục quản trị không hợp lệ.',400);return page(await request(`/${endpoint}?${new URLSearchParams(filters)}`,{basePath,signal}));},
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «account?.userId !== userId || account.status !== status».
   * Nhận «userId» · tài khoản, «status» · trạng thái từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «PATCH /api/admin/accounts/{userId}/status → AdminOverviewController.changeAccountStatus».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02638 được tham chiếu từ saveAccountStatus.
   */
  async changeAccountStatus(userId, status) {
    const account = await request(`/accounts/${userId}/status`, {
      basePath, method: 'PATCH', body: {status},
    });
    if (account?.userId !== userId || account.status !== status) {
      throw new ApiError('Không xác minh được trạng thái tài khoản. Vui lòng thử lại.', 502);
    }
    return account;
  },
};
