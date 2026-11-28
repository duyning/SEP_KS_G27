import type { AccommodationSummary, SearchFilters, SearchSortOption } from './accommodations';

export interface FilterOption<T extends string = string> {
  id: T;
  label: string;
  subtitle?: string;
}

export interface LandmarkOption {
  id: string;
  label: string;
  shortLabel: string;
  originLat: number;
  originLng: number;
}

// Exact values accepted by AccommodationService on backend
export const ROOM_TYPES: FilterOption[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'khep-kin', label: 'Phòng khép kín' },
  { id: 'chung-cu-mini', label: 'Chung cư mini' },
  { id: 'gac-lung', label: 'Có gác lửng' },
];

export const PRICE_OPTIONS: FilterOption[] = [
  { id: 'all', label: 'Mọi mức giá' },
  { id: 'under-15', label: 'Dưới 1,5 triệu' },
  { id: '15-25', label: '1,5 – 2,5 triệu' },
  { id: '25-35', label: '2,5 – 3,5 triệu' },
  { id: 'above-35', label: 'Trên 3,5 triệu' },
];

export const LOCATIONS: FilterOption[] = [
  { id: 'all', label: 'Tất cả khu vực', subtitle: 'Toàn khu Hòa Lạc' },
  { id: 'tan-xa', label: 'Tân Xã', subtitle: 'Gần ĐH FPT' },
  { id: 'thach-hoa', label: 'Thạch Hòa', subtitle: 'Gần chợ & xe buýt' },
  { id: 'binh-yen', label: 'Bình Yên', subtitle: 'Khu dân cư yên tĩnh' },
  { id: 'cnc', label: 'Khu công nghệ cao', subtitle: 'Gần khu CNC Hòa Lạc' },
];

export const SORT_OPTIONS: FilterOption<SearchSortOption>[] = [
  { id: 'recommended', label: 'Phù hợp nhất' },
  { id: 'price-asc', label: 'Giá thấp đến cao' },
  { id: 'price-desc', label: 'Giá cao đến thấp' },
  { id: 'newest', label: 'Mới cập nhật' },
  { id: 'area-desc', label: 'Diện tích lớn nhất' },
  { id: 'rating-desc', label: 'Đánh giá cao nhất' },
  { id: 'nearest', label: 'Gần địa điểm đã chọn' },
];

export const ROOM_EQUIPMENT_KEYS = [
  'airConditioner',
  'waterHeater',
  'washingMachine',
  'balcony',
  'refrigerator',
  'kitchen',
] as const;

export const BUILDING_SECURITY_KEYS = [
  'elevator',
  'fingerprint',
  'camera',
  'flexibleHours',
  'fireSafety',
  'separateOwner',
] as const;

export const AMENITY_KEYS = [...ROOM_EQUIPMENT_KEYS, ...BUILDING_SECURITY_KEYS] as string[];

export const FPT_ORIGIN = {
  originLat: 21.01354,
  originLng: 105.52522,
  originLabel: 'ĐH FPT Hòa Lạc',
} as const;

export const HOA_LAC_LANDMARKS: LandmarkOption[] = [
  { id: 'fpt', label: 'Đại học FPT Hòa Lạc', shortLabel: 'ĐH FPT', originLat: 21.01354, originLng: 105.52522 },
  { id: 'vnu', label: 'ĐH Quốc Gia Hà Nội (Hòa Lạc)', shortLabel: 'ĐH Quốc Gia', originLat: 21.00678, originLng: 105.51234 },
  { id: 'cnc', label: 'Khu Công nghệ cao Hòa Lạc', shortLabel: 'Khu CNC', originLat: 21.00125, originLng: 105.53482 },
  { id: 'tanxa', label: 'Ngã ba Tân Xã', shortLabel: 'Ngã ba Tân Xã', originLat: 21.02114, originLng: 105.53371 },
];

export const RADIUS_OPTIONS = [1, 2, 3, 5, 10] as const;
export const MAX_RADIUS_KM = 50;

export const MIN_AREA_OPTIONS = [
  { value: undefined as number | undefined, label: 'Bất kỳ' },
  { value: 18, label: 'Từ 18 m²' },
  { value: 22, label: 'Từ 22 m²' },
  { value: 28, label: 'Từ 28 m²' },
  { value: 35, label: 'Từ 35 m²' },
] as const;

export const MIN_CAPACITY_OPTIONS = [
  { value: undefined as number | undefined, label: 'Bất kỳ' },
  { value: 1, label: '1+ người' },
  { value: 2, label: '2+ người' },
  { value: 3, label: '3+ người' },
  { value: 4, label: '4+ người' },
] as const;

export const defaultFilters = (): SearchFilters => ({
  price: 'all',
  type: 'all',
  location: 'all',
  availableOnly: false,
  verifiedOnly: false,
  sort: 'recommended',
});

function validOrigin(value: SearchFilters): { originLat: number; originLng: number; originLabel?: string } | null {
  if (
    typeof value.originLat === 'number' &&
    typeof value.originLng === 'number' &&
    Number.isFinite(value.originLat) &&
    Number.isFinite(value.originLng) &&
    Math.abs(value.originLat) <= 90 &&
    Math.abs(value.originLng) <= 180
  ) {
    return {
      originLat: Number(value.originLat.toFixed(6)),
      originLng: Number(value.originLng.toFixed(6)),
      ...(value.originLabel?.trim() ? { originLabel: value.originLabel.trim().slice(0, 80) } : {}),
    };
  }
  return null;
}

function positiveFinite(value: unknown): number | undefined {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return undefined;
  return Math.round(value);
}

export function normalizeFilters(value: SearchFilters): SearchFilters {
  const origin = validOrigin(value);
  const rawSort = value.sort;
  const sortValid =
    SORT_OPTIONS.some(x => x.id === rawSort) &&
    (rawSort !== 'nearest' || Boolean(origin));
  const sort: SearchSortOption = sortValid ? (rawSort as SearchSortOption) : 'newest';

  const radiusKm =
    origin &&
    typeof value.radiusKm === 'number' &&
    Number.isFinite(value.radiusKm) &&
    value.radiusKm > 0 &&
    value.radiusKm <= MAX_RADIUS_KM
      ? Number(value.radiusKm.toFixed(2))
      : undefined;

  let minPrice = positiveFinite(value.minPrice);
  let maxPrice = positiveFinite(value.maxPrice);
  if (minPrice != null && maxPrice != null && minPrice > maxPrice) {
    [minPrice, maxPrice] = [maxPrice, minPrice];
  }

  const minArea = positiveFinite(value.minArea);
  const minCapacity = positiveFinite(value.minCapacity);

  const normalized: SearchFilters = {
    price: PRICE_OPTIONS.some(x => x.id === value.price) ? value.price : 'all',
    type: ROOM_TYPES.some(x => x.id === value.type) ? value.type : 'all',
    location: LOCATIONS.some(x => x.id === value.location) ? value.location : 'all',
    availableOnly: Boolean(value.availableOnly),
    sort,
    amenities:
      [...new Set(value.amenities?.split(',').filter(x => AMENITY_KEYS.includes(x)) || [])]
        .sort()
        .join(',') || undefined,
  };

  if (value.verifiedOnly) normalized.verifiedOnly = true;
  if (minPrice != null) normalized.minPrice = minPrice;
  if (maxPrice != null) normalized.maxPrice = maxPrice;
  if (minArea != null) normalized.minArea = minArea;
  if (minCapacity != null) normalized.minCapacity = minCapacity;
  if (origin) {
    normalized.originLat = origin.originLat;
    normalized.originLng = origin.originLng;
    if (origin.originLabel) normalized.originLabel = origin.originLabel;
    if (radiusKm != null) normalized.radiusKm = radiusKm;
  }

  return normalized;
}

export function filterGroupCount(value: SearchFilters): number {
  const f = normalizeFilters(value);
  const hasPrice = f.price !== 'all' || f.minPrice != null || f.maxPrice != null;
  const hasAreaOrCap = f.minArea != null || f.minCapacity != null;
  const hasOrigin = f.originLat != null && f.originLng != null;
  return (
    Number(hasPrice) +
    Number(f.type !== 'all') +
    Number(f.location !== 'all') +
    Number(Boolean(f.amenities)) +
    Number(f.availableOnly) +
    Number(Boolean(f.verifiedOnly)) +
    Number(hasAreaOrCap) +
    Number(hasOrigin)
  );
}

export function applyCategory(filters: SearchFilters, id: string): SearchFilters {
  return normalizeFilters(
    id === 'con-phong'
      ? { ...filters, availableOnly: true }
      : { ...filters, type: id }
  );
}

/**
 * Maps custom min/max price to the tightest enclosing backend preset when possible,
 * preserving exact backend filtering while allowing custom client refinement.
 */
export function deriveServerPricePreset(filters: SearchFilters): string {
  if (filters.price && filters.price !== 'all') return filters.price;
  const min = filters.minPrice;
  const max = filters.maxPrice;
  if (min == null && max == null) return 'all';
  if (min == null && max != null && max < 1_500_000) return 'under-15';
  if (min != null && max != null && min >= 1_500_000 && max <= 2_500_000) return '15-25';
  if (min != null && max != null && min > 2_500_000 && max <= 3_500_000) return '25-35';
  if (min != null && min > 3_500_000) return 'above-35';
  return 'all';
}

export function toServerSearchFilters(filters: SearchFilters): SearchFilters {
  const f = normalizeFilters(filters);
  return {
    q: filters.q?.trim() || '',
    location: f.location,
    price: deriveServerPricePreset(f),
    type: f.type,
    amenities: f.amenities,
    availableOnly: f.availableOnly,
    sort: f.sort,
    ...(f.originLat != null && f.originLng != null
      ? {
          originLat: f.originLat,
          originLng: f.originLng,
          ...(f.radiusKm != null ? { radiusKm: f.radiusKm } : {}),
        }
      : {}),
  };
}

export function searchKey(filters: SearchFilters): string {
  return JSON.stringify(toServerSearchFilters(filters));
}

export function hasLocalRefinements(filters: SearchFilters): boolean {
  const f = normalizeFilters(filters);
  return Boolean(
    f.minPrice != null ||
      f.maxPrice != null ||
      f.minArea != null ||
      f.minCapacity != null ||
      f.verifiedOnly
  );
}

/**
 * Applies client-side refinements for criteria not yet exposed as discrete backend query params
 * (custom numeric price range, min area, min capacity, explicit verified status guard).
 */
export function applyLocalRefinements(
  items: AccommodationSummary[],
  filters: SearchFilters
): AccommodationSummary[] {
  const f = normalizeFilters(filters);
  if (!hasLocalRefinements(f)) return items;
  return items.filter(item => {
    if (f.verifiedOnly && item.verificationStatus !== 'APPROVED') return false;
    if (f.minPrice != null && (!Number.isFinite(item.price) || item.price < f.minPrice)) return false;
    if (f.maxPrice != null && (!Number.isFinite(item.price) || item.price > f.maxPrice)) return false;
    if (f.minArea != null && (!Number.isFinite(item.areaSqm) || item.areaSqm < f.minArea)) return false;
    if (f.minCapacity != null && (item.capacity == null || item.capacity < f.minCapacity)) return false;
    return true;
  });
}

export function isFptNearbyActive(filters: SearchFilters): boolean {
  if (filters.originLat == null || filters.originLng == null) return false;
  return (
    Math.abs(filters.originLat - FPT_ORIGIN.originLat) < 0.0003 &&
    Math.abs(filters.originLng - FPT_ORIGIN.originLng) < 0.0003
  );
}

export function formatDistanceKm(value?: number | null): string | null {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) return null;
  if (value < 1) {
    return `${Math.max(10, Math.round(value * 1000))} m`;
  }
  return `${new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 }).format(value)} km`;
}

export function getActiveAreaSubtitle(filters: SearchFilters): string {
  const parts: string[] = [];
  if (filters.location && filters.location !== 'all') {
    const loc = LOCATIONS.find(l => l.id === filters.location);
    if (loc) parts.push(loc.label);
  }
  if (filters.originLat != null && filters.originLng != null) {
    const label = filters.originLabel || 'Địa điểm đã chọn';
    parts.push(filters.radiusKm ? `≤ ${filters.radiusKm} km từ ${label}` : `Quanh ${label}`);
  }
  return parts.length > 0 ? parts.join(' · ') : 'Hòa Lạc, Hà Nội';
}

export function hasAmenityFilter(filters: SearchFilters, key: string): boolean {
  return (filters.amenities?.split(',').filter(Boolean) || []).includes(key);
}

export function toggleAmenityInFilters(filters: SearchFilters, key: string): SearchFilters {
  const current = filters.amenities?.split(',').filter(Boolean) || [];
  const next = current.includes(key)
    ? current.filter(k => k !== key)
    : [...current, key];
  return normalizeFilters({ ...filters, amenities: next.join(',') || undefined });
}
