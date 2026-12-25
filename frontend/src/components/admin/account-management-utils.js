/*
 * Tiện ích nghiệp vụ cho màn hình Quản lý tài khoản Admin Portal (/admin?view=accounts).
 * Luồng xử lý:
 *   - Chuẩn hóa 5 thẻ KPI tài khoản từ dữ liệu thực tế GET /api/admin/dashboard.
 *   - Lọc trạng thái (ACTIVE / INACTIVE) kết hợp tìm kiếm (q), vai trò (role) và phân trang
 *     trên nền API hiện có GET /api/admin/accounts mà không thay đổi API contract backend.
 *   - Định dạng ngày tham gia dd/MM/yyyy và trích xuất chữ cái đại diện (Avatar) sạch ký tự đặc biệt.
 */

export const ACCOUNT_PAGE_SIZE = 8;

export const ACCOUNT_STATUS_OPTIONS = [
  { value: 'ALL', label: 'Tất cả trạng thái' },
  { value: 'ACTIVE', label: 'Đang hoạt động' },
  { value: 'INACTIVE', label: 'Đã vô hiệu hóa' },
];

export const ACCOUNT_ROLE_TABS = [
  { key: 'ALL', label: 'Tất cả', ariaLabel: 'Tất cả tài khoản' },
  { key: 'ROOM_HOST', label: 'Chủ trọ', ariaLabel: 'Chủ trọ' },
  { key: 'USER', label: 'Người thuê', ariaLabel: 'Người thuê' },
  { key: 'STAFF', label: 'Staff', ariaLabel: 'Nhân viên vận hành' },
  { key: 'ADMIN', label: 'Admin', ariaLabel: 'Quản trị viên' },
];

export const ACCOUNT_ROLE_BADGE = {
  USER: { label: 'Người thuê', tone: 'teal' },
  ROOM_HOST: { label: 'Chủ trọ', tone: 'blue' },
  STAFF: { label: 'Nhân viên vận hành', tone: 'purple' },
  ADMIN: { label: 'Quản trị viên', tone: 'amber' },
};

/**
 * Xây dựng dữ liệu 5 KPI Cards tài khoản từ phản hồi GET /api/admin/dashboard.
 * Không hardcode số lượng; trả về null khi dữ liệu chưa sẵn sàng.
 */
export function buildAccountKpiStats(overviewData) {
  const roleMap = new Map(
    (Array.isArray(overviewData?.roles) ? overviewData.roles : []).map(item => [
      String(item?.role || '').toUpperCase(),
      Number(item?.count) || 0,
    ])
  );

  const hasData = Boolean(overviewData);

  return [
    {
      key: 'ALL',
      label: 'Tổng tài khoản',
      value: hasData ? Number(overviewData.totalAccounts) || 0 : null,
      tone: 'teal',
    },
    {
      key: 'ROOM_HOST',
      label: 'Chủ trọ',
      value: hasData ? roleMap.get('ROOM_HOST') ?? 0 : null,
      tone: 'blue',
    },
    {
      key: 'USER',
      label: 'Người thuê',
      value: hasData ? roleMap.get('USER') ?? 0 : null,
      tone: 'emerald',
    },
    {
      key: 'STAFF',
      label: 'Nhân viên vận hành',
      value: hasData ? roleMap.get('STAFF') ?? 0 : null,
      tone: 'purple',
    },
    {
      key: 'ADMIN',
      label: 'Quản trị viên',
      value: hasData ? roleMap.get('ADMIN') ?? 0 : null,
      tone: 'amber',
    },
  ];
}

/**
 * Trích xuất tối đa 2 chữ cái đầu từ họ tên cho Avatar, loại bỏ ký tự đặc biệt/ngoặc/chữ số thừa.
 */
export function getAccountInitials(fullName, email = '') {
  const withoutParens = String(fullName || '').replace(/\([^)]*\)/g, ' ');
  const cleanedName = (withoutParens.trim() ? withoutParens : String(fullName || ''))
    .replace(/[^\p{L}\s]/gu, ' ')
    .trim();
  const words = cleanedName.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
  }
  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }

  const emailLocal = String(email || '')
    .split('@')[0]
    .replace(/[^\p{L}\p{N}]/gu, '');
  if (emailLocal) {
    return emailLocal.slice(0, 2).toUpperCase();
  }
  return 'U';
}

/**
 * Định dạng ngày tham gia đúng chuẩn dd/MM/yyyy (không hiển thị giờ/phút),
 * giữ nguyên timestamp gốc trong dữ liệu bản ghi.
 */
export function formatAccountJoinDate(value) {
  if (!value || Number.isNaN(Date.parse(value))) return '—';
  const d = new Date(value);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

/**
 * Lọc danh sách tài khoản theo trạng thái (ACTIVE / INACTIVE) và phân trang chính xác.
 */
export function filterAndPaginateAccounts(
  allRows = [],
  status = 'ALL',
  page = 0,
  pageSize = ACCOUNT_PAGE_SIZE
) {
  const normalizedStatus = String(status || 'ALL').toUpperCase();
  const rows = Array.isArray(allRows) ? allRows : [];
  const filtered =
    normalizedStatus === 'ACTIVE' || normalizedStatus === 'INACTIVE'
      ? rows.filter(
          item => String(item?.status || '').toUpperCase() === normalizedStatus
        )
      : rows;

  const totalElements = filtered.length;
  const totalPages = totalElements > 0 ? Math.ceil(totalElements / pageSize) : 0;
  const safePage =
    totalPages > 0 ? Math.min(Math.max(0, page), totalPages - 1) : 0;
  const start = safePage * pageSize;

  return {
    content: filtered.slice(start, start + pageSize),
    totalElements,
    totalPages,
    number: safePage,
    size: pageSize,
  };
}

/**
 * Tải danh sách tài khoản qua API hiện có GET /api/admin/accounts:
 * - Khi status === 'ALL': dùng phân trang trực tiếp từ backend (size=8).
 * - Khi status === 'ACTIVE' | 'INACTIVE': nạp đủ các trang kết quả khớp q + role (size=100, nằm trong giới hạn backend <=100)
 *   rồi lọc trạng thái và phân trang chính xác trên client, bảo toàn 100% API contract.
 */
export async function fetchAccountsWithStatusFilter({
  fetchPage,
  query = '',
  role = 'ALL',
  status = 'ALL',
  page = 0,
  pageSize = ACCOUNT_PAGE_SIZE,
  signal,
}) {
  const normalizedStatus = String(status || 'ALL').toUpperCase();
  if (normalizedStatus !== 'ACTIVE' && normalizedStatus !== 'INACTIVE') {
    return fetchPage(
      {
        q: query,
        role,
        page: String(page),
        size: String(pageSize),
      },
      signal
    );
  }

  const firstPage = await fetchPage(
    {
      q: query,
      role,
      page: '0',
      size: '100',
    },
    signal
  );

  let combined = [...(firstPage?.content || [])];
  const totalBackendPages = Math.max(1, Number(firstPage?.totalPages) || 1);

  if (totalBackendPages > 1) {
    const restPromises = [];
    for (let p = 1; p < totalBackendPages; p += 1) {
      restPromises.push(
        fetchPage(
          {
            q: query,
            role,
            page: String(p),
            size: '100',
          },
          signal
        )
      );
    }
    const restPages = await Promise.all(restPromises);
    for (const nextPage of restPages) {
      if (Array.isArray(nextPage?.content)) {
        combined = combined.concat(nextPage.content);
      }
    }
  }

  return filterAndPaginateAccounts(combined, normalizedStatus, page, pageSize);
}
