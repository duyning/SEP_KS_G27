/*
 * Module Bản đồ và địa chỉ · Web React.
 * Cung cấp các thao tác bản đồ · vị trí cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «property-registration.js».
 * Được tham chiếu từ «AccommodationMap.jsx», «AccommodationRecommendations.jsx», «NearbyMapPlaces.jsx», «PropertyAddressLookup.jsx», «SearchPrototypeCard.jsx», «PropertyRoomTypes.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «roomCoordinates», «directionsUrl», «accommodationDetailUrl».
 * map-location.js · F00575 · docs/modules/M09.md.
 */
import { parsePropertyCoordinates } from './property-registration.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «typeof latitude === 'number' && typeof longitude === 'number'», «biểu thức tại chỗ».
 * Nhận «room» từ bên gọi.
 * Điểm gọi chính gồm «parsePropertyCoordinates».
 * Điểm gọi trong mã gồm «directionsUrl».
 * H02867 được tham chiếu từ RoomLocationMap, SelectedRoomFocus.
 */
export const roomCoordinates = room => {
  const { latitude, longitude } = room || {};
  if (typeof latitude === 'number' && typeof longitude === 'number')
    return Number.isFinite(latitude) && Number.isFinite(longitude) && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180
      ? [latitude, longitude] : null;
  return parsePropertyCoordinates(latitude, longitude);
};
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «point».
 * Nhận «latitude», «longitude» từ bên gọi.
 * Điểm gọi chính gồm «roomCoordinates», «point.join».
 * H02868 nhận thao tác từ E00036, E00469, E00470.
 */
export function directionsUrl(latitude, longitude) {
  const point = roomCoordinates({ latitude, longitude });
  return point ? `https://www.google.com/maps/dir/?api=1&destination=${point.join(',')}` : null;
}
/*
 * Xử lý «accommodationDetailUrl» trong phạm vi tìm phòng.
 * Nhận «room» từ bên gọi.
 * H02869 nhận thao tác từ E00039, E00040, E01579.
 */
export const accommodationDetailUrl = room => `/properties/detail?propertyId=${room.propertyId}&roomTypeId=${room.roomTypeId}`;
