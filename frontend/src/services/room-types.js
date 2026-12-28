/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp các thao tác phòng · loại cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «utilities-v2.js».
 * Được tham chiếu từ «AccommodationRecommendations.jsx», «MultiFloorRoomSetup.jsx», «PublicPropertyCard.jsx», «RoomBatchSetup.jsx», «RoomBillingPage.jsx», «RoomDetailModal.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «money», «emptyRoomType», «editRoomType», «validateRoomPhotos», «validateRoomType», «roomTypePayload».
 * room-types.js · F00611 · docs/modules/M05.md.
 */
import { WATER_METHOD_META, waterMethodMeta } from './utilities-v2.js';

export const ROOM_AMENITIES = [
  ['airConditioner','Điều hòa'], ['waterHeater','Bình nóng lạnh'], ['balcony','Ban công riêng'],
  ['kitchen','Kệ bếp nấu ăn'], ['loft','Gác lửng ngủ'], ['refrigerator','Tủ lạnh riêng'],
  ['washingMachine','Máy giặt riêng'], ['bed','Giường & Đệm'], ['wardrobe','Tủ quần áo'],
  ['desk','Bàn ghế làm việc'], ['wifi','Wifi tốc độ cao'], ['privateBathroom','Vệ sinh khép kín'],
  ['ceilingFan','Quạt trần'], ['window','Cửa sổ thoáng'], ['curtains','Rèm cửa'], ['smartLock','Khóa cửa thông minh'],
  ['television','Tivi'], ['sofa','Sofa'], ['diningTable','Bàn ăn'], ['inductionCooker','Bếp từ'],
  ['microwave','Lò vi sóng'], ['kitchenHood','Máy hút mùi'], ['privateDrying','Khu phơi đồ riêng'],
];
export const ROOM_AMENITY_GROUPS = [
  ['Không gian & Tiện nghi', ['airConditioner','ceilingFan','waterHeater','window','curtains','balcony','wifi','smartLock']],
  ['Nội thất & Sinh hoạt', ['bed','wardrobe','desk','loft','television','sofa','diningTable']],
  ['Bếp & Vệ sinh', ['kitchen','refrigerator','inductionCooker','microwave','kitchenHood','washingMachine','privateBathroom','privateDrying']],
];
const SERVICE_COSTS = ['electricityPrice', 'waterPrice', 'internetPrice', 'servicePrice'];
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «value == null».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «format».
 * H03331 được tham chiếu từ MultiFloorRoomSetup, PublicPropertyDetail.
 */
export const money = value => value == null ? 'Chưa có dữ liệu' : `${new Intl.NumberFormat('vi-VN').format(value)} đ`;
/*
 * Xử lý «emptyRoomType» trong phạm vi phòng · loại.
 * Điểm gọi trong mã gồm «editRoomType».
 * H03332 được tham chiếu từ readDraft, RoomTypeCreateModal.
 */
export const emptyRoomType = () => ({ roomType:'', areaSqm:'', capacity:'2', price:'', deposit:'', imageUrl:'', description:'', amenities:[], electricityPrice:'', waterPrice:'', waterCalculationMethod:'METER_BASED', internetPrice:'', servicePrice:'', photos:[], retainedImages:[] });
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «type[key]==null».
 * Nhận «type» · loại từ bên gọi.
 * Điểm gọi chính gồm «emptyRoomType», «String», «waterMethodMeta».
 * H03333 được tham chiếu từ RoomTypeCreateModal.
 */
export function editRoomType(type) {
  const data=emptyRoomType();
  for(const key of ['roomType','areaSqm','capacity','price','deposit','imageUrl','description','electricityPrice','waterPrice','internetPrice','servicePrice']) data[key]=type[key]==null?'':String(type[key]);
  data.waterCalculationMethod = waterMethodMeta(type.waterCalculationMethod).id;
  data.amenities=[...(type.amenities||[])];data.retainedImages=[...(type.images||[])];return data;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «total>10», «maxImages!=null&&total>existingCount&&total>maxImages», «biểu thức tại chỗ».
 * Nhận «photos», «retained=[]», «{ maxImages = null, existingCount = 0 } = {}» từ bên gọi.
 * Điểm gọi chính gồm «photos.some», «includes».
 * Điểm gọi trong mã gồm «validateRoomType».
 * H03334 được tham chiếu từ addPhotos, validateRoomType.
 */
export function validateRoomPhotos(photos, retained=[], { maxImages = null, existingCount = 0 } = {}) {
  const total = photos.length + retained.length;
  if(total>10)return 'Mỗi loại phòng tối đa 10 ảnh.';
  if(maxImages!=null&&total>existingCount&&total>maxImages)return `Gói hiện tại cho phép tối đa ${maxImages} ảnh mỗi loại phòng.`;
  if(photos.some(file=>!['image/jpeg','image/png','image/webp'].includes(file.type)||!file.size||file.size>5*1024*1024))return 'Chọn ảnh JPG, PNG hoặc WEBP, mỗi ảnh không rỗng và tối đa 5 MB.';
  return '';
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «photoError», «requireDetails && !photoError && !data.photos?.length && !data.retainedImages?.length», «data.roomType.trim().length < 3 || data.roomType.trim().length > 100».
 * Nhận «data», «{ requireDetails = false, maxImages = null, existingCount = 0 } = {}» từ bên gọi.
 * Điểm gọi chính gồm «validateRoomPhotos», «data.roomType.trim», «test», «SERVICE_COSTS.includes», «data.imageUrl.trim», «data.amenities.some».
 * Xử lý lỗi qua «Error», «catch».
 * H03335 được tham chiếu từ MultiFloorRoomSetup, generateDescription.
 */
export function validateRoomType(data, { requireDetails = false, maxImages = null, existingCount = 0 } = {}) {
  const errors = {};
  const photoError=validateRoomPhotos(data.photos||[],data.retainedImages||[],{ maxImages, existingCount });if(photoError)errors.photos=photoError;
  if (requireDetails && !photoError && !data.photos?.length && !data.retainedImages?.length) errors.photos = 'Chọn ít nhất 1 ảnh thực tế của loại phòng.';
  if (data.roomType.trim().length < 3 || data.roomType.trim().length > 100) errors.roomType = 'Tên loại phòng cần từ 3 đến 100 ký tự.';
  if (!/^\d+(?:\.\d{1,2})?$/.test(data.areaSqm) || +data.areaSqm < 1 || +data.areaSqm > 10000) errors.areaSqm = 'Diện tích từ 1 đến 10.000 m², tối đa 2 chữ số thập phân.';
  if (!/^\d+$/.test(data.capacity) || +data.capacity < 1 || +data.capacity > 20) errors.capacity = 'Sức chứa từ 1 đến 20 người.';
  if (data.waterCalculationMethod != null && !Object.hasOwn(WATER_METHOD_META, data.waterCalculationMethod)) errors.waterCalculationMethod = 'Chọn cách tính tiền nước hợp lệ.';
  for (const key of ['price', 'deposit', ...SERVICE_COSTS]) {
    if (data[key] === '' && key !== 'price') {
      if (requireDetails && SERVICE_COSTS.includes(key)) errors[key] = 'Nhập mức phí hoặc 0 nếu không thu phí.';
      continue;
    }
    if (!/^\d+$/.test(data[key]) || +data[key] < (key === 'price' ? 1 : 0) || +data[key] > 999999999) errors[key] = 'Nhập số tiền nguyên hợp lệ, tối đa 999.999.999 đ.';
  }
  if (data.description.length > 2000) errors.description = 'Mô tả tối đa 2000 ký tự.';
  if (data.imageUrl.trim()) try {
    const url = new URL(data.imageUrl.trim());
    if (url.protocol !== 'https:' || url.username || url.password || data.imageUrl.trim().length > 1000) throw new Error();
  } catch { errors.imageUrl = 'Nhập đường dẫn ảnh HTTPS hợp lệ, tối đa 1000 ký tự.'; }
  if (data.amenities.length > ROOM_AMENITIES.length || data.amenities.some(key => !ROOM_AMENITIES.some(([value]) => key === value)) || new Set(data.amenities).size !== data.amenities.length) errors.amenities = 'Tiện nghi không hợp lệ.';
  else if (requireDetails && !data.amenities.length) errors.amenities = 'Chọn ít nhất 1 tiện nghi có sẵn.';
  return errors;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «data[key] === ''».
 * Nhận «data», «propertyId» · nhà trọ từ bên gọi.
 * Điểm gọi chính gồm «waterMethodMeta», «map», «data.roomType.trim», «data.imageUrl.trim», «data.description.trim», «Number».
 * H03336 được tham chiếu từ save, submit.
 */
export function roomTypePayload(data, propertyId) {
  const {photos,retainedImages,...fields}=data;
  const value = { ...fields, waterCalculationMethod: waterMethodMeta(data.waterCalculationMethod).id, retainedImageIds:(retainedImages||[]).map(image=>image.imageId), propertyId, roomType:data.roomType.trim(), imageUrl:data.imageUrl.trim(), description:data.description.trim(), areaSqm:Number(data.areaSqm), capacity:Number(data.capacity) };
  for (const key of ['price','deposit','electricityPrice','waterPrice','internetPrice','servicePrice']) value[key] = data[key] === '' ? null : Number(data[key]);
  return value;
}
