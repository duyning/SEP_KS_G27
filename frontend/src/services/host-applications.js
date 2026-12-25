/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp các thao tác chủ trọ cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «auth.js».
 * Được tham chiếu từ «HostIdentityImage.jsx», «BecomeHostPage.jsx», «StaffHostDetailTemplate.jsx», «staff-host-applications.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «current», «identityImage», «submit», «applicationFieldLabel».
 * host-applications.js · F00568 · docs/modules/M04.md.
 */
import { request } from './auth.js';

const basePath = '/api/host-applications';

export const hostApplicationApi = {
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/host-applications/current → HostApplicationController.current».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * H02797 · A00100.
   */
  current: (signal) => request('/current', { basePath, signal }),
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «side==='back'».
   * Nhận «id» · định danh, «signal» · tín hiệu hủy, «side='front'» từ bên gọi.
   * Gọi GET /api/host-applications/{id}/identity-image → HostApplicationController.identity.
   * H02798 được tham chiếu từ IdentitySide · A00101.
   */
  identityImage: (id,signal,side='front') => request(`/${id}/identity-image${side==='back'?'?side=back':''}`, { basePath, signal, responseType:'blob' }),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/host-applications → HostApplicationController.submit».
   * Nhận «body» · nội dung gửi từ bên gọi.
   * H02799 được tham chiếu từ submit · A00102.
   */
  submit: (body) => request('', { basePath, method: 'POST', body })
};

export const applicantCapacities = [
  ['OWNER', 'Chủ sở hữu'],
  ['AUTHORIZED_MANAGER', 'Người được ủy quyền quản lý'],
  ['SUBLESSOR', 'Người thuê để cho thuê lại']
];

export const rentalExperiences = [
  ['FIRST_TIME', 'Chưa có kinh nghiệm'],
  ['UNDER_TWO_YEARS', 'Dưới 2 năm'],
  ['TWO_YEARS_OR_MORE', 'Từ 2 năm trở lên']
];

export const hostApplicationFieldLabels = {
  identityImage: 'Ảnh mặt trước và mặt sau CCCD',
  targetCommune: 'Khu vực hoạt động chính',
  expectedScale: 'Quy mô phòng dự kiến',
  introduction: 'Ghi chú cho nhân viên xét duyệt',
  applicantCapacity: 'Tư cách cho thuê',
  rentalExperience: 'Kinh nghiệm quản lý',
  accPhone: 'Số điện thoại liên hệ chính chủ',
  accFullName: 'Họ và tên người đăng ký',
  accEmail: 'Email tài khoản'
};

/*
 * Điểm gọi chính gồm «options.find».
 * Nhận «options», «value» từ bên gọi.
 */
export const applicationFieldLabel = (options, value) =>
  options.find(([key]) => key === value)?.[1] || 'Chưa cung cấp';
