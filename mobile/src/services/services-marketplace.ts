/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Cung cấp các thao tác dịch vụ cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «services.tsx», «[serviceId].tsx», «register.tsx», «reports.tsx», «requests.tsx», «service-card.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServicePricingType», «ServiceCategoryKind», «ServiceSortKey», «ServiceRequestStatus», «ServiceRegistrationStatus», «ServiceComplaintStatus», «ServiceCategory».
 */
/* Khai báo cấu trúc dữ liệu dùng cho dịch vụ · loại. services-marketplace.ts · F01206 · docs/modules/M04.md. */
export type ServicePricingType = 'FIXED' | 'FROM' | 'NEGOTIABLE';
/* Khai báo cấu trúc dữ liệu dùng cho dịch vụ. */
export type ServiceCategoryKind = 'all' | 'moving' | 'laundry' | 'cleaning' | 'repair' | 'other';
/* Khai báo cấu trúc dữ liệu dùng cho dịch vụ. */
export type ServiceSortKey = 'recommended' | 'price-asc' | 'price-desc' | 'name';
/* Khai báo cấu trúc dữ liệu dùng cho dịch vụ. */
export type ServiceRequestStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED';
/* Khai báo cấu trúc dữ liệu dùng cho dịch vụ · đăng ký. */
export type ServiceRegistrationStatus =
  | 'PENDING'
  | 'NEEDS_SUPPLEMENT'
  | 'APPROVED'
  | 'REJECTED'
  | 'CANCELLED';
/* Khai báo cấu trúc dữ liệu dùng cho dịch vụ · khiếu nại. */
export type ServiceComplaintStatus =
  | 'PENDING'
  | 'NEEDS_EXPLANATION'
  | 'EXPLAINED'
  | 'DISMISSED'
  | 'REMOVED'
  | 'RESOLVED';

/* Khai báo cấu trúc dữ liệu dùng cho dịch vụ. */
export interface ServiceCategory {
  categoryId: number;
  name: string;
}

/* Khai báo cấu trúc dữ liệu dùng cho dịch vụ. */
export interface ServiceListing {
  serviceId: number;
  serviceName: string;
  categoryId: number;
  categoryName: string;
  description: string;
  pricingType: ServicePricingType;
  price: number | null;
  serviceArea: string;
  contactPhone: string;
  contactEmail?: string | null;
  providerName: string;
  providerId: number;
  pricingLabel: string;
  activeState: string;
  publicEligible: boolean;
  imageUrl?: string | null;
  imageUrls: string[];
  customServiceAreas?: string | null;
  priceUnit?: string | null;
}

/* Khai báo cấu trúc dữ liệu dùng cho dịch vụ. */
export interface ServiceRequestItem {
  requestId: number;
  serviceId: number;
  serviceName: string;
  contactName: string;
  contactPhone: string;
  description: string;
  address?: string | null;
  scheduledAt: string;
  status: ServiceRequestStatus;
  createdAt: string;
  handledBy?: number | null;
  handledAt?: string | null;
  responseReason?: string | null;
  revision: number;
  canAccept: boolean;
}

/* Khai báo cấu trúc dữ liệu dùng cho dịch vụ · đăng ký. */
export interface ServiceRegistrationInfo {
  registrationId: number;
  serviceId?: number | null;
  targetServiceId?: number | null;
  operation?: string | null;
  applicantName: string;
  categoryId: number;
  categoryName?: string | null;
  serviceName: string;
  description: string;
  pricingType: ServicePricingType;
  price?: number | null;
  priceUnit?: string | null;
  serviceArea?: string | null;
  customServiceAreas?: string | null;
  contactPhone: string;
  contactEmail?: string | null;
  status: ServiceRegistrationStatus;
  reviewNote?: string | null;
  createdAt?: string | null;
  reviewedAt?: string | null;
  revision: number;
  documents: { documentId: number; documentName: string }[];
}

/* Khai báo cấu trúc dữ liệu dùng cho dịch vụ · đăng ký. */
export interface ServiceRegistrationState {
  canRegister: boolean;
  reason: 'ELIGIBLE' | 'HAS_CAPABILITY' | 'APPROVED' | 'IN_REVIEW';
  registration: ServiceRegistrationInfo | null;
}

/* Khai báo cấu trúc dữ liệu dùng cho dịch vụ · khiếu nại. */
export interface ServiceComplaintSummary {
  complaintId: number;
  serviceId: number;
  serviceName: string;
  providerName: string;
  content: string;
  status: ServiceComplaintStatus;
  outcome?: 'DISMISS' | 'REMOVE' | null;
  responseRequested?: boolean;
  createdAt: string;
  revision: number;
  moderationHidden: boolean;
}

/* Khai báo cấu trúc dữ liệu dùng cho dịch vụ · khiếu nại. */
export interface ServiceComplaintEvent {
  eventId: number;
  actorName: string;
  action: string;
  content: string;
  createdAt: string;
  imageUrls: string[];
}

/* Khai báo cấu trúc dữ liệu dùng cho dịch vụ · khiếu nại. */
export interface ServiceComplaintDetail {
  complaint: ServiceComplaintSummary;
  reporterName?: string | null;
  imageUrls: string[];
  history: ServiceComplaintEvent[];
  canReview: boolean;
  canExplain: boolean;
}

/* Khai báo cấu trúc dữ liệu dùng cho khởi chạy, giao diện chung và kiểm thử. */
export interface LocalMediaFile {
  uri: string;
  fileName: string;
  mimeType: string;
  fileSize?: number;
}

export const SERVICE_IDENTITY_LABELS = {
  idCardFront: 'Mặt trước CCCD',
  idCardBack: 'Mặt sau CCCD',
} as const;
/* Khai báo cấu trúc dữ liệu dùng cho dịch vụ · định danh. */
export type ServiceIdentitySide = keyof typeof SERVICE_IDENTITY_LABELS;
/* Khai báo cấu trúc dữ liệu dùng cho dịch vụ · định danh. */
export type ServiceIdentityFiles = Partial<Record<ServiceIdentitySide, LocalMediaFile>>;

export const SERVICE_AREAS: { id: string; label: string }[] = [
  { id: 'all', label: 'Toàn khu Hòa Lạc' },
  { id: 'tan-xa', label: 'Tân Xã' },
  { id: 'thach-hoa', label: 'Thạch Hòa' },
  { id: 'binh-yen', label: 'Bình Yên' },
  { id: 'fpt', label: 'Khu ĐH FPT' },
  { id: 'cnc', label: 'Khu Công nghệ cao' },
];

/* Khai báo cấu trúc dữ liệu dùng cho dịch vụ. */
export interface ServiceRating {
  ratingId: number;
  authorId: number;
  authorName: string;
  stars: number;
  content: string;
  createdAt: string;
  imageUrls: string[];
  reply?: string | null;
  repliedAt?: string | null;
}

/* Khai báo cấu trúc dữ liệu dùng cho dịch vụ. */
export interface ServiceRatingResults {
  items: ServiceRating[];
  filteredTotal: number;
  page: number;
  totalPages: number;
  total: number;
  average: number | null;
  counts: number[];
  mine: ServiceRating | null;
}

export const RATING_FILTER_OPTIONS: { id: number | 'all'; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 5, label: '5 sao' },
  { id: 4, label: '4 sao' },
  { id: 3, label: '3 sao' },
  { id: 2, label: '2 sao' },
  { id: 1, label: '1 sao' },
  { id: 0, label: '0 sao' },
];

export const RATING_SCORE_LABELS: readonly string[] = [
  '0 sao — Không hài lòng',
  '1 sao — Rất tệ',
  '2 sao — Tệ',
  '3 sao — Bình thường',
  '4 sao — Tốt',
  '5 sao — Tuyệt vời',
];

export const REGISTRATION_STANDARD_AREAS: readonly string[] = [
  'Tân Xã',
  'Thạch Hòa',
  'Bình Yên',
  'Khu Công nghệ cao Hòa Lạc',
  'Hòa Lạc',
  'Hạ Bằng',
];

export const ALL_SERVICE_AREAS_LABEL = 'Tất cả các khu vực';

export const SERVICE_SORTS: { id: ServiceSortKey; label: string }[] = [
  { id: 'recommended', label: 'Đề xuất' },
  { id: 'price-asc', label: 'Giá thấp đến cao' },
  { id: 'price-desc', label: 'Giá cao đến thấp' },
  { id: 'name', label: 'Tên A–Z' },
];

export const SERVICE_PRICE_UNITS: readonly string[] = ['lần', 'giờ', 'kg', 'chuyến', 'm²'];

export const SERVICE_REQUEST_STATUS_META: Record<
  ServiceRequestStatus,
  { label: string; bg: string; text: string; border: string }
> = {
  PENDING: {
    label: 'Chờ phản hồi',
    bg: '#FEF6E4',
    text: '#9A6700',
    border: '#F7DFAB',
  },
  ACCEPTED: {
    label: 'Đã tiếp nhận',
    bg: '#E4F2E9',
    text: '#08786D',
    border: '#B4DFCE',
  },
  REJECTED: {
    label: 'Đã từ chối',
    bg: '#FDF2F2',
    text: '#C93636',
    border: '#F8B4B4',
  },
};

export const SERVICE_REGISTRATION_STATUS_META: Record<
  ServiceRegistrationStatus,
  { label: string; bg: string; text: string; border: string }
> = {
  PENDING: {
    label: 'Chờ kiểm duyệt',
    bg: '#FEF6E4',
    text: '#9A6700',
    border: '#F7DFAB',
  },
  NEEDS_SUPPLEMENT: {
    label: 'Cần bổ sung',
    bg: '#FFF4E5',
    text: '#B45309',
    border: '#FCD9A8',
  },
  APPROVED: {
    label: 'Đã phê duyệt',
    bg: '#E4F2E9',
    text: '#08786D',
    border: '#B4DFCE',
  },
  REJECTED: {
    label: 'Từ chối',
    bg: '#FDF2F2',
    text: '#C93636',
    border: '#F8B4B4',
  },
  CANCELLED: {
    label: 'Đã hủy',
    bg: '#F2F4F3',
    text: '#657570',
    border: '#DCE3DF',
  },
};

export const SERVICE_COMPLAINT_STATUS_META: Record<
  ServiceComplaintStatus,
  { label: string; bg: string; text: string; border: string }
> = {
  PENDING: {
    label: 'Chờ xử lý',
    bg: '#FEF6E4',
    text: '#9A6700',
    border: '#F7DFAB',
  },
  NEEDS_EXPLANATION: {
    label: 'Chờ giải trình',
    bg: '#EEF4FF',
    text: '#1D4ED8',
    border: '#BFDBFE',
  },
  EXPLAINED: {
    label: 'Đã giải trình',
    bg: '#F3E8FF',
    text: '#7E22CE',
    border: '#DDD6FE',
  },
  DISMISSED: {
    label: 'Đã đóng báo cáo',
    bg: '#F2F4F3',
    text: '#657570',
    border: '#DCE3DF',
  },
  RESOLVED: {
    label: 'Đã xử lý',
    bg: '#F2F4F3',
    text: '#657570',
    border: '#DCE3DF',
  },
  REMOVED: {
    label: 'Đã gỡ công khai',
    bg: '#FDF2F2',
    text: '#C93636',
    border: '#F8B4B4',
  },
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «complaint.status === 'RESOLVED' && complaint.outcome», «complaint.outcome === 'REMOVE'», «complaint.status === 'PENDING' && complaint.responseRequested».
 * Nhận «complaint: ServiceComplaintSummary» từ bên gọi.
 * H05754 được tham chiếu từ MyServiceReportsScreen.
 */
export function serviceComplaintStatusMeta(complaint: ServiceComplaintSummary) {
  const status = complaint.status === 'RESOLVED' && complaint.outcome
    ? (complaint.outcome === 'REMOVE' ? 'REMOVED' : 'DISMISSED')
    : complaint.status === 'PENDING' && complaint.responseRequested ? 'NEEDS_EXPLANATION' : complaint.status;
  return SERVICE_COMPLAINT_STATUS_META[status] ?? SERVICE_COMPLAINT_STATUS_META.PENDING;
}

export const SERVICE_REPORT_REASON_PRESETS: readonly string[] = [
  'Thông tin không chính xác',
  'Dịch vụ không đúng mô tả',
  'Có dấu hiệu lừa đảo',
  'Nội dung không phù hợp',
  'Lý do khác',
];

/*
 * Điểm gọi chính gồm «trim», «toLowerCase», «replace», «normalize», «String».
 * Nhận «input?: string | null» từ bên gọi.
 * Điểm gọi trong mã gồm «serviceCategoryKind», «discoverServices».
 * H05755 được tham chiếu từ serviceCategoryKind, discoverServices.
 */
function foldVi(input?: string | null): string {
  return String(input || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .trim();
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!value», «/chuyen|van chuyen/.test(value)», «/giat|say/.test(value)».
 * Nhận «name?: string | null» từ bên gọi.
 * Điểm gọi chính gồm «foldVi», «test».
 * Điểm gọi trong mã gồm «shortCategoryLabel».
 * H05756 được tham chiếu từ ServiceDetailScreen, ServiceRegistrationScreen.
 */
export function serviceCategoryKind(name?: string | null): ServiceCategoryKind {
  const value = foldVi(name);
  if (!value) return 'other';
  if (/chuyen|van chuyen/.test(value)) return 'moving';
  if (/giat|say/.test(value)) return 'laundry';
  if (/don dep|ve sinh/.test(value)) return 'cleaning';
  if (/sua|dien|nuoc|khoa/.test(value)) return 'repair';
  return 'other';
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «kind === 'repair' && name.length > 18».
 * Nhận «name: string» từ bên gọi.
 * Điểm gọi chính gồm «serviceCategoryKind».
 * H05757 được tham chiếu từ ServiceCategoryGrid.
 */
export function shortCategoryLabel(name: string): string {
  const kind = serviceCategoryKind(name);
  if (kind === 'repair' && name.length > 18) return 'Sửa chữa';
  return name;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «row.pricingType === 'NEGOTIABLE'», «row.price == null || !Number.isFinite(row.price)», «row.pricingType === 'FROM'».
 * Nhận «row: Pick<ServiceListing, 'pricingType' | 'price' | 'priceUnit' | 'pricingLabel'>» từ bên gọi.
 * Điểm gọi chính gồm «format», «row.priceUnit.trim».
 */
/**
 * Formats service price strictly matching backend pricingType + price + priceUnit.
 * - Never invents a unit (kg / lần / giờ) when backend priceUnit is blank.
 * - Never turns missing price into "Miễn phí".
 */
export function formatServicePrice(
  row: Pick<ServiceListing, 'pricingType' | 'price' | 'priceUnit' | 'pricingLabel'>
): string {
  if (row.pricingType === 'NEGOTIABLE') return 'Thỏa thuận';
  if (row.price == null || !Number.isFinite(row.price)) return 'Liên hệ báo giá';
  const formatted = new Intl.NumberFormat('vi-VN', {
    maximumFractionDigits: 2,
  }).format(row.price);
  const prefix = row.pricingType === 'FROM' ? 'Từ ' : '';
  const unit = row.priceUnit?.trim() ? ` / ${row.priceUnit.trim()}` : '';
  return `${prefix}${formatted}đ${unit}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!clean», «!seen.has(key)».
 * Nhận «row: Pick<ServiceListing, 'serviceArea' | 'customServiceAreas'>» từ bên gọi.
 * Điểm gọi chính gồm «join», «filter», «raw.split», «replace», «part.trim», «clean.toLowerCase».
 * Điểm gọi trong mã gồm «formatServiceAreasDisplay».
 * H05759 được tham chiếu từ ServiceDetailScreen, formatServiceAreasDisplay.
 */
export function parseServiceAreaChips(
  row: Pick<ServiceListing, 'serviceArea' | 'customServiceAreas'>
): string[] {
  const raw = [row.serviceArea, row.customServiceAreas].filter(Boolean).join(', ');
  const seen = new Map<string, string>();
  for (const part of raw.split(/[,;|/\n]+/)) {
    const clean = part.trim().replace(/\s+/g, ' ');
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) seen.set(key, clean);
  }
  return [...seen.values()];
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «chips.length».
 * Nhận «row: Pick<ServiceListing, 'serviceArea' | 'customServiceAreas'>» từ bên gọi.
 * Điểm gọi chính gồm «parseServiceAreaChips», «chips.join».
 * H05760 được tham chiếu từ ServiceDetailScreen, ServiceCard.
 */
export function formatServiceAreasDisplay(
  row: Pick<ServiceListing, 'serviceArea' | 'customServiceAreas'>
): string {
  const chips = parseServiceAreaChips(row);
  return chips.length ? chips.join(', ') : 'Khu vực Hòa Lạc';
}

const AREA_SEARCH_TERMS: Record<string, string[]> = {
  'tan-xa': ['tan xa', 'tat ca cac khu vuc'],
  'thach-hoa': ['thach hoa', 'tat ca cac khu vuc'],
  'binh-yen': ['binh yen', 'tat ca cac khu vuc'],
  fpt: ['fpt', 'thach hoa', 'tat ca cac khu vuc'],
  cnc: ['cong nghe cao', 'khu cnc', 'tat ca cac khu vuc'],
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «area !== 'all'», «categoryId !== 'all' && row.categoryId !== categoryId», «query».
 * Nhận «rows: readonly ServiceListing[]», «options: { categoryId?: number | 'all' q?: string area?: string sort?: ServiceSortKey } = {}» từ bên gọi.
 * Điểm gọi chính gồm «foldVi», «rows.filter», «join», «filter», «haystack.includes», «areaTerms.some».
 */
/**
 * Filters & sorts public services identically to website's service-discovery.js.
 */
export function discoverServices(
  rows: readonly ServiceListing[],
  options: {
    categoryId?: number | 'all';
    q?: string;
    area?: string;
    sort?: ServiceSortKey;
  } = {}
): ServiceListing[] {
  const { categoryId = 'all', q = '', area = 'all', sort = 'recommended' } = options;
  const query = foldVi(q);
  const areaTerms = area !== 'all' ? AREA_SEARCH_TERMS[area] || [foldVi(area)] : null;

  const filtered = rows.filter(row => {
    if (categoryId !== 'all' && row.categoryId !== categoryId) return false;
    if (query) {
      const haystack = foldVi(
        [
          row.serviceName,
          row.providerName,
          row.categoryName,
          row.description,
          row.serviceArea,
          row.customServiceAreas,
        ]
          .filter(Boolean)
          .join(' ')
      );
      if (!haystack.includes(query)) return false;
    }
    if (areaTerms) {
      const areaHaystack = foldVi(`${row.serviceArea || ''} ${row.customServiceAreas || ''}`);
      if (!areaTerms.some(term => areaHaystack.includes(term))) return false;
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (sort === 'price-asc' || sort === 'price-desc') {
      const left =
        a.pricingType === 'NEGOTIABLE' || a.price == null || !Number.isFinite(a.price)
          ? null
          : a.price;
      const right =
        b.pricingType === 'NEGOTIABLE' || b.price == null || !Number.isFinite(b.price)
          ? null
          : b.price;
      if (left == null && right != null) return 1;
      if (left != null && right == null) return -1;
      if (left != null && right != null && left !== right) {
        return sort === 'price-asc' ? left - right : right - left;
      }
    }
    if (sort === 'name') {
      return String(a.serviceName).localeCompare(String(b.serviceName), 'vi');
    }
    return b.serviceId - a.serviceId;
  });
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «cleaned.startsWith('+84') && cleaned.length === 12».
 * Nhận «raw: string» từ bên gọi.
 * Điểm gọi chính gồm «raw.replace», «cleaned.startsWith», «cleaned.slice».
 * Điểm gọi trong mã gồm «validateServiceRequestForm», «validateServiceRegistrationForm».
 * H05762 được tham chiếu từ validateServiceRequestForm, validateServiceRegistrationForm.
 */
export function normalizeVnPhone(raw: string): string {
  const cleaned = raw.replace(/[\s.()-]/g, '');
  if (cleaned.startsWith('+84') && cleaned.length === 12) return `0${cleaned.slice(3)}`;
  return cleaned;
}

/*
 * Điểm gọi chính gồm «test», «raw.replace».
 * Nhận «raw: string» từ bên gọi.
 * Điểm gọi trong mã gồm «validateServiceRequestForm», «validateServiceRegistrationForm», «validateRegistrationWizardStep».
 * H05763 được tham chiếu từ validateServiceRequestForm, validateServiceRegistrationForm.
 */
export function isValidVnPhone(raw: string): boolean {
  return /^(?:0|\+84)[35789]\d{8}$/.test(raw.replace(/[\s.()-]/g, ''));
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!contactName || contactName.length > 100», «!isValidVnPhone(input.contactPhone)», «description.length < 10 || description.length > 2000».
 * Nhận «giá trị theo khai báo», «nowMs = Date.now()» từ bên gọi.
 * Điểm gọi chính gồm «input.contactName.trim», «input.description.trim», «input.address.trim», «isValidVnPhone», «test», «Date.parse».
 * H05764 được tham chiếu từ handleSubmit.
 */
export function validateServiceRequestForm(
  input: {
    contactName: string;
    contactPhone: string;
    description: string;
    address: string;
    date: string;
    time: string;
  },
  nowMs = Date.now()
):
  | {
      ok: true;
      contactName: string;
      contactPhone: string;
      description: string;
      address: string;
      scheduledAt: string;
    }
  | { ok: false; error: string } {
  const contactName = input.contactName.trim();
  const description = input.description.trim();
  const address = input.address.trim();

  if (!contactName || contactName.length > 100) {
    return { ok: false, error: 'Nhập họ tên liên hệ (tối đa 100 ký tự).' };
  }
  if (!isValidVnPhone(input.contactPhone)) {
    return { ok: false, error: 'Nhập số điện thoại di động Việt Nam hợp lệ (VD: 0912345678).' };
  }
  if (description.length < 10 || description.length > 2000) {
    return { ok: false, error: 'Mô tả nhu cầu dịch vụ cần từ 10 đến 2.000 ký tự.' };
  }
  if (address.length > 500) {
    return { ok: false, error: 'Địa chỉ thực hiện tối đa 500 ký tự.' };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(input.time)) {
    return { ok: false, error: 'Chọn ngày và giờ sử dụng dịch vụ hợp lệ.' };
  }
  const scheduledAt = `${input.date}T${input.time}:00+07:00`;
  const ts = Date.parse(scheduledAt);
  if (!Number.isFinite(ts) || ts <= nowMs) {
    return { ok: false, error: 'Thời gian sử dụng dịch vụ phải nằm trong tương lai.' };
  }

  return {
    ok: true,
    contactName,
    contactPhone: normalizeVnPhone(input.contactPhone),
    description,
    address,
    scheduledAt,
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «params.reasonPreset && params.reasonPreset !== 'Lý do khác'», «combined.length < 10», «combined.length > 3000».
 * Nhận «params: { reasonPreset: string details: string imageCount: number }» từ bên gọi.
 * Điểm gọi chính gồm «join», «filter», «params.details.trim».
 * H05765 được tham chiếu từ handleSubmit.
 */
export function validateServiceComplaintForm(params: {
  reasonPreset: string;
  details: string;
  imageCount: number;
}): { ok: true; content: string } | { ok: false; error: string } {
  const combined = [
    params.reasonPreset && params.reasonPreset !== 'Lý do khác' ? `[${params.reasonPreset}]` : '',
    params.details.trim(),
  ]
    .filter(Boolean)
    .join(' ');

  if (combined.length < 10) {
    return { ok: false, error: 'Nội dung báo cáo cần tối thiểu 10 ký tự.' };
  }
  if (combined.length > 3000) {
    return { ok: false, error: 'Nội dung báo cáo tối đa 3.000 ký tự.' };
  }
  if (params.imageCount > 5) {
    return { ok: false, error: 'Chọn tối đa 5 ảnh minh chứng.' };
  }
  return { ok: true, content: combined };
}

/* Khai báo cấu trúc dữ liệu dùng cho dịch vụ · đăng ký. */
export interface ServiceRegistrationFormInput {
  applicantName: string;
  categoryId: number | null;
  serviceName: string;
  description: string;
  pricingType: ServicePricingType;
  priceText: string;
  priceUnit: string;
  selectedAreas: string[];
  allAreas: boolean;
  customAreasText: string;
  contactPhone: string;
  contactEmail: string;
  imageCount: number;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «applicantName.length < 2 || applicantName.length > 100», «!form.categoryId || !Number.isInteger(form.categoryId) || form.categoryId < 1», «serviceName.length < 3 || serviceName.length > 255».
 * Nhận «form: ServiceRegistrationFormInput» từ bên gọi.
 * Điểm gọi chính gồm «form.applicantName.trim», «form.serviceName.trim», «form.description.trim», «form.priceUnit.trim», «form.contactEmail.trim», «form.customAreasText.trim».
 * H05766 được tham chiếu từ handleFinalSubmit.
 */
export function validateServiceRegistrationForm(
  form: ServiceRegistrationFormInput
): { ok: true; payload: Record<string, unknown> } | { ok: false; error: string } {
  const applicantName = form.applicantName.trim();
  const serviceName = form.serviceName.trim();
  const description = form.description.trim();
  const priceUnit = form.priceUnit.trim();
  const contactEmail = form.contactEmail.trim();
  const customAreas = form.customAreasText.trim();

  if (applicantName.length < 2 || applicantName.length > 100) {
    return { ok: false, error: 'Tên nhà cung cấp / người đại diện từ 2 đến 100 ký tự.' };
  }
  if (!form.categoryId || !Number.isInteger(form.categoryId) || form.categoryId < 1) {
    return { ok: false, error: 'Vui lòng chọn danh mục dịch vụ.' };
  }
  if (serviceName.length < 3 || serviceName.length > 255) {
    return { ok: false, error: 'Tên dịch vụ cần từ 3 đến 255 ký tự.' };
  }
  if (description.length < 20 || description.length > 5000) {
    return { ok: false, error: 'Mô tả dịch vụ cần từ 20 đến 5.000 ký tự.' };
  }

  let numericPrice: number | null = null;
  if (form.pricingType !== 'NEGOTIABLE') {
    const cleaned = form.priceText.replace(/[.,\s]/g, '');
    const parsed = Number(cleaned);
    if (!cleaned || !Number.isFinite(parsed) || parsed <= 0 || parsed > 9_999_999_999) {
      return { ok: false, error: 'Vui lòng nhập mức giá hợp lệ lớn hơn 0.' };
    }
    numericPrice = parsed;
  }

  if (priceUnit && (priceUnit.length < 2 || priceUnit.length > 20)) {
    return { ok: false, error: 'Đơn vị tính phải từ 2 đến 20 ký tự.' };
  }

  if (!form.allAreas && form.selectedAreas.length === 0 && !customAreas) {
    return { ok: false, error: 'Vui lòng chọn ít nhất một khu vực phục vụ.' };
  }
  if (!isValidVnPhone(form.contactPhone)) {
    return { ok: false, error: 'Nhập số điện thoại di động Việt Nam hợp lệ.' };
  }
  if (contactEmail && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail) || contactEmail.length > 255)) {
    return { ok: false, error: 'Email liên hệ chưa đúng định dạng.' };
  }
  if (form.imageCount < 1) {
    return { ok: false, error: 'Vui lòng chọn ít nhất 1 ảnh dịch vụ.' };
  }
  if (form.imageCount > 5) {
    return { ok: false, error: 'Chọn tối đa 5 ảnh dịch vụ.' };
  }

  const serviceArea = form.allAreas ? ALL_SERVICE_AREAS_LABEL : form.selectedAreas.join(', ');
  const otherAreasEnabled = !form.allAreas && Boolean(customAreas);

  return {
    ok: true,
    payload: {
      applicantName,
      categoryId: form.categoryId,
      serviceName,
      description,
      pricingType: form.pricingType,
      price: numericPrice,
      priceUnit: priceUnit || null,
      serviceArea,
      customServiceAreas: otherAreasEnabled ? customAreas : '',
      otherAreasEnabled,
      contactPhone: normalizeVnPhone(form.contactPhone),
      contactEmail: contactEmail || null,
    },
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!iso», «!Number.isFinite(ts)».
 * Nhận «iso?: string | null» từ bên gọi.
 * Điểm gọi chính gồm «Date.parse», «pad», «vn.getUTCHours», «vn.getUTCMinutes», «vn.getUTCDate», «vn.getUTCMonth».
 * H05767 được tham chiếu từ ServiceRegistrationScreen, MyServiceReportsScreen.
 */
export function formatVietnamTimestamp(iso?: string | null): string {
  if (!iso) return '—';
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return '—';
  const vn = new Date(ts + 7 * 60 * 60 * 1000);
  /*
   * Điểm gọi chính gồm «padStart», «String».
   * Nhận «n: number» từ bên gọi.
   * Điểm gọi trong mã gồm «formatVietnamTimestamp».
   * H05768 được tham chiếu từ formatVietnamTimestamp.
   */
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(vn.getUTCHours())}:${pad(vn.getUTCMinutes())} · ${pad(vn.getUTCDate())}/${pad(vn.getUTCMonth() + 1)}/${vn.getUTCFullYear()}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!bytes || !Number.isFinite(bytes) || bytes <= 0», «bytes < 1024», «bytes < 1024 * 1024».
 * Nhận «bytes?: number | null» từ bên gọi.
 * Điểm gọi chính gồm «toFixed».
 * H05769 được tham chiếu từ ServiceRegistrationScreen.
 */
export function formatFileSize(bytes?: number | null): string {
  if (!bytes || !Number.isFinite(bytes) || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!digits».
 * Nhận «raw: string» từ bên gọi.
 * Điểm gọi chính gồm «raw.replace», «digits.replace».
 * H05770 nhận thao tác từ E04497.
 */
export function formatVndDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «isDocument», «!allowed.includes(file.mimeType)», «file.fileSize != null && file.fileSize === 0».
 * Nhận «file: Pick<LocalMediaFile, 'mimeType' | 'fileSize' | 'fileName'>», «isDocument = false» từ bên gọi.
 * Điểm gọi chính gồm «allowed.includes».
 * Điểm gọi trong mã gồm «validateServiceIdentityFile», «validateServiceRatingForm», «validateRegistrationWizardStep».
 * H05771 được tham chiếu từ pickServiceImages, appendDocuments.
 */
export function validateServiceMediaFile(
  file: Pick<LocalMediaFile, 'mimeType' | 'fileSize' | 'fileName'>,
  isDocument = false
): string | null {
  const allowed = isDocument
    ? ['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
    : ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.mimeType)) {
    return isDocument
      ? 'Chỉ chấp nhận tệp PDF, JPG, PNG hoặc WEBP.'
      : 'Chỉ chấp nhận ảnh JPG, PNG hoặc WEBP.';
  }
  if (file.fileSize != null && file.fileSize === 0) {
    return 'Tệp rỗng, vui lòng chọn lại.';
  }
  const limitMb = isDocument ? 10 : 5;
  if (file.fileSize != null && file.fileSize > limitMb * 1024 * 1024) {
    return `Tệp "${file.fileName}" vượt quá giới hạn ${limitMb} MB.`;
  }
  return null;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!['image/jpeg', 'image/png'].includes(file.mimeType)».
 * Nhận «file: LocalMediaFile» từ bên gọi.
 * Điểm gọi chính gồm «includes», «validateServiceMediaFile».
 * Điểm gọi trong mã gồm «validateRegistrationWizardStep».
 * H05772 được tham chiếu từ pickIdentity, validateRegistrationWizardStep.
 */
export function validateServiceIdentityFile(file: LocalMediaFile): string | null {
  if (!['image/jpeg', 'image/png'].includes(file.mimeType)) {
    return 'Ảnh CCCD chỉ nhận JPG hoặc PNG.';
  }
  return validateServiceMediaFile(file);
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «params.stars === null || !Number.isInteger(params.stars) || params.stars < 0 || params.stars > 5», «!content», «content.length > 3000».
 * Nhận «params: { stars: number | null content: string images: readonly LocalMediaFile[] }» từ bên gọi.
 * Điểm gọi chính gồm «params.content.trim», «validateServiceMediaFile».
 */
/**
 * Validates service rating submission strictly matching ServiceRatingController & ServiceRatingService:
 * - Explicitly distinguishes unselected (stars === null) from actively choosing 0 stars (stars === 0).
 * - Content required (1..3000 chars), optional 0..5 JPG/PNG/WEBP images <= 5 MB each.
 */
export function validateServiceRatingForm(params: {
  stars: number | null;
  content: string;
  images: readonly LocalMediaFile[];
}): { ok: true; stars: number; content: string } | { ok: false; error: string } {
  if (params.stars === null || !Number.isInteger(params.stars) || params.stars < 0 || params.stars > 5) {
    return { ok: false, error: 'Vui lòng chọn mức đánh giá từ 0 đến 5 sao.' };
  }
  const content = params.content.trim();
  if (!content) {
    return { ok: false, error: 'Vui lòng nhập nội dung đánh giá trải nghiệm của bạn.' };
  }
  if (content.length > 3000) {
    return { ok: false, error: 'Nội dung đánh giá tối đa 3.000 ký tự.' };
  }
  if (params.images.length > 5) {
    return { ok: false, error: 'Chọn tối đa 5 ảnh đính kèm.' };
  }
  for (const img of params.images) {
    const fileErr = validateServiceMediaFile(img, false);
    if (fileErr) return { ok: false, error: fileErr };
  }
  return { ok: true, stars: params.stars, content };
}

/* Khai báo cấu trúc dữ liệu dùng cho đăng ký. */
export interface RegistrationWizardStepErrors {
  applicantName?: string;
  serviceName?: string;
  categoryId?: string;
  description?: string;
  pricingType?: string;
  priceText?: string;
  priceUnit?: string;
  serviceArea?: string;
  customAreasText?: string;
  images?: string;
  contactPhone?: string;
  contactEmail?: string;
  idCardFront?: string;
  idCardBack?: string;
  documents?: string;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «step === 1», «applicant.length < 2 || applicant.length > 100», «svcName.length < 3 || svcName.length > 255».
 * Nhận «step: 1 | 2 | 3», «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «form.applicantName.trim», «form.serviceName.trim», «form.description.trim», «includes», «form.priceText.replace», «Number».
 * H05774 được tham chiếu từ handleNextStep, handleStepperPress.
 */
export function validateRegistrationWizardStep(
  step: 1 | 2 | 3,
  form: ServiceRegistrationFormInput & {
    images?: readonly LocalMediaFile[];
    documents?: readonly LocalMediaFile[];
    identity?: ServiceIdentityFiles;
  }
): RegistrationWizardStepErrors {
  const errors: RegistrationWizardStepErrors = {};

  if (step === 1) {
    const applicant = form.applicantName.trim();
    const svcName = form.serviceName.trim();
    const desc = form.description.trim();
    if (applicant.length < 2 || applicant.length > 100) {
      errors.applicantName = 'Tên nhà cung cấp phải từ 2 đến 100 ký tự.';
    }
    if (svcName.length < 3 || svcName.length > 255) {
      errors.serviceName = 'Tên dịch vụ / đơn vị phải từ 3 đến 255 ký tự.';
    }
    if (!form.categoryId || !Number.isInteger(form.categoryId) || form.categoryId < 1) {
      errors.categoryId = 'Vui lòng chọn danh mục dịch vụ.';
    }
    if (desc.length < 20 || desc.length > 5000) {
      errors.description = 'Mô tả dịch vụ phải từ 20 đến 5.000 ký tự.';
    }
    return errors;
  }

  if (step === 2) {
    if (!['FIXED', 'FROM', 'NEGOTIABLE'].includes(form.pricingType)) {
      errors.pricingType = 'Vui lòng chọn loại giá hợp lệ.';
    }
    if (form.pricingType !== 'NEGOTIABLE') {
      const cleaned = form.priceText.replace(/[.,\s]/g, '');
      const parsed = Number(cleaned);
      if (!cleaned) {
        errors.priceText = 'Vui lòng nhập mức giá dịch vụ.';
      } else if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 9_999_999_999) {
        errors.priceText = 'Số tiền không hợp lệ (phải lớn hơn 0).';
      }
    }
    const unit = form.priceUnit.trim();
    if (unit && (unit.length < 2 || unit.length > 20)) {
      errors.priceUnit = 'Đơn vị tính phải từ 2 đến 20 ký tự.';
    }
    const customList = form.customAreasText
      .split(',')
      .map(v => v.trim())
      .filter(Boolean);
    if (!form.allAreas && form.selectedAreas.length === 0 && customList.length === 0) {
      errors.serviceArea = 'Vui lòng chọn ít nhất một khu vực phục vụ.';
    }
    if (!form.allAreas && customList.length > 5) {
      errors.customAreasText = 'Tối đa 5 khu vực tùy chỉnh.';
    } else if (!form.allAreas && customList.some(a => a.length < 2 || a.length > 100)) {
      errors.customAreasText = 'Mỗi khu vực khác cần từ 2 đến 100 ký tự.';
    }
    const imgs = form.images || [];
    if (form.imageCount < 1) {
      errors.images = 'Vui lòng chọn ít nhất 1 ảnh dịch vụ.';
    } else if (form.imageCount > 5) {
      errors.images = 'Chọn tối đa 5 ảnh dịch vụ.';
    } else {
      for (const img of imgs) {
        const err = validateServiceMediaFile(img, false);
        if (err) {
          errors.images = err;
          break;
        }
      }
    }
    return errors;
  }

  // Step 3: Contact & Verification
  if (!isValidVnPhone(form.contactPhone)) {
    errors.contactPhone = 'Nhập số di động Việt Nam hợp lệ (10 số hoặc +84).';
  }
  const email = form.contactEmail.trim();
  if (email && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 255)) {
    errors.contactEmail = 'Email liên hệ chưa đúng định dạng (tối đa 255 ký tự).';
  }
  for (const side of ['idCardFront', 'idCardBack'] as const) {
    const file = form.identity?.[side];
    const error = file ? validateServiceIdentityFile(file) : `Vui lòng chọn ảnh cho mục ${SERVICE_IDENTITY_LABELS[side]}.`;
    if (error) errors[side] = error;
  }
  const docs = form.documents || [];
  if (docs.length > 5) {
    errors.documents = 'Hồ sơ đính kèm tối đa 5 tài liệu xác minh.';
  } else {
    for (const doc of docs) {
      const err = validateServiceMediaFile(doc, true);
      if (err) {
        errors.documents = err;
        break;
      }
    }
  }
  return errors;
}

