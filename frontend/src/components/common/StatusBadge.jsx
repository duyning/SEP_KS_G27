/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý «StatusBadge».
 * Được tham chiếu từ «CommunityFeedCard.jsx», «ServiceManagement.jsx», «ServiceRegistrationModal.jsx», «ServiceRequests.jsx», «StaffAssistanceRequestDetailPage.jsx», «StaffCommunityModerationDetailPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «StatusBadge».
 * StatusBadge.jsx · F00318 · docs/modules/M04.md.
 */
const labels = { ACTIVE: 'Đang công khai', PUBLIC: 'Đang công khai', APPROVED: 'Đã duyệt', VERIFIED: 'Đã xác minh', PENDING: 'Chờ duyệt', PENDING_REVIEW: 'Chờ duyệt', NEEDS_SUPPLEMENT: 'Cần bổ sung', NEED_CHANGES: 'Cần bổ sung', REJECTED: 'Bị từ chối', ERROR: 'Lỗi', DRAFT: 'Nháp', INACTIVE: 'Ngừng hoạt động', DELETED: 'Đã ngừng công khai', HIDDEN: 'Đã ẩn', ACCEPTED: 'Đã nhận', CANCELLED: 'Đã hủy', COMPLETED: 'Hoàn thành', RESOLVED: 'Đã giải quyết', AVAILABLE: 'Còn trống', VACANT: 'Còn trống', OCCUPIED: 'Đã thuê', IN_PROGRESS: 'Đang xử lý', ASSIGNED: 'Đã phân công' };
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ», «['PENDING','PENDING_REVIEW','NEEDS_SUPPLEMENT','NEED_CHANGES','WAITING_FOR_HOST'].includes(value)», «['REJECTED','ERROR','HIDDEN'].includes(value)».
 * Nhận «{ status = '', label, children, tone, className = '', ...props }» từ bên gọi.
 * Điểm gọi chính gồm «toUpperCase», «includes».
 * Trả về cây giao diện cho React render.
 */
export default function StatusBadge({ status = '', label, children, tone, className = '', ...props }) {
  const value = (status || '').toUpperCase();
  const semantic = ['ACTIVE','PUBLIC','APPROVED','VERIFIED','ACCEPTED','COMPLETED','RESOLVED','AVAILABLE','VACANT'].includes(value) ? 'success' : ['PENDING','PENDING_REVIEW','NEEDS_SUPPLEMENT','NEED_CHANGES','WAITING_FOR_HOST'].includes(value) ? 'warning' : ['REJECTED','ERROR','HIDDEN'].includes(value) ? 'danger' : 'neutral';
  const aliases = { emerald: 'success', green: 'success', teal: 'success', amber: 'warning', yellow: 'warning', rose: 'danger', red: 'danger', error: 'danger', slate: 'neutral', blue: 'info', purple: 'info' };
  return <span className={'ui-badge status-badge ' + className} data-tone={aliases[tone] || tone || semantic} {...props}><span className="ui-badge-dot" aria-hidden="true"/>{children || label || labels[value] || status || '—'}</span>;
}
