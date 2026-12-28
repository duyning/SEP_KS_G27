/*
 * Module Bản đồ và địa chỉ · Web React.
 * Cung cấp các thao tác nhà trọ · vị trí cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «auth.js», «map-location.js», «property-registration.js».
 * Được tham chiếu từ «NearbyMapPlaces.jsx», «PropertyAddressLookup.jsx», «RegistrationWizard.jsx», «HostPropertyEditForm.jsx», «property-location.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «lookupPropertyLocation», «nearbyPlaces», «abort», «applyLocationSuggestion».
 * property-location.js · F00589 · docs/modules/M09.md.
 */
import { request, ApiError } from './auth.js';
import { roomCoordinates } from './map-location.js';
import { stripAddressPlusCode } from './property-registration.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!roomCoordinates(data)||!Array.isArray(data.places)||!Array.isArray(data.warnings)».
 * Nhận «input», «signal» · tín hiệu hủy từ bên gọi.
 * Đường dẫn gửi yêu cầu gồm «POST /api/host/property-registrations/location/resolve → PropertyRegistrationController.resolveLocation».
 * Điểm gọi chính gồm «request», «roomCoordinates».
 * Xử lý lỗi qua «ApiError».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 */
export async function lookupPropertyLocation(input, signal) {
  const data=await request('/location/resolve',{basePath:'/api/host/property-registrations',method:'POST',body:{input},signal});
  if(!roomCoordinates(data)||!Array.isArray(data.places)||!Array.isArray(data.warnings))throw new ApiError('Dữ liệu gợi ý vị trí không hợp lệ.',502);
  return data;
}
const nearbyCache=new Map();
let nearbyQueue=Promise.resolve(),lastNearby=0;
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!entry||entry.expires<Date.now()», «wait», «biểu thức tại chỗ».
 * Nhận «latitude», «longitude», «signal» · tín hiệu hủy từ bên gọi.
 * Đường dẫn gửi yêu cầu gồm «GET /api/properties/location/nearby → AccommodationController.nearby».
 * Điểm gọi chính gồm «join», «toFixed», «Number», «nearbyCache.get», «Date.now», «then».
 * Xử lý lỗi qua «ApiError».
 * H02990 được tham chiếu từ load.
 */
export function nearbyPlaces(latitude,longitude,signal){
  const key=[Number(latitude).toFixed(5),Number(longitude).toFixed(5)].join(',');
  let entry=nearbyCache.get(key);
  if(!entry||entry.expires<Date.now()){
    const query=new URLSearchParams({latitude,longitude});
    const promise=nearbyQueue.catch(()=>{}).then(async()=>{
      const wait=Math.max(0,1600-(Date.now()-lastNearby));if(wait)await new Promise(resolve=>setTimeout(resolve,wait));
      lastNearby=Date.now();
      const data=await request(`/location/nearby?${query}`,{basePath:'/api/properties',authenticated:false});
      if(!Array.isArray(data?.places)||!data.places.every(place=>roomCoordinates(place)&&typeof place.name==='string'&&Number.isFinite(place.distanceMeters)))throw new ApiError('Dữ liệu địa điểm lân cận không hợp lệ.',502);
      return data;
    });
    entry={promise,expires:Date.now()+600000};if(nearbyCache.size>=64)nearbyCache.delete(nearbyCache.keys().next().value);nearbyCache.set(key,entry);
    promise.catch(()=>{if(nearbyCache.get(key)===entry)nearbyCache.delete(key);});nearbyQueue=promise.then(()=>{},()=>{});
  }
  return new Promise((resolve,reject)=>{
    /* Điểm gọi chính gồm «reject». H02991 được tham chiếu từ nearbyPlaces. */
    const abort=()=>reject(new DOMException('Aborted','AbortError'));
    if(signal?.aborted){abort();return;}
    signal?.addEventListener('abort',abort,{once:true});
    entry.promise.then(data=>{signal?.removeEventListener('abort',abort);if(!signal?.aborted)resolve(data);},error=>{signal?.removeEventListener('abort',abort);reject(error);});
  });
}

// Apply only supplied suggestions and editable fields; never clear an unrelated form field.
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «allowed.has('latitude')&&allowed.has('longitude')&&roomCoordinates(data)», «allowed.has('addressDetail') && typeof data.addressDetail === 'string'», «address.trim()».
 * Nhận «form», «data», «editableFields» từ bên gọi.
 * Điểm gọi chính gồm «allowed.has», «roomCoordinates», «String», «stripAddressPlusCode», «address.trim», «data.field.trim».
 * H02992 nhận thao tác từ E02750.
 */
export function applyLocationSuggestion(form,data,editableFields){
  const allowed=new Set(editableFields);
  const next={...form};
  if(allowed.has('latitude')&&allowed.has('longitude')&&roomCoordinates(data)){
    next.latitude=String(data.latitude);next.longitude=String(data.longitude);
  }
  if (allowed.has('addressDetail') && typeof data.addressDetail === 'string') {
    const address = stripAddressPlusCode(data.addressDetail);
    if (address.trim()) next.addressDetail = address;
  }
  for(const field of ['commune','nearby'])if(allowed.has(field)&&typeof data[field]==='string'&&data[field].trim())next[field]=data[field];
  return next;
}
