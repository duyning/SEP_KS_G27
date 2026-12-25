/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp các thao tác tìm phòng cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «AccommodationReviews.jsx», «CommunityPhoneDialog.jsx», «CommunityPrototype.jsx», «ServiceDiscoveryParts.jsx», «DetailPrototypeParts.jsx», «ViewingRequestForm.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «detailPhone», «zaloLink», «moveInEstimate», «ratingPercent», «detailDate».
 */
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «/^(?:0|\+84)[35789]\d{8}$/.test(phone)».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «replace», «String», «test».
 * Điểm gọi trong mã gồm «zaloLink».
 * accommodation-detail.js · F00544 · docs/modules/M05.md.
 */
export const detailPhone = value => {
  const phone = String(value || '').replace(/[\s.()-]/g, '');
  return /^(?:0|\+84)[35789]\d{8}$/.test(phone) ? phone : null;
};
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «phone», «phone.startsWith('0')».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «detailPhone», «phone.startsWith», «phone.slice», «phone.replace».
 * H02622 được tham chiếu từ toDetailPrototype.
 */
export const zaloLink = value => {
  const phone = detailPhone(value);
  return phone ? `https://zalo.me/${phone.startsWith('0') ? `84${phone.slice(1)}` : phone.replace('+', '')}` : null;
};
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Number.isFinite(price) && price > 0 && Number.isFinite(deposit) && deposit >= 0».
 * Nhận «price» · đơn giá, «deposit» từ bên gọi.
 * H02623 được tham chiếu từ toDetailPrototype, comparisonRows.
 */
export function moveInEstimate(price, deposit) {
  return Number.isFinite(price) && price > 0 && Number.isFinite(deposit) && deposit >= 0 ? price + deposit : null;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «total > 0».
 * Nhận «count», «total» từ bên gọi.
 * H02624 được tham chiếu từ AccommodationReviews, DetailRatingBars.
 */
export function ratingPercent(count, total) {
  return total > 0 ? Math.max(0, Math.min(100, Math.round(count * 100 / total))) : 0;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!value», «Number.isNaN(date.getTime())».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «date.getTime», «format».
 * H02625 được tham chiếu từ AccommodationReviews, DetailReviews.
 */
export const detailDate = value => {
  if (!value) return 'Chưa cập nhật';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Chưa cập nhật' : new Intl.DateTimeFormat('vi-VN').format(date);
};
