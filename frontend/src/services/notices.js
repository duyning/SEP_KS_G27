import { request } from './auth.js';
// Internal references stay in API data and links; guest-facing copy omits room/booking numbers.
export const noticeDisplayText = value => String(value ?? '').replace(/((?:lịch xem phòng|lịch hẹn|phòng))\s*#\d+\b/giu, '$1').trim();
const basePath='/api/notifications';
const changed=value=>{if(typeof window!=='undefined')window.dispatchEvent(new Event('hlrcs:notifications'));return value;};
export const noticesApi={
 counts:signal=>request('/counts',{basePath,signal}),
 feed:(filters={},signal)=>request('?'+new URLSearchParams(filters),{basePath,signal}),
 read:id=>request(`/${id}/read`,{basePath,method:'PUT'}).then(changed),
 readAll:()=>request('/read-all',{basePath,method:'PUT'}).then(changed),
 // Dùng mã thông báo để mở đúng lịch xem và đề xuất giờ cần trả lời.
 viewing:(id,signal)=>request(`/${id}/viewing`,{basePath,signal}),
};
