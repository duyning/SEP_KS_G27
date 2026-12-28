/*
 * Module Bản đồ và địa chỉ · Web React.
 * Cung cấp các thao tác VietMap · vị trí cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «auth.js», «map-location.js».
 * Được tham chiếu từ «PropertyAddressLookup.jsx», «vietmap-location.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «call», «location», «status», «autocomplete», «place», «reverse».
 * vietmap-location.js · F00637 · docs/modules/M09.md.
 */
import {request,ApiError} from './auth.js';
import {roomCoordinates} from './map-location.js';
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «body».
 * Nhận «path», «body» · nội dung gửi, «signal» · tín hiệu hủy từ bên gọi.
 * Điểm gọi chính gồm «request».
 * Điểm gọi trong mã gồm «status», «autocomplete», «place».
 * H03550 được tham chiếu từ vietmapLocation.status, vietmapLocation.autocomplete.
 */
const call=(path,body,signal)=>request(path,{basePath:'/api/property-location',method:body?'POST':'GET',body,signal});
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!roomCoordinates(data)||!Array.isArray(data?.warnings)||!Array.isArray(data?.places)».
 * Nhận «data» từ bên gọi.
 * Điểm gọi chính gồm «roomCoordinates».
 * Xử lý lỗi qua «ApiError».
 * Điểm gọi trong mã gồm «place», «reverse».
 * H03551 được tham chiếu từ vietmapLocation.place, vietmapLocation.reverse.
 */
function location(data){if(!roomCoordinates(data)||!Array.isArray(data?.warnings)||!Array.isArray(data?.places))throw new ApiError('Dữ liệu vị trí chưa hợp lệ. Hãy chọn lại địa chỉ.',502);return data;}
export const vietmapLocation={
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «typeof data?.enabled!=='boolean'».
  * Nhận «signal» · tín hiệu hủy từ bên gọi.
  * Điểm gọi chính gồm «call».
  * Xử lý lỗi qua «ApiError».
  * Trả về Promise khi thao tác bất đồng bộ kết thúc.
  * H03552 được tham chiếu từ PropertyAddressLookup · A00263.
  */
 async status(signal){const data=await call('/status',undefined,signal);if(typeof data?.enabled!=='boolean')throw new ApiError('Chưa đọc được cấu hình vị trí.',502);return data;},
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «point», «biểu thức tại chỗ».
  * Nhận «text», «point», «signal» · tín hiệu hủy từ bên gọi.
  * Điểm gọi chính gồm «call», «data.every».
  * Xử lý lỗi qua «ApiError».
  * Trả về Promise khi thao tác bất đồng bộ kết thúc.
  * H03553 được tham chiếu từ search · A00264.
  */
 async autocomplete(text,point,signal){const data=await call('/autocomplete',{text,...(point?{latitude:point[0],longitude:point[1]}:{})},signal);if(!Array.isArray(data)||!data.every(item=>typeof item.refId==='string'&&typeof item.display==='string'))throw new ApiError('Chưa đọc được địa chỉ gợi ý.',502);return data;},
 /*
  * Điểm gọi chính gồm «location», «call».
  * Nhận «refId», «signal» · tín hiệu hủy từ bên gọi.
  * Trả về Promise khi thao tác bất đồng bộ kết thúc.
  * H03554 được tham chiếu từ choose · A00265.
  */
 async place(refId,signal){return location(await call('/place',{refId},signal));},
 /*
  * Điểm gọi chính gồm «location», «call».
  * Nhận «point», «signal» · tín hiệu hủy từ bên gọi.
  * Trả về Promise khi thao tác bất đồng bộ kết thúc.
  * H03555 được tham chiếu từ reverse · A00266.
  */
 async reverse(point,signal){return location(await call('/reverse',{latitude:point[0],longitude:point[1]},signal));},
};
