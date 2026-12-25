/*
 * Tiện ích tính toán lịch theo tháng, kiểm tra khung giờ rảnh và phân loại trạng thái rỗng
 * cho màn hình Lịch xem phòng & Yêu cầu xem phòng — NestHub Host Portal (/host/viewings).
 * Tất cả phép tính ngày đều dùng UTC để đồng bộ tuyệt đối với chuỗi YYYY-MM-DD múi giờ Asia/Ho_Chi_Minh.
 */

export const CALENDAR_WEEKDAYS = [
  { full: 'Thứ 2', short: 'T2' },
  { full: 'Thứ 3', short: 'T3' },
  { full: 'Thứ 4', short: 'T4' },
  { full: 'Thứ 5', short: 'T5' },
  { full: 'Thứ 6', short: 'T6' },
  { full: 'Thứ 7', short: 'T7' },
  { full: 'Chủ nhật', short: 'CN' },
];

/**
 * Chuyển đổi đối tượng Date (UTC) thành khóa ngày chuẩn YYYY-MM-DD.
 */
export function formatDateKey(date) {
  return date.toISOString().slice(0, 10);
}

/**
 * Chuyển khóa ngày YYYY-MM-DD thành định dạng hiển thị dd/MM/yyyy.
 */
export function formatDisplayDate(key) {
  if (!key || typeof key !== 'string') return '';
  return key.split('-').reverse().join('/');
}

/**
 * Tính toán tháng liền trước hoặc liền sau (delta = -1 hoặc +1) từ chuỗi YYYY-MM.
 * Trả về khóa tháng mới (YYYY-MM) và ngày đầu tiên của tháng đó (YYYY-MM-01).
 */
export function shiftCalendarMonth(monthStr, delta) {
  const first = new Date(`${monthStr}-01T00:00:00Z`);
  first.setUTCMonth(first.getUTCMonth() + delta);
  const firstDay = formatDateKey(first);
  return {
    month: firstDay.slice(0, 7),
    firstDay,
  };
}

/**
 * Tính toán toàn bộ các ô ngày (lưới 7 cột từ Thứ 2 đến Chủ nhật) cho tháng đang xem,
 * đồng thời gom tổng số lượng yêu cầu xem phòng thực tế theo từng ngày (đã áp dụng bộ lọc nhà trọ).
 */
export function buildMonthCalendarCells(monthStr, requests = [], selectedDay = '', today = '') {
  const first = new Date(`${monthStr}-01T00:00:00Z`);
  const year = first.getUTCFullYear();
  const monthIndex = first.getUTCMonth();
  // Quy đổi getUTCDay() (0=CN..6=T7) sang offset bắt đầu từ Thứ 2 (0=T2..6=CN)
  const offset = (first.getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const totalCells = Math.ceil((offset + daysInMonth) / 7) * 7;

  const byDay = new Map();
  for (const item of Array.isArray(requests) ? requests : []) {
    const dayKey = String(item?.scheduledDate || '').slice(0, 10);
    if (!dayKey) continue;
    if (!byDay.has(dayKey)) byDay.set(dayKey, []);
    byDay.get(dayKey).push(item);
  }

  const cells = Array.from({ length: totalCells }, (_, index) => {
    const date = new Date(Date.UTC(year, monthIndex, index - offset + 1));
    const key = formatDateKey(date);
    const items = byDay.get(key) || [];
    return {
      key,
      dayNumber: date.getUTCDate(),
      isOutsideMonth: !key.startsWith(monthStr),
      isSelected: key === selectedDay,
      isToday: key === today,
      count: items.length,
      hasRequests: items.length > 0,
      items,
    };
  });

  return {
    year,
    monthNumber: monthIndex + 1,
    monthLabel: `Tháng ${monthIndex + 1}/${year}`,
    cells,
  };
}

/**
 * Kiểm tra tính hợp lệ của khung giờ rảnh (Từ giờ -> Đến giờ) và giới hạn lô xử lý.
 * - Thời gian bắt đầu phải nhỏ hơn thời gian kết thúc.
 * - Không cho phép áp dụng khi chỉ nhập 1 đầu thời gian hoặc vượt quá 100 yêu cầu/lượt.
 */
export function validateAvailabilityWindow(from = '', to = '', totalAction = 0) {
  const hasFrom = Boolean(from);
  const hasTo = Boolean(to);

  if (hasFrom && !hasTo) {
    return {
      valid: false,
      error: 'Vui lòng chọn thời gian kết thúc để hoàn tất khung giờ rảnh.',
      limitError: '',
    };
  }
  if (!hasFrom && hasTo) {
    return {
      valid: false,
      error: 'Vui lòng chọn thời gian bắt đầu để hoàn tất khung giờ rảnh.',
      limitError: '',
    };
  }
  if (hasFrom && hasTo && from >= to) {
    return {
      valid: false,
      error: 'Thời gian bắt đầu phải nhỏ hơn thời gian kết thúc.',
      limitError: '',
    };
  }

  const valid = hasFrom && hasTo && from < to;
  const limitError =
    valid && totalAction > 100
      ? 'Có hơn 100 yêu cầu. Hãy lọc theo nhà trọ để xử lý từng nhóm nhỏ hơn.'
      : '';

  return { valid, error: '', limitError };
}

/**
 * Phân biệt rõ 3 ngữ cảnh Empty State cho danh sách yêu cầu xem phòng:
 *   1. Hệ thống chưa có yêu cầu xem phòng nào.
 *   2. Ngày đang chọn có yêu cầu nhưng bị loại bởi từ khóa tìm kiếm / trạng thái / khung giờ.
 *   3. Ngày đang chọn chưa có yêu cầu xem phòng nào.
 */
export function resolveViewingEmptyState({
  totalSystemRequests = 0,
  dailyCount = 0,
  filteredCount = 0,
  hasActiveFilter = false,
} = {}) {
  if (filteredCount > 0) return null;

  if (totalSystemRequests === 0) {
    return {
      kind: 'no-system-requests',
      title: 'Chưa có yêu cầu xem phòng',
      description:
        'Chưa có yêu cầu xem phòng nào được gửi cho các nhà trọ của bạn. Yêu cầu mới từ khách thuê sẽ tự động hiển thị tại đây.',
      canResetFilter: false,
    };
  }

  if (dailyCount > 0 && hasActiveFilter) {
    return {
      kind: 'no-filter-match',
      title: 'Không tìm thấy yêu cầu phù hợp',
      description:
        'Ngày này có yêu cầu xem phòng nhưng không khớp với bộ lọc hiện tại. Hãy điều chỉnh từ khóa, trạng thái hoặc khung giờ.',
      canResetFilter: true,
    };
  }

  return {
    kind: 'no-day-requests',
    title: 'Không có yêu cầu xem phòng',
    description:
      'Chưa có yêu cầu phù hợp trong ngày đã chọn. Hãy chọn ngày khác hoặc điều chỉnh bộ lọc.',
    canResetFilter: hasActiveFilter,
  };
}
