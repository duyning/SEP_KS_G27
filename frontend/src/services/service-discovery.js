/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp các thao tác dịch vụ cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «ServiceDiscoveryParts.jsx», «ServicesCatalog.jsx», «service-discovery.test.js», «services-redesign.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «normalized», «serviceCategoryKind», «resolveServiceCategory», «discoverServices», «serviceInventory».
 * service-discovery.js · F00620 · docs/modules/M04.md.
 */
export const serviceCategoryAliases={moving:'Chuyển phòng trọ',laundry:'Giặt là sinh viên',cleaning:'Dọn dẹp & Vệ sinh',repair:'Sửa chữa điện nước, khóa cổng'};
export const serviceAreas=[['all','Toàn khu Hòa Lạc'],['tan-xa','Tân Xã'],['thach-hoa','Thạch Hòa'],['binh-yen','Bình Yên'],['fpt','Khu ĐH FPT'],['cnc','Khu Công nghệ cao']];
/*
 * Điểm gọi chính gồm «toLowerCase», «replace», «normalize», «String».
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «serviceCategoryKind», «discoverServices».
 * H03408 được tham chiếu từ serviceCategoryKind, discoverServices.
 */
const normalized=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase();
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «/chuyen|van chuyen/.test(value)», «/giat|say/.test(value)», «/don dep|ve sinh/.test(value)».
 * Nhận «name» · tên từ bên gọi.
 * Điểm gọi chính gồm «normalized», «test».
 * Điểm gọi trong mã gồm «resolveServiceCategory».
 * H03409 được tham chiếu từ ServiceCategoryIcon, ServiceDiscoveryCard.
 */
export function serviceCategoryKind(name){const value=normalized(name);return /chuyen|van chuyen/.test(value)?'moving':/giat|say/.test(value)?'laundry':/don dep|ve sinh/.test(value)?'cleaning':/sua|dien|nuoc|khoa/.test(value)?'repair':'other'}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!value||value==='all'», «alias».
 * Nhận «value», «categories» từ bên gọi.
 * Điểm gọi chính gồm «String», «categories.find», «serviceCategoryKind».
 * H03410 được tham chiếu từ ServicesCatalog.
 */
export function resolveServiceCategory(value,categories){if(!value||value==='all')return 'all';const alias=serviceCategoryAliases[value];return String(categories.find(category=>alias?category.name===alias||serviceCategoryKind(category.name)===value:String(category.categoryId)===String(value))?.categoryId??value);}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «sort==='price-asc'||sort==='price-desc'», «a.pricingType==='NEGOTIABLE'||!Number.isFinite(a.price)», «b.pricingType==='NEGOTIABLE'||!Number.isFinite(b.price)».
 * Nhận «rows», «{category='all',q='',area='all',sort='recommended'}={}» từ bên gọi.
 * Điểm gọi chính gồm «normalized», «q.trim», «rows.filter», «String», «includes», «join».
 * H03411 được tham chiếu từ ServicesCatalog.
 */
export function discoverServices(rows,{category='all',q='',area='all',sort='recommended'}={}){
 const text=normalized(q.trim()),areaTerms={'tan-xa':['tan xa'],'thach-hoa':['thach hoa'],'binh-yen':['binh yen'],fpt:['fpt'],cnc:['cong nghe cao','khu cnc']};
 const filtered=rows.filter(row=>(category==='all'||String(row.categoryId)===String(category))&&(!text||normalized([row.serviceName,row.providerName,row.description,row.serviceArea].filter(Boolean).join(' ')).includes(text))&&(area==='all'||(areaTerms[area]||[]).some(term=>normalized(row.serviceArea).includes(term))));
 const adPriority=row=>{
  const sponsored=Boolean(row?.isSponsored??row?.sponsored);
  if(!sponsored)return 0;
  const p=Number(row?.advertisement?.priority);
  return Number.isFinite(p)&&p>0?p:100;
 };
 return filtered.sort((a,b)=>{
  // Luôn ưu tiên dịch vụ quảng cáo theo cấp độ gói (effective_ad_priority DESC) trước tiêu chí phụ trong từng nhóm
  const prioDiff=adPriority(b)-adPriority(a);
  if(prioDiff!==0)return prioDiff;
  if(sort==='price-asc'||sort==='price-desc'){
   const left=a.pricingType==='NEGOTIABLE'||!Number.isFinite(a.price)?null:a.price,right=b.pricingType==='NEGOTIABLE'||!Number.isFinite(b.price)?null:b.price;
   if(left==null&&right!=null)return 1;if(left!=null&&right==null)return -1;if(left!=null&&right!=null&&left!==right)return sort==='price-asc'?left-right:right-left;
  }
  if(sort==='name')return String(a.serviceName).localeCompare(String(b.serviceName),'vi');
  if(sort==='newest')return b.serviceId-a.serviceId;
  return b.serviceId-a.serviceId;
 });
}
/*
 * Điểm gọi chính gồm «rows.map», «categories.map», «rows.filter».
 * Nhận «rows», «categories» từ bên gọi.
 */
export function serviceInventory(rows,categories){return {services:rows.length,providers:new Set(rows.map(row=>row.providerId)).size,categories:categories.length,byCategory:Object.fromEntries(categories.map(category=>[category.categoryId,rows.filter(row=>row.categoryId===category.categoryId).length]))};}
