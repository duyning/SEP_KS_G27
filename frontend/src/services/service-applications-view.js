/*
 * Module Dịch vụ và xét duyệt · Web React.
 * Tiện ích thuần cho màn hình "Xét duyệt hồ sơ cung cấp dịch vụ" (Staff Portal):
 *   - Trạng thái mặc định luôn là PENDING (Chờ xét duyệt).
 *   - Thứ tự 6 tab trạng thái chuẩn: Chờ xét duyệt, Cần bổ sung, Đã xét duyệt, Đã từ chối, Đã hủy, Tất cả.
 *   - Đếm số lượng hồ sơ theo từng trạng thái từ toàn bộ danh sách trả về của backend (không đếm theo tab đang mở).
 *   - Tìm kiếm không dấu tiếng Việt (mã hồ sơ, tên dịch vụ, người đăng ký, email, SĐT, khu vực), lọc danh mục,
 *     sắp xếp (Cũ nhất trước / Mới nhất trước) và phân trang tự động điều chỉnh trang hợp lệ.
 *   - Giữ nguyên toàn bộ export cũ (applicationStatuses, filterServiceApplications, serviceApplicationCounts,
 *     serviceApplicationPrice) để bảo toàn tương thích ngược với các unit test hiện có.
 */

export const DEFAULT_STAFF_STATUS = 'PENDING';
export const DEFAULT_STAFF_SORT = 'OLDEST';
export const STAFF_APPLICATIONS_PAGE_SIZE = 10;

// Giữ nguyên export cũ cho tương thích ngược với service-applications-view.test.js
export const applicationStatuses = {
  PENDING: 'Chờ xét duyệt',
  NEEDS_SUPPLEMENT: 'Cần bổ sung',
  APPROVED: 'Đã cấp quyền',
  REJECTED: 'Đã từ chối',
};

// Danh sách 6 tab trạng thái theo đúng thứ tự yêu cầu nghiệp vụ Staff Portal
export const STAFF_STATUS_TABS = Object.freeze([
  { key: 'PENDING', label: 'Chờ xét duyệt', defaultSort: 'OLDEST' },
  { key: 'NEEDS_SUPPLEMENT', label: 'Cần bổ sung', defaultSort: 'OLDEST' },
  { key: 'APPROVED', label: 'Đã xét duyệt', defaultSort: 'NEWEST' },
  { key: 'REJECTED', label: 'Đã từ chối', defaultSort: 'NEWEST' },
  { key: 'CANCELLED', label: 'Đã hủy', defaultSort: 'NEWEST' },
  { key: 'ALL', label: 'Tất cả', defaultSort: 'NEWEST' },
]);

// Ánh xạ enum trạng thái thực tế của backend sang nhãn hiển thị và tông màu pill badge
export const STAFF_STATUS_META = Object.freeze({
  PENDING: { label: 'Chờ xét duyệt', tone: 'pending' },
  NEEDS_SUPPLEMENT: { label: 'Cần bổ sung', tone: 'supplement' },
  APPROVED: { label: 'Đã xét duyệt', tone: 'approved' },
  REJECTED: { label: 'Đã từ chối', tone: 'rejected' },
  CANCELLED: { label: 'Đã hủy', tone: 'cancelled' },
});

const normalized = value =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();

const parseServerDate = value => {
  if (!value) return null;
  const iso = /(?:Z|[+-]\d{2}:\d{2})$/.test(String(value)) ? String(value) : `${value}+07:00`;
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const timestamp = value => {
  const parsed = parseServerDate(value);
  return parsed ? parsed.getTime() : 0;
};

/**
 * Lọc và sắp xếp danh sách hồ sơ theo trạng thái, từ khóa (không phân biệt dấu), danh mục và thứ tự ngày gửi.
 * Hỗ trợ tìm theo mã số (48, #48, DV-48), tên dịch vụ, tên người đăng ký, SĐT, email và khu vực.
 */
export function filterServiceApplications(
  rows = [],
  { q = '', status = 'ALL', category = '', sort = 'OLDEST' } = {}
) {
  const query = normalized(q);
  const queryDigits = query.replace(/^#/, '');

  return [...rows]
    .filter(row => {
      if (status !== 'ALL' && row.status !== status) return false;
      if (category && row.categoryName !== category) return false;
      if (!query) return true;

      const searchable = [
        row.registrationId,
        `#${row.registrationId}`,
        `DV-${row.registrationId}`,
        row.serviceName,
        row.applicantName,
        row.contactPhone,
        row.contactEmail,
        row.categoryName,
        row.serviceArea,
      ];

      return searchable.some(value => {
        const hay = normalized(value);
        return hay.includes(query) || (queryDigits && hay.includes(queryDigits));
      });
    })
    .sort(
      (a, b) =>
        (sort === 'NEWEST'
          ? timestamp(b.createdAt) - timestamp(a.createdAt)
          : timestamp(a.createdAt) - timestamp(b.createdAt)) ||
        (a.registrationId || 0) - (b.registrationId || 0)
    );
}

/**
 * Hàm đếm trạng thái cũ (giữ nguyên cấu trúc 5 khóa cho tương thích ngược với test cũ).
 */
export function serviceApplicationCounts(rows = []) {
  return rows.reduce(
    (counts, row) => {
      counts.ALL++;
      if (row.status in counts) counts[row.status]++;
      return counts;
    },
    { ALL: 0, PENDING: 0, NEEDS_SUPPLEMENT: 0, APPROVED: 0, REJECTED: 0 }
  );
}

/**
 * Tính số lượng hồ sơ chính xác cho cả 6 tab từ toàn bộ dữ liệu backend trả về.
 */
export function computeStaffStatusCounts(rows = []) {
  const counts = {
    PENDING: 0,
    NEEDS_SUPPLEMENT: 0,
    APPROVED: 0,
    REJECTED: 0,
    CANCELLED: 0,
    ALL: 0,
  };
  for (const row of rows) {
    counts.ALL++;
    if (row?.status && row.status in counts) {
      counts[row.status]++;
    }
  }
  return counts;
}

/**
 * Tổng hợp danh sách danh mục thực tế từ API danh mục hệ thống kết hợp dữ liệu hồ sơ (không hardcode).
 */
export function extractServiceCategories(rows = [], apiCategories = []) {
  const seen = new Set();
  const result = [];
  for (const cat of apiCategories) {
    const name = String(cat?.name ?? '').trim();
    if (name && !seen.has(name)) {
      seen.add(name);
      result.push(name);
    }
  }
  for (const row of rows) {
    const name = String(row?.categoryName ?? '').trim();
    if (name && !seen.has(name)) {
      seen.add(name);
      result.push(name);
    }
  }
  return result.sort((a, b) => a.localeCompare(b, 'vi'));
}

/**
 * Phân trang mảng hồ sơ đã lọc và tự động kẹp về trang hợp lệ gần nhất khi hồ sơ cuối trang được duyệt/từ chối.
 */
export function paginateStaffApplications(items = [], requestedPage = 1, pageSize = STAFF_APPLICATIONS_PAGE_SIZE) {
  const safeSize = Math.max(1, Number(pageSize) || STAFF_APPLICATIONS_PAGE_SIZE);
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safeSize));
  const currentPage = Math.min(Math.max(1, Number(requestedPage) || 1), totalPages);
  const startIndex = (currentPage - 1) * safeSize;
  const pageItems = items.slice(startIndex, startIndex + safeSize);
  return {
    items: pageItems,
    totalItems,
    totalPages,
    currentPage,
    startIndex: totalItems === 0 ? 0 : startIndex + 1,
    endIndex: Math.min(totalItems, startIndex + pageItems.length),
  };
}

/**
 * Tách ngày và giờ theo định dạng Việt Nam (dd/MM/yyyy và HH:mm) cho cột Ngày gửi 2 dòng.
 */
export function formatStaffDateParts(value) {
  const date = parseServerDate(value);
  if (!date) return { date: '—', time: '' };
  const parts = new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = type => parts.find(part => part.type === type)?.value || '';
  return {
    date: `${get('day')}/${get('month')}/${get('year')}`,
    time: `${get('hour')}:${get('minute')}`,
  };
}

/**
 * Tạo 2 chữ cái viết tắt cho avatar người đăng ký khi chưa có ảnh đại diện.
 */
export function getApplicantInitials(fullName = '') {
  const tokens = String(fullName || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!tokens.length) return '?';
  if (tokens.length === 1) return tokens[0].slice(0, 2).toUpperCase();
  return `${tokens[0][0]}${tokens[tokens.length - 1][0]}`.toUpperCase();
}

export function serviceApplicationPrice(row) {
  if (row.pricingType === 'NEGOTIABLE') return 'Thỏa thuận';
  if (row.price == null || row.price === '' || !Number.isFinite(Number(row.price))) return 'Chưa có giá';
  return `${row.pricingType === 'FROM' ? 'Từ ' : ''}${Number(row.price).toLocaleString('vi-VN')} VNĐ`;
}
