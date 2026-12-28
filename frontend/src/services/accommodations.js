import { ApiError, request } from './auth.js';
import { detailPhone } from './accommodation-detail.js';
import { withSearchOrigin } from './search-origin.js';

// Chuyển tiêu chí người thuê chọn thành chuỗi tham số dùng cho GET /api/properties/search.
export function accommodationQuery(values = {}) {
  const query = new URLSearchParams();
  for (const key of ['page', 'size', 'q', 'location', 'price', 'sort', 'type', 'amenities', 'availableOnly', 'originLat', 'originLng', 'radiusKm']) {
    if (values[key] != null && values[key] !== '') query.set(key, String(values[key]));
  }
  return query.toString();
}
const publicRequest = (path, signal) => request(path, { basePath: '/api/properties', authenticated: false, signal });
const validPublicContact = value => value == null || (typeof value === 'object'
  && [value.phone, value.zaloPhone].every(phone => phone == null || (typeof phone === 'string' && detailPhone(phone) === phone))
  && (value.hostName == null || typeof value.hostName === 'string')
  && Boolean(value.phone || value.zaloPhone));
export const validAccommodation = item => item && [item.propertyId, item.roomTypeId].every(id => Number.isInteger(id) && id > 0)
  && typeof item.propertyName === 'string' && typeof item.roomTypeName === 'string'
  && Number.isFinite(item.price) && item.price > 0 && Number.isFinite(item.areaSqm) && item.areaSqm > 0
  && item.verificationStatus === 'APPROVED' && Number.isInteger(item.availableRooms) && item.availableRooms >= 0
  && (item.address == null || typeof item.address === 'string') && (item.imageUrl == null || typeof item.imageUrl === 'string')
  && (item.distanceKm == null || Number.isFinite(item.distanceKm) && item.distanceKm >= 0)
  && (item.availabilityStale == null || typeof item.availabilityStale === 'boolean');

function validRecommendation(item, criteria) {
  if (!validAccommodation(item) || item.availableRooms < 1) return false;
  const match = item.match;
  if (!Array.isArray(match?.matchedCriteria) || !Array.isArray(match.unmatchedCriteria) || !match.matchedCriteria.length) return false;
  const expected = [
    criteria.location !== 'all' && 'location',
    (criteria.minBudget != null || criteria.maxBudget != null) && 'budget',
    criteria.roomType !== 'all' && 'roomType',
    criteria.minCapacity != null && 'capacity',
    criteria.minAreaSqm != null && 'area',
    ...criteria.amenities,
  ].filter(Boolean);
  const keys = new Set([...match.matchedCriteria, ...match.unmatchedCriteria]);
  return match.matchedCriteria.length + match.unmatchedCriteria.length === expected.length
    && keys.size === expected.length && expected.every(key => keys.has(key))
    && match.score === Math.round(100 * match.matchedCriteria.length / expected.length) / 10;
}
export const accommodationApi = {
  async list(query, signal) {
    // Gửi bộ lọc và trang cần lấy tới API tìm phòng công khai.
    const data = await publicRequest(`/search?${query}`, signal);
    if (!data || !Array.isArray(data.items) || !data.items.every(validAccommodation)
        || !Number.isInteger(data.page) || data.page < 0 || !Number.isInteger(data.size) || data.size < 1 || data.size > 50
        || !Number.isInteger(data.totalElements) || data.totalElements < 0 || !Number.isInteger(data.totalPages) || data.totalPages < 0) {
      throw new ApiError('Dữ liệu danh sách nhà trọ không hợp lệ. Vui lòng thử lại.', 502);
    }
    return data;
  },
  async detail(propertyId, roomTypeId, signal, origin) {
    if (![propertyId, roomTypeId].every(id => /^[1-9]\d*$/.test(String(id)))) {
      throw new ApiError('Mã nhà trọ hoặc loại phòng không hợp lệ.', 400);
    }
    // Cần cả mã nhà trọ và mã loại phòng để mở đúng chi tiết từ kết quả tìm kiếm hoặc bảng so sánh.
    const data = await publicRequest(withSearchOrigin(`/${propertyId}/room-types/${roomTypeId}/details`, origin), signal);
    if (!validAccommodation(data?.summary) || !['gallery', 'amenities', 'propertyAmenities', 'selectedRules', 'similar'].every(key => Array.isArray(data[key]))
        || !data.gallery.every(photo => photo && typeof photo.url === 'string') || !data.similar.every(validAccommodation)
        || (data.propertyGallery != null && (!Array.isArray(data.propertyGallery) || !data.propertyGallery.every(photo=>photo && typeof photo.url==='string')))
        || (data.roomTypes != null && (!Array.isArray(data.roomTypes) || !data.roomTypes.every(type=>validAccommodation(type)&&type.propertyId===data.summary.propertyId)))
        || !data.reviews || !Array.isArray(data.reviews.ratingCounts) || data.reviews.ratingCounts.length !== 5
        || !Array.isArray(data.reviews.latest) || !Number.isInteger(data.reviews.totalReviews) || !validPublicContact(data.publicContact)) {
      throw new ApiError('Dữ liệu thông tin phòng không hợp lệ.', 502);
    }
    return { ...data, ...data.summary };
  },
  async recommend(description, clarification, signal) {
    const data = await request('/recommendations', { basePath: '/api/properties', method: 'POST',
      body: { description, clarification }, signal });
    const criteria = data?.criteria;
    const validCriteria = criteria && typeof criteria.location === 'string' && typeof criteria.roomType === 'string'
      && Array.isArray(criteria.amenities)
      && criteria.amenities.every(key => typeof key === 'string')
      && (criteria.minCapacity == null || Number.isInteger(criteria.minCapacity) && criteria.minCapacity > 0)
      && (criteria.minAreaSqm == null || Number.isFinite(criteria.minAreaSqm) && criteria.minAreaSqm > 0)
      && [criteria.minBudget, criteria.maxBudget].every(value => value == null || Number.isFinite(value) && value >= 0);
    if (!Array.isArray(data?.items) || data.items.length > 6
        || !(data.status === 'CLARIFY' && typeof data.question === 'string' && data.question.trim() && !data.items.length
        || data.status === 'EMPTY' && validCriteria && !data.items.length
        || data.status === 'RESULTS' && validCriteria && data.items.length
          && data.items.every(item => validRecommendation(item, criteria)))) {
      throw new ApiError('Dữ liệu gợi ý phòng không hợp lệ. Vui lòng thử lại.', 502);
    }
    return data;
  },
};
