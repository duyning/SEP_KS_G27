/*
 * Module Nhà trọ, phòng và tìm kiếm · Mobile Expo.
 * Cung cấp các thao tác phòng cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «accommodations.ts», «property-registration.ts», «room-search.ts», «room-utilities.ts».
 * Được tham chiếu từ «favorites.tsx», «compare.tsx», «compare-selection-bar.tsx», «tro-may-bottom-sheet.tsx», «room-search-context.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CompareRoomRef», «ComparisonColumn», «ComparisonCellKind», «ComparisonCell», «ComparisonRow», «ComparisonSectionId», «ComparisonSection».
 * room-comparison.ts · F01192 · docs/modules/M05.md.
 */
import { AMENITY_LABELS, type AccommodationDetail, type AccommodationSummary } from './accommodations';
import { AMENITIES, formatPublicPropertyRules } from './property-registration';
import { formatDistanceKm } from './room-search';
import { waterCalculationUnit } from './room-utilities';

export const MAX_COMPARE_ROOMS = 4;

/* Khai báo cấu trúc dữ liệu dùng cho phòng. */
export interface CompareRoomRef {
  propertyId: number;
  roomTypeId: number;
  propertyName: string;
  roomTypeName: string;
  imageUrl?: string;
  price: number;
}

/* Khai báo cấu trúc dữ liệu dùng cho nhà trọ, phòng và tìm kiếm. */
export type ComparisonColumn =
  | {
      ref: CompareRoomRef;
      status: 'ready';
      data: AccommodationDetail;
    }
  | {
      ref: CompareRoomRef;
      status: 'unavailable';
    }
  | {
      ref: CompareRoomRef;
      status: 'error';
      error: string;
    };

/* Khai báo cấu trúc dữ liệu dùng cho nhà trọ, phòng và tìm kiếm. */
export type ComparisonCellKind = 'text' | 'yes' | 'no' | 'unknown';

/* Khai báo cấu trúc dữ liệu dùng cho nhà trọ, phòng và tìm kiếm. */
export interface ComparisonCell {
  text: string;
  best: boolean;
  missing: boolean;
  kind: ComparisonCellKind;
}

/* Khai báo cấu trúc dữ liệu dùng cho nhà trọ, phòng và tìm kiếm. */
export interface ComparisonRow {
  key: string;
  label: string;
  better: 'min' | 'max' | null;
  cells: ComparisonCell[];
  different: boolean;
}

/* Khai báo cấu trúc dữ liệu dùng cho nhà trọ, phòng và tìm kiếm. */
export type ComparisonSectionId =
  | 'pricing'
  | 'roomInfo'
  | 'location'
  | 'roomAmenities'
  | 'propertyAmenities'
  | 'rules'
  | 'trust';

/* Khai báo cấu trúc dữ liệu dùng cho nhà trọ, phòng và tìm kiếm. */
export interface ComparisonSection {
  id: ComparisonSectionId;
  title: string;
  subtitle?: string;
  rows: ComparisonRow[];
}

/*
 * Chuẩn hóa hoặc chuyển đổi «toCompareRoomRef» trong phạm vi phòng.
 * Nhận «item: AccommodationSummary» từ bên gọi.
 * H05592 được tham chiếu từ TroMayBottomSheet, useSearchState.
 */
export function toCompareRoomRef(item: AccommodationSummary): CompareRoomRef {
  return {
    propertyId: item.propertyId,
    roomTypeId: item.roomTypeId,
    propertyName: item.propertyName,
    roomTypeName: item.roomTypeName,
    imageUrl: item.imageUrl,
    price: item.price,
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «exists», «current.length >= MAX_COMPARE_ROOMS».
 * Nhận «current: readonly CompareRoomRef[]», «item: CompareRoomRef» từ bên gọi.
 * Điểm gọi chính gồm «current.some», «current.filter».
 * H05593 được tham chiếu từ useSearchState.
 */
export function toggleCompareRoom(
  current: readonly CompareRoomRef[],
  item: CompareRoomRef
): { next: CompareRoomRef[]; action: 'added' | 'removed' | 'limit' } {
  const exists = current.some(entry => entry.roomTypeId === item.roomTypeId);
  if (exists) {
    return {
      next: current.filter(entry => entry.roomTypeId !== item.roomTypeId),
      action: 'removed',
    };
  }
  if (current.length >= MAX_COMPARE_ROOMS) {
    return { next: [...current], action: 'limit' };
  }
  return { next: [...current, item], action: 'added' };
}

export const MISSING_LABEL = 'Chưa có thông tin';
export const UNDECLARED_AMENITY_LABEL = 'Chưa cập nhật';

const ROOM_AMENITY_LABELS: Record<string, string> = {
  airConditioner: 'Điều hòa',
  waterHeater: 'Bình nóng lạnh',
  balcony: 'Ban công riêng',
  privateBathroom: 'Vệ sinh khép kín',
  loft: 'Gác lửng',
  bed: 'Giường & đệm',
  wardrobe: 'Tủ quần áo',
  desk: 'Bàn ghế học / làm việc',
  refrigerator: 'Tủ lạnh',
  washingMachine: 'Máy giặt riêng',
  kitchen: 'Kệ bếp nấu ăn',
  wifi: 'Wi-Fi',
  window: 'Cửa sổ thoáng',
  curtain: 'Rèm cửa',
};

const PROPERTY_AMENITY_LABELS: Record<string, string> = {
  parking: 'Chỗ để xe',
  camera: 'Camera an ninh 24/7',
  flexibleHours: 'Giờ giấc tự do',
  fingerprint: 'Khóa vân tay / Thẻ từ',
  laundry: 'Khu giặt / Máy giặt chung',
  elevator: 'Thang máy',
  fireSafety: 'Phòng cháy chữa cháy',
  separateOwner: 'Không chung chủ',
};

const ALL_AMENITY_LABELS: Record<string, string> = {
  ...Object.fromEntries(AMENITIES),
  ...AMENITY_LABELS,
  ...ROOM_AMENITY_LABELS,
  ...PROPERTY_AMENITY_LABELS,
};

/*
 * Xử lý «validPositiveOrZero» trong phạm vi phòng.
 * Nhận «value: unknown» từ bên gọi.
 * Điểm gọi trong mã gồm «buildComparisonSections».
 * H05594 được tham chiếu từ buildComparisonSections.
 */
function validPositiveOrZero(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

/*
 * Điểm gọi chính gồm «format».
 * Nhận «value: number» từ bên gọi.
 * Điểm gọi trong mã gồm «buildComparisonSections».
 * H05595 được tham chiếu từ buildComparisonSections.
 */
function formatMoney(value: number): string {
  return `${new Intl.NumberFormat('vi-VN').format(Math.round(value))}đ`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!iso», «!Number.isFinite(ts)».
 * Nhận «iso?: string | null» từ bên gọi.
 * Điểm gọi chính gồm «Date.parse», «padStart», «String», «d.getDate», «d.getMonth», «d.getFullYear».
 * Điểm gọi trong mã gồm «buildComparisonSections».
 * H05596 được tham chiếu từ buildComparisonSections.
 */
function formatDateVi(iso?: string | null): string | null {
  if (!iso) return null;
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return null;
  const d = new Date(ts);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «waterUnits.size <= 1», «validPositiveOrZero(d.waterPrice)», «validPositiveOrZero(d.summary.price) && d.summary.price > 0».
 * Nhận «columns: readonly ComparisonColumn[]», «hasOrigin = false», «onlyDifferences = false» từ bên gọi.
 * Điểm gọi chính gồm «columns.filter», «map», «ready.filter», «validPositiveOrZero», «waterCalculationUnit», «next».
 * Điểm gọi trong mã gồm «buildComparisonRows».
 */
/**
 * Builds the 7 structured comparison groups matching NestHub's real backend DTOs.
 * - Highlights objective numeric advantages only when >= 2 valid differing values exist.
 * - Never sums unit-based utility fees (kWh / m3) into monthly rent.
 * - Never equates null/undeclared amenities with "Không có" — uses "Chưa cập nhật".
 * - Never fabricates ratings, distances, or missing rules.
 */
export function buildComparisonSections(
  columns: readonly ComparisonColumn[],
  hasOrigin = false,
  onlyDifferences = false
): ComparisonSection[] {
  const ready = columns.filter(
    (col): col is Extract<ComparisonColumn, { status: 'ready' }> => col.status === 'ready'
  );

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «col.status === 'ready'», «typeof v === 'number' && Number.isFinite(v)», «better && numericValues.length >= 2 && new Set(numericValues).size > 1».
   * Nhận «key: string», «label: string», «extractor: (data: AccommodationDetail) => T | null | undefined», «format: (value: T) => string = String», «better: 'min' | 'max' | null = null» từ bên gọi.
   * Điểm gọi chính gồm «columns.map», «extractor», «numericValues.push», «rawValues.map», «format», «ready.map».
   * Điểm gọi trong mã gồm «buildComparisonSections».
   * H05598 được tham chiếu từ buildComparisonSections.
   */
  const makeRow = <T extends string | number>(
    key: string,
    label: string,
    extractor: (data: AccommodationDetail) => T | null | undefined,
    format: (value: T) => string = String,
    better: 'min' | 'max' | null = null
  ): ComparisonRow => {
    const rawValues = columns.map(col =>
      col.status === 'ready' ? extractor(col.data) ?? null : null
    );
    const numericValues: number[] = [];
    for (const v of rawValues) {
      if (typeof v === 'number' && Number.isFinite(v)) numericValues.push(v);
    }
    const bestValue =
      better && numericValues.length >= 2 && new Set(numericValues).size > 1
        ? better === 'min'
          ? Math.min(...numericValues)
          : Math.max(...numericValues)
        : null;

    const cells: ComparisonCell[] = rawValues.map((val, idx) => {
      if (columns[idx].status !== 'ready') {
        return { text: '—', best: false, missing: true, kind: 'unknown' };
      }
      if (val == null || val === '') {
        return { text: MISSING_LABEL, best: false, missing: true, kind: 'unknown' };
      }
      return {
        text: format(val),
        best: bestValue !== null && typeof val === 'number' && val === bestValue,
        missing: false,
        kind: 'text',
      };
    });

    const comparableTokens = ready.map(col => {
      const val = extractor(col.data);
      return val == null || val === '' ? MISSING_LABEL : format(val);
    });
    const different = ready.length < 2 || new Set(comparableTokens).size > 1;

    return { key, label, better, cells, different };
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «col.status !== 'ready'», «source === 'room'», «list.includes(amenityKey)».
   * Nhận «prefix: string», «amenityKey: string», «source: 'room' | 'property'» từ bên gọi.
   * Điểm gọi chính gồm «columns.map», «list.includes», «states.map», «states.filter».
   * Điểm gọi trong mã gồm «buildComparisonSections».
   * H05599 được tham chiếu từ buildComparisonSections.
   */
  const makeAmenityRow = (
    prefix: string,
    amenityKey: string,
    source: 'room' | 'property'
  ): ComparisonRow => {
    const label = ALL_AMENITY_LABELS[amenityKey] || amenityKey;
    const states = columns.map(col => {
      if (col.status !== 'ready') return 'unavailable' as const;
      const list =
        source === 'room'
          ? col.data.amenities || col.data.summary.amenities || []
          : col.data.propertyAmenities || [];
      return list.includes(amenityKey) ? ('yes' as const) : ('unknown' as const);
    });

    const cells: ComparisonCell[] = states.map(st => {
      if (st === 'unavailable') {
        return { text: '—', best: false, missing: true, kind: 'unknown' };
      }
      if (st === 'yes') {
        return { text: 'Có', best: false, missing: false, kind: 'yes' };
      }
      return { text: UNDECLARED_AMENITY_LABEL, best: false, missing: true, kind: 'unknown' };
    });

    const readyStates = states.filter(st => st !== 'unavailable');
    const different = readyStates.length < 2 || new Set(readyStates).size > 1;
    return { key: `${prefix}-${amenityKey}`, label, better: null, cells, different };
  };

  const waterUnits = new Set(ready.filter(col => validPositiveOrZero(col.data.waterPrice))
    .map(col => waterCalculationUnit(col.data.summary.waterCalculationMethod)));
  const commonWaterUnit = waterUnits.values().next().value ?? 'm³';
  const waterPriceRow = waterUnits.size <= 1
    ? makeRow('waterPrice', 'Tiền nước', d => validPositiveOrZero(d.waterPrice) ? d.waterPrice : null,
      v => `${formatMoney(v)} / ${commonWaterUnit}`, 'min')
    : makeRow('waterPrice', 'Tiền nước', d => validPositiveOrZero(d.waterPrice)
      ? `${formatMoney(d.waterPrice)} / ${waterCalculationUnit(d.summary.waterCalculationMethod)}` : null);

  // Group 1 — Giá thuê & Chi phí
  const pricingRows: ComparisonRow[] = [
    makeRow(
      'price',
      'Giá thuê / tháng',
      d => (validPositiveOrZero(d.summary.price) && d.summary.price > 0 ? d.summary.price : null),
      v => `${formatMoney(v)}/tháng`,
      'min'
    ),
    makeRow(
      'deposit',
      'Tiền đặt cọc',
      d => (validPositiveOrZero(d.deposit) ? d.deposit : null),
      formatMoney,
      'min'
    ),
    makeRow(
      'upfront',
      'Tiền phòng + tiền cọc',
      d =>
        validPositiveOrZero(d.summary.price) &&
        d.summary.price > 0 &&
        validPositiveOrZero(d.deposit)
          ? d.summary.price + d.deposit
          : null,
      formatMoney,
      'min'
    ),
    makeRow(
      'electricityPrice',
      'Tiền điện',
      d => (validPositiveOrZero(d.electricityPrice) ? d.electricityPrice : null),
      v => `${formatMoney(v)} / kWh`,
      'min'
    ),
    waterPriceRow,
    makeRow(
      'internetPrice',
      'Internet / Wi-Fi',
      d => (validPositiveOrZero(d.internetPrice) ? d.internetPrice : null),
      v => (v === 0 ? 'Miễn phí' : `${formatMoney(v)} / phòng / tháng`),
      'min'
    ),
    makeRow(
      'servicePrice',
      'Phí dịch vụ chung',
      d => (validPositiveOrZero(d.servicePrice) ? d.servicePrice : null),
      v => (v === 0 ? 'Miễn phí' : `${formatMoney(v)} / tháng`),
      'min'
    ),
  ];

  // Group 2 — Thông tin phòng
  const roomInfoRows: ComparisonRow[] = [
    makeRow(
      'areaSqm',
      'Diện tích',
      d =>
        validPositiveOrZero(d.summary.areaSqm) && d.summary.areaSqm > 0
          ? d.summary.areaSqm
          : null,
      v => `${v} m²`,
      'max'
    ),
    makeRow(
      'capacity',
      'Sức chứa tối đa',
      d => {
        const cap = d.capacity ?? d.summary.capacity;
        return typeof cap === 'number' && cap > 0 ? cap : null;
      },
      v => `Tối đa ${v} người`
    ),
    makeRow(
      'availableRooms',
      'Số phòng còn trống',
      d => (typeof d.summary.availableRooms === 'number' ? d.summary.availableRooms : null),
      v => (v > 0 ? `Còn ${v} phòng` : 'Hiện hết phòng')
    ),
    makeRow('availabilityConfirmedAt', 'Xác nhận tình trạng gần nhất', d => {
      const dateStr = formatDateVi(d.summary.availabilityConfirmedAt);
      if (!dateStr) return null;
      return d.summary.availabilityStale ? `${dateStr} (quá 30 ngày)` : dateStr;
    }),
  ];

  // Group 3 — Vị trí
  const locationRows: ComparisonRow[] = [
    makeRow('address', 'Khu vực / Địa chỉ', d => d.summary.address || null),
    makeRow('nearby', 'Gần địa điểm / tiện ích', d => d.nearby?.trim() || null),
    ...(hasOrigin
      ? [
          makeRow(
            'distanceKm',
            'Khoảng cách đến điểm đã chọn',
            d =>
              typeof d.summary.distanceKm === 'number' && Number.isFinite(d.summary.distanceKm)
                ? d.summary.distanceKm
                : null,
            v => formatDistanceKm(v) || MISSING_LABEL,
            'min'
          ),
        ]
      : []),
  ];

  // Group 4 — Tiện nghi trong phòng
  const declaredRoomAmenities = [
    ...new Set(
      ready.flatMap(col => col.data.amenities || col.data.summary.amenities || [])
    ),
  ];
  const roomAmenityKeys = [
    ...new Set([
      'airConditioner',
      'waterHeater',
      'balcony',
      'privateBathroom',
      'loft',
      'refrigerator',
      'washingMachine',
      'kitchen',
      ...declaredRoomAmenities,
    ]),
  ];
  const roomAmenityRows = roomAmenityKeys.map(key => makeAmenityRow('room', key, 'room'));

  // Group 5 — Tiện ích chung nhà trọ
  const declaredPropAmenities = [
    ...new Set(ready.flatMap(col => col.data.propertyAmenities || [])),
  ];
  const propAmenityKeys = [
    ...new Set([
      'parking',
      'camera',
      'flexibleHours',
      'fingerprint',
      'laundry',
      'elevator',
      'fireSafety',
      'separateOwner',
      ...declaredPropAmenities,
    ]),
  ];
  const propAmenityRows = propAmenityKeys.map(key => makeAmenityRow('prop', key, 'property'));

  // Group 6 — Quy định nhà trọ
  const rulesRows: ComparisonRow[] = [
    makeRow('rules', 'Nội quy công khai', d =>
      formatPublicPropertyRules(d.selectedRules, d.rules) || null
    ),
  ];

  // Group 7 — Độ tin cậy & Đánh giá
  const trustRows: ComparisonRow[] = [
    makeRow('verification', 'Trạng thái xác minh', d =>
      d.summary.verificationStatus === 'APPROVED' ? 'Đã xác minh' : null
    ),
    makeRow('rating', 'Đánh giá từ người thuê', d => {
      if (!d.reviews) return null;
      if (!d.reviews.totalReviews || d.reviews.averageRating == null) {
        return 'Chưa có đánh giá';
      }
      return `${d.reviews.averageRating.toFixed(1)}/5 (${d.reviews.totalReviews} lượt)`;
    }),
    makeRow('publishedAt', 'Thời điểm công khai', d => formatDateVi(d.publishedAt)),
  ];

  const allSections: ComparisonSection[] = [
    {
      id: 'pricing',
      title: 'Giá thuê & Chi phí',
      subtitle: 'Không cộng tự động điện, nước vào tiền phòng hàng tháng',
      rows: pricingRows,
    },
    { id: 'roomInfo', title: 'Thông tin phòng', rows: roomInfoRows },
    { id: 'location', title: 'Vị trí', rows: locationRows },
    {
      id: 'roomAmenities',
      title: 'Tiện nghi trong phòng',
      subtitle: '“Chưa cập nhật” nghĩa là chưa được khai báo trên hệ thống',
      rows: roomAmenityRows,
    },
    { id: 'propertyAmenities', title: 'Tiện ích chung nhà trọ', rows: propAmenityRows },
    { id: 'rules', title: 'Quy định nhà trọ', rows: rulesRows },
    { id: 'trust', title: 'Độ tin cậy & Đánh giá', rows: trustRows },
  ];

  if (!onlyDifferences) return allSections;

  return allSections
    .map(section => ({
      ...section,
      rows: section.rows.filter(row => row.different),
    }))
    .filter(section => section.rows.length > 0);
}

/*
 * Điểm gọi chính gồm «flatMap», «buildComparisonSections».
 * Nhận «columns: readonly ComparisonColumn[]», «hasOrigin = false» từ bên gọi.
 */
/**
 * Backward-compatible flat row builder used by existing unit tests.
 */
export function buildComparisonRows(
  columns: readonly ComparisonColumn[],
  hasOrigin = false
): ComparisonRow[] {
  return buildComparisonSections(columns, hasOrigin, false).flatMap(s => s.rows);
}
