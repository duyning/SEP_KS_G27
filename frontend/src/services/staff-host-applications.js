/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp các thao tác vận hành · chủ trọ cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «auth.js».
 * Được tham chiếu từ «PortalLayout.jsx», «StaffHostRegistrationDetailPage.jsx», «StaffHostRegistrationsPage.jsx», «StaffHostShell.jsx», «staff-host-applications.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «formatApplicationDate», «formatRelativeTime», «isLongPendingApplication», «formatProcessedBreakdown», «isKpiStatusActive», «list», «detail».
 * staff-host-applications.js · F00629 · docs/modules/M04.md.
 */
import { request } from './auth.js';

const basePath = '/api/host-applications';

export const applicationLabels = {
  MERGED: 'Đã gộp vào hồ sơ nhà trọ',
  PENDING_REVIEW: 'Chờ xét duyệt',
  NEEDS_CHANGES: 'Cần bổ sung',
  APPROVED: 'Đã phê duyệt',
  REJECTED: 'Đã từ chối'
};

export const applicationBadgeTones = {
  MERGED: 'pending',
  PENDING_REVIEW: 'pending',
  NEEDS_CHANGES: 'warning needs-changes',
  APPROVED: 'approved',
  REJECTED: 'rejected'
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!value», «Number.isNaN(parsed.getTime())».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «parsed.getTime», «parsed.toLocaleDateString», «parsed.toLocaleTimeString».
 */
export function formatApplicationDate(value) {
  if (!value) return 'Chưa cập nhật';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return 'Chưa cập nhật';
  return (
    parsed.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }) +
    ' · ' +
    parsed.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!value», «Number.isNaN(parsed.getTime())», «diffMs < 0».
 * Nhận «value», «now = Date.now()» từ bên gọi.
 * Điểm gọi chính gồm «parsed.getTime».
 */
export function formatRelativeTime(value, now = Date.now()) {
  if (!value) return '';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '';
  const diffMs = now - parsed.getTime();
  if (diffMs < 0) return 'Vừa gửi';
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return 'Vừa gửi';
  if (minutes < 60) return `${minutes} phút trước`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} ngày trước`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} tháng trước`;
  return `${Math.floor(months / 12)} năm trước`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «status !== 'PENDING_REVIEW' || !submittedAt», «Number.isNaN(parsed.getTime())».
 * Nhận «submittedAt», «status» · trạng thái, «now = Date.now()» từ bên gọi.
 * Điểm gọi chính gồm «parsed.getTime».
 */
export function isLongPendingApplication(submittedAt, status, now = Date.now()) {
  if (status !== 'PENDING_REVIEW' || !submittedAt) return false;
  const parsed = new Date(submittedAt);
  if (Number.isNaN(parsed.getTime())) return false;
  return now - parsed.getTime() >= 48 * 3600 * 1000;
}

/*
 * Điểm gọi chính gồm «Number».
 * Nhận «stats = {}» từ bên gọi.
 */
export function formatProcessedBreakdown(stats = {}) {
  const approved = Number(stats?.approved ?? 0);
  const rejected = Number(stats?.rejected ?? 0);
  return `${approved} đã phê duyệt · ${rejected} từ chối`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «targetStatus === 'PROCESSED'».
 * Nhận «currentStatus», «targetStatus» từ bên gọi.
 */
export function isKpiStatusActive(currentStatus, targetStatus) {
  if (targetStatus === 'PROCESSED') {
    return currentStatus === 'PROCESSED' || currentStatus === 'APPROVED' || currentStatus === 'REJECTED';
  }
  return currentStatus === targetStatus;
}

export const staffHostApi = {
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!Array.isArray(result?.content) || !result.stats».
   * Nhận «filters = {}», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «request», «filter», «Error».
   * Xử lý lỗi qua «Error».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H03483 · A00103.
   */
  list: async (filters = {}, signal) => {
    const result = await request(
      '?' + new URLSearchParams(Object.entries(filters).filter(([, value]) => value !== undefined && value !== null)),
      { basePath, signal }
    );
    if (!Array.isArray(result?.content) || !result.stats) {
      throw Error('Dữ liệu từ backend chưa đúng phiên bản. Vui lòng khởi động lại backend sau khi cập nhật code.');
    }
    return result;
  },
  /*
   * Điểm gọi chính gồm «request».
   * Nhận «id» · định danh, «signal» · tín hiệu hủy từ bên gọi.
   * H03484 · A00104.
   */
  detail: (id, signal) => request('/' + id, { basePath, signal }),
  /*
   * Điểm gọi chính gồm «request».
   * Nhận «id» · định danh, «body» · nội dung gửi từ bên gọi.
   * H03485 được tham chiếu từ submit · A00105.
   */
  review: (id, body) => request('/' + id + '/review', { basePath, method: 'POST', body })
};
