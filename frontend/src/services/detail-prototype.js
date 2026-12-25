/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp các thao tác «detail-prototype» cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «accommodation-detail.js», «property-registration.js», «room-types.js», «utilities-v2.js».
 * Được tham chiếu từ «AccommodationRecommendations.jsx», «ComparisonBar.jsx», «SearchPrototypeCard.jsx», «MonthlyCostEstimator.jsx», «DetailPrototypeParts.jsx», «PropertyRoomTypes.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «detailMoney», «labels», «toDetailPrototype».
 * detail-prototype.js · F00564 · docs/modules/M04.md.
 */
import { detailDate, detailPhone, moveInEstimate, zaloLink } from './accommodation-detail.js';
import { ROOM_AMENITIES } from './room-types.js';
import { waterMethodMeta } from './utilities-v2.js';
import { AMENITIES, formatRuleLabel } from './property-registration.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Number.isFinite(value)».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «format».
 * Điểm gọi trong mã gồm «toDetailPrototype».
 * H02773 được tham chiếu từ RecommendationCard, criterionLabel.
 */
export const detailMoney = value => Number.isFinite(value) ? `${new Intl.NumberFormat('vi-VN').format(value)} đ` : 'Chưa cập nhật';
/*
 * Điểm gọi chính gồm «keys.map», «options.find».
 * Nhận «keys», «options» từ bên gọi.
 * Điểm gọi trong mã gồm «toDetailPrototype».
 * H02774 được tham chiếu từ toDetailPrototype.
 */
const labels = (keys, options) => keys.map(key => options.find(([id]) => id === key)?.[1] || key);
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «item.reviews.totalReviews > 0 && Number.isFinite(item.reviews.averageRating)», «/tân xã/i.test(area)», «/thạch hòa/i.test(area)».
 * Nhận «item» từ bên gọi.
 * Điểm gọi chính gồm «labels», «item.reviews.averageRating.toFixed», «moveInEstimate», «detailPhone», «test», «waterMethodMeta».
 * H02775 được tham chiếu từ DetailContent.
 */
export function toDetailPrototype(item) {
  const amenities = labels(item.amenities, ROOM_AMENITIES), common = labels(item.propertyAmenities, AMENITIES);
  const rating = item.reviews.totalReviews > 0 && Number.isFinite(item.reviews.averageRating) ? item.reviews.averageRating.toFixed(1) : '—';
  const estimate = moveInEstimate(item.price, item.deposit), phone = detailPhone(item.publicContact?.phone);
  const area = item.address || 'Chưa cập nhật địa chỉ';
  const locationKey = /tân xã/i.test(area) ? 'tan-xa' : /thạch hòa/i.test(area) ? 'thach-hoa' : /bình yên/i.test(area) ? 'binh-yen' : 'all';
  const water = waterMethodMeta(item.waterCalculationMethod);
  return {
    title: `${item.propertyName} – ${item.roomTypeName}`, location: area, locationShort: area.split(',').slice(-2).join(',').trim(), locationKey,
    availability: item.availableRooms > 0 ? `Còn ${item.availableRooms} phòng trống` : 'Hết phòng', featured: false,
    campusDistance: item.nearby || 'Khu vực Hòa Lạc', ratingDisplay: rating === '—' ? 'Chưa có đánh giá' : `${rating} (${item.reviews.totalReviews} đánh giá)`, rating, ratingCount: item.reviews.totalReviews,
    gallery: item.propertyGallery || [], image: item.propertyGallery?.[0]?.url || null, typeName: item.roomTypeName, area: `${item.areaSqm} m²`,
    specs: { capacity: item.capacity ? `${item.capacity} người` : 'Chưa cập nhật', bedroom: 'Liên hệ chủ trọ', bathroom: item.amenities.includes('privateBathroom') ? 'Khép kín riêng' : 'Chưa cập nhật', furniture: amenities.filter((_, index) => ['bed', 'wardrobe', 'desk', 'refrigerator'].includes(item.amenities[index])).join(', ') || 'Theo tiện nghi đã khai báo' },
    moveInDate: 'Liên hệ xác nhận', price: item.price, priceDisplay: detailMoney(item.price),
    electric: Number.isFinite(item.electricityPrice) ? `${detailMoney(item.electricityPrice)}/kWh` : 'Chưa cập nhật', electricNote: 'Tính theo lượng điện sử dụng thực tế.',
    water: Number.isFinite(item.waterPrice) ? `${detailMoney(item.waterPrice)}${water.unit.slice(1)}` : 'Chưa cập nhật', waterNote: water.description,
    internet: Number.isFinite(item.internetPrice) ? `${detailMoney(item.internetPrice)}/phòng/tháng` : 'Chưa cập nhật', internetNote: 'Theo biểu phí do chủ trọ khai báo.',
    deposit: detailMoney(item.deposit), serviceFee: Number.isFinite(item.servicePrice) ? `${detailMoney(item.servicePrice)}/người/tháng` : 'Chưa cập nhật', serviceFeeNote: 'Xác nhận các dịch vụ được bao gồm.',
    parkingFee: 'Liên hệ chủ trọ', parkingFeeNote: item.propertyAmenities.includes('parking') ? 'Có khu vực để xe; xác nhận mức phí trước khi thuê.' : 'Chưa cập nhật thông tin chỗ để xe.',
    initialEstimate: estimate, estimateDisplay: estimate == null ? 'Cần xác nhận thêm' : detailMoney(estimate),
    description: [item.description, item.propertyDescription !== item.description ? item.propertyDescription : null].filter(Boolean).join('\n\n') || 'Chủ trọ chưa bổ sung mô tả chi tiết.',
    amenities: [...new Set([...amenities, ...common])], rules: [...(item.selectedRules || []).map(formatRuleLabel), ...(item.rules ? [item.rules] : [])],
    hostInfo: { name: item.publicContact?.hostName?.trim() || item.propertyName, avatar: null, role: 'Chủ trọ / Đại diện nhà trọ', joined: item.publishedAt ? `Hồ sơ duyệt ${detailDate(item.publishedAt)}` : 'Thông tin liên hệ công khai', responseRate: 'Liên hệ để xác nhận', phone: phone || '', zalo: zaloLink(item.publicContact?.zaloPhone)?.split('/').at(-1) || '' },
    reviews: item.reviews.latest,
  };
}
