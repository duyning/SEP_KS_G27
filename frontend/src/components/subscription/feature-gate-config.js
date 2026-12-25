/*
 * Module Gói chủ trọ và quản trị · Web React.
 * Cung cấp thành phần giao diện xử lý «feature-gate-config».
 * Phụ thuộc nội bộ gồm «subscription-helpers.js».
 * Được tham chiếu từ «HostPlans.jsx», «FeatureUpgradeGate.jsx», «feature-upgrade-gate.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «resolveFeatureGateConfig», «buildUpgradePlanUrl», «formatCurrentAccessBadge», «findPlansSupportingFeature».
 * feature-gate-config.js · F00408 · docs/modules/M07.md.
 */
import {
  extractPlanFeatures,
  isFreePlan,
  resolveAccessSummary,
  SUBSCRIPTION_FEATURE_META,
} from './subscription-helpers.js';

export const HOST_PLAN_ROUTE = '/host/plan';
export const HOST_SUPPORT_ROUTE = '/host/support';

export const FEATURE_GATE_CONFIGS = {
  electricity: {
    screenKey: 'electricity',
    featureKey: 'UTILITY_BILLING',
    returnPath: '/host/utilities/electricity',
    menuLabel: 'Quản lý điện',
    iconName: 'Zap',
    title: 'Mở khóa quản lý điện',
    description:
      'Đơn giản hóa việc theo dõi chỉ số điện và tính toán chi phí điện cho từng phòng trọ.',
    benefits: [
      {
        iconName: 'Gauge',
        title: 'Quản lý chỉ số điện',
        description: 'Theo dõi chỉ số điện theo từng phòng và kỳ sử dụng.',
      },
      {
        iconName: 'Calculator',
        title: 'Tính toán chi phí điện',
        description: 'Tính tiền điện dựa trên chỉ số tiêu thụ và đơn giá đã cấu hình.',
      },
      {
        iconName: 'History',
        title: 'Theo dõi lịch sử',
        description: 'Tra cứu thông tin sử dụng điện của từng phòng qua các kỳ.',
      },
    ],
  },
  water: {
    screenKey: 'water',
    featureKey: 'UTILITY_BILLING',
    returnPath: '/host/utilities/water',
    menuLabel: 'Quản lý nước',
    iconName: 'Droplets',
    title: 'Mở khóa quản lý nước',
    description:
      'Quản lý lượng nước sử dụng và chi phí nước của từng phòng một cách thuận tiện.',
    benefits: [
      {
        iconName: 'Droplets',
        title: 'Quản lý chỉ số nước',
        description: 'Theo dõi chỉ số nước và số nhân khẩu theo từng phòng.',
      },
      {
        iconName: 'Calculator',
        title: 'Tính toán chi phí nước',
        description: 'Quản lý chi phí dựa trên hình thức tính tiền nước đang áp dụng.',
      },
      {
        iconName: 'History',
        title: 'Lịch sử sử dụng nước',
        description: 'Tra cứu thông tin sử dụng nước của từng phòng qua các kỳ.',
      },
    ],
  },
  utilities: {
    screenKey: 'utilities',
    featureKey: 'UTILITY_BILLING',
    returnPath: '/host/utilities/settings',
    menuLabel: 'Quản lý điện nước',
    iconName: 'Zap',
    title: 'Mở khóa quản lý điện nước',
    description:
      'Thiết lập đơn giá, chốt chỉ số định kỳ và theo dõi chi phí điện nước cho từng phòng trọ.',
    benefits: [
      {
        iconName: 'Gauge',
        title: 'Chốt chỉ số theo kỳ',
        description: 'Ghi nhận chỉ số điện, nước tập trung theo từng phòng và tầng.',
      },
      {
        iconName: 'Calculator',
        title: 'Tính chi phí tự động',
        description: 'Áp dụng đơn giá điện và hình thức thu nước linh hoạt theo nhà trọ.',
      },
      {
        iconName: 'History',
        title: 'Lưu trữ lịch sử đầy đủ',
        description: 'Đối chiếu số liệu tiêu thụ của từng phòng qua các kỳ trước.',
      },
    ],
  },
  billing: {
    screenKey: 'billing',
    featureKey: 'E_INVOICE',
    returnPath: '/host/billing',
    menuLabel: 'Hóa đơn & công nợ',
    iconName: 'ReceiptText',
    title: 'Mở khóa hóa đơn & công nợ',
    description:
      'Quản lý các khoản phải thu, hóa đơn và tình trạng thanh toán của người thuê tại một nơi.',
    benefits: [
      {
        iconName: 'FileText',
        title: 'Lập và quản lý hóa đơn',
        description: 'Tổng hợp tiền phòng, điện nước và các khoản phí của từng phòng trọ.',
      },
      {
        iconName: 'Wallet',
        title: 'Theo dõi công nợ',
        description: 'Nắm bắt các khoản đã thu, còn thiếu và trạng thái thanh toán.',
      },
      {
        iconName: 'Send',
        title: 'Gửi hóa đơn',
        description: 'Thông báo các khoản cần thanh toán trực tiếp đến người thuê.',
      },
    ],
  },
  billingSettings: {
    screenKey: 'billingSettings',
    featureKey: 'E_INVOICE',
    returnPath: '/host/billing/accounts',
    menuLabel: 'Tài khoản nhận tiền hóa đơn',
    iconName: 'Landmark',
    title: 'Mở khóa tài khoản nhận tiền hóa đơn',
    description:
      'Thiết lập phương thức nhận thanh toán tiền phòng và hóa đơn để người thuê chuyển khoản thuận tiện hơn.',
    benefits: [
      {
        iconName: 'Landmark',
        title: 'Thông tin nhận thanh toán',
        description: 'Quản lý danh sách tài khoản ngân hàng nhận tiền của chủ trọ.',
      },
      {
        iconName: 'QrCode',
        title: 'Thanh toán thuận tiện',
        description: 'Hỗ trợ tạo mã VietQR hoặc tải ảnh QR nhận thanh toán cho hóa đơn.',
      },
      {
        iconName: 'Settings',
        title: 'Quản lý cấu hình',
        description: 'Gán tài khoản mặc định và cập nhật cấu hình nhận tiền cho từng nhà trọ.',
      },
    ],
  },
  roomSheet: {
    screenKey: 'roomSheet',
    featureKey: 'SHEET_SYNC',
    returnPath: '/host/room-sheet',
    menuLabel: 'Đồng bộ Google Sheets',
    iconName: 'FileSpreadsheet',
    title: 'Mở khóa đồng bộ Google Sheets',
    description:
      'Kết nối bảng tính Google Sheets để đồng bộ danh sách phòng và trạng thái thuê nhanh chóng.',
    benefits: [
      {
        iconName: 'FileSpreadsheet',
        title: 'Kết nối bảng tính trực tiếp',
        description: 'Liên kết bảng tính quản lý phòng hiện có của nhà trọ với NestHub.',
      },
      {
        iconName: 'Settings',
        title: 'Ánh xạ cột linh hoạt',
        description: 'Tự chọn cột số phòng, trạng thái và xem trước trước khi đồng bộ.',
      },
      {
        iconName: 'History',
        title: 'Đồng bộ định kỳ',
        description: 'Giữ trạng thái phòng trống và đang thuê luôn nhất quán.',
      },
    ],
  },
};

const FEATURE_FALLBACK_SCREEN = {
  UTILITY_BILLING: 'utilities',
  E_INVOICE: 'billing',
  SHEET_SYNC: 'roomSheet',
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ», «normalized === '/host/utilities/water' || normalized.startsWith('/host/utilities/water/')», «normalized === '/host/utilities' || normalized.startsWith('/host/utilities/')».
 * Nhận «{ path = '', feature = null } = {}» từ bên gọi.
 * Điểm gọi chính gồm «split», «String», «normalized.startsWith», «meta.label.toLowerCase».
 * H01765 được tham chiếu từ HostFeatureGate, HostPlanPage.
 */
export function resolveFeatureGateConfig({ path = '', feature = null } = {}) {
  const normalized = String(path || '').split('?')[0];

  if (normalized === '/host/utilities/electricity' || normalized.startsWith('/host/utilities/electricity/')) {
    return FEATURE_GATE_CONFIGS.electricity;
  }
  if (normalized === '/host/utilities/water' || normalized.startsWith('/host/utilities/water/')) {
    return FEATURE_GATE_CONFIGS.water;
  }
  if (normalized === '/host/utilities' || normalized.startsWith('/host/utilities/')) {
    return FEATURE_GATE_CONFIGS.utilities;
  }
  if (normalized === '/host/billing/accounts' || normalized.startsWith('/host/billing/accounts/')) {
    return FEATURE_GATE_CONFIGS.billingSettings;
  }
  if (normalized === '/host/billing' || normalized.startsWith('/host/billing/')) {
    return FEATURE_GATE_CONFIGS.billing;
  }
  if (normalized === '/host/room-sheet' || normalized.startsWith('/host/room-sheet/')) {
    return FEATURE_GATE_CONFIGS.roomSheet;
  }

  const fallbackKey = feature ? FEATURE_FALLBACK_SCREEN[feature] : null;
  if (fallbackKey && FEATURE_GATE_CONFIGS[fallbackKey]) {
    return FEATURE_GATE_CONFIGS[fallbackKey];
  }

  const meta = feature ? SUBSCRIPTION_FEATURE_META[feature] : null;
  return {
    screenKey: feature || 'feature',
    featureKey: feature,
    returnPath: HOST_PLAN_ROUTE,
    menuLabel: meta?.label || 'Tính năng nâng cao',
    iconName: 'LockKeyhole',
    title: meta?.label ? `Mở khóa ${meta.label.toLowerCase()}` : 'Mở khóa tính năng nâng cao',
    description:
      meta?.benefit || 'Nâng cấp gói sử dụng để mở khóa tiện ích vận hành nâng cao cho nhà trọ của bạn.',
    benefits: [],
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «featureKey && Object.hasOwn(SUBSCRIPTION_FEATURE_META, featureKey)», «screenKey && Object.hasOwn(FEATURE_GATE_CONFIGS, screenKey)», «query».
 * Nhận «featureKey», «screenKey = null» từ bên gọi.
 * Điểm gọi chính gồm «params.set», «params.toString».
 * H01766 được tham chiếu từ FeatureUpgradeGate.
 */
export function buildUpgradePlanUrl(featureKey, screenKey = null) {
  const params = new URLSearchParams();
  if (featureKey && Object.hasOwn(SUBSCRIPTION_FEATURE_META, featureKey)) {
    params.set('unlock', featureKey);
  }
  if (screenKey && Object.hasOwn(FEATURE_GATE_CONFIGS, screenKey)) {
    params.set('from', screenKey);
  }
  const query = params.toString();
  return query ? `${HOST_PLAN_ROUTE}?${query}` : HOST_PLAN_ROUTE;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!access || typeof access !== 'object'», «!summary», «typeof access.name === 'string' && access.name.trim()».
 * Nhận «access», «nowMs = Date.now()» từ bên gọi.
 * Điểm gọi chính gồm «resolveAccessSummary», «access.name.trim».
 * H01767 được tham chiếu từ FeatureUpgradeGate.
 */
export function formatCurrentAccessBadge(access, nowMs = Date.now()) {
  if (!access || typeof access !== 'object') return null;
  const summary = resolveAccessSummary(access, nowMs);
  if (!summary) return null;

  const rawName = typeof access.name === 'string' && access.name.trim() ? access.name.trim() : null;

  if (summary.kind === 'LEGACY') {
    return {
      prefix: 'Quyền hiện tại',
      name: rawName || 'Quyền chuyển tiếp',
      suffix: summary.expired ? 'Đã hết hạn' : null,
      kind: 'LEGACY',
      expired: summary.expired,
    };
  }

  if (summary.kind === 'PAID') {
    return {
      prefix: 'Gói hiện tại',
      name: rawName || 'Gói trả phí',
      suffix: summary.expired ? 'Đã hết hạn' : null,
      kind: 'PAID',
      expired: summary.expired,
    };
  }

  if (summary.kind === 'ADMIN') {
    return {
      prefix: 'Quyền hiện tại',
      name: rawName || 'Quản trị hệ thống',
      suffix: null,
      kind: 'ADMIN',
      expired: false,
    };
  }

  return {
    prefix: 'Gói hiện tại',
    name: rawName || 'Free',
    suffix: null,
    kind: 'FREE',
    expired: false,
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!Array.isArray(plans) || !featureKey || !Object.hasOwn(SUBSCRIPTION_FEATURE_META, featureKey)».
 * Nhận «plans = []», «featureKey» từ bên gọi.
 * Điểm gọi chính gồm «plans.filter», «isFreePlan», «includes», «extractPlanFeatures».
 * H01768 được tham chiếu từ HostPlanPage.
 */
export function findPlansSupportingFeature(plans = [], featureKey) {
  if (!Array.isArray(plans) || !featureKey || !Object.hasOwn(SUBSCRIPTION_FEATURE_META, featureKey)) {
    return [];
  }
  return plans.filter(
    item => item && item.active && !isFreePlan(item) && extractPlanFeatures(item).includes(featureKey)
  );
}
