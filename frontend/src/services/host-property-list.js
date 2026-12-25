/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp các thao tác chủ trọ · nhà trọ cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «HostPropertyPage.jsx», «host-property-list.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «propertyRecordKey», «normalize», «filterPropertyRecords», «propertyPage».
 * host-property-list.js · F00571 · docs/modules/M05.md.
 */
export const PROPERTY_PAGE_SIZE=6;
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «record.propertyId!=null».
 * Nhận «record» từ bên gọi.
 * Điểm gọi trong mã gồm «filterPropertyRecords».
 * H02825 được tham chiếu từ HostPropertyContent, filterPropertyRecords.
 */
export const propertyRecordKey=record=>record.propertyId!=null?`property-${record.propertyId}`:`registration-${record.registrationId}`;
/*
 * Điểm gọi chính gồm «trim», «toLocaleLowerCase», «replace», «normalize», «String».
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «filterPropertyRecords».
 * H02826 được tham chiếu từ filterPropertyRecords.
 */
const normalize=value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLocaleLowerCase('vi').trim();
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «sort==='NAME'», «sort==='ROOMS'».
 * Nhận «records», «{search='',status='ALL',sort='NEWEST'}={}» từ bên gọi.
 * Điểm gọi chính gồm «normalize», «sort», «records.filter», «some», «includes», «localeCompare».
 * H02827 được tham chiếu từ HostPropertyContent.
 */
export function filterPropertyRecords(records,{search='',status='ALL',sort='NEWEST'}={}){
 const query=normalize(search);
 return records.filter(record=>(status==='ALL'||record.displayStatus===status)&&(!query||[record.name,record.address,record.managerName,record.contactPhone,record.contactInfo].some(value=>normalize(value).includes(query))))
  .sort((a,b)=>sort==='NAME'?String(a.name).localeCompare(String(b.name),'vi'):sort==='ROOMS'?(b.totalRooms??-1)-(a.totalRooms??-1):(Date.parse(b.createdAt)||0)-(Date.parse(a.createdAt)||0)||propertyRecordKey(a).localeCompare(propertyRecordKey(b)));
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Number.isSafeInteger(Number(page))».
 * Nhận «records», «page=1» từ bên gọi.
 * Điểm gọi chính gồm «Number», «records.slice».
 * H02828 được tham chiếu từ HostPropertyContent.
 */
export function propertyPage(records,page=1){
 const pages=Math.max(1,Math.ceil(records.length/PROPERTY_PAGE_SIZE));
 const selected=Math.min(pages,Math.max(1,Number.isSafeInteger(Number(page))?Number(page):1));
 return {page:selected,pages,items:records.slice((selected-1)*PROPERTY_PAGE_SIZE,selected*PROPERTY_PAGE_SIZE)};
}
