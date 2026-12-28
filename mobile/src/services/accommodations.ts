/*
 * Module Nhà trọ, phòng và tìm kiếm · Mobile Expo.
 * Cung cấp các thao tác tìm phòng cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «auth.ts», «room-utilities.ts».
 * Được tham chiếu từ «explore.tsx», «favorites.tsx», «room-setup.tsx», «[roomTypeId].tsx», «compare.tsx», «[serviceId].tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «AccommodationSummary», «AccommodationPage», «SearchSortOption», «SearchFilters», «getApiBase», «JsonRequestOptions», «requestJson».
 * accommodations.ts · F01138 · docs/modules/M05.md.
 */
import { tokenStore } from './auth';
import type { WaterCalculationMethod } from './room-utilities';

/* Khai báo cấu trúc dữ liệu dùng cho tìm phòng. */
export interface AccommodationSummary {
  propertyId: number;
  roomTypeId: number;
  propertyName: string;
  roomTypeName: string;
  address?: string;
  imageUrl?: string;
  price: number;
  areaSqm: number;
  verificationStatus: string;
  availableRooms: number;
  capacity?: number;
  amenities?: string[];
  electricityPrice?: number;
  waterPrice?: number;
  waterCalculationMethod?: WaterCalculationMethod | null;
  latitude?: number;
  longitude?: number;
  availabilityConfirmedAt?: string | null;
  availabilityConfirmationStatus?: string | null;
  availabilityStale?: boolean;
  distanceKm?: number | null;
}

/* Khai báo cấu trúc dữ liệu dùng cho tìm phòng. */
export interface AccommodationPage {
  items: AccommodationSummary[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

/* Khai báo cấu trúc dữ liệu dùng cho tìm kiếm. */
export type SearchSortOption =
  | 'recommended'
  | 'newest'
  | 'price-asc'
  | 'price-desc'
  | 'area-desc'
  | 'rating-desc'
  | 'nearest';

/* Khai báo cấu trúc dữ liệu dùng cho tìm kiếm. */
export interface SearchFilters {
  page?: number;
  size?: number;
  q?: string;
  location?: string;
  price?: string;
  sort?: SearchSortOption;
  type?: string;
  amenities?: string;
  availableOnly?: boolean;
  originLat?: number;
  originLng?: number;
  radiusKm?: number;
  originLabel?: string;
  verifiedOnly?: boolean;
  minPrice?: number;
  maxPrice?: number;
  minArea?: number;
  minCapacity?: number;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «envUrl».
 * Điểm gọi chính gồm «process.env.EXPO_PUBLIC_API_URL.trim», «envUrl.replace».
 * Xử lý lỗi qua «Error».
 * Điểm gọi trong mã gồm «fetchAccommodationDetail», «createViewing», «resolveImageUrl».
 * H05041 được tham chiếu từ savedTypeThumbSource, PropertyCard.
 */
export function getApiBase(): string {
  const envUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (envUrl) {
    return envUrl.replace(/\/+$/, '');
  }
  throw new Error('Chưa cấu hình EXPO_PUBLIC_API_URL cho máy chủ NestHub.');
}

/* Khai báo cấu trúc dữ liệu dùng cho nhà trọ, phòng và tìm kiếm. */
export interface JsonRequestOptions {
  timeoutMs?: number;
  timeoutMessage?: string;
}

// Bound both the connection and response-body wait, including on physical phones.
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «signal?.aborted», «controller.signal.aborted», «timedOut».
 * Nhận «url: string», «init: RequestInit», «options: JsonRequestOptions = {}» từ bên gọi.
 * Điểm gọi chính gồm «abort», «signal.addEventListener», «controller.abort», «fetch», «catch», «response.json».
 * Các lời gọi cập nhật gồm «setTimeout».
 * Xử lý lỗi qua «Error», «error», «throw».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * Điểm gọi trong mã gồm «fetchAccommodationDetail», «createViewing», «fetchAccommodations».
 * H05042 được tham chiếu từ fetchAccommodationDetail, createViewing.
 */
export async function requestJson(url: string, init: RequestInit, options: JsonRequestOptions = {}) {
  const controller = new AbortController();
  const signal = init.signal;
  /*
   * Điểm gọi chính gồm «controller.abort».
   * Điểm gọi trong mã gồm «requestJson».
   * H05043 được tham chiếu từ requestJson.
   */
  const abort = () => controller.abort();
  let timedOut = false;
  if (signal?.aborted) abort();
  signal?.addEventListener('abort', abort, { once: true });
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, options.timeoutMs ?? 15000);
  try {
    const response = await fetch(url, { ...init, signal: controller.signal });
    const result = await response.json().catch(() => null);
    if (controller.signal.aborted) throw new Error('Yêu cầu đã bị hủy.');
    return { response, result };
  } catch (error) {
    if (signal?.aborted) throw error;
    if (timedOut) {
      throw new Error(options.timeoutMessage ?? 'Máy chủ phản hồi quá lâu. Kiểm tra kết nối Wi-Fi và thử lại.');
    }
    throw new Error('Không thể kết nối đến máy chủ NestHub. Kiểm tra địa chỉ API, Wi-Fi và máy chủ backend.');
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abort);
  }
}

/* Khai báo cấu trúc dữ liệu dùng cho tìm phòng. */
export interface AccommodationDetail {
  summary: AccommodationSummary;
  gallery: { url: string; caption?: string }[];
  propertyGallery: { url: string; caption?: string }[];
  capacity?: number;
  deposit?: number;
  electricityPrice?: number;
  waterPrice?: number;
  internetPrice?: number;
  servicePrice?: number;
  description?: string;
  propertyDescription?: string;
  amenities: string[];
  propertyAmenities: string[];
  selectedRules: string[];
  rules?: string;
  publishedAt?: string | null;
  mapUrl?: string;
  nearby?: string;
  reviews?: {
    averageRating: number | null;
    totalReviews: number;
    ratingCounts: number[];
  } | null;
  publicContact?: { phone?: string; zaloPhone?: string; hostName?: string };
  roomTypes: AccommodationSummary[];
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «![propertyId, roomTypeId].every(id => Number.isSafeInteger(id) && id > 0)», «biểu thức tại chỗ», «params.toString()».
 * Nhận «propertyId: number», «roomTypeId: number», «signal?: AbortSignal», «origin?: { originLat: number originLng: number } | null» từ bên gọi.
 * Điểm gọi chính gồm «every», «params.set», «String», «params.toString», «requestJson», «getApiBase».
 * Xử lý lỗi qua «Error».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05044 được tham chiếu từ RoomDetailContent, RoomComparisonScreen.
 */
export async function fetchAccommodationDetail(
  propertyId: number,
  roomTypeId: number,
  signal?: AbortSignal,
  origin?: { originLat: number; originLng: number } | null
): Promise<AccommodationDetail> {
  if (![propertyId, roomTypeId].every(id => Number.isSafeInteger(id) && id > 0)) throw new Error('Đường dẫn phòng không hợp lệ.');
  const params = new URLSearchParams();
  if (
    origin &&
    Number.isFinite(origin.originLat) &&
    Number.isFinite(origin.originLng) &&
    Math.abs(origin.originLat) <= 90 &&
    Math.abs(origin.originLng) <= 180
  ) {
    params.set('originLat', String(origin.originLat));
    params.set('originLng', String(origin.originLng));
  }
  const suffix = params.toString() ? `?${params.toString()}` : '';
  const { response, result } = await requestJson(`${getApiBase()}/api/properties/${propertyId}/room-types/${roomTypeId}/details${suffix}`, { signal });
  if (!response.ok || !result?.success || !result.data?.summary) throw new Error(result?.message || 'Không thể tải chi tiết. Phòng có thể đã ngừng công khai.');
  return result.data;
}

/* Khai báo cấu trúc dữ liệu dùng cho lịch xem phòng. */
export interface ViewingInput {
  propertyId: number; roomTypeId: number; scheduledDate: string;
  contactName: string; contactPhone: string; note?: string;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)», «!Number.isFinite(day.getTime()) || day.toISOString().slice(0, 10) !== date», «date > latest.toISOString().slice(0, 10) || Date.parse(`${date}T${time}:00+07:00`) <= now».
 * Nhận «date: string», «time: string», «now = Date.now()» từ bên gọi.
 * Điểm gọi chính gồm «test», «day.getTime», «slice», «day.toISOString», «latest.setUTCDate», «latest.getUTCDate».
 * H05045 được tham chiếu từ submit.
 */
export function validateViewingTime(date: string, time: string, now = Date.now()): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return 'Nhập ngày YYYY-MM-DD và giờ HH:mm hợp lệ.';
  const day = new Date(`${date}T00:00:00Z`);
  if (!Number.isFinite(day.getTime()) || day.toISOString().slice(0, 10) !== date) return 'Ngày xem không hợp lệ.';
  const latest = new Date(now + 7 * 60 * 60 * 1000);
  latest.setUTCDate(latest.getUTCDate() + 30);
  if (date > latest.toISOString().slice(0, 10) || Date.parse(`${date}T${time}:00+07:00`) <= now) return 'Chọn giờ trong tương lai, tối đa 30 ngày tới theo giờ Việt Nam.';
  return null;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!token», «!response.ok || !result?.success || !result.data?.bookingId».
 * Nhận «input: ViewingInput», «signal?: AbortSignal» từ bên gọi.
 * Điểm gọi chính gồm «tokenStore.get», «requestJson», «getApiBase».
 * Xử lý lỗi qua «Error».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05046 được tham chiếu từ submit.
 */
export async function createViewing(input: ViewingInput, signal?: AbortSignal): Promise<{ bookingId: number; scheduledDate: string; status: string }> {
  const token = await tokenStore.get();
  if (!token) throw new Error('Vui lòng đăng nhập để đặt lịch xem phòng.');
  const { response, result } = await requestJson(`${getApiBase()}/api/viewings`, {
    method: 'POST', signal,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(input),
  });
  if (!response.ok || !result?.success || !result.data?.bookingId) throw new Error(result?.message || 'Chưa thể gửi lịch xem phòng.');
  return result.data;
}

export const AMENITY_LABELS: Record<string, string> = {
  airConditioner: 'Điều hòa', waterHeater: 'Bình nóng lạnh', washingMachine: 'Máy giặt',
  balcony: 'Ban công', refrigerator: 'Tủ lạnh', kitchen: 'Bếp nấu', elevator: 'Thang máy',
  fingerprint: 'Khóa vân tay', camera: 'Camera an ninh', flexibleHours: 'Tự do giờ giấc',
  fireSafety: 'Phòng cháy chữa cháy', separateOwner: 'Không chung chủ', laundry: 'Khu giặt đồ',
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!url», «!trimmed», «trimmed.startsWith('địa chỉ cấu hình || trimmed.startsWith('địa chỉ cấu hình
 * Nhận «url?: string | null» từ bên gọi.
 * Điểm gọi chính gồm «url.trim», «trimmed.startsWith», «getApiBase».
 * H05047 được tham chiếu từ savedTypeThumbSource, MultiFloorRoomSetupScreen.
 */
export function resolveImageUrl(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  const base = getApiBase();
  return `${base}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «amount == null || !Number.isFinite(amount) || amount <= 0», «amount >= 1_000_000», «millions % 1 === 0».
 * Nhận «amount?: number» từ bên gọi.
 * Điểm gọi chính gồm «millions.toFixed», «format».
 * H05048 được tham chiếu từ RoomDetailContent, share.
 */
export function formatPriceVND(amount?: number): string {
  if (amount == null || !Number.isFinite(amount) || amount <= 0) {
    return 'Liên hệ giá';
  }
  if (amount >= 1_000_000) {
    const millions = amount / 1_000_000;
    const formatted = millions % 1 === 0 ? millions.toFixed(0) : millions.toFixed(1);
    return `${formatted} triệu/tháng`;
  }
  return `${new Intl.NumberFormat('vi-VN').format(amount)} đ/tháng`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «amount == null || !Number.isFinite(amount) || amount <= 0».
 * Nhận «amount?: number» từ bên gọi.
 * Điểm gọi chính gồm «format».
 * H05049 được tham chiếu từ RoomComparisonScreen, ViewingAppointmentDetailScreen.
 */
export function formatExactPriceVND(amount?: number): string {
  if (amount == null || !Number.isFinite(amount) || amount <= 0) {
    return 'Liên hệ giá';
  }
  return `${new Intl.NumberFormat('vi-VN').format(Math.round(amount))}đ/tháng`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «filters.page != null», «filters.size != null», «filters.q?.trim()».
 * Nhận «filters: SearchFilters = {}», «signal?: AbortSignal» từ bên gọi.
 * Điểm gọi chính gồm «getApiBase», «params.set», «String», «filters.q.trim», «filters.location.trim», «filters.price.trim».
 * Xử lý lỗi qua «Error».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05050 được tham chiếu từ FilterBottomSheet, fetchData.
 */
export async function fetchAccommodations(
  filters: SearchFilters = {},
  signal?: AbortSignal
): Promise<AccommodationPage> {
  const base = getApiBase();
  const params = new URLSearchParams();

  if (filters.page != null) params.set('page', String(filters.page));
  if (filters.size != null) params.set('size', String(filters.size));
  if (filters.q?.trim()) params.set('q', filters.q.trim());
  if (filters.location?.trim() && filters.location !== 'all') params.set('location', filters.location.trim());
  if (filters.price?.trim() && filters.price !== 'all') params.set('price', filters.price.trim());

  const hasOrigin =
    typeof filters.originLat === 'number' &&
    typeof filters.originLng === 'number' &&
    Number.isFinite(filters.originLat) &&
    Number.isFinite(filters.originLng) &&
    Math.abs(filters.originLat) <= 90 &&
    Math.abs(filters.originLng) <= 180;

  if (filters.sort?.trim()) {
    const safeSort = filters.sort === 'nearest' && !hasOrigin ? 'recommended' : filters.sort.trim();
    params.set('sort', safeSort);
  }
  if (filters.type?.trim() && filters.type !== 'all') params.set('type', filters.type.trim());
  if (filters.amenities?.trim()) params.set('amenities', filters.amenities.trim());
  if (filters.availableOnly != null) params.set('availableOnly', String(filters.availableOnly));
  if (hasOrigin) {
    params.set('originLat', String(filters.originLat));
    params.set('originLng', String(filters.originLng));
    if (
      typeof filters.radiusKm === 'number' &&
      Number.isFinite(filters.radiusKm) &&
      filters.radiusKm > 0 &&
      filters.radiusKm <= 50
    ) {
      params.set('radiusKm', String(filters.radiusKm));
    }
  }

  const url = `${base}/api/properties/search?${params.toString()}`;
  const { response, result } = await requestJson(url, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Máy chủ phản hồi mã lỗi ${response.status}`);
  }

  if (!result || !result.success || !result.data) {
    throw new Error('Dữ liệu phòng không hợp lệ từ máy chủ.');
  }

  const data = result.data;
  return {
    items: Array.isArray(data.items) ? data.items : [],
    page: data.page ?? 0,
    size: data.size ?? 10,
    totalElements: data.totalElements ?? 0,
    totalPages: data.totalPages ?? 0,
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!roomTypeIds.length», «roomTypeIds.length > 50», «!token».
 * Nhận «roomTypeIds: number[]», «signal?: AbortSignal» từ bên gọi.
 * Điểm gọi chính gồm «chunks.push», «fetchFavoriteStates», «roomTypeIds.slice», «Promise.all», «tokenStore.get», «getApiBase».
 * Xử lý lỗi qua «catch».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 */
/**
 * Fetch favorite states for a list of roomTypeIds
 * Returns a map of roomTypeId -> favoriteId
 */
export async function fetchFavoriteStates(
  roomTypeIds: number[],
  signal?: AbortSignal
): Promise<Record<number, number>> {
  if (!roomTypeIds.length) return {};
  if (roomTypeIds.length > 50) {
    const chunks = [];
    for (let i = 0; i < roomTypeIds.length; i += 50) chunks.push(fetchFavoriteStates(roomTypeIds.slice(i, i + 50), signal));
    return Object.assign({}, ...await Promise.all(chunks));
  }
  try {
    const token = await tokenStore.get();
    if (!token) return {};

    const base = getApiBase();
    const url = `${base}/api/favorites/state?roomTypeIds=${roomTypeIds.join(',')}`;
    const { response, result } = await requestJson(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
      signal,
    });

    if (!response.ok) return {};
    if (!result?.success || !Array.isArray(result?.data?.items)) return {};

    const map: Record<number, number> = {};
    for (const item of result.data.items) {
      if (item?.roomTypeId && item?.favoriteId) {
        map[item.roomTypeId] = item.favoriteId;
      }
    }
    return map;
  } catch {
    return {};
  }
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!token», «existingFavoriteId», «!response.ok || result?.success === false».
 * Nhận «roomTypeId: number», «existingFavoriteId?: number», «signal?: AbortSignal» từ bên gọi.
 * Điểm gọi chính gồm «tokenStore.get», «getApiBase», «requestJson».
 * Xử lý lỗi qua «Error».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 */
export async function toggleFavoriteApi(
  roomTypeId: number,
  existingFavoriteId?: number,
  signal?: AbortSignal
): Promise<{ saved: boolean; favoriteId?: number }> {
  const token = await tokenStore.get();
  if (!token) {
    throw new Error('Vui lòng đăng nhập để lưu phòng trọ yêu thích.');
  }

  const base = getApiBase();

  if (existingFavoriteId) {
    const { response, result } = await requestJson(`${base}/api/favorites/${existingFavoriteId}`, {
      method: 'DELETE',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
      signal,
    });
    if (!response.ok || result?.success === false) {
      throw new Error('Chưa thể xóa khỏi danh sách yêu thích.');
    }
    return { saved: false };
  } else {
    const { response, result } = await requestJson(`${base}/api/favorites`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ roomTypeId }),
      signal,
    });
    if (!response.ok || !result?.success) {
      throw new Error('Chưa thể lưu phòng trọ vào danh sách yêu thích.');
    }
    const newId = result?.data?.favoriteId ?? result?.data?.id;
    if (!Number.isSafeInteger(newId) || newId <= 0) throw new Error('Máy chủ chưa xác nhận phòng yêu thích.');
    return { saved: true, favoriteId: newId };
  }
}
