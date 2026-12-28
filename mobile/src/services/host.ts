/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Cung cấp các thao tác chủ trọ cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «accommodations.ts», «room-utilities.ts».
 * Được tham chiếu từ «bill-detail.tsx», «contract-sign.tsx», «contract.tsx», «notifications.tsx», «room-setup.tsx», «room-type-detail.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostAttachment», «HostProperty», «HostRoom», «HostViewing», «HostInbox», «HostDashboard», «HostRoomType».
 * host.ts · F01167 · docs/modules/M04.md.
 */
import { getApiBase, requestJson, type JsonRequestOptions } from './accommodations';
import type { WaterCalculationMethod } from './room-utilities';
/* Khai báo cấu trúc dữ liệu dùng cho chủ trọ. */
export interface HostAttachment {documentId:number;type?:string;fileName?:string;verificationStatus?:string|null}
/* Khai báo cấu trúc dữ liệu dùng cho chủ trọ · nhà trọ. */
export interface HostProperty {
 propertyId:number|null;registrationId?:number;name:string;address:string;displayStatus:string;roomTypeCount:number;totalRooms:number|null;vacantRooms:number|null;pendingViewingCount:number;
 verified?:boolean;propertyType?:string|null;addressDetail?:string|null;commune?:string|null;nearby?:string|null;
 managerName?:string|null;contactPhone?:string|null;zaloPhone?:string|null;contactInfo?:string|null;description?:string|null;
 amenities?:string[];selectedRules?:string[];rules?:string|null;photos:HostAttachment[];documents?:HostAttachment[];
 createdAt?:string|null;updatedAt?:string|null;reasonNote?:string|null;requestedFields?:string[];fieldNotes?:Record<string,string>;
 changeRequest?:{registrationId:number;status:string;reasonNote?:string|null;requestedFields?:string[];fieldNotes?:Record<string,string>}|null;
 latitude?:string|null;longitude?:string|null;reverificationRequired?:boolean;reverificationReasons?:string[];
}
/* Khai báo cấu trúc dữ liệu dùng cho chủ trọ · phòng. */
export interface HostRoom { roomId: number; propertyId: number; roomTypeId: number; roomType: string; roomNumber: string; floor: string; status: string; price: number | null; customPrice: number | null; areaSqm: number | null; capacity?: number | null; deposit?: number | null; amenities?: string[]; publicVisible?: boolean; leaseStartDate?: string | null; leaseEndDate?: string | null; confirmedAt?: string | null; confirmationStatus?: string | null; confirmationStale?: boolean }
/* Khai báo cấu trúc dữ liệu dùng cho chủ trọ · lịch xem phòng. */
export interface HostViewing { bookingId: number; propertyId: number; propertyName: string; roomTypeId: number; roomType: string; renterName: string; renterPhone: string; scheduledDate: string; status: string; note?: string | null; decisionReason?: string | null; createdAt: string; processedAt?: string | null }
/* Khai báo cấu trúc dữ liệu dùng cho chủ trọ. */
export interface HostInbox { items: { notificationId: number; bookingId: number; content: string; read: boolean; createdAt: string }[]; hasNext: boolean; unreadCount: number }
/* Khai báo cấu trúc dữ liệu dùng cho chủ trọ · tổng quan. */
export interface HostDashboard { properties: {propertyId: number; name: string}[]; totalRoomCount: number; availableRoomCount: number; pendingViewingCount: number; pendingRegistrationCount: number; roomTypeCount: number }
/* Khai báo cấu trúc dữ liệu dùng cho chủ trọ · phòng · loại. */
export interface HostRoomType { roomTypeId:number;propertyId:number;roomType:string;price:number|null;areaSqm:number|null;capacity:number;totalRooms:number;vacantRooms:number;deposit?:number|null;description?:string;imageUrl?:string|null;amenities?:string[];electricityPrice?:number|null;waterPrice?:number|null;waterCalculationMethod?:WaterCalculationMethod|null;internetPrice?:number|null;servicePrice?:number|null;images?:{imageId:number;fileName:string}[];createdAt?:string|null;rooms?:HostRoom[];availabilityConfirmedAt?:string|null;availabilityConfirmationStatus?:string|null;availabilityStale?:boolean; }
/* Khai báo cấu trúc dữ liệu dùng cho chủ trọ · nhà trọ. */
export interface HostManagedProperty {propertyId:number;name:string;address?:string;status:string}
/* Khai báo cấu trúc dữ liệu dùng cho chủ trọ. */
export interface HostData { roomTypes:{roomTypes:HostRoomType[];properties?:HostManagedProperty[]}; dashboard: HostDashboard; properties: { records: HostProperty[] }; rooms: { rooms: HostRoom[] }; viewings: { properties?: { propertyId: number; name: string }[]; pendingRegistrationCount?: number; viewings: HostViewing[] }; inbox: HostInbox }
/* Khai báo cấu trúc dữ liệu dùng cho chủ trọ. */
export type HostResource = keyof HostData;
export const hostPaths: Record<HostResource,string> = { roomTypes:'/host/room-types', dashboard: '/host/dashboard', properties: '/host/property', rooms: '/host/rooms?compact=true', viewings: '/host/viewings', inbox: '/viewings/notifications?page=0' };
/* Tổ chức phương thức và trạng thái cho chủ trọ. */
export class HostError extends Error { /* Xử lý «constructor» trong phạm vi chủ trọ. Nhận «message: string», «readonly status = 0» từ bên gọi. */ constructor(message: string, readonly status = 0) { super(message); } }
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!token», «body», «!response.ok || result?.success !== true».
 * Nhận «path: string», «token: string», «signal: AbortSignal», «body?: unknown», «method = 'GET'», «options?: JsonRequestOptions» từ bên gọi.
 * Điểm gọi chính gồm «requestJson», «getApiBase».
 * Xử lý lỗi qua «HostError».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05396 được tham chiếu từ RoomTypeDetailContent, RoomTypeEditorContent.
 */
export async function hostRequest<T>(path: string, token: string, signal: AbortSignal, body?: unknown, method = 'GET', options?: JsonRequestOptions): Promise<T> {
  if (!token) throw new HostError('Phiên đăng nhập đã hết hạn.',401);
  const {response,result} = await requestJson(`${getApiBase()}/api${path}`, {method,signal,credentials:'omit',headers:{Authorization:`Bearer ${token}`,Accept:'application/json',...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})}, options);
  if (!response.ok || result?.success !== true) throw new HostError(result?.message || 'Không thể tải dữ liệu quản lý.',response.status);
  return result.data as T;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «key === 'dashboard'», «key === 'roomTypes'», «key === 'properties'».
 * Nhận «key: K», «data: HostData[K]» từ bên gọi.
 * Điểm gọi chính gồm «every».
 * Xử lý lỗi qua «HostError».
 * H05397 được tham chiếu từ fetchLatestHostInventory.
 */
export function validateHostResource<K extends HostResource>(key: K, data: HostData[K]): HostData[K] {
  const valid = key === 'dashboard' ? ['totalRoomCount','availableRoomCount','pendingViewingCount','roomTypeCount'].every(k=>typeof (data as unknown as Record<string,unknown>)?.[k] === 'number') && Array.isArray((data as HostDashboard)?.properties) : key === 'roomTypes' ? Array.isArray((data as HostData['roomTypes'])?.roomTypes) : key === 'properties' ? Array.isArray((data as HostData['properties'])?.records) : key === 'rooms' ? Array.isArray((data as HostData['rooms'])?.rooms) : key === 'viewings' ? Array.isArray((data as HostData['viewings'])?.viewings) : Array.isArray((data as HostInbox)?.items) && typeof (data as HostInbox)?.unreadCount === 'number';
  if (!valid) throw new HostError('Dữ liệu quản lý không hợp lệ.'); return data;
}
/*
 * Điểm gọi chính gồm «rooms.filter», «includes».
 * Nhận «rooms: HostRoom[]» từ bên gọi.
 * Điểm gọi trong mã gồm «vacancyOverview».
 * H05398 được tham chiếu từ LandlordDashboard, vacancyOverview.
 */
export function roomCounts(rooms: HostRoom[]) { return { total: rooms.length, vacant: rooms.filter(r=>r.status==='VACANT').length, occupied: rooms.filter(r=>r.status==='OCCUPIED').length, other: rooms.filter(r=>!['VACANT','OCCUPIED'].includes(r.status)).length }; }
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!value», «value.endsWith('Z') || /[+-]\d\d:\d\d$/.test(value)», «Number.isNaN(date.getTime())».
 * Nhận «value: string» từ bên gọi.
 * Điểm gọi chính gồm «value.endsWith», «test», «date.getTime», «date.toLocaleString».
 * H05399 được tham chiếu từ Notifications, ViewingCard.
 */
export function formatHostDate(value: string) { if (!value) return 'Chưa có thời gian'; const date = new Date(value.endsWith('Z') || /[+-]\d\d:\d\d$/.test(value) ? value : value+'+07:00'); return Number.isNaN(date.getTime()) ? 'Thời gian không hợp lệ' : date.toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'}); }

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «value==null||!Number.isFinite(value)».
 * Nhận «value:number|null» từ bên gọi.
 * Điểm gọi chính gồm «format».
 * H05400 được tham chiếu từ RoomTypeDetailContent, RoomDetailBody.
 */
export function hostPrice(value:number|null):string { return value==null||!Number.isFinite(value)?'Chưa có giá':new Intl.NumberFormat('vi-VN').format(value)+' đ/tháng'; }


/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «dashboard&&valid(dashboard.totalRoomCount,dashboard.availableRoomCount)», «rooms».
 * Nhận «dashboard?:HostDashboard», «rooms?:HostRoom[]» từ bên gọi.
 * Điểm gọi chính gồm «valid», «roomCounts».
 * H05401 được tham chiếu từ MyPropertiesScreen.
 */
export function vacancyOverview(dashboard?:HostDashboard,rooms?:HostRoom[]):{total:number;vacant:number}|null {
 /*
  * Xử lý «valid» trong phạm vi chủ trọ.
  * Nhận «total:unknown», «vacant:unknown» từ bên gọi.
  * Điểm gọi trong mã gồm «vacancyOverview».
  * H05402 được tham chiếu từ vacancyOverview.
  */
 const valid=(total:unknown,vacant:unknown)=>Number.isSafeInteger(total)&&Number.isSafeInteger(vacant)&&(total as number)>=0&&(vacant as number)>=0&&(vacant as number)<=(total as number);
 if(dashboard&&valid(dashboard.totalRoomCount,dashboard.availableRoomCount))return {total:dashboard.totalRoomCount,vacant:dashboard.availableRoomCount};
 if(rooms){const counts=roomCounts(rooms);return {total:counts.total,vacant:counts.vacant};}
 return null;
}
