/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp các thao tác tìm phòng cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «accommodation-detail.js», «auth.js», «search-origin.js».
 * Được tham chiếu từ «AccommodationRecommendations.jsx», «ViewingUI.jsx», «SearchFilterDrawer.jsx», «useAccommodations.js», «AccommodationDetailPage.jsx», «SearchPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «accommodationQuery», «publicRequest», «validPublicContact», «validAccommodation», «validRecommendation», «list», «detail».
 * accommodations.js · F00545 · docs/modules/M05.md.
 */
import { ApiError, request } from './auth.js';
import { detailPhone } from './accommodation-detail.js';
import { withSearchOrigin } from './search-origin.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «values[key] != null && values[key] !== ''».
 * Nhận «values = {}» từ bên gọi.
 * Điểm gọi chính gồm «query.set», «String», «query.toString».
 * H02626 được tham chiếu từ SearchFilterDrawer, SearchPage.
 */
export function accommodationQuery(values = {}) {
  const query = new URLSearchParams();
  for (const key of ['page', 'size', 'q', 'location', 'price', 'sort', 'type', 'amenities', 'availableOnly', 'originLat', 'originLng', 'radiusKm']) {
    if (values[key] != null && values[key] !== '') query.set(key, String(values[key]));
  }
  return query.toString();
}
/*
 * Điểm gọi chính gồm «request».
 * Nhận «path», «signal» · tín hiệu hủy từ bên gọi.
 * Điểm gọi trong mã gồm «list», «detail».
 * H02627 được tham chiếu từ accommodationApi.list, accommodationApi.detail.
 */
const publicRequest = (path, signal) => request(path, { basePath: '/api/properties', authenticated: false, signal });
/*
 * Điểm gọi chính gồm «every», «detailPhone», «Boolean».
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «detail».
 * H02628 được tham chiếu từ accommodationApi.detail.
 */
const validPublicContact = value => value == null || (typeof value === 'object'
  && [value.phone, value.zaloPhone].every(phone => phone == null || (typeof phone === 'string' && detailPhone(phone) === phone))
  && (value.hostName == null || typeof value.hostName === 'string')
  && Boolean(value.phone || value.zaloPhone));
/*
 * Điểm gọi chính gồm «every».
 * Nhận «item» từ bên gọi.
 * Điểm gọi trong mã gồm «validRecommendation», «detail».
 * H02629 được tham chiếu từ validRecommendation, accommodationApi.detail.
 */
export const validAccommodation = item => item && [item.propertyId, item.roomTypeId].every(id => Number.isInteger(id) && id > 0)
  && typeof item.propertyName === 'string' && typeof item.roomTypeName === 'string'
  && Number.isFinite(item.price) && item.price > 0 && Number.isFinite(item.areaSqm) && item.areaSqm > 0
  && item.verificationStatus === 'APPROVED' && Number.isInteger(item.availableRooms) && item.availableRooms >= 0
  && (item.address == null || typeof item.address === 'string') && (item.imageUrl == null || typeof item.imageUrl === 'string')
  && (item.distanceKm == null || Number.isFinite(item.distanceKm) && item.distanceKm >= 0)
  && (item.availabilityStale == null || typeof item.availabilityStale === 'boolean');

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!validAccommodation(item) || item.availableRooms < 1», «biểu thức tại chỗ».
 * Nhận «item», «criteria» từ bên gọi.
 * Điểm gọi chính gồm «validAccommodation», «filter», «expected.every», «keys.has».
 * Điểm gọi trong mã gồm «recommend».
 * H02630 được tham chiếu từ accommodationApi.recommend.
 */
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
// Resolve only the approved public phone, never the account or Zalo number.
export async function getHostCallLink(propertyId, roomTypeId, signal) {
  const detail = await accommodationApi.detail(propertyId, roomTypeId, signal);
  if (detail.propertyId !== propertyId || detail.roomTypeId !== roomTypeId) {
    throw new ApiError('Thông tin liên hệ không khớp với phòng đã chọn.', 502);
  }
  const phone = detail.publicContact?.phone;
  return phone ? { phone, href: `tel:${phone}` } : null;
}

export const accommodationApi = {
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
   * Nhận «query» · truy vấn, «signal» · tín hiệu hủy từ bên gọi.
   * Gọi GET /api/properties/search → AccommodationController.list. «data.items.every».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02631 · A00006.
   */
  async list(query, signal) {
    const data = await publicRequest(`/search?${query}`, signal);
    if (!data || !Array.isArray(data.items) || !data.items.every(validAccommodation)
        || !Number.isInteger(data.page) || data.page < 0 || !Number.isInteger(data.size) || data.size < 1 || data.size > 50
        || !Number.isInteger(data.totalElements) || data.totalElements < 0 || !Number.isInteger(data.totalPages) || data.totalPages < 0) {
      throw new ApiError('Dữ liệu danh sách nhà trọ không hợp lệ. Vui lòng thử lại.', 502);
    }
    return data;
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «![propertyId, roomTypeId].every(id => /^[1-9]\d*$/.test(String(id)))», «biểu thức tại chỗ».
   * Nhận «propertyId» · nhà trọ, «roomTypeId», «signal» · tín hiệu hủy, «origin» từ bên gọi.
   * Gọi GET /api/properties/{propertyId}/room-types/{roomTypeId}/details → AccommodationController.fullDetail. «test», «String», «publicRequest», «withSearchOrigin», «validAccommodation».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02632 được tham chiếu từ ViewingDetails, AccommodationDetailPage · A00009.
   */
  async detail(propertyId, roomTypeId, signal, origin) {
    if (![propertyId, roomTypeId].every(id => /^[1-9]\d*$/.test(String(id)))) {
      throw new ApiError('Mã nhà trọ hoặc loại phòng không hợp lệ.', 400);
    }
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
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
   * Nhận «description» · mô tả, «clarification», «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «POST /api/properties/recommendations → AccommodationController.recommend».
   * Điểm gọi chính gồm «request», «criteria.amenities.every», «every», «data.question.trim», «data.items.every», «validRecommendation».
   * Xử lý lỗi qua «ApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H02633 được tham chiếu từ submit.
   */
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
  /*
   * Gửi báo cáo thông tin nhà trọ trực tuyến:
   * POST /api/properties/{propertyId}/reports -> AccommodationController.reportProperty -> PropertyReportService.submit
   */
  async report(propertyId, { roomTypeId = null, reasonCode, note }) {
    if (!/^[1-9]\d*$/.test(String(propertyId))) {
      throw new ApiError('Mã nhà trọ không hợp lệ.', 400);
    }
    const data = await request(`/${propertyId}/reports`, {
      basePath: '/api/properties',
      method: 'POST',
      body: { roomTypeId, reasonCode, note },
    });
    if (!data || !Number.isInteger(data.reportId)) {
      throw new ApiError('Không xác minh được kết quả gửi báo cáo. Vui lòng thử lại.', 502);
    }
    return data;
  },
};
