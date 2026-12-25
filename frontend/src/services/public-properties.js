/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp các thao tác nhà trọ cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «HomeLandingPage.jsx», «public-properties.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «fetchPublicProperties», «normalizeLocation», «homeRoomType», «homeDetailUrl», «sortHomeProperties», «price», «filterPublicProperties».
 */
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!response.ok||!result?.success||!Array.isArray(result.data)».
 * Nhận «signal» · tín hiệu hủy từ bên gọi.
 * Đường dẫn gửi yêu cầu gồm «GET /api/public/properties → PublicPropertyController.list».
 * Điểm gọi chính gồm «fetch», «catch», «response.json», «Error».
 * Xử lý lỗi qua «Error».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * public-properties.js · F00594 · docs/modules/M04.md.
 */
export async function fetchPublicProperties(signal){
 const response=await fetch('/api/public/properties',{signal,credentials:'omit',headers:{Accept:'application/json'}});
 const result=await response.json().catch(()=>null);
 if(!response.ok||!result?.success||!Array.isArray(result.data))throw Error('Chưa thể tải danh sách nhà trọ. Vui lòng thử lại sau.');
 return result.data;
}
/*
 * Điểm gọi chính gồm «toLowerCase», «replace», «normalize», «String».
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «filterPublicProperties».
 * H03028 được tham chiếu từ filterHomeProperties, filterPublicProperties.
 */
export const normalizeLocation=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase();
// A property card must link to a real, displayable room type, never a made-up ID.
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «available.length».
 * Nhận «property» từ bên gọi.
 * Điểm gọi chính gồm «filter», «types.filter», «sort».
 * Điểm gọi trong mã gồm «homeDetailUrl», «price».
 * H03029 nhận thao tác từ E03278.
 */
export function homeRoomType(property){
 const types=(property.roomTypes||[]).filter(type=>Number.isSafeInteger(type.roomTypeId)&&type.roomTypeId>0&&Number.isFinite(type.price)&&type.price>0&&Number.isFinite(type.area)&&type.area>0);
 // Nếu nhà trọ trên Trang chủ đang chạy quảng cáo riêng cho một loại phòng cụ thể, ưu tiên hiển thị & điều hướng đúng loại phòng đó
 const sponsoredRoomTypeId = property?.advertisement?.targetRoomTypeId;
 if (Number.isSafeInteger(sponsoredRoomTypeId)) {
  const targeted = types.find(type => type.roomTypeId === sponsoredRoomTypeId);
  if (targeted) return targeted;
 }
 const available=types.filter(type=>type.vacantRooms>0);
 return [...(available.length?available:types)].sort((a,b)=>a.price-b.price||a.roomTypeId-b.roomTypeId)[0]||null;
}
/*
 * Nhận «property» từ bên gọi.
 * Điểm gọi chính gồm «homeRoomType».
 * H03030 được tham chiếu từ PropertyCard.
 */
export function homeDetailUrl(property){
 const type=homeRoomType(property);
 if(!type||!Number.isSafeInteger(property.propertyId)||property.propertyId<1)return null;
 return `/properties/detail?${new URLSearchParams({propertyId:property.propertyId,roomTypeId:type.roomTypeId})}`;
}
// Use the price shown on the card, which may belong to an available type rather than minPrice.
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!['price-asc','price-desc'].includes(sort)», «left==null&&right!=null», «left!=null&&right==null».
 * Nhận «properties», «sort='default'» từ bên gọi.
 * Điểm gọi chính gồm «includes», «sort», «price».
 * H03031 được tham chiếu từ HomeLandingPage.
 */
export function sortHomeProperties(properties,sort='default'){
 if(!['price-asc','price-desc'].includes(sort))return properties;
 /*
  * Giữ thứ tự phân cấp quảng cáo (PREMIUM > FEATURED > BASIC > NORMAL) trước,
  * sau đó sắp xếp theo giá hiển thị trong từng nhóm cấp độ ưu tiên.
  */
 const priority=property=>{
  const sponsored=Boolean(property?.isSponsored ?? property?.sponsored);
  if(!sponsored)return 0;
  const raw=Number(property?.advertisement?.priority);
  return Number.isFinite(raw)&&raw>0?raw:100;
 };
 const price=property=>{const value=homeRoomType(property)?.price??property.minPrice;return Number.isFinite(value)&&value>0?value:null;};
 return [...properties].sort((a,b)=>{
  const prioDiff=priority(b)-priority(a);
  if(prioDiff!==0)return prioDiff;
  const left=price(a),right=price(b);
  if(left==null&&right!=null)return 1;
  if(left!=null&&right==null)return -1;
  return (left!=null&&right!=null?(sort==='price-desc'?right-left:left-right):0)||a.propertyId-b.propertyId;
 });
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ», «biểu thức tại chỗ», «type!=='all'&&property.propertyType!==type».
 * Nhận «properties», «{area='all',price='all',type='all',amenity='all'}={}» từ bên gọi.
 * Điểm gọi chính gồm «properties.filter», «normalizeLocation», «location.includes», «includes», «flatMap».
 * H03033 được tham chiếu từ filterHomeProperties.
 */
export function filterPublicProperties(properties,{area='all',price='all',type='all',amenity='all'}={}){
 return properties.filter(property=>{
  const location=normalizeLocation(`${property.commune||''} ${property.address||''}`);
  if(area!=='all'&&!location.includes({'tan-xa':'tan xa','thach-hoa':'thach hoa','binh-yen':'binh yen',cnc:'cong nghe cao'}[area]||normalizeLocation(area)))return false;
  const value=property.minPrice;
  if(price!=='all'&&(value==null||price==='under-15'&&value>=1500000||price==='15-25'&&(value<1500000||value>2500000)||price==='25-35'&&(value<2500000||value>3500000)||price==='above-35'&&value<=3500000))return false;
  if(type!=='all'&&property.propertyType!==type)return false;
  if(amenity!=='all'&&![...(property.amenities||[]),...(property.roomTypes||[]).flatMap(t=>t.amenities||[])].includes(amenity))return false;
  return true;
 });
}
