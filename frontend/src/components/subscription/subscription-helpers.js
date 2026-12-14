export const HOST_CORE_FEATURES = [
  {
    key: 'HOST_DASHBOARD',
    label: 'Bảng điều khiển tổng quan',
    benefit: 'Theo dõi tổng quan nhà trọ, tỷ lệ lấp đầy, phòng trống và lịch xem phòng chờ xử lý.',
  },
  {
    key: 'PROPERTY_MANAGEMENT',
    label: 'Đăng ký & quản lý nhà trọ',
    benefit: 'Gửi hồ sơ đăng ký nhà trọ, theo dõi thẩm định và cập nhật thông tin, địa chỉ, tiện ích.',
  },
  {
    key: 'ROOM_MANAGEMENT',
    label: 'Quản lý loại phòng & danh sách phòng',
    benefit: 'Thiết lập loại phòng, giá thuê, ảnh phòng và cập nhật tình trạng trống/đã thuê thủ công.',
  },
  {
    key: 'RENTAL_CONTRACT',
    label: 'Hợp đồng thuê phòng & AI Scan',
    benefit: 'Tạo hợp đồng điện tử, ký trực tuyến và quét OCR/VLM tự động điền CCCD, hợp đồng giấy.',
  },
  {
    key: 'VIEWING_REQUESTS',
    label: 'Quản lý yêu cầu xem phòng',
    benefit: 'Tiếp nhận, xác nhận hoặc từ chối lịch hẹn xem phòng từ khách thuê.',
  },
  {
    key: 'POST_TEMPLATES',
    label: 'Mẫu bài đăng cho thuê',
    benefit: 'Tạo nhanh nội dung tin đăng phòng trống kèm liên kết NestHub để chia sẻ lên mạng xã hội.',
  },
  {
    key: 'HOST_SUPPORT_MESSAGING',
    label: 'Hỗ trợ Staff, tin nhắn & thông báo',
    benefit: 'Gửi yêu cầu hỗ trợ tới Staff, trao đổi trực tiếp với người thuê và nhận thông báo vận hành.',
  },
];

export const SUBSCRIPTION_FEATURE_META = {
  SHEET_SYNC: {
    label: 'Đồng bộ Google Sheets',
    benefit: 'Đồng bộ tự động danh sách phòng và trạng thái thuê với bảng tính.',
  },
  UTILITY_BILLING: {
    label: 'Quản lý điện nước',
    benefit: 'Chốt chỉ số định kỳ, cấu hình đơn giá và tính tự động chi phí điện, nước cho từng phòng.',
  },
  E_INVOICE: {
    label: 'Lập và gửi hóa đơn',
    benefit: 'Tạo hóa đơn nhanh, thiết lập tài khoản nhận tiền VietQR và theo dõi công nợ tập trung.',
  },
  ROOM_DEPOSIT: {
    label: 'Đặt cọc phòng trực tuyến',
    benefit: 'Quản lý đặt cọc giữ phòng minh bạch, đối soát SePay và đồng bộ với hợp đồng thuê.',
  },
};

export const CORE_INCLUDED_FEATURE = 'Đăng ký nhà trọ, quản lý phòng';

const HOST_FEATURE_ROUTES = {
  '/host/room-sheet': 'SHEET_SYNC',
  '/host/utilities': 'UTILITY_BILLING',
  '/host/billing': 'E_INVOICE',
};

export function hostFeatureForPath(path) {
  if (path === '/host/billing/settings' || path === '/host/billing/settings/') return undefined;
  return Object.entries(HOST_FEATURE_ROUTES).find(([base]) => path === base || path.startsWith(`${base}/`))?.[1];
}

export function hasHostPlanFeature(access, feature, nowMs = Date.now()) {
  if (!access?.features?.includes(feature)) return false;
  return access.type === 'ADMIN' || !access.expiresAt || Date.parse(access.expiresAt) > nowMs;
}

const PLAN_FEATURE_FIELD_MAP = {
  SHEET_SYNC: 'sheetSync',
  UTILITY_BILLING: 'utilityBilling',
  E_INVOICE: 'einvoice',
  ROOM_DEPOSIT: 'roomDeposit',
};

export function isFreePlan(plan) {
  if (!plan) return false;
  return plan.code === 'FREE_DEFAULT' || plan.type === 'FREE';
}

export function extractPlanFeatures(plan) {
  if (!plan) return [];
  return Object.keys(SUBSCRIPTION_FEATURE_META).filter(key => {
    const field = PLAN_FEATURE_FIELD_MAP[key];
    return Boolean(plan[field] || (key === 'E_INVOICE' && plan.eInvoice));
  });
}

export function formatVndPrice(value) {
  const numeric = Number(value ?? 0);
  if (!Number.isFinite(numeric)) return '0';
  return numeric.toLocaleString('vi-VN');
}

export function formatPlanCycle(plan) {
  if (!plan || isFreePlan(plan) || !plan.durationDays) {
    return 'Miễn phí · Không thời hạn';
  }
  return `/ ${plan.durationDays} ngày`;
}

export function formatDateVi(isoString) {
  if (!isoString) return null;
  const parsed = Date.parse(isoString);
  if (!Number.isFinite(parsed)) return null;
  return new Date(parsed).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function remainingHostQuota(access, resource) {
  const limit = resource === 'properties' ? access?.maxProperties : access?.maxRooms;
  const used = access?.usage?.[resource];
  if (limit == null || !Number.isSafeInteger(used) || used < 0) return null;
  return Math.max(0, limit - used);
}

export function buildPlanQuotas(source) {
  if (!source) return [];
  return [
    {
      key: 'maxProperties',
      label: 'Nhà trọ',
      value: source.maxProperties == null ? 'Không giới hạn' : `${Number(source.maxProperties).toLocaleString('vi-VN')}`,
      unlimited: source.maxProperties == null,
    },
    {
      key: 'maxRooms',
      label: 'Phòng',
      value: source.maxRooms == null ? 'Không giới hạn' : `${Number(source.maxRooms).toLocaleString('vi-VN')}`,
      unlimited: source.maxRooms == null,
    },
    {
      key: 'maxImages',
      label: 'Ảnh / loại phòng',
      value: source.maxImages == null ? 'Không giới hạn' : `${Number(source.maxImages).toLocaleString('vi-VN')}`,
      unlimited: source.maxImages == null,
    },
  ];
}

export function isPlanCurrentForAccess(plan, access) {
  if (!plan || !access) return false;
  if (access.planId != null && plan.id === access.planId) return true;
  if (plan.code === 'FREE_DEFAULT' && access.type === 'FREE') return true;
  return false;
}

export function resolveAccessSummary(access, nowMs = Date.now()) {
  if (!access) return null;

  const expiresMs = access.expiresAt ? Date.parse(access.expiresAt) : null;
  const hasExpiry = Number.isFinite(expiresMs);
  const expired = access.type !== 'ADMIN' && hasExpiry && expiresMs <= nowMs;
  const remainingDays = hasExpiry && !expired
    ? Math.max(1, Math.ceil((expiresMs - nowMs) / 86400000))
    : null;

  const expiresLabel = hasExpiry ? formatDateVi(access.expiresAt) : null;
  const startsLabel = access.startsAt ? formatDateVi(access.startsAt) : null;
  const activeFeatures = Array.isArray(access.features) ? access.features : [];

  if (access.type === 'LEGACY') {
    return {
      kind: 'LEGACY',
      eyebrow: 'Quyền truy cập hiện tại',
      badgeLabel: 'Quyền chuyển tiếp',
      statusLabel: expired ? 'Đã kết thúc chuyển tiếp' : 'Đang áp dụng quyền chuyển tiếp',
      statusTone: expired ? 'warning' : 'info',
      durationText: expiresLabel ? `Hiệu lực đến ${expiresLabel}` : 'Không thời hạn',
      startsLabel,
      expiresLabel,
      remainingDays,
      expired,
      activeFeatures,
      description: access.description || 'Quyền chuyển tiếp dành cho chủ trọ hiện tại, tách biệt với gói Free mặc định.',
    };
  }

  if (access.type === 'ADMIN') {
    return {
      kind: 'ADMIN',
      eyebrow: 'Quyền truy cập hiện tại',
      badgeLabel: 'Quản trị hệ thống',
      statusLabel: 'Toàn quyền hệ thống',
      statusTone: 'teal',
      durationText: 'Không thời hạn',
      startsLabel,
      expiresLabel: null,
      remainingDays: null,
      expired: false,
      activeFeatures,
      description: access.description || 'Tài khoản quản trị có quyền truy cập đầy đủ các tiện ích vận hành.',
    };
  }

  if (access.type === 'PAID') {
    return {
      kind: 'PAID',
      eyebrow: 'Gói đang sử dụng',
      badgeLabel: 'Gói dịch vụ trả phí',
      statusLabel: expired ? 'Đã hết hạn' : 'Đang hoạt động',
      statusTone: expired ? 'danger' : 'teal',
      durationText: expiresLabel ? `Hiệu lực đến ${expiresLabel}` : 'Không thời hạn',
      startsLabel,
      expiresLabel,
      remainingDays,
      expired,
      activeFeatures,
      description: access.description || null,
    };
  }

  return {
    kind: 'FREE',
    eyebrow: 'Gói đang sử dụng',
    badgeLabel: 'Gói mặc định',
    statusLabel: 'Đang sử dụng',
    statusTone: 'teal',
    durationText: 'Không thời hạn',
    startsLabel,
    expiresLabel: null,
    remainingDays: null,
    expired: false,
    activeFeatures,
    description: access.description || null,
  };
}

export function shouldShowConsultationCard(visiblePlans = []) {
  return visiblePlans.length === 1 && isFreePlan(visiblePlans[0]);
}
