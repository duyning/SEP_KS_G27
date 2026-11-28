import {
  AMENITY_LABELS,
  getApiBase,
  requestJson,
  type AccommodationSummary,
  type SearchFilters,
} from './accommodations';
import { tokenStore } from './auth';
import { LOCATIONS, normalizeFilters, ROOM_TYPES } from './room-search';

export const TRO_MAY_DESCRIPTION_LIMIT = 1200;
export const TRO_MAY_CLARIFICATION_LIMIT = 1200;
export const TRO_MAY_ANSWER_LIMIT = 400;
export const TRO_MAY_TIMEOUT_MS = 30_000;
export const TRO_MAY_MAX_RESULTS = 6;

export const TRO_MAY_EXAMPLE_PROMPTS: readonly string[] = [
  'Phòng dưới 2,5 triệu/tháng, có điều hòa và bình nóng lạnh.',
  'Phòng gần Đại học FPT.',
  'Phòng có ban công cho 2 người.',
  'Phòng có bếp riêng và giờ giấc tự do.',
];

export interface TroMayCriteria {
  minBudget: number | null;
  maxBudget: number | null;
  location: string;
  roomType: string;
  minCapacity: number | null;
  minAreaSqm: number | null;
  amenities: string[];
}

export interface TroMayMatch {
  score: number;
  matchedCriteria: string[];
  unmatchedCriteria: string[];
}

export interface TroMayRecommendationItem extends AccommodationSummary {
  match: TroMayMatch;
}

export type TroMayRecommendationResult =
  | {
      status: 'CLARIFY';
      question: string;
      criteria?: TroMayCriteria | null;
      items: [];
    }
  | {
      status: 'EMPTY';
      question?: string | null;
      criteria: TroMayCriteria;
      items: [];
    }
  | {
      status: 'RESULTS';
      question?: string | null;
      criteria: TroMayCriteria;
      items: TroMayRecommendationItem[];
    };

export class TroMayApiError extends Error {
  readonly status: number;
  readonly showFilters: boolean;

  constructor(message: string, status = 0) {
    super(message);
    this.name = 'TroMayApiError';
    this.status = status;
    this.showFilters = status === 0 || status === 429 || status >= 500;
  }
}

const EXTRA_AMENITY_LABELS: Record<string, string> = {
  ...AMENITY_LABELS,
  loft: 'Gác lửng',
  bed: 'Giường & đệm',
  wardrobe: 'Tủ quần áo',
  desk: 'Bàn học / làm việc',
  wifi: 'Wi-Fi',
  privateBathroom: 'Vệ sinh khép kín',
  ceilingFan: 'Quạt trần',
  window: 'Cửa sổ thoáng',
  curtains: 'Rèm cửa',
  smartLock: 'Khóa thông minh',
  television: 'Tivi',
  sofa: 'Sofa',
  diningTable: 'Bàn ăn',
  inductionCooker: 'Bếp từ',
  microwave: 'Lò vi sóng',
  kitchenHood: 'Máy hút mùi',
  privateDrying: 'Sân phơi riêng',
};

const SCORE_FORMATTER = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 });
const MONEY_FORMATTER = new Intl.NumberFormat('vi-VN');

export function formatTroMayScore(score: number): string {
  return SCORE_FORMATTER.format(score);
}

function formatMoney(amount: number): string {
  return `${MONEY_FORMATTER.format(Math.round(amount))}đ`;
}

export function formatTroMayCriterionLabel(key: string, criteria: TroMayCriteria): string {
  switch (key) {
    case 'location':
      return LOCATIONS.find(l => l.id === criteria.location)?.label || criteria.location;
    case 'budget': {
      if (criteria.minBudget == null && criteria.maxBudget != null) {
        return `Tối đa ${formatMoney(criteria.maxBudget)}/tháng`;
      }
      if (criteria.minBudget != null && criteria.maxBudget == null) {
        return `Từ ${formatMoney(criteria.minBudget)}/tháng`;
      }
      if (criteria.minBudget != null && criteria.maxBudget != null) {
        return `${formatMoney(criteria.minBudget)} – ${formatMoney(criteria.maxBudget)}/tháng`;
      }
      return 'Ngân sách phù hợp';
    }
    case 'roomType':
      return ROOM_TYPES.find(t => t.id === criteria.roomType)?.label || criteria.roomType;
    case 'capacity':
      return criteria.minCapacity != null
        ? `Ở được ít nhất ${criteria.minCapacity} người`
        : 'Sức chứa phù hợp';
    case 'area':
      return criteria.minAreaSqm != null
        ? `Diện tích từ ${SCORE_FORMATTER.format(criteria.minAreaSqm)} m²`
        : 'Diện tích phù hợp';
    default:
      return EXTRA_AMENITY_LABELS[key] || key;
  }
}

export function buildClarificationContext(
  priorClarification: string,
  question?: string | null,
  answer?: string
): string {
  if (!question) return priorClarification.trim();
  return [priorClarification.trim(), question.trim(), (answer || '').trim()]
    .filter(Boolean)
    .join('\n');
}

export function validateTroMayInput(params: {
  description: string;
  question?: string | null;
  answer?: string;
  priorClarification?: string;
}): { ok: true; description: string; clarification: string } | { ok: false; error: string } {
  const description = params.description.trim();
  if (!description) {
    return { ok: false, error: 'Vui lòng mô tả nhu cầu phòng trọ của bạn.' };
  }
  if (description.length > TRO_MAY_DESCRIPTION_LIMIT) {
    return {
      ok: false,
      error: `Mô tả tối đa ${TRO_MAY_DESCRIPTION_LIMIT.toLocaleString('vi-VN')} ký tự.`,
    };
  }
  if (params.question && !(params.answer || '').trim()) {
    return { ok: false, error: 'Vui lòng trả lời câu hỏi làm rõ của Trọ Mây.' };
  }
  const clarification = buildClarificationContext(
    params.priorClarification || '',
    params.question,
    params.answer
  );
  if (clarification.length > TRO_MAY_CLARIFICATION_LIMIT) {
    return { ok: false, error: 'Hãy gộp các tiêu chí vào ô mô tả chính rồi tìm lại.' };
  }
  return { ok: true, description, clarification };
}

function isValidAccommodation(item: unknown): item is AccommodationSummary {
  if (!item || typeof item !== 'object') return false;
  const v = item as Record<string, unknown>;
  return (
    Number.isInteger(v.propertyId) &&
    (v.propertyId as number) > 0 &&
    Number.isInteger(v.roomTypeId) &&
    (v.roomTypeId as number) > 0 &&
    typeof v.propertyName === 'string' &&
    typeof v.roomTypeName === 'string' &&
    typeof v.price === 'number' &&
    Number.isFinite(v.price) &&
    v.price > 0 &&
    typeof v.areaSqm === 'number' &&
    Number.isFinite(v.areaSqm) &&
    v.areaSqm > 0 &&
    v.verificationStatus === 'APPROVED' &&
    Number.isInteger(v.availableRooms) &&
    (v.availableRooms as number) >= 0 &&
    (v.address == null || typeof v.address === 'string') &&
    (v.imageUrl == null || typeof v.imageUrl === 'string')
  );
}

function isValidCriteria(value: unknown): value is TroMayCriteria {
  if (!value || typeof value !== 'object') return false;
  const c = value as Record<string, unknown>;
  return (
    typeof c.location === 'string' &&
    typeof c.roomType === 'string' &&
    Array.isArray(c.amenities) &&
    c.amenities.every(key => typeof key === 'string') &&
    (c.minCapacity == null || (Number.isInteger(c.minCapacity) && (c.minCapacity as number) > 0)) &&
    (c.minAreaSqm == null ||
      (typeof c.minAreaSqm === 'number' && Number.isFinite(c.minAreaSqm) && c.minAreaSqm > 0)) &&
    (c.minBudget == null ||
      (typeof c.minBudget === 'number' && Number.isFinite(c.minBudget) && c.minBudget >= 0)) &&
    (c.maxBudget == null ||
      (typeof c.maxBudget === 'number' && Number.isFinite(c.maxBudget) && c.maxBudget >= 0))
  );
}

function isValidRecommendationItem(
  item: unknown,
  criteria: TroMayCriteria
): item is TroMayRecommendationItem {
  if (!isValidAccommodation(item) || item.availableRooms < 1) return false;
  const match = (item as unknown as { match?: unknown }).match as Record<string, unknown> | undefined;
  if (
    !match ||
    !Array.isArray(match.matchedCriteria) ||
    !Array.isArray(match.unmatchedCriteria) ||
    match.matchedCriteria.length === 0 ||
    typeof match.score !== 'number' ||
    !Number.isFinite(match.score)
  ) {
    return false;
  }
  const expected: string[] = [
    ...(criteria.location !== 'all' ? ['location'] : []),
    ...(criteria.minBudget != null || criteria.maxBudget != null ? ['budget'] : []),
    ...(criteria.roomType !== 'all' ? ['roomType'] : []),
    ...(criteria.minCapacity != null ? ['capacity'] : []),
    ...(criteria.minAreaSqm != null ? ['area'] : []),
    ...criteria.amenities,
  ];
  const matched = match.matchedCriteria as string[];
  const unmatched = match.unmatchedCriteria as string[];
  const keys = new Set([...matched, ...unmatched]);
  const expectedScore = Math.round((100 * matched.length) / expected.length) / 10;
  return (
    matched.length + unmatched.length === expected.length &&
    keys.size === expected.length &&
    expected.every(key => keys.has(key)) &&
    Math.abs(match.score - expectedScore) < 0.01
  );
}

export function isValidRecommendationResult(
  data: unknown
): data is TroMayRecommendationResult {
  if (!data || typeof data !== 'object') return false;
  const d = data as Record<string, unknown>;
  if (!Array.isArray(d.items) || d.items.length > TRO_MAY_MAX_RESULTS) return false;

  if (d.status === 'CLARIFY') {
    return typeof d.question === 'string' && d.question.trim().length > 0 && d.items.length === 0;
  }
  if (d.status === 'EMPTY') {
    return isValidCriteria(d.criteria) && d.items.length === 0;
  }
  if (d.status === 'RESULTS') {
    return (
      isValidCriteria(d.criteria) &&
      d.items.length > 0 &&
      d.items.every(item => isValidRecommendationItem(item, d.criteria as TroMayCriteria))
    );
  }
  return false;
}

/**
 * Maps AI-extracted criteria into NestHub's Explore SearchFilters so users can
 * continue browsing / refining in the standard Search & Map flow.
 */
export function criteriaToSearchFilters(criteria: TroMayCriteria): SearchFilters {
  return normalizeFilters({
    location: criteria.location || 'all',
    type: criteria.roomType || 'all',
    price: 'all',
    minPrice: criteria.minBudget ?? undefined,
    maxPrice: criteria.maxBudget ?? undefined,
    minCapacity: criteria.minCapacity ?? undefined,
    minArea: criteria.minAreaSqm ?? undefined,
    amenities: criteria.amenities.length ? criteria.amenities.join(',') : '',
    availableOnly: true,
    sort: 'recommended',
  });
}

export interface TroMayVisibilityInput {
  segments: readonly string[];
  isHostMode: boolean;
  userRole?: string | null;
  keyboardOpen: boolean;
  suppressedCount: number;
  sheetOpen: boolean;
}

/**
 * Pure visibility rule for the single Floating Trọ Mây Assistant:
 * - Visible ONLY on Tenant Home ((main)/home) and Explore ((main)/explore).
 * - Hidden in Host/Staff/Admin portals, auth screens, detail/compare/favorites/community,
 *   whenever keyboard is open, when another modal/bottom sheet is active, or when Trọ Mây sheet itself is open.
 */
export function shouldShowTroMayFloating(input: TroMayVisibilityInput): boolean {
  if (input.isHostMode) return false;
  if (input.userRole === 'STAFF' || input.userRole === 'ADMIN') return false;
  if (input.keyboardOpen) return false;
  if (input.suppressedCount > 0) return false;
  if (input.sheetOpen) return false;

  const [first, second] = input.segments;
  if (first !== '(main)') return false;
  return second === 'home' || second === 'explore';
}

/**
 * Calls NestHub's existing Spring Boot AI recommendation endpoint:
 * POST /api/properties/recommendations
 */
export async function requestTroMayRecommendations(
  description: string,
  clarification: string,
  signal?: AbortSignal
): Promise<TroMayRecommendationResult> {
  const token = await tokenStore.get();
  if (!token) {
    throw new TroMayApiError('Vui lòng đăng nhập để dùng trợ lý Trọ Mây.', 401);
  }

  let response: Response;
  let result: { success?: boolean; message?: string; data?: unknown } | null;
  try {
    const res = await requestJson(
      `${getApiBase()}/api/properties/recommendations`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          description: description.trim(),
          clarification: clarification.trim(),
        }),
        signal,
      },
      {
        timeoutMs: TRO_MAY_TIMEOUT_MS,
        timeoutMessage:
          'Trọ Mây đang xử lý lâu hơn bình thường. Bạn có thể thử lại hoặc dùng bộ lọc tìm phòng.',
      }
    );
    response = res.response;
    result = res.result as { success?: boolean; message?: string; data?: unknown } | null;
  } catch (err) {
    if (signal?.aborted) throw err;
    const msg =
      err instanceof Error
        ? err.message
        : 'Không thể kết nối đến Trọ Mây. Vui lòng kiểm tra mạng và thử lại.';
    throw new TroMayApiError(msg, 0);
  }

  if (response.status === 401) {
    throw new TroMayApiError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', 401);
  }
  if (!response.ok || !result?.success) {
    const fallback =
      response.status === 429
        ? 'Trọ Mây đang nhận nhiều yêu cầu. Vui lòng đợi một lát hoặc dùng bộ lọc tìm phòng.'
        : 'Trọ Mây hiện chưa thể gợi ý phòng. Bạn có thể thử lại hoặc dùng bộ lọc tìm phòng.';
    throw new TroMayApiError(result?.message || fallback, response.status || 500);
  }

  if (!isValidRecommendationResult(result.data)) {
    throw new TroMayApiError('Dữ liệu gợi ý phòng không hợp lệ. Vui lòng thử lại.', 502);
  }

  return result.data;
}
